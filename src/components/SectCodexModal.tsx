import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { TOWER_STATS, ENEMY_STATS, ABILITIES_STATS } from '../gameData';
import { TowerSpriteSvg, EnemySpriteSvg } from './SpriteAssets';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, Shield, Swords, Sparkles, ArrowRight } from 'lucide-react';

export const SectCodexModal: React.FC = () => {
  const { isCodexOpen, setCodexOpen } = useGame();
  const [activeTab, setActiveTab] = useState<'arrays' | 'bestiary' | 'decrees'>('arrays');

  const baseTowers = Object.values(TOWER_STATS).filter((t) => t.isBase);
  const enemies = Object.values(ENEMY_STATS);

  return (
    <AnimatePresence>
      {isCodexOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 select-none"
          onClick={() => setCodexOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.95, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 12, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-4xl max-h-[88dvh] bg-[#081210] border border-amber-500/35 rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-emerald-900/60 bg-[#0b1916] flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <h2 className="text-base sm:text-lg font-serif font-bold text-amber-100 tracking-wide">
                    Grand Pavilion Sect Codex
                  </h2>
                  <p className="text-[11px] sm:text-xs text-emerald-300/75">
                    Orthodox Guardian Formations · Demonic Tide Bestiary · Sect Decrees
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCodexOpen(false)}
                aria-label="Close Sect Codex"
                className="min-w-[40px] min-h-[40px] rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-emerald-800/60 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Segmented Tab Controls */}
            <div className="px-4 py-2.5 sm:px-6 bg-[#07100e] border-b border-emerald-900/50 flex items-center gap-2 shrink-0 overflow-x-auto hide-scrollbar">
              <button
                type="button"
                onClick={() => setActiveTab('arrays')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'arrays'
                    ? 'bg-emerald-900/60 text-amber-200 border border-amber-400/50'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>Orthodox Arrays ({baseTowers.length} Lineages)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('bestiary')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'bestiary'
                    ? 'bg-rose-950/60 text-rose-200 border border-rose-400/50'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Swords className="w-3.5 h-3.5 text-rose-400" />
                <span>Demonic Bestiary ({enemies.length} Classes)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('decrees')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'decrees'
                    ? 'bg-amber-950/60 text-amber-200 border border-amber-400/50'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Sect Decrees & Rules</span>
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
              {activeTab === 'arrays' && (
                <div className="space-y-4">
                  {baseTowers.map((base) => {
                    const upgrades = (base.upgrades || [])
                      .map((uKey) => TOWER_STATS[uKey])
                      .filter(Boolean);

                    return (
                      <div
                        key={base.type}
                        className="p-4 rounded-xl bg-[#0c1a17] border border-emerald-800/50 flex flex-col gap-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-[#07100e] border border-emerald-700/50 flex items-center justify-center shrink-0">
                              <TowerSpriteSvg
                                type={base.type}
                                visualType={base.visualType}
                                size={38}
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-sm sm:text-base font-serif font-bold text-amber-100">
                                  {base.name}
                                </h3>
                                <span className="text-xs font-mono text-amber-400 font-bold tabular-nums">
                                  · {base.cost} Stones
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 mt-0.5">{base.description}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-emerald-300 shrink-0 bg-[#07110f] px-3 py-1.5 rounded-lg border border-emerald-900/60">
                            <span>DMG {base.damage}</span>
                            <span className="text-slate-600">·</span>
                            <span>RNG {base.range}m</span>
                            <span className="text-slate-600">·</span>
                            <span>SPD {base.attackSpeed}/s</span>
                          </div>
                        </div>

                        {/* Ascension Upgrades */}
                        {upgrades.length > 0 && (
                          <div className="pt-2.5 border-t border-emerald-900/50 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {upgrades.map((upg) => (
                              <div
                                key={upg.type}
                                className="p-2.5 rounded-lg bg-[#081210] border border-amber-500/20 flex items-center gap-2.5"
                              >
                                <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                <div className="w-9 h-9 rounded-lg bg-[#0c1a17] flex items-center justify-center shrink-0">
                                  <TowerSpriteSvg
                                    type={upg.type}
                                    visualType={upg.visualType}
                                    size={30}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-serif font-bold text-amber-200 truncate">
                                      {upg.name}
                                    </span>
                                    <span className="text-[11px] font-mono text-amber-400 font-bold tabular-nums shrink-0">
                                      {upg.cost} Stones
                                    </span>
                                  </div>
                                  <div className="text-[11px] font-mono text-slate-400 tabular-nums mt-0.5">
                                    DMG {upg.damage} · RNG {upg.range}m · SPD {upg.attackSpeed}/s
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'bestiary' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {enemies.map((enemy) => (
                    <div
                      key={enemy.type}
                      className="p-3.5 rounded-xl bg-[#110c12] border border-rose-900/40 flex items-start gap-3.5"
                    >
                      <div className="w-12 h-12 rounded-xl bg-[#09060a] border border-rose-800/40 flex items-center justify-center shrink-0">
                        <EnemySpriteSvg type={enemy.type} size={34} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-serif font-bold text-rose-100 truncate">
                            {enemy.name}
                          </h3>
                          <span className="text-xs font-mono text-amber-400 font-bold tabular-nums shrink-0">
                            +{enemy.reward} Stones
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {enemy.description}
                        </p>
                        <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums text-rose-300/90 mt-2">
                          <span>HP {enemy.health}</span>
                          <span className="text-slate-600">·</span>
                          <span>SPD {enemy.speed}</span>
                          <span className="text-slate-600">·</span>
                          <span>Class: {enemy.shape === 'boss' ? 'Sovereign' : enemy.shape === 'scout' ? 'Swift' : 'Infantry'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'decrees' && (
                <div className="space-y-4 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  <div className="p-4 rounded-xl bg-[#0c1a17] border border-emerald-800/50 space-y-2">
                    <h3 className="text-sm sm:text-base font-serif font-bold text-amber-200">
                      01. Sovereign Mandate of the Mountain Gate
                    </h3>
                    <p className="text-slate-300">
                      Demonic tides advance along the ancient spirit-vein flagstone path toward the
                      Orthodox Mountain Gate. Tap any open sanctuary tile to deploy Disciples,
                      Flying Sword Formations, Frost Seals, Thunder Talismans, or Sect Elders.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-xl bg-[#0c1524] border border-indigo-500/30">
                      <h4 className="font-serif font-bold text-amber-200">
                        {ABILITIES_STATS.lightningStrike.name}
                      </h4>
                      <p className="text-xs text-slate-300 mt-1">
                        Consumes {ABILITIES_STATS.lightningStrike.manaCost} Qi to smite every active
                        demonic invader on the battlefield for {ABILITIES_STATS.lightningStrike.damage}{' '}
                        true lightning damage.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#081a24] border border-sky-500/30">
                      <h4 className="font-serif font-bold text-sky-200">
                        {ABILITIES_STATS.globalFreeze.name}
                      </h4>
                      <p className="text-xs text-slate-300 mt-1">
                        Consumes {ABILITIES_STATS.globalFreeze.manaCost} Qi to lock all enemies in
                        glacial stasis for {ABILITIES_STATS.globalFreeze.duration} full seconds while
                        your formations strike freely.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
