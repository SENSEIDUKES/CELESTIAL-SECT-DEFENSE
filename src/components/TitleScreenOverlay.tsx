import React from 'react';
import { useGame } from '../context/GameContext';
import { TowerSpriteSvg, EnemySpriteSvg } from './SpriteAssets';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Swords, Shield, Sparkles, Play } from 'lucide-react';

export const TitleScreenOverlay: React.FC = () => {
  const { showTitleScreen, dismissTitleScreen, startGame, setCodexOpen, status } = useGame();

  const handleEnterSanctuary = () => {
    if (status === 'idle') {
      startGame();
    } else {
      dismissTitleScreen();
    }
  };

  return (
    <AnimatePresence>
      {showTitleScreen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-40 bg-[#050a09]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 select-none overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.96, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 12, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl bg-gradient-to-b from-[#0b1916] to-[#060d0b] border border-amber-500/40 rounded-2xl p-5 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.95)] relative overflow-hidden"
          >
            {/* Subtle Jade & Gold Corner Filigree */}
            <div className="w-16 h-16 border-t-2 border-l-2 border-amber-400/40 absolute top-3 left-3 rounded-tl-lg pointer-events-none" />
            <div className="w-16 h-16 border-t-2 border-r-2 border-amber-400/40 absolute top-3 right-3 rounded-tr-lg pointer-events-none" />
            <div className="w-16 h-16 border-b-2 border-l-2 border-amber-400/40 absolute bottom-3 left-3 rounded-bl-lg pointer-events-none" />
            <div className="w-16 h-16 border-b-2 border-r-2 border-amber-400/40 absolute bottom-3 right-3 rounded-br-lg pointer-events-none" />

            <div className="flex flex-col items-center text-center">
              {/* Emblem Showcase */}
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#071210] border border-emerald-500/40 flex items-center justify-center shadow-inner">
                  <TowerSpriteSvg type="ThousandSwords" visualType="swords" size={38} />
                </div>
                <div className="w-14 h-14 rounded-2xl bg-[#0a1916] border-2 border-amber-400/60 flex items-center justify-center shadow-[0_0_25px_rgba(245,158,11,0.25)]">
                  <TowerSpriteSvg type="Patriarch" visualType="elder" size={44} />
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#140912] border border-rose-500/40 flex items-center justify-center shadow-inner">
                  <EnemySpriteSvg type="DemonicGeneral" size={36} />
                </div>
              </div>

              <span className="text-xs font-serif tracking-widest text-amber-400/90 uppercase">
                Orthodox Sect Tactical Defense
              </span>
              <h1
                className="text-3xl sm:text-5xl font-serif font-bold text-amber-50 mt-1 tracking-wide"
                style={{ textWrap: 'balance' }}
              >
                Mountain Gate
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg mt-2.5 leading-relaxed">
                The Abyssal Sovereign marches upon the Sacred Peak. Position your Disciples, weave
                Flying Sword Formations, and call down Heavenly Tribulation before the Mountain Gate
                falls.
              </p>

              {/* Tactical Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full mt-6 text-left">
                <div className="p-3 rounded-xl bg-[#07110e] border border-emerald-800/50">
                  <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-emerald-300">
                    <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>5 Sect Lineages</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Ascend novice disciples into Grand Elders, Glacial Domains, and Thousand Sword
                    Arrays.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#07110e] border border-emerald-800/50">
                  <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-amber-300">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Divine Decrees</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Harness regenerating Spiritual Qi to cast Heavenly Tribulation and Time Stasis.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#07110e] border border-emerald-800/50">
                  <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-rose-300">
                    <Swords className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>5 Demonic Tides</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Adapt targeting priorities to counter swift Beast Tide Wolves and the Demonic
                    Sovereign.
                  </p>
                </div>
              </div>

              {/* Primary CTA & Codex Trigger */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full mt-6">
                <button
                  type="button"
                  onClick={handleEnterSanctuary}
                  className="w-full sm:w-auto min-h-[46px] px-7 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-[0.98] text-slate-950 font-serif font-bold text-sm tracking-wide shadow-[0_0_24px_rgba(245,158,11,0.35)] flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>{status === 'idle' ? 'Enter the Sanctuary' : 'Resume Defense'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCodexOpen(true)}
                  className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0c1d19] hover:bg-[#112822] active:scale-[0.98] text-emerald-200 border border-emerald-600/50 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>Inspect Sect Codex</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
