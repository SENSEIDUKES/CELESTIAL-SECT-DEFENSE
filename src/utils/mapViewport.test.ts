import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMapViewportLayout, isWorldPosOnPath } from './mapViewport';
import { useGameStore } from '../store/useGameStore';

test('calculateMapViewportLayout scales full-width on mobile portrait viewports', () => {
  // Simulates iPhone portrait iframe space after compact HUD & dock (390px wide x 375px available height)
  const layout = calculateMapViewportLayout(390, 375, 1, null, false);

  assert.equal(layout.isMobileViewport, true);
  // Available width is 390 - 4 = 386 -> scale = 386 / 800 = 0.4825
  assert.equal(layout.scaledWidth, 386);
  assert.equal(layout.scaledHeight, 290);
  assert.equal(layout.verticalShiftPx, 0);
});

test('calculateMapViewportLayout shifts map upward when mobile drawer opens over lower tiles', () => {
  const layout = calculateMapViewportLayout(390, 340, 1, 520, true);
  assert.equal(layout.isMobileViewport, true);
  assert.ok(layout.verticalShiftPx < 0, 'Expected negative vertical shift when lower tile is selected');
});

test('isWorldPosOnPath detects intermediate path segments as well as corner nodes', () => {
  // (0, 2) -> (3, 2) means tile (2, 2) at center (100, 100) is on the enemy path
  assert.equal(isWorldPosOnPath({ x: 100, y: 100 }), true);
  // Tile (1, 1) at center (60, 60) is off-path grass/scenery
  assert.equal(isWorldPosOnPath({ x: 60, y: 60 }), false);
});

test('useGameStore selectGrid selects valid buildable tiles and rejects path segments', () => {
  const store = useGameStore.getState();
  store.startGame();

  assert.equal(useGameStore.getState().showTitleScreen, false);

  // Attempt to select an intermediate path tile (2, 2) -> world (100, 100)
  useGameStore.getState().selectGrid({ x: 100, y: 100 });
  assert.equal(useGameStore.getState().selectedGrid, null);

  // Select a valid off-path tile (1, 1) -> world (60, 60)
  useGameStore.getState().selectGrid({ x: 65, y: 65 });
  assert.deepEqual(useGameStore.getState().selectedGrid, { x: 60, y: 60 });

  // Clear selection closes the drawer state
  useGameStore.getState().clearSelection();
  assert.equal(useGameStore.getState().selectedGrid, null);
});

test('useGameStore spawns floating combat text on Heavenly Tribulation and toggles Codex/Mute', () => {
  const store = useGameStore.getState();
  store.startGame();
  store.startWave();

  // Advance game 0.1s so first enemy spawns
  useGameStore.getState().updateGame(0.1);
  assert.ok(useGameStore.getState().enemies.length > 0, 'Expected at least 1 spawned enemy');

  // Cast Heavenly Tribulation (costs 40 mana, initial mana is 50)
  useGameStore.getState().castLightningStrike();
  assert.ok(
    useGameStore.getState().floatingTexts.length > 0,
    'Expected floating damage and reward popups after Heavenly Tribulation'
  );

  // Toggle Codex and Mute controls
  useGameStore.getState().setCodexOpen(true);
  assert.equal(useGameStore.getState().isCodexOpen, true);
  useGameStore.getState().setCodexOpen(false);

  const initialMute = useGameStore.getState().isMuted;
  useGameStore.getState().toggleMute();
  assert.equal(useGameStore.getState().isMuted, !initialMute);
});
