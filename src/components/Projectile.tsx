import React from 'react';
import { ProjectileData } from '../types';

export const Projectile: React.FC<{ data: ProjectileData }> = ({ data }) => {
  const rotation = data.angle ? (data.angle * 180) / Math.PI : 0;
  const projType = data.projectileType || 'bullet';

  if (projType === 'sword') {
    const isGold = data.sourceType === 'ThousandSwords';
    const bladeFill = isGold ? '#fbbf24' : '#34d399';
    return (
      <div
        className="absolute pointer-events-none z-20"
        style={{
          left: data.position.x,
          top: data.position.y,
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        }}
      >
        <svg width="26" height="10" viewBox="0 0 26 10" fill="none">
          <path d="M25 5L17 2L6 3.5V6.5L17 8L25 5Z" fill={bladeFill} />
          <line x1="6" y1="1.5" x2="6" y2="8.5" stroke="#f59e0b" strokeWidth="2" />
          <line x1="1" y1="5" x2="6" y2="5" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (projType === 'diamond') {
    return (
      <div
        className="absolute pointer-events-none z-20"
        style={{
          left: data.position.x,
          top: data.position.y,
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <polygon
            points="8,1 15,8 8,15 1,8"
            fill="#38bdf8"
            stroke="#e0f2fe"
            strokeWidth="1.2"
          />
        </svg>
      </div>
    );
  }

  if (projType === 'beam') {
    return (
      <div
        className="absolute pointer-events-none z-20"
        style={{
          left: data.position.x,
          top: data.position.y,
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        }}
      >
        <svg width="28" height="12" viewBox="0 0 28 12" fill="none">
          <polyline
            points="1,6 8,2 14,9 21,3 27,6"
            stroke="#fde047"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  if (projType === 'orb') {
    return (
      <div
        className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 z-20"
        style={{
          left: data.position.x,
          top: data.position.y,
        }}
      >
        <div className="w-5 h-5 rounded-full bg-amber-300 border-2 border-emerald-300 shadow-[0_0_14px_#fbbf24]" />
      </div>
    );
  }

  // Default Qi Bolt ('bullet')
  const isFire = data.sourceType === 'InnerFireDisciple';
  const isWater = data.sourceType === 'WaterArtsDisciple';
  const fill = isFire ? '#fb7185' : isWater ? '#38bdf8' : '#34d399';

  return (
    <div
      className="absolute pointer-events-none z-20"
      style={{
        left: data.position.x,
        top: data.position.y,
        transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
      }}
    >
      <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
        <path d="M15 5C15 7.2 11 8.5 2 5C11 1.5 15 2.8 15 5Z" fill={fill} />
        <circle cx="12" cy="5" r="2" fill="#ffffff" />
      </svg>
    </div>
  );
};
