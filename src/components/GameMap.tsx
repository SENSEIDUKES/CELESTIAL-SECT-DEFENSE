import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useGame } from '../context/GameContext';
import { MAP_WIDTH, MAP_HEIGHT, GRID_SIZE, ENEMY_PATH, ABILITIES_STATS } from '../gameData';
import { Tower } from './Tower';
import { Enemy } from './Enemy';
import { Projectile } from './Projectile';
import { MapTile } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { TreePine, Mountain, Landmark } from 'lucide-react';

const PATH_GRID_POINTS = [
  { x: 0, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 6 }, { x: 8, y: 6 },
  { x: 8, y: 3 }, { x: 13, y: 3 }, { x: 13, y: 10 }, { x: 6, y: 10 },
  { x: 6, y: 13 }, { x: 18, y: 13 }, { x: 18, y: 8 }, { x: 19, y: 8 }
];

const pathSet = new Set<string>();
for (let i = 0; i < PATH_GRID_POINTS.length - 1; i++) {
  const p1 = PATH_GRID_POINTS[i];
  const p2 = PATH_GRID_POINTS[i + 1];
  if (p1.x === p2.x) {
    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    for (let y = minY; y <= maxY; y++) {
      pathSet.add(`${p1.x},${y}`);
    }
  } else {
    const minX = Math.min(p1.x, p2.x);
    const maxX = Math.max(p1.x, p2.x);
    for (let x = minX; x <= maxX; x++) {
      pathSet.add(`${x},${p1.y}`);
    }
  }
}

const MAP_TILES: MapTile[] = [];
for (let y = 0; y < 15; y++) {
  for (let x = 0; x < 20; x++) {
    const isPath = pathSet.has(`${x},${y}`);
    const seed = (x * 13 + y * 37) % 100;
    
    let type = 'grass';
    if (!isPath) {
      if (seed < 12) type = 'tree';
      else if (seed < 20) type = 'mountain';
      else if (seed < 22) type = 'sect';
      else if (seed < 30) type = 'bamboo';
    }
    MAP_TILES.push({ x, y, type, isPath, seed });
  }
}

const SceneryCell: React.FC<{ tile: MapTile, hasTower: boolean }> = ({ tile, hasTower }) => {
  if (tile.isPath) {
    return (
      <div className="relative w-full h-full bg-[#292524]/90 flex items-center justify-center overflow-hidden">
        {tile.seed % 3 === 0 && <div className="absolute top-1 left-1 w-2 h-2 bg-[#44403c] rounded-sm rotate-12" />}
        {tile.seed % 2 === 0 && <div className="absolute bottom-1 right-2 w-3 h-1.5 bg-[#1c1917] rounded-sm -rotate-6" />}
        {tile.seed % 5 === 0 && <div className="absolute top-4 left-6 w-1.5 h-1.5 bg-[#44403c] rounded-sm rotate-45" />}
        {tile.seed % 4 === 0 && <div className="absolute bottom-3 left-2 w-2 h-2 bg-[#1c1917] rounded-sm rotate-12" />}
      </div>
    );
  }

  if (hasTower) {
    return <div className="w-full h-full bg-transparent" />;
  }

  return (
    <div className="relative w-full h-full bg-transparent flex items-center justify-center opacity-50">
      {tile.type === 'tree' && <TreePine className="w-5 h-5 text-emerald-700" strokeWidth={1.5} />}
      {tile.type === 'mountain' && <Mountain className="w-5 h-5 text-slate-500" strokeWidth={1.5} />}
      {tile.type === 'sect' && <Landmark className="w-4 h-4 text-cyan-800" strokeWidth={1.5} />}
      {tile.type === 'bamboo' && <div className="text-emerald-800 text-xs font-serif font-bold tracking-widest rotate-90 scale-75">|||</div>}
      {tile.type === 'grass' && tile.seed % 3 === 0 && (
         <div className="text-[10px] text-green-900/40 font-bold tracking-tighter -rotate-12">,,</div>
      )}
    </div>
  );
};

export const GameMap: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [showLightningFlash, setShowLightningFlash] = useState(false);

  const { 
    towers, 
    enemies, 
    projectiles, 
    updateGame, 
    selectGrid, 
    selectedGrid,
    codexEntry,
    status,
    isGlobalFreezeActive,
    lightningStrikeCooldown
  } = useGame();

  useEffect(() => {
    let lastTime = performance.now();
    let animationFrameId: number;

    const loop = (time: number) => {
      const deltaTime = (time - lastTime) / 1000;
      lastTime = time;
      
      // limit delta to avoid huge jumps on tab switch
      updateGame(Math.min(deltaTime, 0.1));
      
      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [updateGame]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        const scaleX = clientWidth / MAP_WIDTH;
        const scaleY = clientHeight / MAP_HEIGHT;
        setScale(Math.min(scaleX, scaleY));
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Effect for lightning strike flash
  useEffect(() => {
    if (lightningStrikeCooldown > 0 && lightningStrikeCooldown > ABILITIES_STATS.lightningStrike.cooldown - 0.2) {
      setShowLightningFlash(true);
      const t = setTimeout(() => setShowLightningFlash(false), 200);
      return () => clearTimeout(t);
    }
  }, [lightningStrikeCooldown]);

  const handleMapClick = (e: React.MouseEvent) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;
    selectGrid({ x, y });
  };

  // Draw Path (SVG)
  const pathD = ENEMY_PATH.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center overflow-hidden select-none bg-[#050505]">
      <div 
        ref={mapRef}
        className="relative bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')] overflow-hidden cursor-crosshair shrink-0 border border-slate-800"
        style={{ 
          width: MAP_WIDTH, 
          height: MAP_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: 'center center'
        }}
        onClick={handleMapClick}
      >
        {/* Scenery & Path Grid */}
        <div className="absolute inset-0 grid grid-cols-[repeat(20,40px)] grid-rows-[repeat(15,40px)] pointer-events-none">
          {MAP_TILES.map(tile => {
            const hasTower = towers.some(t => t.position.x === tile.x * GRID_SIZE + GRID_SIZE / 2 && t.position.y === tile.y * GRID_SIZE + GRID_SIZE / 2);
            return <SceneryCell key={`${tile.x}-${tile.y}`} tile={tile} hasTower={hasTower} />;
          })}
        </div>

        {/* Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(20,20,20,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(20,20,20,0.5)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>
        
        {/* Animated Path Centerline */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-60">
          <path 
            d={pathD} 
            fill="none" 
            stroke="#22d3ee" 
            strokeWidth="2" 
            strokeLinejoin="round" 
            strokeLinecap="round" 
            strokeDasharray="10 10"
            className="animate-[dash_10s_linear_infinite]"
          />
        </svg>

        {/* Sect Gate Landmark */}
        <div 
          className="absolute w-16 h-24 bg-gradient-to-t from-cyan-900 to-cyan-500 border-2 border-cyan-200 rounded-t-lg shadow-[0_0_30px_rgba(34,211,238,0.4)] flex items-center justify-center pointer-events-none"
          style={{ 
            left: ENEMY_PATH[ENEMY_PATH.length-1].x - 32, 
            top: ENEMY_PATH[ENEMY_PATH.length-1].y - 48,
          }}
        >
          <span className="rotate-90 text-[10px] font-bold text-white uppercase tracking-widest">GATE</span>
        </div>

        {/* Selected Grid Indicator */}
        <AnimatePresence>
          {selectedGrid && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="absolute border-2 border-dashed border-cyan-400 bg-cyan-400/20 pointer-events-none transform -translate-x-1/2 -translate-y-1/2 animate-pulse"
              style={{ 
                left: selectedGrid.x, 
                top: selectedGrid.y, 
                width: GRID_SIZE, 
                height: GRID_SIZE 
              }}
            />
          )}
        </AnimatePresence>

        {/* Entities */}
        {towers.map(t => <Tower key={t.id} data={t} />)}
        {enemies.map(e => <Enemy key={e.id} data={e} />)}
        {projectiles.map(p => <Projectile key={p.id} data={p} />)}
        
        {/* Visual Effects Overlays */}
        {isGlobalFreezeActive && (
          <div className="absolute inset-0 bg-cyan-900/20 pointer-events-none backdrop-saturate-50 mix-blend-color" />
        )}
        {showLightningFlash && (
          <div className="absolute inset-0 bg-white pointer-events-none opacity-80 mix-blend-overlay transition-opacity duration-200" />
        )}

        {/* Game Over / Victory Overlay */}
        <AnimatePresence>
          {(status === 'game_over' || status === 'victory') && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center pointer-events-auto z-50 p-8 text-center backdrop-blur-md"
            >
              <motion.h2 
                initial={{ scale: 0.9, y: 10, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.3, ease: 'easeOut' }}
                className={`text-6xl font-bold mb-4 tracking-widest uppercase shadow-black drop-shadow-lg ${status === 'victory' ? 'text-cyan-400' : 'text-red-600'}`}
              >
                {status === 'victory' ? 'Sect Endures' : 'Sect Falls'}
              </motion.h2>
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.3, ease: 'easeOut' }}
                className="max-w-2xl bg-slate-900/90 border border-slate-700/50 p-6 rounded-lg text-slate-300 font-serif leading-relaxed text-lg shadow-[0_0_40px_rgba(0,0,0,0.8)]"
              >
                {codexEntry}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes dash {
          to {
            stroke-dashoffset: -100;
          }
        }
      `}} />
    </div>
  );
};
