import { create } from 'zustand';
import {
  GameState,
  GameStatus,
  Position,
  TowerType,
  TowerData,
  EnemyData,
  ProjectileData,
  FloatingTextData,
  TargetPriority,
  SpawnQueueItem,
} from '../types';
import {
  INITIAL_LIVES,
  INITIAL_CURRENCY,
  INITIAL_MANA,
  MAX_MANA,
  MANA_REGEN,
  ABILITIES_STATS,
  WAVES,
  ENEMY_PATH,
  TOWER_STATS,
  ENEMY_STATS,
  GRID_SIZE,
} from '../gameData';
import { isWorldPosOnPath } from '../utils/mapViewport';
import { soundEngine } from '../utils/soundEngine';

export interface GameStore extends GameState {
  startGame: () => void;
  startWave: () => void;
  buildTower: (type: TowerType, pos: Position) => void;
  upgradeTower: (id: string, upgradeType: TowerType) => void;
  sellTower: (id: string) => void;
  selectGrid: (pos: Position) => void;
  selectTower: (id: string | null) => void;
  clearSelection: () => void;
  updateGame: (deltaTime: number) => void;
  setTargetPriority: (id: string, priority: TargetPriority) => void;
  castLightningStrike: () => void;
  castGlobalFreeze: () => void;
  toggleMute: () => void;
  setCodexOpen: (open: boolean) => void;
  dismissTitleScreen: () => void;
  openTitleScreen: () => void;
}

const getRemainingDistance = (enemy: EnemyData): number => {
  let distance = 0;
  const nextNode = ENEMY_PATH[enemy.pathIndex + 1];
  if (nextNode) {
    const dx = nextNode.x - enemy.position.x;
    const dy = nextNode.y - enemy.position.y;
    distance += Math.sqrt(dx * dx + dy * dy);

    for (let i = enemy.pathIndex + 1; i < ENEMY_PATH.length - 1; i++) {
      const p1 = ENEMY_PATH[i];
      const p2 = ENEMY_PATH[i + 1];
      const segmentDx = p2.x - p1.x;
      const segmentDy = p2.y - p1.y;
      distance += Math.sqrt(segmentDx * segmentDx + segmentDy * segmentDy);
    }
  }
  return distance;
};

/* ==========================================
   STATE PROCESSORS & GAME LOOP STEP MODULES
   ========================================== */

// 1. Process timing, spiritual energy (mana), and ability cooldowns
const processAbilities = (
  state: GameState,
  deltaTime: number
): Pick<
  GameState,
  | 'mana'
  | 'lightningStrikeCooldown'
  | 'globalFreezeCooldown'
  | 'isGlobalFreezeActive'
  | 'globalFreezeTimer'
  | 'waveBannerTimer'
> => {
  const mana = Math.min(state.maxMana, state.mana + MANA_REGEN * deltaTime);
  const lightningStrikeCooldown = Math.max(0, state.lightningStrikeCooldown - deltaTime);
  const globalFreezeCooldown = Math.max(0, state.globalFreezeCooldown - deltaTime);
  const waveBannerTimer = Math.max(0, state.waveBannerTimer - deltaTime);
  let isGlobalFreezeActive = state.isGlobalFreezeActive;
  let globalFreezeTimer = state.globalFreezeTimer;

  if (isGlobalFreezeActive) {
    globalFreezeTimer -= deltaTime;
    if (globalFreezeTimer <= 0) {
      isGlobalFreezeActive = false;
    }
  }

  return {
    mana,
    lightningStrikeCooldown,
    globalFreezeCooldown,
    isGlobalFreezeActive,
    globalFreezeTimer,
    waveBannerTimer,
  };
};

// 2. Spawn enemies from the waves queue
const processSpawning = (
  state: GameState,
  deltaTime: number
): Pick<GameState, 'enemies' | 'enemySpawnQueue' | 'spawnTimer' | 'enemyIdCounter'> => {
  const enemies = [...state.enemies];
  const queue = [...state.enemySpawnQueue];
  let spawnTimer = state.spawnTimer;
  let enemyIdCounter = state.enemyIdCounter;

  if (queue.length > 0) {
    spawnTimer += deltaTime * 1000;
    while (queue.length > 0 && spawnTimer >= queue[0].delay) {
      const toSpawn = queue.shift();
      if (toSpawn) {
        const stats = ENEMY_STATS[toSpawn.type];
        const newEnemy: EnemyData = {
          ...stats,
          id: `enemy-${enemyIdCounter++}`,
          position: { ...ENEMY_PATH[0] },
          pathIndex: 0,
          maxHealth: stats.health,
          effects: [],
          hitFlashTimer: 0,
        };
        enemies.push(newEnemy);
      }
    }
  }

  return {
    enemies,
    enemySpawnQueue: queue,
    spawnTimer,
    enemyIdCounter,
  };
};

// 3. Move enemies, handle ticks for status effects (Stun, Slow, Burn)
const processEnemies = (
  enemies: EnemyData[],
  deltaTime: number,
  isGlobalFreezeActive: boolean,
  floatingTexts: FloatingTextData[],
  floatingTextIdCounter: number
): {
  activeEnemies: EnemyData[];
  escapedCount: number;
  currencyEarned: number;
  floatingTexts: FloatingTextData[];
  floatingTextIdCounter: number;
} => {
  const activeEnemies: EnemyData[] = [];
  const nextFloatingTexts = [...floatingTexts];
  let nextTextId = floatingTextIdCounter;
  let escapedCount = 0;
  let currencyEarned = 0;

  enemies.forEach((enemy) => {
    if (enemy.health <= 0) return;

    if (enemy.hitFlashTimer && enemy.hitFlashTimer > 0) {
      enemy.hitFlashTimer = Math.max(0, enemy.hitFlashTimer - deltaTime);
    }

    let speed = enemy.speed;
    let isStunned = false;
    let slowMultiplier = 1;

    // Process status effects
    enemy.effects = enemy.effects.filter((effect) => {
      effect.duration -= deltaTime;
      if (effect.duration <= 0) return false;

      if (effect.type === 'Stun') {
        isStunned = true;
      } else if (effect.type === 'Slow') {
        slowMultiplier = Math.min(slowMultiplier, 1 - effect.value);
      } else if (effect.type === 'Burn') {
        effect.tickTimer += deltaTime;
        if (effect.tickTimer >= 0.5) {
          enemy.health -= effect.value;
          enemy.hitFlashTimer = 0.08;
          effect.tickTimer = 0;
          nextFloatingTexts.push({
            id: `ft-${nextTextId++}`,
            text: `-${effect.value}`,
            position: { x: enemy.position.x + (Math.random() * 10 - 5), y: enemy.position.y - 10 },
            color: 'text-orange-400',
            age: 0,
            duration: 0.65,
            kind: 'effect',
          });
          if (enemy.health <= 0) {
            currencyEarned += enemy.reward;
            nextFloatingTexts.push({
              id: `ft-${nextTextId++}`,
              text: `+${enemy.reward}`,
              position: { x: enemy.position.x, y: enemy.position.y - 16 },
              color: 'text-amber-300',
              age: 0,
              duration: 0.85,
              kind: 'reward',
            });
          }
        }
      }
      return true;
    });

    if (enemy.health <= 0) return; // died from active burn tick

    if (isGlobalFreezeActive || isStunned) {
      speed = 0;
    } else {
      speed *= slowMultiplier;
    }

    const targetPos = ENEMY_PATH[enemy.pathIndex + 1];
    if (!targetPos) {
      escapedCount += 1;
      return;
    }

    if (speed > 0) {
      const dx = targetPos.x - enemy.position.x;
      const dy = targetPos.y - enemy.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const moveDist = speed * deltaTime;

      if (dist <= moveDist) {
        enemy.position = { ...targetPos };
        enemy.pathIndex += 1;
      } else {
        enemy.position.x += (dx / dist) * moveDist;
        enemy.position.y += (dy / dist) * moveDist;
      }
    }

    if (enemy.pathIndex < ENEMY_PATH.length - 1) {
      activeEnemies.push(enemy);
    } else {
      escapedCount += 1; // Reached the sect gates
    }
  });

  return {
    activeEnemies,
    escapedCount,
    currencyEarned,
    floatingTexts: nextFloatingTexts,
    floatingTextIdCounter: nextTextId,
  };
};

// 4. Handle tower attacks, range verification, targeting priorities, and projectile instantiations
const processTowers = (
  state: GameState,
  activeEnemies: EnemyData[],
  deltaTime: number
): {
  updatedTowers: TowerData[];
  newProjectiles: ProjectileData[];
  projIdCounter: number;
} => {
  const updatedTowers = state.towers.map((t) => ({ ...t }));
  const newProjectiles = [...state.projectiles];
  let projIdCounter = state.projIdCounter;

  updatedTowers.forEach((tower) => {
    tower.lastAttackTime += deltaTime;
    const attackInterval = 1 / tower.attackSpeed;

    if (tower.lastAttackTime >= attackInterval) {
      const inRangeEnemies = activeEnemies.filter((e) => {
        const dx = e.position.x - tower.position.x;
        const dy = e.position.y - tower.position.y;
        return Math.sqrt(dx * dx + dy * dy) <= tower.range;
      });

      if (inRangeEnemies.length > 0) {
        let target = inRangeEnemies[0];

        if (tower.targetPriority === 'Strongest') {
          inRangeEnemies.sort((a, b) => {
            if (b.health !== a.health) return b.health - a.health;
            return getRemainingDistance(a) - getRemainingDistance(b);
          });
          target = inRangeEnemies[0];
        } else if (tower.targetPriority === 'Closest') {
          inRangeEnemies.sort((a, b) => {
            const distA = Math.hypot(
              a.position.x - tower.position.x,
              a.position.y - tower.position.y
            );
            const distB = Math.hypot(
              b.position.x - tower.position.x,
              b.position.y - tower.position.y
            );
            return distA - distB;
          });
          target = inRangeEnemies[0];
        } else if (tower.targetPriority === 'Last') {
          inRangeEnemies.sort((a, b) => getRemainingDistance(b) - getRemainingDistance(a));
          target = inRangeEnemies[0];
        } else {
          // Default targeting: 'First'
          inRangeEnemies.sort((a, b) => getRemainingDistance(a) - getRemainingDistance(b));
          target = inRangeEnemies[0];
        }

        tower.lastAttackTime = 0;
        newProjectiles.push({
          id: `proj-${projIdCounter++}`,
          position: { ...tower.position },
          targetId: target.id,
          damage: tower.damage,
          speed: 400,
          color: tower.color,
          sourceType: tower.type,
          projectileType: tower.projectileType,
          angle: Math.atan2(
            target.position.y - tower.position.y,
            target.position.x - tower.position.x
          ),
          effects: tower.effects,
        });
      }
    }
  });

  return {
    updatedTowers,
    newProjectiles,
    projIdCounter,
  };
};

// 5. Drive projectile physics, tracking, and impact damage application
const processProjectiles = (
  projectiles: ProjectileData[],
  activeEnemies: EnemyData[],
  deltaTime: number,
  floatingTexts: FloatingTextData[],
  floatingTextIdCounter: number,
  isMuted: boolean
): {
  finalProjectiles: ProjectileData[];
  currencyEarned: number;
  floatingTexts: FloatingTextData[];
  floatingTextIdCounter: number;
} => {
  const finalProjectiles: ProjectileData[] = [];
  const nextFloatingTexts = [...floatingTexts];
  let nextTextId = floatingTextIdCounter;
  let currencyEarned = 0;
  let hitOccurred = false;

  projectiles.forEach((proj) => {
    const target = activeEnemies.find((e) => e.id === proj.targetId);
    if (!target) return;

    const dx = target.position.x - proj.position.x;
    const dy = target.position.y - proj.position.y;
    proj.angle = Math.atan2(dy, dx);
    const dist = Math.sqrt(dx * dx + dy * dy);
    const moveDist = proj.speed * deltaTime;

    if (dist <= moveDist) {
      // Collision detected
      target.health -= proj.damage;
      target.hitFlashTimer = 0.12;
      hitOccurred = true;

      nextFloatingTexts.push({
        id: `ft-${nextTextId++}`,
        text: `-${proj.damage}`,
        position: {
          x: target.position.x + (Math.random() * 14 - 7),
          y: target.position.y - 12,
        },
        color: proj.damage >= 80 ? 'text-amber-200' : 'text-slate-100',
        age: 0,
        duration: 0.65,
        kind: 'damage',
      });

      // Inject elemental or status effects
      if (proj.effects) {
        proj.effects.forEach((eff) => {
          const existingEffect = target.effects.find((e) => e.type === eff.type);
          if (existingEffect) {
            existingEffect.duration = Math.max(existingEffect.duration, eff.duration);
            existingEffect.value = Math.max(existingEffect.value, eff.value);
          } else {
            target.effects.push({ ...eff, tickTimer: 0 });
          }
        });
      }

      if (target.health <= 0) {
        currencyEarned += target.reward;
        nextFloatingTexts.push({
          id: `ft-${nextTextId++}`,
          text: `+${target.reward}`,
          position: { x: target.position.x, y: target.position.y - 20 },
          color: 'text-amber-300',
          age: 0,
          duration: 0.85,
          kind: 'reward',
        });
      }
    } else {
      proj.position.x += (dx / dist) * moveDist;
      proj.position.y += (dy / dist) * moveDist;
      finalProjectiles.push(proj);
    }
  });

  if (hitOccurred) {
    soundEngine.playHit(isMuted);
  }

  return {
    finalProjectiles,
    currencyEarned,
    floatingTexts: nextFloatingTexts,
    floatingTextIdCounter: nextTextId,
  };
};

/* ==========================================
   MAIN GAME STORE INHERITING ISOLATED STATE
   ========================================== */

export const useGameStore = create<GameStore>((set, get) => ({
  // Core Game State
  status: 'idle',
  lives: INITIAL_LIVES,
  currency: INITIAL_CURRENCY,
  mana: INITIAL_MANA,
  maxMana: MAX_MANA,
  currentWave: 1,
  towers: [],
  enemies: [],
  projectiles: [],
  floatingTexts: [],
  selectedTower: null,
  selectedGrid: null,

  // UI & Audio State
  isMuted: false,
  isCodexOpen: false,
  showTitleScreen: true,
  waveBannerTimer: 0,

  // Ability timers
  lightningStrikeCooldown: 0,
  globalFreezeCooldown: 0,
  isGlobalFreezeActive: false,
  globalFreezeTimer: 0,

  // Isolated store-internal variables
  enemySpawnQueue: [],
  spawnTimer: 0,
  enemyIdCounter: 0,
  projIdCounter: 0,
  towerIdCounter: 0,
  floatingTextIdCounter: 0,

  toggleMute: () => {
    set((state) => ({ isMuted: !state.isMuted }));
  },

  setCodexOpen: (open: boolean) => {
    set({ isCodexOpen: open });
  },

  dismissTitleScreen: () => {
    set({ showTitleScreen: false });
  },

  openTitleScreen: () => {
    set({ showTitleScreen: true, selectedGrid: null, selectedTower: null });
  },

  startGame: () => {
    const { isMuted } = get();
    soundEngine.playBuild(isMuted);
    set({
      status: 'playing',
      lives: INITIAL_LIVES,
      currency: INITIAL_CURRENCY,
      mana: INITIAL_MANA,
      currentWave: 1,
      towers: [],
      enemies: [],
      projectiles: [],
      floatingTexts: [],
      selectedTower: null,
      selectedGrid: null,
      codexEntry: undefined,
      showTitleScreen: false,
      waveBannerTimer: 0,
      lightningStrikeCooldown: 0,
      globalFreezeCooldown: 0,
      isGlobalFreezeActive: false,
      globalFreezeTimer: 0,
      enemySpawnQueue: [],
      spawnTimer: 0,
      enemyIdCounter: 0,
      projIdCounter: 0,
      towerIdCounter: 0,
      floatingTextIdCounter: 0,
    });
  },

  startWave: () => {
    const { currentWave, status, isMuted } = get();
    if (status !== 'playing' || currentWave > WAVES.length) return;

    const wave = WAVES[currentWave - 1];
    const newQueue: SpawnQueueItem[] = [];
    let cumulativeDelay = 0;

    wave.enemies.forEach((group) => {
      for (let i = 0; i < group.count; i++) {
        newQueue.push({ type: group.type, delay: cumulativeDelay });
        cumulativeDelay += group.interval;
      }
    });

    soundEngine.playWaveStart(isMuted);

    set({
      status: 'wave_active',
      enemySpawnQueue: newQueue,
      spawnTimer: 0,
      waveBannerTimer: 2.6,
    });
  },

  buildTower: (type: TowerType, pos: Position) => {
    const { currency, towers, status, towerIdCounter, isMuted } = get();
    if (status === 'game_over' || status === 'victory') return;

    const stats = TOWER_STATS[type];
    if (currency >= stats.cost) {
      const exists = towers.find(
        (t) => Math.abs(t.position.x - pos.x) < 1 && Math.abs(t.position.y - pos.y) < 1
      );
      if (exists) return;

      soundEngine.playBuild(isMuted);

      const newTower: TowerData = {
        ...stats,
        id: `tower-${towerIdCounter}`,
        position: pos,
        level: 1,
        totalValue: stats.cost,
        lastAttackTime: 0,
        targetPriority: 'First',
      };
      set({
        currency: currency - stats.cost,
        towers: [...towers, newTower],
        selectedGrid: null,
        selectedTower: newTower,
        towerIdCounter: towerIdCounter + 1,
      });
    }
  },

  upgradeTower: (id: string, upgradeType: TowerType) => {
    const { currency, towers, status, isMuted } = get();
    if (status === 'game_over' || status === 'victory') return;

    const towerIndex = towers.findIndex((t) => t.id === id);
    if (towerIndex === -1) return;

    const tower = towers[towerIndex];
    const upgradeStats = TOWER_STATS[upgradeType];

    if (!upgradeStats || !tower.upgrades?.includes(upgradeType)) return;

    const upgradeCost = upgradeStats.cost;

    if (currency >= upgradeCost) {
      soundEngine.playUpgrade(isMuted);

      const updatedTower: TowerData = {
        ...tower,
        ...upgradeStats,
        upgrades: upgradeStats.upgrades,
        level: tower.level + 1,
        totalValue: tower.totalValue + upgradeCost,
      };

      const newTowers = [...towers];
      newTowers[towerIndex] = updatedTower;

      set({
        currency: currency - upgradeCost,
        towers: newTowers,
        selectedTower: updatedTower,
      });
    }
  },

  sellTower: (id: string) => {
    const { towers, currency, status, isMuted } = get();
    if (status === 'game_over' || status === 'victory') return;

    const towerIndex = towers.findIndex((t) => t.id === id);
    if (towerIndex === -1) return;

    soundEngine.playSell(isMuted);

    const tower = towers[towerIndex];
    const sellValue = Math.floor(tower.totalValue * 0.65);

    const newTowers = towers.filter((t) => t.id !== id);

    set({
      towers: newTowers,
      currency: currency + sellValue,
      selectedTower: null,
    });
  },

  selectGrid: (pos: Position) => {
    const { towers, status } = get();
    if (status === 'game_over' || status === 'victory') return;

    if (pos.x < 0 || pos.y < 0 || pos.x >= 800 || pos.y >= 600) {
      set({ selectedTower: null, selectedGrid: null });
      return;
    }

    const gridX = Math.floor(pos.x / GRID_SIZE) * GRID_SIZE + GRID_SIZE / 2;
    const gridY = Math.floor(pos.y / GRID_SIZE) * GRID_SIZE + GRID_SIZE / 2;
    const snapped = { x: gridX, y: gridY };

    if (isWorldPosOnPath(snapped)) {
      set({ selectedTower: null, selectedGrid: null });
      return;
    }

    const tower = towers.find(
      (t) => Math.abs(t.position.x - snapped.x) < 1 && Math.abs(t.position.y - snapped.y) < 1
    );

    if (tower) {
      set({ selectedTower: tower, selectedGrid: null });
    } else {
      set({ selectedTower: null, selectedGrid: snapped });
    }
  },

  selectTower: (id: string | null) => {
    if (!id) {
      set({ selectedTower: null });
      return;
    }
    const tower = get().towers.find((t) => t.id === id) || null;
    set({ selectedTower: tower, selectedGrid: null });
  },

  clearSelection: () => {
    set({ selectedTower: null, selectedGrid: null });
  },

  setTargetPriority: (id: string, priority: TargetPriority) => {
    const { towers, selectedTower } = get();
    const towerIndex = towers.findIndex((t) => t.id === id);
    if (towerIndex === -1) return;

    const updatedTower = {
      ...towers[towerIndex],
      targetPriority: priority,
    };

    const newTowers = [...towers];
    newTowers[towerIndex] = updatedTower;

    set({
      towers: newTowers,
      selectedTower: selectedTower?.id === id ? updatedTower : selectedTower,
    });
  },

  castLightningStrike: () => {
    const {
      status,
      mana,
      lightningStrikeCooldown,
      enemies,
      currency,
      floatingTexts,
      floatingTextIdCounter,
      isMuted,
    } = get();
    if (status !== 'wave_active') return;

    const stats = ABILITIES_STATS.lightningStrike;
    if (mana >= stats.manaCost && lightningStrikeCooldown <= 0) {
      soundEngine.playLightning(isMuted);

      let newCurrency = currency;
      let nextTextId = floatingTextIdCounter;
      const nextFloatingTexts = [...floatingTexts];

      const newEnemies = enemies
        .map((e) => {
          const remainingHealth = e.health - stats.damage;
          nextFloatingTexts.push({
            id: `ft-${nextTextId++}`,
            text: `-${stats.damage}`,
            position: { x: e.position.x, y: e.position.y - 16 },
            color: 'text-yellow-300',
            age: 0,
            duration: 0.9,
            kind: 'damage',
          });
          if (remainingHealth <= 0 && e.health > 0) {
            newCurrency += e.reward;
            nextFloatingTexts.push({
              id: `ft-${nextTextId++}`,
              text: `+${e.reward}`,
              position: { x: e.position.x, y: e.position.y - 28 },
              color: 'text-amber-300',
              age: 0,
              duration: 0.95,
              kind: 'reward',
            });
          }
          return { ...e, health: remainingHealth, hitFlashTimer: 0.2 };
        })
        .filter((e) => e.health > 0);

      set({
        mana: mana - stats.manaCost,
        lightningStrikeCooldown: stats.cooldown,
        enemies: newEnemies,
        currency: newCurrency,
        floatingTexts: nextFloatingTexts,
        floatingTextIdCounter: nextTextId,
      });
    }
  },

  castGlobalFreeze: () => {
    const {
      status,
      mana,
      globalFreezeCooldown,
      enemies,
      floatingTexts,
      floatingTextIdCounter,
      isMuted,
    } = get();
    if (status !== 'wave_active') return;

    const stats = ABILITIES_STATS.globalFreeze;
    if (mana >= stats.manaCost && globalFreezeCooldown <= 0) {
      soundEngine.playFreeze(isMuted);

      let nextTextId = floatingTextIdCounter;
      const nextFloatingTexts = [...floatingTexts];
      enemies.forEach((e) => {
        nextFloatingTexts.push({
          id: `ft-${nextTextId++}`,
          text: 'STASIS',
          position: { x: e.position.x, y: e.position.y - 16 },
          color: 'text-sky-300',
          age: 0,
          duration: 0.9,
          kind: 'effect',
        });
      });

      set({
        mana: mana - stats.manaCost,
        globalFreezeCooldown: stats.cooldown,
        isGlobalFreezeActive: true,
        globalFreezeTimer: stats.duration,
        floatingTexts: nextFloatingTexts,
        floatingTextIdCounter: nextTextId,
      });
    }
  },

  // DRIVE GAME PHYSICS TICK
  updateGame: (deltaTime: number) => {
    const state = get();

    // Advance floating combat text animations even when wave just ended
    const agedFloatingTexts = state.floatingTexts
      .map((ft) => ({
        ...ft,
        age: ft.age + deltaTime,
        position: { x: ft.position.x, y: ft.position.y - 22 * deltaTime },
      }))
      .filter((ft) => ft.age < ft.duration);

    if (state.status !== 'wave_active') {
      if (agedFloatingTexts.length !== state.floatingTexts.length || state.waveBannerTimer > 0) {
        set({
          floatingTexts: agedFloatingTexts,
          waveBannerTimer: Math.max(0, state.waveBannerTimer - deltaTime),
        });
      }
      return;
    }

    // Step 1: Spirit energy, skill CD step
    const abilityChanges = processAbilities(state, deltaTime);
    const updatedMana = abilityChanges.mana;
    const { isGlobalFreezeActive } = abilityChanges;

    // Step 2: Spawning step
    const spawnChanges = processSpawning(state, deltaTime);
    const stateAfterSpawn = { ...state, ...spawnChanges };

    // Step 3: Enemy movement, tick elemental status damage
    const {
      activeEnemies,
      escapedCount,
      currencyEarned: enemyDeathCurrency,
      floatingTexts: textsAfterEnemies,
      floatingTextIdCounter: textIdAfterEnemies,
    } = processEnemies(
      stateAfterSpawn.enemies,
      deltaTime,
      isGlobalFreezeActive,
      agedFloatingTexts,
      state.floatingTextIdCounter
    );

    const nextLives = Math.max(0, state.lives - escapedCount);
    let nextCurrency = state.currency + enemyDeathCurrency;

    // Step 4: Fire defensive arrays
    const { updatedTowers, newProjectiles, projIdCounter } = processTowers(
      {
        ...state,
        towers: state.towers,
        projectiles: state.projectiles,
        projIdCounter: state.projIdCounter,
      },
      activeEnemies,
      deltaTime
    );

    // Step 5: Advance flying sword / spells projectiles
    const {
      finalProjectiles,
      currencyEarned: projectileHitCurrency,
      floatingTexts: finalFloatingTexts,
      floatingTextIdCounter: finalTextIdCounter,
    } = processProjectiles(
      newProjectiles,
      activeEnemies,
      deltaTime,
      textsAfterEnemies,
      textIdAfterEnemies,
      state.isMuted
    );

    nextCurrency += projectileHitCurrency;

    // Filter surviving enemies that haven't reached the sect boundaries
    const finalEnemies = activeEnemies.filter((e) => e.health > 0);

    // Step 6: Evaluate victory conditions
    let nextStatus: GameStatus = state.status;
    let nextWave = state.currentWave;

    if (nextLives <= 0) {
      nextStatus = 'game_over';
      const codex = `During the Mountain Gate Defense, the Orthodox Sect survived ${state.currentWave - 1} waves against the Demonic Path. The sect gate fell to the demonic tides.`;
      set({
        ...abilityChanges,
        status: nextStatus,
        lives: 0,
        enemies: finalEnemies,
        projectiles: finalProjectiles,
        floatingTexts: finalFloatingTexts,
        floatingTextIdCounter: finalTextIdCounter,
        currency: nextCurrency,
        codexEntry: codex,
        selectedGrid: null,
        selectedTower: null,
        mana: updatedMana,
      });
      return;
    }

    if (finalEnemies.length === 0 && spawnChanges.enemySpawnQueue.length === 0) {
      if (state.currentWave >= WAVES.length) {
        nextStatus = 'victory';
        const codex = `During the Mountain Gate Defense, the Orthodox Sect survived all ${WAVES.length} waves against the Demonic Path. The sect gate endured with ${nextLives} lives remaining.`;
        set({
          ...abilityChanges,
          status: nextStatus,
          lives: nextLives,
          enemies: finalEnemies,
          projectiles: finalProjectiles,
          floatingTexts: finalFloatingTexts,
          floatingTextIdCounter: finalTextIdCounter,
          currency: nextCurrency,
          codexEntry: codex,
          selectedGrid: null,
          selectedTower: null,
          mana: updatedMana,
        });
        return;
      } else {
        nextStatus = 'playing';
        nextWave = state.currentWave + 1;
        set({ selectedTower: null, selectedGrid: null });
      }
    }

    set({
      ...abilityChanges,
      ...spawnChanges,
      lives: nextLives,
      currency: nextCurrency,
      enemies: finalEnemies,
      projectiles: finalProjectiles,
      floatingTexts: finalFloatingTexts,
      floatingTextIdCounter: finalTextIdCounter,
      towers: updatedTowers,
      projIdCounter,
      status: nextStatus,
      currentWave: nextWave,
    });
  },
}));
