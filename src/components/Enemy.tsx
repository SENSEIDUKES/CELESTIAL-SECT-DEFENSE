import React from 'react';
import { EnemyData } from '../types';
import { motion } from 'motion/react';
import { Snowflake, Flame, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';

export const Enemy: React.FC<{ data: EnemyData }> = ({ data }) => {
  const { isGlobalFreezeActive } = useGame();
  const hpPercent = Math.max(0, data.health / data.maxHealth) * 100;
  
  // Generic styling using colors and classes directly from the static enemy stats definition
  const baseStyle = data.color || "bg-red-800 rounded shadow-[0_0_8px_#991b1b]";
  
  const isSlowed = data.effects.some(e => e.type === 'Slow') || isGlobalFreezeActive;
  const isBurned = data.effects.some(e => e.type === 'Burn');
  const isStunned = data.effects.some(e => e.type === 'Stun');

  let ringClass = '';
  if (isStunned) ringClass = 'ring-2 ring-yellow-400 shadow-[0_0_10px_#facc15]';
  else if (isSlowed) ringClass = 'ring-2 ring-blue-400 shadow-[0_0_10px_#60a5fa]';
  else if (isBurned) ringClass = 'ring-2 ring-orange-500 shadow-[0_0_10px_#f97316]';

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      className="absolute flex items-center justify-center pointer-events-none transform -translate-x-1/2 -translate-y-1/2 transition-all duration-75"
      style={{
        left: data.position.x,
        top: data.position.y,
        width: data.radius * 2,
        height: data.radius * 2,
      }}
    >
      {/* Renders the style generically */}
      <div className={`w-full h-full ${baseStyle} ${ringClass}`} />
      
      {/* Status Icons */}
      <div className="absolute -top-6 flex space-x-1">
        {isSlowed && <Snowflake size={12} className="text-blue-300 animate-pulse" />}
        {isBurned && <Flame size={12} className="text-orange-500 animate-bounce" />}
        {isStunned && <Zap size={12} className="text-yellow-400 animate-ping" />}
      </div>

      {/* Health bar */}
      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-6 h-[4px] bg-slate-900 rounded-sm overflow-hidden border border-slate-700/50 shadow-sm">
        <div 
          className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-200" 
          style={{ width: `${hpPercent}%` }} 
        />
      </div>
    </motion.div>
  );
};
