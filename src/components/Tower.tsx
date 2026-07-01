import React from 'react';
import { TowerData } from '../types';
import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';

export const Tower: React.FC<{ data: TowerData }> = ({ data }) => {
  const { selectedTower, selectTower } = useGame();
  const isSelected = selectedTower?.id === data.id;

  const isAttacking = data.lastAttackTime < 0.15; // 150ms attack animation window

  // Configuration-driven styling (completely decoupled from specific tower names)
  const colorClasses = data.color || 'border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.3)]';
  const innerClasses = data.innerColor || 'bg-cyan-400';
  const visualType = data.visualType || 'disciple';

  // Render distinct visual archetypes generically
  let towerVisual = null;

  if (visualType === 'disciple') {
    towerVisual = (
      <div className={`w-4 h-4 rounded-full ${innerClasses} transition-transform duration-150 ${isAttacking ? 'scale-150 brightness-150' : 'scale-100'}`} />
    );
  } else if (visualType === 'swords') {
    towerVisual = (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className={`w-3 h-3 rounded-full ${innerClasses} transition-all duration-150 ${isAttacking ? 'brightness-150' : ''}`} />
        <div 
          className={`absolute w-full h-full animate-spin transition-transform duration-150 ${isAttacking ? 'scale-125' : 'scale-100'}`} 
          style={{ animationDuration: data.type === 'ThousandSwords' ? '1s' : '3s' }}
        >
          <div className={`absolute top-1 left-1/2 -translate-x-1/2 w-1 h-3 rounded-sm ${innerClasses}`} />
          <div className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-3 rounded-sm ${innerClasses}`} />
          <div className={`absolute left-1 top-1/2 -translate-y-1/2 w-3 h-1 rounded-sm ${innerClasses}`} />
          <div className={`absolute right-1 top-1/2 -translate-y-1/2 w-3 h-1 rounded-sm ${innerClasses}`} />
        </div>
      </div>
    );
  } else if (visualType === 'frost') {
    towerVisual = (
      <div className={`relative w-6 h-6 animate-spin transition-all duration-150 ${isAttacking ? 'scale-125 brightness-150' : 'scale-100'}`} style={{ animationDuration: '4s' }}>
        <div className={`absolute inset-0 border-2 border-blue-400 transform rotate-45 ${innerClasses.replace('bg-', 'bg-opacity-20 bg-')}`} />
        <div className={`absolute inset-0 border-2 border-blue-400 ${innerClasses.replace('bg-', 'bg-opacity-20 bg-')}`} />
      </div>
    );
  } else if (visualType === 'talisman') {
    towerVisual = (
      <div className="relative w-6 h-8 bg-yellow-100 border border-yellow-600 flex flex-col items-center justify-center">
        <div className="w-1 h-4 bg-red-500 mb-1" />
        <div className="w-4 h-1 bg-red-500" />
        {isAttacking && (
          <div className="absolute inset-0 border-2 border-yellow-400 animate-ping" />
        )}
      </div>
    );
  } else if (visualType === 'elder') {
    towerVisual = (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className={`w-6 h-6 rounded-full border-4 border-purple-500 bg-slate-900 transition-transform duration-150 flex items-center justify-center overflow-hidden ${isAttacking ? 'scale-125' : 'scale-100'}`}>
          <div className="w-full h-1/2 bg-purple-500 absolute top-0" />
          <div className="w-2 h-2 bg-slate-900 rounded-full absolute top-1" />
          <div className="w-2 h-2 bg-purple-500 rounded-full absolute bottom-1" />
        </div>
        {isAttacking && (
          <div className="absolute w-12 h-12 border-4 border-purple-400 rounded-full animate-ping opacity-50" style={{ animationDuration: '0.5s' }} />
        )}
      </div>
    );
  }

  return (
    <>
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute rounded-full border-2 border-cyan-400/30 bg-cyan-400/5 pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
            style={{
              left: data.position.x,
              top: data.position.y,
              width: data.range * 2,
              height: data.range * 2,
            }}
          />
        )}
      </AnimatePresence>
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="absolute group cursor-pointer transform -translate-x-1/2 -translate-y-1/2"
        style={{ left: data.position.x, top: data.position.y }}
        onClick={(e) => {
          e.stopPropagation();
          selectTower(data.id);
        }}
      >
        <div className={`w-12 h-12 bg-slate-900 border-2 rounded-full flex items-center justify-center transition-all ${colorClasses} ${isSelected ? 'ring-2 ring-white/50' : ''} ${isAttacking ? 'scale-110' : 'scale-100'}`}>
          {towerVisual}
        </div>
        
        {/* Tooltip on hover */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/90 px-2 py-1 rounded text-[9px] border border-cyan-500/50 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 text-slate-200 flex flex-col items-center shadow-lg">
          <span className="font-semibold">{data.name} (Lv.{data.level})</span>
          <span className="text-[8px] text-cyan-400 font-mono mt-0.5">Target: {data.targetPriority}</span>
        </div>
      </motion.div>
    </>
  );
};
