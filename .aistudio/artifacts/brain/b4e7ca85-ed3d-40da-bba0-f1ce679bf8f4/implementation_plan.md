# Mountain Gate — Xianxia Tactical Defense UI & Game Polish Upgrade

Transform **Mountain Gate** from a prototype geometric layout into an authentic, atmospheric 2D Xianxia tactical tower defense game while preserving 100% of your core cultivation mechanics, upgrade trees, elemental effects, and mobile-first ergonomics.

## User Review & Critical Decisions

> [!IMPORTANT]
> Your design preferences from our review have been locked in as the foundation of this upgrade:

- **Confirmed Art Direction — Jade & Gold Xianxia**: Deep ink-wash slate canvas (`#070b0e`), carved celestial jade surfaces (`#10b981` / `#059669`), burnished imperial gold trim (`#f59e0b` / `#fbbf24`), and cinnabar crimson threat accents (`#e11d48`).
- **Confirmed Battlefield Graphics — Custom SVG Sprites, Terrain Art & Animated Runes**: Replace basic CSS dots and squares with bespoke, multi-layered SVG artwork for all 5 Cultivator Tower archetypes (and their evolved forms), all 6 Demonic Tide enemy classes, elemental projectiles, flagstone spirit-vein paths, and the towering Sect Mountain Gate.
- **Confirmed Gameplay UI Features — Combat Juice + Title Screen & Sect Codex**:
  - **Combat Juice Engine**: Floating damage numbers (`-30`, `CRIT`, `BURN`), impact hit-flashes, spirit stone pickup popups (`+10`), and a zero-dependency Web Audio API synthesized sound engine (with a quick Mute toggle in the HUD).
  - **Title Screen & Sect Codex Modal**: An atmospheric arrival screen and an accessible in-game **Sect Codex** cataloging all Orthodox Sect Arrays (with upgrade trees) and Demonic Path invaders.
- **Mobile-First & Viewport Integrity (Recommended Default)**: Preserve the responsive 800×600 tactical board scaler and 15% sticky height cap on mobile (`min-h-[44px]` touch hitboxes), while giving desktop players a framed sacred altar command deck.

---

## 1. Overview & Core Concept

- **What It Does**: Elevates the entire visual, auditory, and tactile presentation of **Mountain Gate** so every wave feels like defending a sacred martial peak against a demonic invasion.
- **Target Audience / Persona**: Strategy and tower-defense players on both mobile touchscreens and desktop browsers who expect crisp visual silhouettes, immediate combat feedback, and rich worldbuilding.
- **Key Value**: Bridges the gap between a functional state-machine prototype and a playable indie game—players can visually distinguish a *Flying Sword Array* from a *Grand Elder* at a glance, feel the impact of *Heavenly Tribulation*, and study unit lore and upgrade paths in the Sect Codex.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Title Screen Sanctuary & Codex Inspection**:
   - When launching the game (or clicking the Sect Emblem), players can view the **Mountain Gate Sanctuary** overlay or jump straight into battle.
   - At any time before or during combat, players can open the **Sect Codex** modal to inspect two tabs: **Orthodox Arrays** (base stats, elemental effects, and branching upgrade paths) and **Demonic Bestiary** (health, speed, rewards, and threat traits).
2. **Tactical HUD & Wave Command**:
   - The top command bar presents the Sect Title, three core vitals (**Spirit Stones**, **Spiritual Energy / Qi**, and **Gate Integrity** with a live jade-to-crimson bar), audio mute toggle, Codex trigger, and the primary wave action button (`Start Defense` / `Summon Wave`).
   - A compact secondary bar houses the two Sect Abilities (**Heavenly Tribulation** and **Time Stasis**) with live radial/linear cooldown sweeps and spiritual energy costs.
3. **Battlefield Deployment & Array Management**:
   - Clicking/tapping an open terrain tile highlights it with an animated octagonal Bagua placement seal and slides up the **Deploy Spiritual Array** drawer showing custom SVG unit emblems, costs, and stats.
   - Clicking/tapping an active tower displays its translucent jade range ring and opens the **Cultivation Array Inspector**, allowing one-tap targeting priority changes (`First`, `Last`, `Strongest`, `Closest`), branching ascension upgrades with stat delta previews (`+20 DMG · +10 RNG`), or array dismantling (`Sell`).
4. **Visceral Combat Loop**:
   - As towers fire custom SVG flying swords, talismanic lightning beams, frost crystals, and elder yin-yang orbs, enemies flash white on impact, emit floating damage numerals, and release golden spirit stone popups (`+25`) when vanquished.

### Visual Identity & Theme
- **Aesthetic Direction**: **Jade & Gold Xianxia**—inspired by classical Chinese ink-wash landscapes, carved jade talismans, and brass astrolabes.
- **Color Palette & 60-30-10 Distribution**:
  - **60% Dominant Ink-Wash Canvas**: Deep Mountain Slate (`#060a0e`) and Mist Obsidian (`#0c131a`) on the battlefield to ensure glowing projectiles and sprites pop with high contrast.
  - **30% Structural Jade & Dark Stone Panels**: Carved Dark Jade (`#0f1d1d` to `#112222`) with subtle brass/jade hairline borders (`rgba(245, 158, 11, 0.22)` and `rgba(16, 185, 129, 0.28)`).
  - **10% Focal Imperial Gold & Elemental Accents**: Burnished Gold (`#f59e0b`) for Spirit Stones and primary CTAs, Celestial Jade (`#10b981`) for sect integrity, Azure Qi (`#38bdf8`) for spiritual energy, and Cinnabar Red (`#f43f5e`) for demonic waves.
- **Typography & Hierarchy**:
  - **Display / Headers**: `Cinzel` (loaded via Google Fonts) for authoritative, carved-stone sect headers, wave announcements, and victory decrees.
  - **UI & Body Prose**: `Plus Jakarta Sans` for crisp, high-legibility descriptions and mobile controls.
  - **Telemetry & Combat Numerals**: `JetBrains Mono` with `tabular-nums` for Spirit Stones, Qi counters, cooldown timers, and floating damage popups.
- **Custom SVG Sprite & Terrain System**:
  - **Terrain & Path**: Ancient mountain flagstone tiles along the demonic path with glowing spirit-vein conduits; stylized ink-wash pine trees, jagged mist peaks, bamboo groves, and stone shrines on buildable tiles; and an ornate multi-tiered **Mountain Gate Archway (Paifang)** at the final waypoint with a live energy barrier.
  - **5 Tower Visual Archetypes**:
    - *Disciple (`disciple`)*: Robed cultivator figure seated on a lotus meditation dais with an orbiting elemental Qi halo (Cyan for Outer, Crimson flame for Inner Fire, Flowing Azure for Water Arts).
    - *Sword Formation (`swords`)*: Octagonal Bagua sword altar surrounded by detailed orbiting spirit blades that spin faster as they ascend to *Flying Sword Array* or *Thousand Swords*.
    - *Frost Array (`frost`)*: Six-pointed crystalline ice lotus etching a rotating geometric frost matrix on the ground.
    - *Thunder Talisman (`talisman`)*: Floating vermilion-inscribed golden paper talisman crackling with arc lightning pillars.
    - *Sect Elder (`elder`)*: Revolving gilded Taiji (Yin-Yang) grand formation platform with levitating celestial rings.
  - **6 Enemy Visual Archetypes**:
    - Distinct SVG silhouettes with directional orientation: *Tier 1 Imp*, horned *Demonic Scout*, cloaked *Rogue Cultivator*, heavy *Armored Disciple* with iron plates, lunging *Beast Tide Wolf*, and an imposing horned *Demonic General* boss wreathed in purple demonic qi.

### Interactive Feedback & Motion
- **Routine Feedback ($\le 200\text{ms}$)**: All buttons, targeting tabs, and drawer transitions use compositor-friendly `transform` and `opacity` with `cubic-bezier(0.16, 1, 0.3, 1)` settling curves.
- **Wave Banner Announcement**: Non-blocking cinematic banner (`Wave 03 · Beast Tide Approaches`) that glides across the top of the battlefield when a wave begins.
- **Web Audio API Synthesizer**: Pure procedural sound effects (no external audio files that could fail to load) for spirit sword slashes, talisman thunderclaps, ice crystallization, tower deployment chimes, upgrade gongs, and enemy defeat ticks.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Custom Parametric SVG Sprites over Static Raster Images**
  - *Chosen Approach*: Build a dedicated SVG sprite and battlefield rendering library (`SpriteAssets`) driven by the existing `visualType`, `type`, `level`, and `shape` properties.
  - *Why*: SVG sprites scale with zero pixelation at any mobile zoom level, support dynamic elemental coloring and attack animations (`isAttacking`, rotating sword rings, pulsing runes), and guarantee zero broken images or network loading delays.
  - *Alternatives Considered*: Static AI raster images—passed over because rectangular photo cards look out of place on a top-down grid board and cannot dynamically rotate individual swords or animate elemental auras.
- **Decision 2: Ephemeral Combat Juice Layer (Floating Text & Hit Sparks)**
  - *Chosen Approach*: Track lightweight floating combat texts (`FloatingTextData`) and impact sparks inside the Zustand store tick with a short 0.75-second lifespan.
  - *Why*: Gives immediate visceral confirmation of damage, burn ticks, and spirit stone rewards without cluttering the screen or slowing down the 60fps requestAnimationFrame loop.
- **Decision 3: Procedural Web Audio Sound Engine with Mute Persistence**
  - *Chosen Approach*: Implement a self-contained Web Audio synthesizer (`soundEngine`) triggered by game actions (build, upgrade, sell, cast ability, wave start, hit/kill) with a mute button in the HUD.
  - *Why*: Audio feedback makes a tower defense game feel alive and tactile immediately, while Web Audio oscillators require zero external MP3 dependencies.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         App Shell (Jade & Gold Theme)                     │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │ HUD (Top Command Bar + Sect Abilities Strip + Audio & Codex Triggers)│  │
│  └──────────────────┬──────────────────────────────────┬───────────────┘  │
│                     │                                  │                  │
│                     ▼                                  ▼                  │
│  ┌──────────────────────────────────────┐   ┌──────────────────────────┐  │
│  │        GameMap (800x600 Board)       │   │  Modals & Overlays       │  │
│  │  ├─ Scenery & Spirit-Vein Path (SVG) │   │  ├─ TitleScreenOverlay   │  │
│  │  ├─ Mountain Gate Paifang Landmark   │   │  ├─ SectCodexModal       │  │
│  │  ├─ Bagua Grid Selection Cursor      │   │  ├─ WaveBannerToast      │  │
│  │  ├─ Tower Sprites (5 SVG Archetypes) │   │  └─ Victory/Defeat Decree│  │
│  │  ├─ Enemy Sprites (6 SVG Classes)    │   └──────────────────────────┘  │
│  │  ├─ Projectiles & Elemental Trails   │                                 │
│  │  └─ CombatJuiceLayer (Damage/Gold)   │                                 │
│  └──────────────────┬───────────────────┘                                 │
│                     │                                                     │
│                     ▼                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │ TowerPanel (Persistent Tactical Dock + Slide-Up Build/Upgrade Sheet)│  │
│  └─────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │
                                      ▼
┌───────────────────────────────────────────────────────────────────────────┐
│               Zustand Game Store (useGameStore) + Web Audio SFX           │
│  ├─ Core Loop: processAbilities -> processSpawning -> processEnemies      │
│  ├─ Combat Loop: processTowers -> processProjectiles -> processFloatingText│
│  └─ Audio Triggers: playBuildSfx, playAttackSfx, playAbilitySfx, etc.     │
└───────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State Enhancements
- **`FloatingTextData` (New State Entity)**:
  - `{ id: string, text: string, position: Position, color: string, createdAt: number, kind: 'damage' | 'reward' | 'effect' }`
  - Automatically spawned when projectiles deal damage, when Burn ticks, when enemies drop Spirit Stones (`+10`), or when global abilities strike. Cleaned up automatically after `750ms`.
- **Audio & UI State**:
  - `isMuted: boolean` and `toggleMute: () => void` for instant audio control.
  - `isCodexOpen: boolean` and `setCodexOpen: (open: boolean) => void` to view the Sect Codex at any point without losing game state.
  - `showTitleScreen: boolean` and `dismissTitleScreen: () => void` so players can admire the title sanctuary on launch and re-open it if desired, while automated tests and `startGame` transitions work seamlessly.

### Interactive Component & State Mapping
- **HUD Controls**:
  - `Start Defense` / `Next Wave`: Triggers `startGame()` or `startWave()`, plays the wave war-horn chime, and displays the wave announcement banner.
  - `Heavenly Tribulation` & `Time Stasis`: Triggers `castLightningStrike()` / `castGlobalFreeze()`, renders full-board lightning bolts or glacial frost runes, spawns mass floating damage numerals, and plays thunder/freeze SFX.
  - `Codex` & `Mute` Buttons: Toggle the Sect Codex modal and Web Audio synthesizer state with 44×44px mobile-friendly hit targets.
- **GameMap & Bagua Tile Selection**:
  - Tapping/clicking any non-path tile renders a rotating gold/jade Bagua selection reticle and opens the `TowerPanel` build sheet.
  - Tapping/clicking an existing cultivator tower highlights its circular spiritual range and opens the upgrade/priority inspector.
- **TowerPanel (Build & Cultivation Drawer)**:
  - **Build Mode**: Displays the 5 base towers with custom SVG mini-emblems, hotkey badges (`1`–`5`), Spirit Stone costs, and `DMG / RNG / SPD` metrics.
  - **Manage Mode**: Provides 4-way target priority selector (`First`, `Last`, `Strongest`, `Closest`), branching ascension buttons showing stat improvements, and a `Sell` button returning 65% Spirit Stones.
- **Verification & Testing**:
  - Maintain and expand unit tests for viewport calculation and game store mechanics, and verify the entire project via `npm run verify` (`clean`, `lint`, `test`, and `build`).
