import React from 'react';
import { TowerData } from '../types';
import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';
import { TowerSpriteSvg } from './SpriteAssets';

export const Tower: React.FC<{ data: TowerData }> = ({ data }) => {
  const { selectedTower, selectTower } = useGame();
  const isSelected = selectedTower?.id === data.id;

  const isAttacking = data.lastAttackTime < 0.16;
  const visualType = data.visualType || 'disciple';

  return (
    <>
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute rounded-full border border-emerald-400/45 bg-emerald-500/8 pointer-events-none transform -translate-x-1/2 -translate-y-1/2 shadow-[inset_0_0_24px_rgba(16,185,129,0.18)]"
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
        className="absolute group cursor-pointer transform -translate-x-1/2 -translate-y-1/2 z-10"
        style={{ left: data.position.x, top: data.position.y }}
        onClick={(e) => {
          e.stopPropagation();
          selectTower(data.id);
        }}
      >
        {/* Selection Halo */}
        {isSelected && (
          <div className="absolute -inset-1.5 rounded-full border border-amber-400/80 animate-pulse pointer-events-none shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
        )}

        {/* Custom Xianxia SVG Sprite */}
        <div className="relative w-11 h-11 flex items-center justify-center">
          <TowerSpriteSvg
            type={data.type}
            visualType={visualType}
            isAttacking={isAttacking}
            size={42}
          />

          {/* Cultivation Rank Star Pip */}
          {data.level > 1 && (
            <span className="absolute -bottom-1 -right-1 px-1 py-0.2 bg-amber-950/95 border border-amber-400/80 rounded text-[8px] font-mono font-bold text-amber-300 leading-tight shadow">
              R{data.level}
            </span>
          )}
        </div>

        {/* Tooltip on hover */}
        <div className="absolute -top-11 left-1/2 -translate-x-1/2 bg-[#071110]/95 px-2.5 py-1 rounded-md text-[10px] border border-emerald-500/40 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30 text-slate-100 flex flex-col items-center shadow-xl">
          <span className="font-serif font-semibold text-amber-200">
            {data.name} · Lv.{data.level}
          </span>
          <span className="text-[9px] text-emerald-400 font-mono mt-0.5">
            {data.targetPriority} · DMG {data.damage}
          </span>
        </div>
      </motion.div>
    </>
  );
};
