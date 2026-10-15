import React, { useRef, useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  MAP_WIDTH,
  MAP_HEIGHT,
  GRID_SIZE,
  ENEMY_PATH,
  ABILITIES_STATS,
  WAVES,
} from '../gameData';
import { Tower } from './Tower';
import { Enemy } from './Enemy';
import { Projectile } from './Projectile';
import { MapTile } from '../types';
import { MAP_TILES, calculateMapViewportLayout } from '../utils/mapViewport';
import { motion, AnimatePresence } from 'motion/react';
import { ZoomIn, ZoomOut, Swords, Play } from 'lucide-react';

const SceneryCell: React.FC<{ tile: MapTile; hasTower: boolean }> = ({ tile, hasTower }) => {
  if (tile.isPath) {
    return (
      <div className="relative w-full h-full bg-[#1b1917] border-[0.5px] border-amber-900/20 flex items-center justify-center overflow-hidden">
        {/* Carved Flagstone Spirit-Vein Slabs */}
        <div className="w-[34px] h-[34px] rounded-[3px] border border-stone-700/40 bg-[#24211e] flex items-center justify-center">
          {tile.seed % 4 === 0 && (
            <div className="w-2 h-2 rotate-45 border border-amber-500/25 bg-amber-500/10" />
          )}
        </div>
      </div>
    );
  }

  if (hasTower) {
    return (
      <div className="w-full h-full bg-[#091614]/60 border-[0.5px] border-emerald-500/20 flex items-center justify-center" />
    );
  }

  return (
    <div className="relative w-full h-full bg-transparent flex items-center justify-center">
      {tile.type === 'tree' && (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="opacity-65">
          {/* Ink-Wash Sacred Pine */}
          <polygon points="12,3 20,13 4,13" fill="#064e3b" stroke="#10b981" strokeWidth="1" />
          <polygon points="12,8 21,18 3,18" fill="#047857" stroke="#34d399" strokeWidth="1" />
          <rect x="10.5" y="18" width="3" height="4" fill="#78350f" />
        </svg>
      )}
      {tile.type === 'mountain' && (
        <svg width="26" height="24" viewBox="0 0 26 24" fill="none" className="opacity-60">
          {/* Mist-Shrouded Peak */}
          <polygon points="9,5 18,20 1,20" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
          <polygon points="17,8 25,20 10,20" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
        </svg>
      )}
      {tile.type === 'sect' && (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" className="opacity-75">
          {/* Jade Lantern Shrine */}
          <polygon points="11,3 19,8 3,8" fill="#78350f" stroke="#f59e0b" strokeWidth="1.2" />
          <rect x="7" y="8" width="8" height="9" fill="#064e3b" stroke="#34d399" strokeWidth="1" />
          <circle cx="11" cy="12.5" r="2" fill="#fde047" />
        </svg>
      )}
      {tile.type === 'bamboo' && (
        <svg width="20" height="22" viewBox="0 0 20 22" fill="none" className="opacity-60">
          <line x1="6" y1="3" x2="6" y2="19" stroke="#10b981" strokeWidth="1.8" strokeDasharray="4 1" />
          <line x1="10" y1="2" x2="10" y2="20" stroke="#34d399" strokeWidth="1.8" strokeDasharray="4 1" />
          <line x1="14" y1="4" x2="14" y2="19" stroke="#059669" strokeWidth="1.8" strokeDasharray="4 1" />
        </svg>
      )}
      {tile.type === 'grass' && tile.seed % 4 === 0 && (
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-800/35" />
      )}
    </div>
  );
};

export const GameMap: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
  });
  const [zoomMultiplier, setZoomMultiplier] = useState<number>(1);
  const [showLightningFlash, setShowLightningFlash] = useState(false);

  const {
    towers,
    enemies,
    projectiles,
    floatingTexts,
    updateGame,
    selectGrid,
    selectedGrid,
    selectedTower,
    codexEntry,
    status,
    currentWave,
    waveBannerTimer,
    startGame,
    startWave,
    isGlobalFreezeActive,
    lightningStrikeCooldown,
  } = useGame();

  // Main game physics loop
  useEffect(() => {
    let lastTime = performance.now();
    let animationFrameId: number;

    const loop = (time: number) => {
      const deltaTime = (time - lastTime) / 1000;
      lastTime = time;

      updateGame(Math.min(deltaTime, 0.1));
      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [updateGame]);

  // Track exact container size via ResizeObserver + window resize fallback
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const updateDimensions = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    updateDimensions();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        updateDimensions();
      });
      observer.observe(element);
    }

    window.addEventListener('resize', updateDimensions);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateDimensions);
    };
  }, []);

  // Lightning strike visual flash
  useEffect(() => {
    if (
      lightningStrikeCooldown > 0 &&
      lightningStrikeCooldown > ABILITIES_STATS.lightningStrike.cooldown - 0.25
    ) {
      setShowLightningFlash(true);
      const t = setTimeout(() => setShowLightningFlash(false), 240);
      return () => clearTimeout(t);
    }
  }, [lightningStrikeCooldown]);

  const activeSelectionY = selectedGrid?.y ?? selectedTower?.position.y ?? null;
  const isDrawerOpen = Boolean(selectedGrid || selectedTower);

  const { effectiveScale, scaledWidth, scaledHeight, isMobileViewport, verticalShiftPx } =
    calculateMapViewportLayout(
      containerSize.width,
      containerSize.height,
      zoomMultiplier,
      activeSelectionY,
      isDrawerOpen
    );

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMapClick = (e: React.MouseEvent) => {
    if (!mapRef.current) return;
    if (pointerDownPos.current) {
      const moved = Math.hypot(
        e.clientX - pointerDownPos.current.x,
        e.clientY - pointerDownPos.current.y
      );
      if (moved > 10) return;
    }

    const rect = mapRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / effectiveScale;
    const y = (e.clientY - rect.top) / effectiveScale;
    selectGrid({ x, y });
  };

  const toggleMobileZoom = () => {
    setZoomMultiplier((prev) => (prev === 1 ? 1.45 : 1));
  };

  const pathD = ENEMY_PATH.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const activeWaveMeta = WAVES[Math.min(currentWave - 1, WAVES.length - 1)];
  const waveNumber = Math.min(currentWave, WAVES.length).toString().padStart(2, '0');

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full flex items-center justify-center select-none bg-[#050a09] ${
        zoomMultiplier > 1 ? 'overflow-auto' : 'overflow-hidden'
      }`}
    >
      {/* Top-Left Floating Wave Command Pill (Always visible on battlefield between waves) */}
      {(status === 'idle' || status === 'playing') && !isDrawerOpen && (
        <div className="absolute top-2.5 left-2.5 z-20">
          <button
            type="button"
            onClick={status === 'idle' ? startGame : startWave}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 font-serif font-bold text-xs sm:text-sm flex items-center gap-2 shadow-[0_6px_24px_rgba(245,158,11,0.45)] border border-amber-300/60 cursor-pointer"
          >
            {status === 'idle' ? (
              <>
                <Play className="w-4 h-4 fill-slate-950 shrink-0" />
                <span>Start Defense</span>
              </>
            ) : (
              <>
                <Swords className="w-4 h-4 shrink-0" />
                <span>Start Wave {waveNumber}</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Mobile Tactical Zoom Button */}
      {isMobileViewport && (
        <button
          type="button"
          onClick={toggleMobileZoom}
          aria-label={zoomMultiplier > 1 ? 'Fit map to screen' : 'Zoom in map'}
          className="absolute top-2.5 right-2.5 z-20 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#081512]/90 border border-amber-500/40 text-amber-100 text-xs font-medium flex items-center gap-1.5 shadow-md backdrop-blur-md active:scale-95 transition-transform cursor-pointer"
        >
          {zoomMultiplier > 1 ? (
            <>
              <ZoomOut className="w-3.5 h-3.5 text-emerald-400" />
              <span>Fit</span>
            </>
          ) : (
            <>
              <ZoomIn className="w-3.5 h-3.5 text-emerald-400" />
              <span>Zoom</span>
            </>
          )}
        </button>
      )}

      {/* Exact-sized layout wrapper matching the scaled 800x600 board */}
      <div
        className="relative shrink-0 transition-transform duration-200 ease-out"
        style={{
          width: scaledWidth,
          height: scaledHeight,
          transform: verticalShiftPx ? `translateY(${verticalShiftPx}px)` : undefined,
        }}
      >
        <div
          ref={mapRef}
          className="relative overflow-hidden cursor-crosshair border-2 border-amber-500/30 rounded-lg shadow-[0_0_60px_rgba(0,0,0,0.95)] bg-[#08110f] bg-[radial-gradient(#132a25_1px,transparent_1px)] [background-size:20px_20px]"
          style={{
            width: MAP_WIDTH,
            height: MAP_HEIGHT,
            transform: `scale(${effectiveScale})`,
            transformOrigin: 'top left',
          }}
          onPointerDown={handlePointerDown}
          onClick={handleMapClick}
        >
          {/* Scenery & Flagstone Path Grid */}
          <div className="absolute inset-0 grid grid-cols-[repeat(20,40px)] grid-rows-[repeat(15,40px)] pointer-events-none">
            {MAP_TILES.map((tile) => {
              const hasTower = towers.some(
                (t) =>
                  t.position.x === tile.x * GRID_SIZE + GRID_SIZE / 2 &&
                  t.position.y === tile.y * GRID_SIZE + GRID_SIZE / 2
              );
              return (
                <SceneryCell key={`${tile.x}-${tile.y}`} tile={tile} hasTower={hasTower} />
              );
            })}
          </div>

          {/* Subtle Sanctuary Grid Hairlines */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.08)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

          {/* Animated Spirit-Vein Path Conduit */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-75">
            <path
              d={pathD}
              fill="none"
              stroke="#064e3b"
              strokeWidth="6"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d={pathD}
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeDasharray="10 10"
              className="animate-[dash_10s_linear_infinite]"
            />
          </svg>

          {/* Demonic Abyss Spawn Rift Portal (Start of Path) */}
          <div
            className="absolute w-11 h-11 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 flex items-center justify-center"
            style={{
              left: ENEMY_PATH[0].x,
              top: ENEMY_PATH[0].y,
            }}
          >
            <svg width="42" height="42" viewBox="0 0 42 42" fill="none" className="animate-spin" style={{ animationDuration: '8s' }}>
              <circle cx="21" cy="21" r="18" fill="#2e1065" fillOpacity="0.7" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="5 3" />
              <polygon points="21,6 34,21 21,36 8,21" fill="#4c0519" fillOpacity="0.75" stroke="#fb7185" strokeWidth="1.2" />
              <circle cx="21" cy="21" r="5" fill="#e11d48" />
            </svg>
          </div>

          {/* Ornate Sect Mountain Gate Paifang Archway (End of Path) */}
          <div
            className="absolute w-20 h-28 pointer-events-none z-20 flex items-center justify-center"
            style={{
              left: ENEMY_PATH[ENEMY_PATH.length - 1].x - 40,
              top: ENEMY_PATH[ENEMY_PATH.length - 1].y - 56,
            }}
          >
            <svg width="80" height="112" viewBox="0 0 80 112" fill="none">
              {/* Protective Jade Barrier Field */}
              <ellipse
                cx="40"
                cy="60"
                rx="26"
                ry="42"
                fill="url(#gateGlow)"
                stroke="#34d399"
                strokeWidth="1.5"
                strokeDasharray="4 2"
              />
              {/* Upper Pagoda Roof Eaves */}
              <path
                d="M6 30Q40 16 74 30L66 38Q40 28 14 38Z"
                fill="#064e3b"
                stroke="#fbbf24"
                strokeWidth="2"
              />
              {/* Secondary Roof Tier */}
              <path
                d="M12 44Q40 34 68 44L62 50Q40 42 18 50Z"
                fill="#047857"
                stroke="#f59e0b"
                strokeWidth="1.5"
              />
              {/* Gilded Pillars */}
              <rect x="20" y="38" width="7" height="62" rx="2" fill="#78350f" stroke="#f59e0b" strokeWidth="1.5" />
              <rect x="53" y="38" width="7" height="62" rx="2" fill="#78350f" stroke="#f59e0b" strokeWidth="1.5" />
              {/* Sect Plaque */}
              <rect x="28" y="32" width="24" height="11" rx="1.5" fill="#181206" stroke="#fbbf24" strokeWidth="1.5" />
              <text
                x="40"
                y="40"
                textAnchor="middle"
                fill="#fef08a"
                fontSize="7"
                fontWeight="bold"
                fontFamily="Cinzel, serif"
              >
                山門
              </text>
              <defs>
                <radialGradient id="gateGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(40 60) scale(26 42)">
                  <stop stopColor="#10b981" stopOpacity="0.45" />
                  <stop offset="1" stopColor="#064e3b" stopOpacity="0.05" />
                </radialGradient>
              </defs>
            </svg>
          </div>

          {/* Selected Grid Bagua Placement Seal */}
          <AnimatePresence>
            {selectedGrid && (
              <motion.div
                initial={{ scale: 0.75, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.75, opacity: 0 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center"
                style={{
                  left: selectedGrid.x,
                  top: selectedGrid.y,
                  width: GRID_SIZE + 8,
                  height: GRID_SIZE + 8,
                }}
              >
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 48 48"
                  fill="none"
                  className="animate-spin"
                  style={{ animationDuration: '6s' }}
                >
                  <polygon
                    points="24,2 39,8 46,24 39,40 24,46 9,40 2,24 9,8"
                    fill="#10b981"
                    fillOpacity="0.18"
                    stroke="#fbbf24"
                    strokeWidth="2"
                    strokeDasharray="5 3"
                  />
                  <circle cx="24" cy="24" r="6" stroke="#34d399" strokeWidth="1.5" />
                </svg>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Entities */}
          {towers.map((t) => (
            <Tower key={t.id} data={t} />
          ))}
          {enemies.map((e) => (
            <Enemy key={e.id} data={e} />
          ))}
          {projectiles.map((p) => (
            <Projectile key={p.id} data={p} />
          ))}

          {/* Combat Juice Layer: Floating Damage & Spirit Stone Popups */}
          <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
            {floatingTexts.map((ft) => {
              const progress = Math.min(1, ft.age / ft.duration);
              const opacity = 1 - Math.pow(progress, 1.6);
              return (
                <div
                  key={ft.id}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 font-mono font-bold tabular-nums drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] ${
                    ft.kind === 'reward' ? 'text-xs' : 'text-[11px]'
                  } ${ft.color}`}
                  style={{
                    left: ft.position.x,
                    top: ft.position.y,
                    opacity,
                  }}
                >
                  {ft.text}
                </div>
              );
            })}
          </div>

          {/* Wave Announcement Banner */}
          <AnimatePresence>
            {waveBannerTimer > 0 && activeWaveMeta && (
              <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.2 }}
                className="absolute top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-5 py-2 rounded-xl bg-[#071210]/95 border border-amber-400/60 shadow-[0_8px_30px_rgba(0,0,0,0.85)] text-center"
              >
                <div className="text-[10px] font-mono uppercase tracking-widest text-amber-400">
                  Wave 0{activeWaveMeta.id} Incoming
                </div>
                <div className="text-sm sm:text-base font-serif font-bold text-amber-100 whitespace-nowrap">
                  {activeWaveMeta.title}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Global Freeze & Heavenly Tribulation Visual Overlays */}
          {isGlobalFreezeActive && (
            <div className="absolute inset-0 bg-sky-500/15 border-4 border-sky-300/40 pointer-events-none z-20" />
          )}
          {showLightningFlash && (
            <div className="absolute inset-0 bg-amber-200/75 pointer-events-none z-30 mix-blend-overlay transition-opacity duration-200" />
          )}

          {/* Game Over / Victory Decree Overlay */}
          <AnimatePresence>
            {(status === 'game_over' || status === 'victory') && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0 bg-[#040908]/90 flex flex-col items-center justify-center pointer-events-auto z-50 p-6 text-center backdrop-blur-md"
              >
                <motion.span
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs font-serif uppercase tracking-widest text-amber-400 mb-1"
                >
                  {status === 'victory' ? 'Immortal Mandate Fulfilled' : 'Sanctuary Breached'}
                </motion.span>
                <motion.h2
                  initial={{ scale: 0.92, y: 10, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  transition={{ delay: 0.08, duration: 0.22, ease: 'easeOut' }}
                  className={`text-4xl sm:text-6xl font-serif font-bold mb-4 tracking-wider ${
                    status === 'victory' ? 'text-amber-300' : 'text-rose-500'
                  }`}
                >
                  {status === 'victory' ? 'Sect Endures' : 'Sect Falls'}
                </motion.h2>
                <motion.div
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.16, duration: 0.22, ease: 'easeOut' }}
                  className="max-w-xl bg-[#0a1815]/95 border border-amber-500/35 p-5 rounded-xl text-slate-200 leading-relaxed text-sm sm:text-base mb-6 shadow-2xl"
                >
                  {codexEntry}
                </motion.div>
                <button
                  type="button"
                  onClick={startGame}
                  className="px-7 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 font-serif font-bold rounded-xl text-base shadow-[0_0_24px_rgba(245,158,11,0.4)] transition-all cursor-pointer"
                >
                  {status === 'victory' ? 'Defend Again' : 'Restore the Gate'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
