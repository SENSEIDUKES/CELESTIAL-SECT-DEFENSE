import React from 'react';
import { useGame } from '../context/GameContext';
import { WAVES, ABILITIES_STATS } from '../gameData';
import { Zap, Snowflake } from 'lucide-react';

export const HUD: React.FC = () => {
  const { 
    lives, currency, currentWave, status, startWave, startGame, 
    mana, maxMana, lightningStrikeCooldown, globalFreezeCooldown,
    castLightningStrike, castGlobalFreeze
  } = useGame();

  return (
    <header className="relative z-20 flex flex-col p-2 bg-slate-900/80 border-b border-cyan-900/30 backdrop-blur-md pointer-events-auto">
      
      <div className="flex items-center justify-between mb-2">
        <div className="flex flex-col">
          <span className="text-[8px] uppercase tracking-widest text-cyan-500 font-bold">Orthodox Sect</span>
          <h1 className="text-sm font-serif italic text-white leading-tight">Mountain Gate</h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="px-2 py-1 bg-red-950/40 border border-red-500/30 rounded flex flex-col items-center">
            <span className="text-[8px] uppercase text-red-400">Wave</span>
            <span className="text-sm font-mono leading-none mt-1">{Math.min(currentWave, WAVES.length).toString().padStart(2, '0')}/{WAVES.length}</span>
          </div>
          
          {status === 'idle' && (
            <button
              onClick={startGame}
              className="px-3 py-2 bg-cyan-600 active:bg-cyan-500 text-white font-bold rounded shadow-[0_0_10px_rgba(8,145,178,0.4)] transition-all uppercase tracking-widest text-[10px]"
            >
              Start
            </button>
          )}
          
          {status === 'playing' && (
            <button
              onClick={startWave}
              className="px-3 py-2 bg-cyan-600 active:bg-cyan-500 text-white font-bold rounded shadow-[0_0_10px_rgba(8,145,178,0.4)] transition-all uppercase tracking-widest text-[10px]"
            >
              Next
            </button>
          )}
          
          {status === 'game_over' && (
            <button
              onClick={startGame}
              className="px-3 py-2 bg-red-800 active:bg-red-700 text-white font-bold rounded shadow-[0_0_10px_rgba(220,38,38,0.4)] transition-all uppercase tracking-widest text-[10px]"
            >
              Restart
            </button>
          )}
          
          {status === 'victory' && (
            <button
              onClick={startGame}
              className="px-3 py-2 bg-yellow-600 active:bg-yellow-500 text-white font-bold rounded shadow-[0_0_10px_rgba(202,138,4,0.4)] transition-all uppercase tracking-widest text-[10px]"
            >
              Replay
            </button>
          )}
        </div>
      </div>

      <div className="flex justify-between items-end border-t border-slate-700/50 pt-2 mb-2">
        <div className="flex space-x-6">
          <div className="flex flex-col">
            <span className="text-[8px] uppercase text-slate-400">Spirit Stones</span>
            <span className="text-sm font-mono text-yellow-500 leading-none">{currency}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] uppercase text-slate-400">Spiritual Energy (Mana)</span>
            <span className="text-sm font-mono text-blue-400 leading-none">{Math.floor(mana)}/{maxMana}</span>
          </div>
        </div>
        
        <div className="flex flex-col items-end">
          <span className="text-[8px] uppercase text-slate-400 mb-1">Gate Integrity ({lives})</span>
          <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden relative">
            <div 
              className="h-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)] transition-all duration-300" 
              style={{ width: `${Math.max(0, (lives / 20) * 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex space-x-2 pt-2 border-t border-slate-700/50">
        <button
          onClick={castLightningStrike}
          disabled={status !== 'wave_active' || mana < ABILITIES_STATS.lightningStrike.manaCost || lightningStrikeCooldown > 0}
          className="flex items-center space-x-2 px-3 py-1.5 bg-indigo-900/50 hover:bg-indigo-800/80 disabled:opacity-50 disabled:cursor-not-allowed border border-indigo-500/30 rounded transition-colors"
        >
          <Zap size={14} className="text-indigo-400" />
          <div className="flex flex-col items-start">
            <span className="text-[10px] font-bold text-indigo-300">{ABILITIES_STATS.lightningStrike.name}</span>
            <span className="text-[8px] text-indigo-400/70">
              {lightningStrikeCooldown > 0 
                ? `CD: ${Math.ceil(lightningStrikeCooldown)}s` 
                : `Cost: ${ABILITIES_STATS.lightningStrike.manaCost} MP`}
            </span>
          </div>
        </button>

        <button
          onClick={castGlobalFreeze}
          disabled={status !== 'wave_active' || mana < ABILITIES_STATS.globalFreeze.manaCost || globalFreezeCooldown > 0}
          className="flex items-center space-x-2 px-3 py-1.5 bg-sky-900/50 hover:bg-sky-800/80 disabled:opacity-50 disabled:cursor-not-allowed border border-sky-500/30 rounded transition-colors"
        >
          <Snowflake size={14} className="text-sky-400" />
          <div className="flex flex-col items-start">
            <span className="text-[10px] font-bold text-sky-300">{ABILITIES_STATS.globalFreeze.name}</span>
            <span className="text-[8px] text-sky-400/70">
              {globalFreezeCooldown > 0 
                ? `CD: ${Math.ceil(globalFreezeCooldown)}s` 
                : `Cost: ${ABILITIES_STATS.globalFreeze.manaCost} MP`}
            </span>
          </div>
        </button>
      </div>

    </header>
  );
};
