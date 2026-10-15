export interface Position {
  x: number;
  y: number;
}

export type TowerType =
  | 'OuterDisciple'
  | 'InnerFireDisciple'
  | 'WaterArtsDisciple'
  | 'SwordFormation'
  | 'FlyingSwordArray'
  | 'ThousandSwords'
  | 'FrostArray'
  | 'GlacialDomain'
  | 'AbsoluteZero'
  | 'ThunderTalisman'
  | 'HeavenlyTribulation'
  | 'SectElder'
  | 'GrandElder'
  | 'Patriarch';

export type TargetPriority = 'First' | 'Last' | 'Strongest' | 'Closest';

export interface StatusEffectData {
  type: 'Slow' | 'Burn' | 'Stun';
  duration: number; // in seconds
  value: number;
}

export interface StatusEffect extends StatusEffectData {
  tickTimer: number;
}

export type TowerVisualType = 'disciple' | 'swords' | 'frost' | 'talisman' | 'elder';
export type ProjectileVisualType = 'bullet' | 'sword' | 'diamond' | 'beam' | 'orb';

export interface TowerStats {
  type: TowerType;
  name: string;
  cost: number;
  range: number;
  damage: number;
  attackSpeed: number; // Attacks per second
  color: string;
  description: string;
  upgrades?: TowerType[];
  effects?: StatusEffectData[];

  // Configuration-driven visual elements
  visualType: TowerVisualType;
  projectileType: ProjectileVisualType;
  innerColor: string;
  isBase?: boolean;
}

export interface TowerData extends TowerStats {
  id: string;
  position: Position;
  level: number;
  totalValue: number;
  lastAttackTime: number;
  targetPriority: TargetPriority;
}

export type EnemyType =
  | 'Tier1Enemy'
  | 'DemonicScout'
  | 'RogueCultivator'
  | 'ArmoredDisciple'
  | 'BeastTideWolf'
  | 'DemonicGeneral';

export type EnemyVisualShape = 'circle' | 'scout' | 'boss';

export interface EnemyStats {
  type: EnemyType;
  name: string;
  health: number;
  speed: number;
  reward: number;
  color: string;
  radius: number;
  description?: string;

  // Configuration-driven visual elements
  shape: EnemyVisualShape;
}

export interface EnemyData extends EnemyStats {
  id: string;
  position: Position;
  pathIndex: number;
  maxHealth: number;
  effects: StatusEffect[];
  hitFlashTimer?: number;
}

export interface ProjectileData {
  id: string;
  position: Position;
  targetId: string;
  damage: number;
  speed: number;
  color: string;
  sourceType?: TowerType;
  projectileType?: ProjectileVisualType;
  angle?: number;
  effects?: StatusEffectData[];
}

export interface FloatingTextData {
  id: string;
  text: string;
  position: Position;
  color: string;
  age: number;
  duration: number;
  kind: 'damage' | 'reward' | 'effect';
}

export interface Wave {
  id: number;
  title?: string;
  enemies: { type: EnemyType; count: number; interval: number }[];
}

export type GameStatus = 'idle' | 'playing' | 'wave_active' | 'victory' | 'game_over';

export interface MapTile {
  x: number;
  y: number;
  type: string;
  isPath: boolean;
  seed: number;
}

export interface SpawnQueueItem {
  type: EnemyType;
  delay: number;
}

export interface GameState {
  status: GameStatus;
  lives: number;
  currency: number;
  mana: number;
  maxMana: number;
  currentWave: number;
  towers: TowerData[];
  enemies: EnemyData[];
  projectiles: ProjectileData[];
  floatingTexts: FloatingTextData[];
  selectedTower: TowerData | null;
  selectedGrid: Position | null;
  codexEntry?: string;

  // UI & Audio state
  isMuted: boolean;
  isCodexOpen: boolean;
  showTitleScreen: boolean;
  waveBannerTimer: number;

  // Abilities
  lightningStrikeCooldown: number;
  globalFreezeCooldown: number;
  isGlobalFreezeActive: boolean;
  globalFreezeTimer: number;

  // Store internal counters & spawning queue
  enemySpawnQueue: SpawnQueueItem[];
  spawnTimer: number;
  enemyIdCounter: number;
  projIdCounter: number;
  towerIdCounter: number;
  floatingTextIdCounter: number;

  // Placeholder for future hooks
  sectId?: string;
  factionId?: string;
  worldId?: string;
  forkId?: string;
  sectKey?: string;
  warSeasonId?: string;
  battleResult?: string;
}
