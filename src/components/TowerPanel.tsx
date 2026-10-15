import React from 'react';
import { useGame } from '../context/GameContext';
import { TOWER_STATS, WAVES } from '../gameData';
import { TowerType, TargetPriority } from '../types';
import { TowerSpriteSvg } from './SpriteAssets';
import { motion, AnimatePresence } from 'motion/react';
import { X, Crosshair, ArrowUpCircle, Trash2, Compass, Swords, Play } from 'lucide-react';

export const TowerPanel: React.FC = () => {
  const {
    selectedGrid,
    selectedTower,
    buildTower,
    upgradeTower,
    sellTower,
    currency,
    setTargetPriority,
    clearSelection,
    status,
    currentWave,
    startGame,
    startWave,
  } = useGame();

  const isOpen = Boolean(selectedGrid || selectedTower);
  const baseTowers = Object.values(TOWER_STATS).filter((stats) => stats.isBase);
  const waveNumber = Math.min(currentWave, WAVES.length).toString().padStart(2, '0');

  return (
    <>
      {/* Persistent Tactical Dock Bar (Houses thumb-reachable Start Wave CTA + instructions) */}
      <div className="w-full h-12 sm:h-13 bg-[#060d0c]/95 border-t border-amber-500/25 px-3 sm:px-5 flex items-center justify-between gap-2 text-xs text-slate-400 select-none z-10 shrink-0 pb-safe">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate text-[11px] sm:text-xs text-slate-300">
            Tap any tile to deploy · Tap a tower to upgrade
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-3 text-[11px] text-slate-400 font-mono tabular-nums">
            {baseTowers.map((t) => (
              <span key={t.type} className="whitespace-nowrap">
                {t.name}: <strong className="text-amber-300">{t.cost}</strong>
              </span>
            ))}
          </div>

          {status === 'idle' && (
            <button
              type="button"
              onClick={startGame}
              className="min-h-[36px] px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 font-serif font-bold text-xs flex items-center gap-1.5 shadow-[0_0_16px_rgba(245,158,11,0.35)] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span>Start Game</span>
            </button>
          )}

          {status === 'playing' && (
            <button
              type="button"
              onClick={startWave}
              className="min-h-[36px] px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 font-serif font-bold text-xs flex items-center gap-1.5 shadow-[0_0_16px_rgba(245,158,11,0.35)] cursor-pointer whitespace-nowrap"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Summon Wave {waveNumber}</span>
            </button>
          )}

          {status === 'wave_active' && (
            <span className="px-3 py-1 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-200 font-mono text-[11px] font-semibold whitespace-nowrap">
              Wave {waveNumber} Active
            </span>
          )}
        </div>
      </div>

      {/* Interactive Bottom Drawer Overlay when a Grid Tile or Tower is Selected */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            key={selectedTower ? `tower-${selectedTower.id}` : 'build-drawer'}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-0 inset-x-0 z-30 bg-[#071210]/96 backdrop-blur-xl border-t border-amber-400/40 shadow-[0_-14px_36px_rgba(0,0,0,0.85)] px-3 pt-2.5 pb-3 sm:px-6 sm:py-3.5 select-none pointer-events-auto pb-safe"
          >
            <div className="max-w-5xl mx-auto">
              {/* Build Menu */}
              {!selectedTower && selectedGrid && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-serif font-bold tracking-wide text-amber-200">
                        Deploy Spiritual Array
                      </span>
                      <span className="text-[11px] text-emerald-400/80 font-mono tabular-nums">
                        · Sanctuary Tile ({Math.floor(selectedGrid.x / 40)},{' '}
                        {Math.floor(selectedGrid.y / 40)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={clearSelection}
                      aria-label="Close deploy menu"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-emerald-950/80 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex overflow-x-auto hide-scrollbar gap-2.5 pb-1 snap-x">
                    {baseTowers.map((stats, index) => {
                      const canAfford = currency >= stats.cost;
                      return (
                        <button
                          key={stats.type}
                          type="button"
                          onClick={() => buildTower(stats.type as TowerType, selectedGrid)}
                          disabled={!canAfford}
                          className={`flex-shrink-0 w-40 sm:w-48 p-2.5 rounded-xl flex items-center gap-2.5 text-left snap-start transition-all cursor-pointer ${
                            canAfford
                              ? 'bg-[#0c1d1a] hover:bg-[#122925] active:scale-[0.98] border border-emerald-500/45 shadow-md'
                              : 'bg-[#091311]/60 border border-slate-800/80 opacity-50 cursor-not-allowed'
                          }`}
                        >
                          <div className="relative w-10 h-10 rounded-lg bg-[#060e0d] border border-emerald-800/60 flex items-center justify-center shrink-0">
                            <TowerSpriteSvg
                              type={stats.type}
                              visualType={stats.visualType}
                              size={34}
                            />
                            <span className="absolute -top-1 -left-1 w-4 h-4 rounded bg-slate-950 border border-emerald-600/60 text-[9px] font-mono font-bold text-emerald-300 flex items-center justify-center">
                              {index + 1}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1 flex flex-col">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`text-xs font-serif font-bold truncate ${
                                  canAfford ? 'text-amber-100' : 'text-slate-400'
                                }`}
                              >
                                {stats.name}
                              </span>
                            </div>
                            <span className="text-xs font-mono font-bold tabular-nums text-amber-400 mt-0.5">
                              {stats.cost} Stones
                            </span>
                            <div className="text-[10px] text-slate-400 font-mono tabular-nums flex items-center gap-1.5 mt-0.5">
                              <span>DMG {stats.damage}</span>
                              <span>·</span>
                              <span>RNG {stats.range}</span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selected Tower Management Menu */}
              {selectedTower && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#0c1d1a] border border-amber-400/40 flex items-center justify-center shrink-0">
                        <TowerSpriteSvg
                          type={selectedTower.type}
                          visualType={selectedTower.visualType}
                          size={30}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm sm:text-base font-serif font-bold text-amber-100 truncate">
                            {selectedTower.name}
                          </h3>
                          <span className="text-xs font-mono font-semibold text-emerald-300 whitespace-nowrap">
                            · Rank {selectedTower.level}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-slate-300 whitespace-nowrap">
                          <span>DMG {selectedTower.damage}</span>
                          <span className="mx-1.5 text-slate-600">·</span>
                          <span>RNG {selectedTower.range}m</span>
                          <span className="mx-1.5 text-slate-600">·</span>
                          <span>SPD {selectedTower.attackSpeed}/s</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={clearSelection}
                      aria-label="Close tower menu"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-emerald-950/80 transition-colors shrink-0 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    {/* Targeting Priority Segmented Control */}
                    <div className="flex items-center gap-1.5">
                      <Crosshair className="w-3.5 h-3.5 text-emerald-400 shrink-0 hidden sm:inline" />
                      <div className="grid grid-cols-4 gap-1 w-full sm:w-auto bg-[#050b0a] p-1 rounded-lg border border-emerald-900/70">
                        {(['First', 'Last', 'Strongest', 'Closest'] as TargetPriority[]).map(
                          (priority) => {
                            const isActive = selectedTower.targetPriority === priority;
                            return (
                              <button
                                key={priority}
                                type="button"
                                onClick={() => setTargetPriority(selectedTower.id, priority)}
                                className={`min-h-[32px] px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                  isActive
                                    ? 'bg-emerald-800/50 border border-amber-400/60 text-amber-200 font-semibold'
                                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                                }`}
                              >
                                {priority}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    {/* Upgrades & Sell Actions */}
                    <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                      {selectedTower.upgrades && selectedTower.upgrades.length > 0 ? (
                        selectedTower.upgrades.map((upgradeType) => {
                          const upgradeStats = TOWER_STATS[upgradeType];
                          if (!upgradeStats) return null;
                          const canAfford = currency >= upgradeStats.cost;
                          const dmgDelta = upgradeStats.damage - selectedTower.damage;

                          return (
                            <button
                              key={upgradeType}
                              type="button"
                              onClick={() =>
                                upgradeTower(selectedTower.id, upgradeType as TowerType)
                              }
                              disabled={!canAfford}
                              className={`flex-1 sm:flex-initial min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between sm:justify-center gap-2 transition-all cursor-pointer ${
                                canAfford
                                  ? 'bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 hover:to-teal-600 border border-amber-400/50 active:scale-[0.98] text-white shadow-sm'
                                  : 'bg-[#091412] text-slate-500 border border-slate-800 cursor-not-allowed'
                              }`}
                            >
                              <span className="flex items-center gap-1.5 truncate">
                                <ArrowUpCircle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                                <span className="font-serif truncate">{upgradeStats.name}</span>
                                {dmgDelta > 0 && (
                                  <span className="hidden md:inline text-[10px] font-mono text-emerald-200">
                                    (+{dmgDelta} DMG)
                                  </span>
                                )}
                              </span>
                              <span className="font-mono tabular-nums text-amber-300 font-bold shrink-0">
                                {upgradeStats.cost}
                              </span>
                            </button>
                          );
                        })
                      ) : (
                        <div className="flex-1 sm:flex-initial min-h-[40px] px-3 py-1.5 bg-amber-950/40 border border-amber-500/40 text-amber-200 rounded-lg text-xs font-serif font-semibold flex items-center justify-center whitespace-nowrap">
                          Supreme Cultivation Rank
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => sellTower(selectedTower.id)}
                        className="min-h-[40px] px-3 py-1.5 shrink-0 rounded-lg text-xs font-semibold bg-rose-950/70 hover:bg-rose-900/80 active:scale-[0.98] text-rose-200 border border-rose-700/50 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Dismantle</span>
                        <span className="font-mono tabular-nums text-amber-300">
                          +{Math.floor(selectedTower.totalValue * 0.65)}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};
