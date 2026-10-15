import React from 'react';
import { EnemyData } from '../types';
import { motion } from 'motion/react';
import { Snowflake, Flame, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { EnemySpriteSvg } from './SpriteAssets';

export const Enemy: React.FC<{ data: EnemyData }> = ({ data }) => {
  const { isGlobalFreezeActive } = useGame();
  const hpPercent = Math.max(0, data.health / data.maxHealth) * 100;

  const isSlowed = data.effects.some((e) => e.type === 'Slow') || isGlobalFreezeActive;
  const isBurned = data.effects.some((e) => e.type === 'Burn');
  const isStunned = data.effects.some((e) => e.type === 'Stun');
  const isHit = Boolean(data.hitFlashTimer && data.hitFlashTimer > 0);

  let ringClass = '';
  if (isStunned) ringClass = 'ring-2 ring-amber-300 shadow-[0_0_12px_#facc15] rounded-full';
  else if (isSlowed) ringClass = 'ring-2 ring-sky-400 shadow-[0_0_12px_#38bdf8] rounded-full';
  else if (isBurned) ringClass = 'ring-2 ring-orange-500 shadow-[0_0_12px_#f97316] rounded-full';

  const spriteSize = Math.max(24, data.radius * 2.2);

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 16 }}
      className="absolute flex items-center justify-center pointer-events-none transform -translate-x-1/2 -translate-y-1/2 z-20"
      style={{
        left: data.position.x,
        top: data.position.y,
        width: spriteSize,
        height: spriteSize,
      }}
    >
      <div className={`relative flex items-center justify-center ${ringClass}`}>
        <EnemySpriteSvg type={data.type} size={spriteSize} isHit={isHit} />
      </div>

      {/* Status Icons */}
      {(isSlowed || isBurned || isStunned) && (
        <div className="absolute -top-6 flex items-center gap-0.5 bg-slate-950/80 px-1 py-0.5 rounded border border-slate-700/60">
          {isSlowed && <Snowflake size={10} className="text-sky-300" />}
          {isBurned && <Flame size={10} className="text-orange-400" />}
          {isStunned && <Zap size={10} className="text-amber-300" />}
        </div>
      )}

      {/* Health bar */}
      <div
        className={`absolute -top-2.5 left-1/2 transform -translate-x-1/2 ${
          data.shape === 'boss' ? 'w-11 h-[5px]' : 'w-7 h-[4px]'
        } bg-slate-950/90 rounded-sm overflow-hidden border border-slate-700/70 shadow-sm`}
      >
        <div
          className={`h-full transition-all duration-150 ${
            data.shape === 'boss'
              ? 'bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-300'
              : 'bg-gradient-to-r from-rose-600 to-amber-400'
          }`}
          style={{ width: `${hpPercent}%` }}
        />
      </div>
    </motion.div>
  );
};
