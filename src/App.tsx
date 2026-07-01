/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameMap } from './components/GameMap';
import { HUD } from './components/HUD';
import { TowerPanel } from './components/TowerPanel';
import { GameProvider } from './context/GameContext';

export default function App() {
  return (
    <GameProvider>
      <div className="w-full h-screen bg-[#050505] text-slate-200 font-sans flex flex-col overflow-hidden relative">
        {/* Background Atmosphere */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-900/20 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-red-900/10 rounded-full blur-[120px]"></div>
        </div>

        <HUD />

        <main className="flex-1 relative flex flex-col z-10 overflow-hidden pointer-events-none">
          <div className="flex-1 relative z-0 overflow-hidden pointer-events-auto flex items-center justify-center">
             <GameMap />
          </div>
          <div className="w-full pointer-events-auto bg-slate-900/90 backdrop-blur-md border-t border-cyan-900/30 flex-shrink-0 z-20">
            <TowerPanel />
          </div>
        </main>

        <footer className="h-6 shrink-0 bg-black/80 backdrop-blur-md border-t border-slate-800 flex items-center justify-between px-2 text-[8px] sm:text-[10px] text-slate-500 z-10 relative pointer-events-auto">
          <div className="flex space-x-2 sm:space-x-4">
            <span>SES_ID: DX-452-9</span>
            <span className="hidden sm:inline">WORLD_FORK: PRIME_ORTHODOX</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="uppercase tracking-tighter truncate max-w-[120px] sm:max-w-none">Cultivation Network Stable</span>
          </div>
        </footer>
      </div>
    </GameProvider>
  );
}

