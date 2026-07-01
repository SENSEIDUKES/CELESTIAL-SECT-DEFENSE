import React from 'react';
import { useGame } from '../context/GameContext';
import { TOWER_STATS } from '../gameData';
import { TowerType, TargetPriority } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export const TowerPanel: React.FC = () => {
  const { selectedGrid, selectedTower, buildTower, upgradeTower, sellTower, currency, setTargetPriority } = useGame();

  return (
    <aside className="w-full p-2 flex flex-col z-20 max-h-60 overflow-hidden select-none relative min-h-[140px] justify-center">
      <AnimatePresence mode="wait">
        
        {/* Build Menu */}
        {!selectedTower && selectedGrid && (
          <motion.div
            key="build-menu"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex flex-col h-full"
          >
             <h2 className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 mb-2 px-1">Deploy Array</h2>
             <div className="flex overflow-x-auto hide-scrollbar space-x-2 pb-2 flex-1 items-center px-1 snap-x">
               {Object.values(TOWER_STATS).filter(stats => stats.isBase).map((stats, index) => {
                 const canAfford = currency >= stats.cost;
                 return (
                   <motion.div
                     key={stats.type}
                     whileHover={{ scale: canAfford ? 1.03 : 1 }}
                     whileTap={{ scale: canAfford ? 0.97 : 1 }}
                     onClick={() => selectedGrid && buildTower(stats.type as TowerType, selectedGrid)}
                     className={`flex-shrink-0 w-40 p-2 rounded-lg flex flex-col snap-start transition-colors ${selectedGrid ? 'cursor-pointer' : 'opacity-70'} ${canAfford ? 'bg-slate-800/80 border border-cyan-500/30 active:bg-cyan-900/40' : 'bg-slate-800/40 border border-slate-700/50'}`}
                   >
                     <div className="flex justify-between items-center mb-1">
                       <div className={`w-6 h-6 rounded flex items-center justify-center font-serif text-[10px] ${canAfford ? 'bg-cyan-900/60 border border-cyan-500 text-cyan-400' : 'bg-slate-700/40 border border-slate-500 text-slate-400'}`}>
                         {index + 1}
                       </div>
                       <span className="text-xs text-yellow-500 font-mono">{stats.cost}</span>
                     </div>
                     <span className={`text-[11px] font-semibold truncate mb-1 ${canAfford ? 'text-slate-200' : 'text-slate-500'}`}>{stats.name}</span>
                     <div className="text-[9px] text-slate-500 flex justify-between mt-auto">
                        <span>D: {stats.damage}</span>
                        <span>R: {stats.range}</span>
                     </div>
                   </motion.div>
                 );
               })}
             </div>
          </motion.div>
        )}

        {/* Selected Tower Menu */}
        {selectedTower && (
          <motion.div
            key="selected-tower"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex flex-col h-full w-full max-w-md mx-auto"
          >
            <div className="px-2 py-2 bg-cyan-950/30 border border-cyan-500/30 rounded-lg flex flex-col space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-[10px] font-bold uppercase text-cyan-400 leading-tight">Selected</h3>
                  <div className="text-sm font-bold text-white leading-tight">{selectedTower.name} <span className="text-cyan-300 text-xs ml-1">Lv {selectedTower.level}</span></div>
                </div>
                <div className="text-[10px] text-right flex flex-col">
                  <span className="text-slate-400">Dmg: <span className="text-white">{selectedTower.damage}</span></span>
                  <span className="text-slate-400">Rng: <span className="text-white">{selectedTower.range}m</span></span>
                </div>
              </div>
              
              {/* Targeting Priority Selector */}
              <div className="flex flex-col space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Targeting Priority</span>
                <div className="grid grid-cols-4 gap-1">
                  {(['First', 'Last', 'Strongest', 'Closest'] as TargetPriority[]).map((priority) => {
                    const isActive = selectedTower.targetPriority === priority;
                    return (
                      <motion.button
                        key={priority}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setTargetPriority(selectedTower.id, priority)}
                        className={`py-1 px-1 rounded text-[10px] font-semibold transition-all text-center border capitalize ${
                          isActive
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.2)]'
                            : 'bg-slate-900/60 border-slate-700/50 text-slate-400 hover:text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {priority}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
              
              <div className="flex space-x-2 mt-2">
                {selectedTower.upgrades && selectedTower.upgrades.length > 0 ? (
                  selectedTower.upgrades.map(upgradeType => {
                    const upgradeStats = TOWER_STATS[upgradeType];
                    if (!upgradeStats) return null;
                    const canAfford = currency >= upgradeStats.cost;
                    
                    return (
                      <motion.button
                        key={upgradeType}
                        whileHover={{ scale: canAfford ? 1.02 : 1 }}
                        whileTap={{ scale: canAfford ? 0.98 : 1 }}
                        onClick={() => upgradeTower(selectedTower.id, upgradeType as TowerType)}
                        disabled={!canAfford}
                        className={`flex-1 py-1 px-1 flex flex-col items-center justify-center rounded text-[10px] uppercase transition-colors font-bold tracking-wider leading-tight ${canAfford ? 'bg-cyan-600 active:bg-cyan-500 text-white shadow-[0_0_10px_rgba(8,145,178,0.4)]' : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'}`}
                      >
                        <span className="truncate w-full text-center">{upgradeStats.name}</span>
                        <span className="text-yellow-400">{upgradeStats.cost}</span>
                      </motion.button>
                    );
                  })
                ) : (
                  <div className="flex-1 py-2 bg-yellow-900/30 border border-yellow-500/30 text-yellow-500 text-center rounded text-[11px] uppercase font-bold tracking-wider flex items-center justify-center">
                    Max Rank
                  </div>
                )}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => sellTower(selectedTower.id)}
                  className="w-16 py-2 flex-shrink-0 rounded text-[11px] uppercase transition-colors font-bold tracking-wider bg-red-950/60 active:bg-red-800/80 text-red-400 border border-red-900/50"
                >
                  Sell
                  <div className="text-[9px] font-mono">+{Math.floor(selectedTower.totalValue * 0.65)}</div>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
        
        {!selectedTower && !selectedGrid && (
          <motion.div
            key="empty-prompt"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="py-6 text-[10px] text-slate-500 text-center uppercase tracking-widest flex flex-col items-center justify-center"
          >
             <span className="mb-1">Select a grid cell to deploy</span>
             <span>Or tap an array to manage</span>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
};
