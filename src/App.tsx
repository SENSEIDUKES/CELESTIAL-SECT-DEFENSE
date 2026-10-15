/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameMap } from './components/GameMap';
import { HUD } from './components/HUD';
import { TowerPanel } from './components/TowerPanel';
import { SectCodexModal } from './components/SectCodexModal';
import { TitleScreenOverlay } from './components/TitleScreenOverlay';
import { GameProvider } from './context/GameContext';

export default function App() {
  return (
    <GameProvider>
      <div className="w-full h-[100dvh] bg-[#050a09] text-slate-200 font-sans flex flex-col overflow-hidden relative">
        {/* Ink-Wash Jade & Gold Atmosphere */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[360px] sm:w-[520px] h-[360px] sm:h-[520px] bg-emerald-900/15 rounded-full blur-[110px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[360px] sm:w-[520px] h-[360px] sm:h-[520px] bg-amber-900/10 rounded-full blur-[110px]" />
        </div>

        <HUD />

        <main className="flex-1 relative flex flex-col z-10 overflow-hidden">
          <div className="flex-1 relative z-0 overflow-hidden flex items-center justify-center">
            <GameMap />
          </div>
          <TowerPanel />
        </main>

        <TitleScreenOverlay />
        <SectCodexModal />
      </div>
    </GameProvider>
  );
}
