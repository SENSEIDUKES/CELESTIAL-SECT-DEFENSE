import React from 'react';
import { ProjectileData } from '../types';

export const Projectile: React.FC<{ data: ProjectileData }> = ({ data }) => {
  const rotation = data.angle ? (data.angle * 180) / Math.PI : 0;
  
  // Use the configuration-driven projectileType metadata (fallback to 'bullet')
  const projType = data.projectileType || 'bullet';
  
  if (projType === 'sword') {
    return (
      <div
        className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
        style={{
          left: data.position.x,
          top: data.position.y,
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        }}
      >
        <div className={`w-6 h-1.5 rounded-sm ${data.color}`} />
      </div>
    );
  }
  
  if (projType === 'diamond') {
    return (
      <div
        className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
        style={{
          left: data.position.x,
          top: data.position.y,
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        }}
      >
        <div className={`w-4 h-4 ${data.color}`} style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }} />
      </div>
    );
  }
  
  if (projType === 'beam') {
    return (
      <div
        className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
        style={{
          left: data.position.x,
          top: data.position.y,
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        }}
      >
        <div className={`w-8 h-1 rounded-full ${data.color} animate-pulse`} />
      </div>
    );
  }

  if (projType === 'orb') {
    return (
      <div
        className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
        style={{
          left: data.position.x,
          top: data.position.y,
        }}
      >
        <div className={`w-6 h-6 rounded-full ${data.color} animate-ping`} style={{ animationDuration: '0.5s' }} />
        <div className={`absolute top-0 left-0 w-6 h-6 rounded-full ${data.color}`} />
      </div>
    );
  }

  // Default: basic 'bullet' shape
  return (
    <div
      className={`absolute w-3 h-3 rounded-full pointer-events-none transform -translate-x-1/2 -translate-y-1/2 ${data.color}`}
      style={{
        left: data.position.x,
        top: data.position.y,
      }}
    />
  );
};
