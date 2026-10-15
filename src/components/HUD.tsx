import React from 'react';
import { useGame } from '../context/GameContext';
import { WAVES, ABILITIES_STATS, INITIAL_LIVES } from '../gameData';
import {
  Zap,
  Snowflake,
  Shield,
  Sparkles,
  Coins,
  BookOpen,
  Volume2,
  VolumeX,
  Swords,
  Play,
  RotateCcw,
} from 'lucide-react';

export const HUD: React.FC = () => {
  const {
    lives,
    currency,
    currentWave,
    status,
    startWave,
    startGame,
    mana,
    maxMana,
    lightningStrikeCooldown,
    globalFreezeCooldown,
    castLightningStrike,
    castGlobalFreeze,
    isMuted,
    toggleMute,
    setCodexOpen,
    openTitleScreen,
  } = useGame();

  const waveNumber = Math.min(currentWave, WAVES.length).toString().padStart(2, '0');
  const gateIntegrityPercent = Math.max(0, Math.min(100, (lives / INITIAL_LIVES) * 100));
  const manaPercent = Math.max(0, Math.min(100, (mana / maxMana) * 100));

  const canCastLightning =
    status === 'wave_active' &&
    mana >= ABILITIES_STATS.lightningStrike.manaCost &&
    lightningStrikeCooldown <= 0;

  const canCastFreeze =
    status === 'wave_active' &&
    mana >= ABILITIES_STATS.globalFreeze.manaCost &&
    globalFreezeCooldown <= 0;

  return (
    <header className="relative z-20 shrink-0 bg-[#060d0c]/95 border-b border-amber-500/25 backdrop-blur-md px-2.5 py-2 sm:px-5 sm:py-2.5 pointer-events-auto select-none shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
      <div className="max-w-7xl mx-auto flex flex-col gap-1.5">
        {/* Row 1: Sect Brand, Vitals Strip & Quick Utility/Wave Controls */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-3 min-w-0">
          {/* Sect Title Button (opens sanctuary overview) */}
          <button
            type="button"
            onClick={openTitleScreen}
            className="flex items-baseline gap-1.5 min-w-0 shrink-0 text-left group cursor-pointer"
            title="View Sanctuary Overview"
          >
            <h1 className="text-xs sm:text-lg font-serif font-bold tracking-wide text-amber-100 group-hover:text-amber-300 transition-colors whitespace-nowrap">
              Mountain Gate
            </h1>
            <span className="hidden lg:inline text-xs text-emerald-400/85 font-medium whitespace-nowrap">
              · Orthodox Sect Defense
            </span>
          </button>

          {/* Compact Vitals Strip (Guaranteed to fit inside 375px mobile width) */}
          <div className="flex items-center gap-1.5 sm:gap-4 bg-[#0a1614]/90 border border-emerald-800/60 rounded-xl px-2 py-1 sm:px-3.5 sm:py-1.5 min-w-0 shrink-0">
            {/* Spirit Stones */}
            <div className="flex items-center gap-1" title="Spirit Stones">
              <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <div className="flex flex-col">
                <span className="hidden md:inline text-[10px] text-slate-400 leading-none mb-0.5">
                  Spirit Stones
                </span>
                <span className="text-xs sm:text-sm font-mono font-bold tabular-nums text-amber-300 leading-none">
                  {currency}
                </span>
              </div>
            </div>

            <span className="text-emerald-900 text-xs" aria-hidden="true">
              ·
            </span>

            {/* Spiritual Qi (Mana) */}
            <div className="flex items-center gap-1" title="Spiritual Qi">
              <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <div className="flex flex-col">
                <div className="flex items-center gap-0.5">
                  <span className="hidden md:inline text-[10px] text-slate-400 leading-none">
                    Spiritual Qi
                  </span>
                  <span className="text-xs sm:text-sm font-mono font-bold tabular-nums text-sky-300 leading-none">
                    {Math.floor(mana)}
                    <span className="hidden sm:inline text-slate-500 text-[10px] sm:text-xs">
                      /{maxMana}
                    </span>
                  </span>
                </div>
                <div className="hidden sm:block w-14 h-1 bg-slate-900 rounded-full overflow-hidden mt-0.5">
                  <div
                    className="h-full bg-sky-400 transition-all duration-200"
                    style={{ width: `${manaPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <span className="text-emerald-900 text-xs" aria-hidden="true">
              ·
            </span>

            {/* Gate Integrity */}
            <div
              className="flex items-center gap-1"
              title={`Gate Integrity: ${lives}/${INITIAL_LIVES}`}
            >
              <Shield
                className={`w-3.5 h-3.5 shrink-0 ${
                  lives <= 5 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-0.5">
                  <span className="hidden md:inline text-[10px] text-slate-400 leading-none">
                    Gate Integrity
                  </span>
                  <span
                    className={`text-xs sm:text-sm font-mono font-bold tabular-nums leading-none ${
                      lives <= 5 ? 'text-rose-400' : 'text-emerald-300'
                    }`}
                  >
                    {lives}
                  </span>
                </div>
                <div className="hidden sm:block w-14 h-1 bg-slate-900 rounded-full overflow-hidden mt-0.5">
                  <div
                    className={`h-full transition-all duration-300 ${
                      lives <= 5 ? 'bg-rose-500' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${gateIntegrityPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Utility Triggers + Primary Wave Start Button */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCodexOpen(true)}
              aria-label="Open Sect Codex"
              title="Open Sect Codex"
              className="min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] sm:px-2.5 rounded-lg bg-[#0b1815] hover:bg-[#112621] border border-emerald-700/50 text-amber-200 flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden md:inline whitespace-nowrap">Codex</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              title={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] rounded-lg bg-[#0b1815] hover:bg-[#112621] border border-emerald-700/50 text-slate-300 hover:text-amber-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              )}
            </button>

            {status === 'idle' && (
              <button
                type="button"
                onClick={startGame}
                className="min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-4 py-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-[0.98] text-slate-950 font-serif font-bold rounded-lg shadow-[0_0_15px_rgba(245,158,11,0.35)] transition-all text-xs flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950 shrink-0" />
                <span>Start</span>
              </button>
            )}

            {status === 'playing' && (
              <button
                type="button"
                onClick={startWave}
                className="min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-4 py-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-[0.98] text-slate-950 font-serif font-bold rounded-lg shadow-[0_0_15px_rgba(245,158,11,0.35)] transition-all text-xs flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5 shrink-0" />
                <span>Start W{waveNumber}</span>
              </button>
            )}

            {status === 'wave_active' && (
              <span className="min-h-[34px] sm:min-h-[38px] px-2.5 py-1 bg-rose-950/70 border border-rose-500/45 text-rose-200 font-mono font-bold rounded-lg text-[11px] flex items-center gap-1 whitespace-nowrap shrink-0">
                <span>W{waveNumber}/{WAVES.length}</span>
              </span>
            )}

            {(status === 'game_over' || status === 'victory') && (
              <button
                type="button"
                onClick={startGame}
                className="min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-4 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-serif font-bold rounded-lg shadow-sm transition-colors text-xs flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Restart</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Sect Decree Abilities Bar */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5 sm:gap-2.5 pt-1 border-t border-emerald-900/50">
          <button
            type="button"
            onClick={castLightningStrike}
            disabled={!canCastLightning}
            className="flex items-center justify-between gap-2 px-2.5 py-1 sm:px-3.5 sm:py-1.5 min-h-[34px] bg-[#131129]/85 hover:bg-[#1b1838] active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed border border-amber-400/35 rounded-lg transition-all cursor-pointer"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-[11px] sm:text-xs font-serif font-semibold text-amber-100 truncate">
                {ABILITIES_STATS.lightningStrike.name}
              </span>
            </div>
            <span className="text-[10px] sm:text-xs font-mono tabular-nums text-amber-300 whitespace-nowrap shrink-0">
              {lightningStrikeCooldown > 0
                ? `${Math.ceil(lightningStrikeCooldown)}s`
                : `${ABILITIES_STATS.lightningStrike.manaCost} Qi`}
            </span>
          </button>

          <button
            type="button"
            onClick={castGlobalFreeze}
            disabled={!canCastFreeze}
            className="flex items-center justify-between gap-2 px-2.5 py-1 sm:px-3.5 sm:py-1.5 min-h-[34px] bg-[#091b29]/85 hover:bg-[#0e2638] active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed border border-sky-400/35 rounded-lg transition-all cursor-pointer"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <Snowflake className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span className="text-[11px] sm:text-xs font-serif font-semibold text-sky-100 truncate">
                {ABILITIES_STATS.globalFreeze.name}
              </span>
            </div>
            <span className="text-[10px] sm:text-xs font-mono tabular-nums text-sky-300 whitespace-nowrap shrink-0">
              {globalFreezeCooldown > 0
                ? `${Math.ceil(globalFreezeCooldown)}s`
                : `${ABILITIES_STATS.globalFreeze.manaCost} Qi`}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
