# Sect Mountain Defense

An elegant, Taoist-themed tower defense game where you deploy spiritual arrays, cultivation disciples, and elder guardians to defend the mountain gate from demonic incursions.

Built with **React**, **Vite**, **Tailwind CSS**, and **motion/react** (formerly `framer-motion`), this codebase has been refactored for extreme scalability, clear state isolation, and seamless future updates.

---

## 🛠️ Architecture & Scalability Guide

To ensure future expansion goes smoothly, the application uses a strict decoupled design:

### 1. Unified Game Store (`src/store/useGameStore.ts`)
- **Pure Functional Core**: The tick-by-tick physics, spawning logic, range checking, projectile trajectory calculation, and damage updates are broken down into isolated, pure pure-state processor functions.
- **No Global Leakage**: All internal states (e.g., spawn timers, unit IDs, spawning queues) are encapsulated inside the state-store itself instead of global or module-level `let` variables.
- **Dynamic Configuration Bindings**: Towers and projectiles dynamically read properties (like `visualType`, `projectileType`, and custom Tailwind configurations) from `src/gameData.ts` instead of hardcoding specific conditional names or elements inside the component.

### 2. React Context layer (`src/context/GameContext.tsx`)
- Provides a clean dependency-injection wrapper (`GameProvider` and `useGame`) around the Zustand store.
- Enables safe component mocking, testing, and easy integration of global middleware or multi-user state synchronization.

### 3. Dynamic Visual Systems (`src/components/Tower.tsx` & `src/components/Projectile.tsx`)
- Visual representations are entirely metadata-driven.
- Adding a new tower archetype is as simple as defining a new `visualType` and setting up its static parameters in `src/gameData.ts`. No modifications to the rendering engine or core physics are required.

---

## 🚀 How to Add New Content

### To Add a New Defensive Array (Tower)
1. Open `src/types.ts` and add a new visual type if necessary (e.g., `TowerVisualType` or `ProjectileVisualType`).
2. Add the tower specification to `TOWER_STATS` in `src/gameData.ts`:
   ```typescript
   MyNewArray: {
     type: 'MyNewArray',
     name: 'Divine Shield Formation',
     cost: 150,
     range: 160,
     damage: 25,
     attackSpeed: 1.2,
     color: 'border-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.3)]',
     description: 'Deals radiant damage and grants local spiritual buffs.',
     visualType: 'disciple', // Or define a custom visual archetype
     projectileType: 'orb',
     innerColor: 'bg-yellow-400',
     isBase: true, // Set to true to make it deployable from the Tower Panel
     upgrades: ['MyNewArrayUpgraded'],
   }
   ```
3. That's it! The `TowerPanel` will automatically list the new tower, and the engine will handle range validation, targets, attack speeds, and projectile propulsion seamlessly.

### To Add a New Enemy Archetype
1. Open `src/gameData.ts` and append your custom enemy characteristics inside `ENEMY_STATS`.
2. Configure its `color`, `radius`, and `shape` (such as `circle`, `scout`, or `boss`).
3. Add it to any wave definition inside the `WAVES` list (e.g., `WAVES[1].enemies`).

---

## 🏃‍♂️ Development and Build

Verify build and types with:
```bash
npm run lint
npm run build
```
