import React from 'react';
import { TowerType, TowerVisualType, EnemyType } from '../types';

/**
 * Custom SVG Sprite Artwork for Orthodox Sect Arrays & Demonic Path Invaders.
 * Designed in a Jade & Gold Xianxia aesthetic with crisp silhouettes at any scale.
 */

export const TowerSpriteSvg: React.FC<{
  type: TowerType;
  visualType: TowerVisualType;
  isAttacking?: boolean;
  size?: number;
}> = ({ type, visualType, isAttacking = false, size = 40 }) => {
  // 1. DISCIPLE ARCHETYPE (Outer Disciple, Inner Fire Disciple, Water Arts Disciple)
  if (visualType === 'disciple') {
    const isFire = type === 'InnerFireDisciple';
    const isWater = type === 'WaterArtsDisciple';

    const primaryHue = isFire ? '#f43f5e' : isWater ? '#38bdf8' : '#10b981';
    const secondaryHue = isFire ? '#fbbf24' : isWater ? '#bae6fd' : '#6ee7b7';
    const robeHue = isFire ? '#4c0519' : isWater ? '#082f49' : '#064e3b';

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`transition-transform duration-150 ${isAttacking ? 'scale-115 brightness-125' : 'scale-100'}`}
      >
        {/* Outer Lotus Formation Base */}
        <circle
          cx="24"
          cy="24"
          r="20"
          fill="#071210"
          stroke={primaryHue}
          strokeWidth="1.75"
          strokeOpacity="0.85"
        />
        {/* 8-Point Lotus Petals */}
        <polygon
          points="24,3 28,12 39,9 35,20 45,24 35,28 39,39 28,36 24,45 20,36 9,39 13,28 3,24 13,20 9,9 20,12"
          fill={robeHue}
          stroke={secondaryHue}
          strokeWidth="1"
          strokeOpacity="0.55"
        />
        {/* Inner Meditation Ring */}
        <circle
          cx="24"
          cy="24"
          r="13"
          fill="#091917"
          stroke="#f59e0b"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        {/* Cultivator Silhouette (Shoulders & Crown) */}
        <path
          d="M15 31C15 26 19 24 24 24C29 24 33 26 33 31"
          fill={primaryHue}
          fillOpacity="0.35"
          stroke={secondaryHue}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="24" cy="18" r="4.5" fill="#fde68a" stroke={primaryHue} strokeWidth="1.5" />
        {/* Hairpin / Topknot */}
        <line x1="20" y1="14" x2="28" y2="14" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
        {/* Orbiting Elemental Qi Pearls */}
        <circle cx="13" cy="20" r="2.2" fill={secondaryHue} />
        <circle cx="35" cy="20" r="2.2" fill={secondaryHue} />
        {isFire && (
          <path
            d="M24 7C26 10 27 11 24 13C21 11 22 10 24 7Z"
            fill="#fbbf24"
          />
        )}
        {isWater && (
          <circle
            cx="24"
            cy="24"
            r="16.5"
            stroke="#38bdf8"
            strokeWidth="1.2"
            strokeDasharray="6 4"
          />
        )}
      </svg>
    );
  }

  // 2. SWORD FORMATION ARCHETYPE (Sword Formation, Flying Sword Array, Thousand Swords)
  if (visualType === 'swords') {
    const isGold = type === 'ThousandSwords';
    const isJade = type === 'FlyingSwordArray';
    const bladeColor = isGold ? '#fbbf24' : isJade ? '#34d399' : '#2dd4bf';
    const hiltColor = isGold ? '#fef08a' : '#f59e0b';
    const spinDuration = isGold ? '1.2s' : isJade ? '1.8s' : '2.8s';

    return (
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        {/* Static Bagua Altar Base */}
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <polygon
            points="24,3 39,9 45,24 39,39 24,45 9,39 3,24 9,9"
            fill="#071314"
            stroke={bladeColor}
            strokeWidth="1.75"
          />
          <circle cx="24" cy="24" r="11" fill="#0d1f22" stroke="#f59e0b" strokeWidth="1.2" />
          {/* Central Sovereign Sword Hilt */}
          <path d="M24 14L26.5 26L24 34L21.5 26L24 14Z" fill={bladeColor} stroke="#ffffff" strokeWidth="0.7" />
        </svg>

        {/* Orbiting Flying Spirit Blades */}
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className="absolute inset-0 animate-spin pointer-events-none"
          style={{ animationDuration: spinDuration }}
        >
          {/* North Blade */}
          <path d="M24 1L26 9L24 11L22 9L24 1Z" fill={bladeColor} />
          <line x1="21" y1="9" x2="27" y2="9" stroke={hiltColor} strokeWidth="1.5" />
          {/* South Blade */}
          <path d="M24 47L26 39L24 37L22 39L24 47Z" fill={bladeColor} />
          <line x1="21" y1="39" x2="27" y2="39" stroke={hiltColor} strokeWidth="1.5" />
          {/* East Blade */}
          <path d="M47 24L39 26L37 24L39 22L47 24Z" fill={bladeColor} />
          <line x1="39" y1="21" x2="39" y2="27" stroke={hiltColor} strokeWidth="1.5" />
          {/* West Blade */}
          <path d="M1 24L9 26L11 24L9 22L1 24Z" fill={bladeColor} />
          <line x1="9" y1="21" x2="9" y2="27" stroke={hiltColor} strokeWidth="1.5" />
          {(isGold || isJade) && (
            <>
              <circle cx="11" cy="11" r="2" fill={hiltColor} />
              <circle cx="37" cy="11" r="2" fill={hiltColor} />
              <circle cx="37" cy="37" r="2" fill={hiltColor} />
              <circle cx="11" cy="37" r="2" fill={hiltColor} />
            </>
          )}
        </svg>
      </div>
    );
  }

  // 3. FROST ARRAY ARCHETYPE (Frost Array, Glacial Domain, Absolute Zero)
  if (visualType === 'frost') {
    const isAbsolute = type === 'AbsoluteZero';
    const icePrimary = isAbsolute ? '#93c5fd' : '#38bdf8';
    const iceCore = isAbsolute ? '#eff6ff' : '#bae6fd';

    return (
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className="animate-spin"
          style={{ animationDuration: '5s' }}
        >
          <circle cx="24" cy="24" r="20" fill="#061524" stroke={icePrimary} strokeWidth="1.6" />
          {/* Hexagram Rime Seal */}
          <polygon
            points="24,5 40,33 8,33"
            fill="#0c2a44"
            fillOpacity="0.6"
            stroke={iceCore}
            strokeWidth="1.3"
          />
          <polygon
            points="24,43 40,15 8,15"
            fill="#0c2a44"
            fillOpacity="0.6"
            stroke={iceCore}
            strokeWidth="1.3"
          />
          {/* Crystalline Core */}
          <polygon
            points="24,13 31,24 24,35 17,24"
            fill={icePrimary}
            stroke="#ffffff"
            strokeWidth="1.2"
          />
          <circle cx="24" cy="24" r="3.5" fill="#ffffff" />
        </svg>
      </div>
    );
  }

  // 4. THUNDER TALISMAN ARCHETYPE (Thunder Talisman, Heavenly Tribulation)
  if (visualType === 'talisman') {
    const isTribulation = type === 'HeavenlyTribulation';
    const goldColor = isTribulation ? '#fde047' : '#f59e0b';

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={`transition-transform duration-150 ${isAttacking ? 'scale-120 brightness-125' : 'scale-100'}`}
      >
        {/* Thunder Drum Circle */}
        <circle
          cx="24"
          cy="24"
          r="20"
          fill="#181206"
          stroke={goldColor}
          strokeWidth="1.8"
        />
        <circle
          cx="24"
          cy="24"
          r="16"
          stroke="#ef4444"
          strokeWidth="1"
          strokeDasharray="4 2"
        />
        {/* Sacred Yellow Paper Talisman */}
        <rect
          x="16"
          y="8"
          width="16"
          height="32"
          rx="2"
          fill="#fef08a"
          stroke="#d97706"
          strokeWidth="1.6"
        />
        {/* Cinnabar Vermilion Lightning Sigil */}
        <path
          d="M25 12L20 23H25L22 36L29 22H24L25 12Z"
          fill="#dc2626"
          stroke="#991b1b"
          strokeWidth="0.6"
        />
        {/* Corner Thunder Sparks */}
        <circle cx="10" cy="24" r="2" fill={goldColor} />
        <circle cx="38" cy="24" r="2" fill={goldColor} />
      </svg>
    );
  }

  // 5. SECT ELDER ARCHETYPE (Sect Elder, Grand Elder, Patriarch)
  const isPatriarch = type === 'Patriarch';
  const isGrand = type === 'GrandElder';
  const rimHue = isPatriarch ? '#34d399' : isGrand ? '#fde047' : '#f59e0b';
  const auraHue = isPatriarch ? '#10b981' : '#a855f7';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className="animate-spin"
        style={{ animationDuration: isPatriarch ? '3.5s' : '6s' }}
      >
        {/* Outer Celestial Astrolabe Ring */}
        <circle cx="24" cy="24" r="21" fill="#0d0b18" stroke={rimHue} strokeWidth="2" />
        <polygon
          points="24,3 29,15 42,10 35,22 45,28 33,33 36,44 24,37 12,44 15,33 3,28 13,22 6,10 19,15"
          fill="#1b1435"
          stroke={rimHue}
          strokeWidth="1"
          strokeOpacity="0.7"
        />
        {/* Taiji Yin-Yang Core */}
        <circle cx="24" cy="24" r="12" fill="#090d16" stroke={rimHue} strokeWidth="1.5" />
        <path
          d="M24 12A12 12 0 0 1 24 36A6 6 0 0 1 24 24A6 6 0 0 0 24 12Z"
          fill={auraHue}
        />
        <circle cx="24" cy="18" r="2.3" fill="#090d16" />
        <circle cx="24" cy="30" r="2.3" fill={rimHue} />
      </svg>
    </div>
  );
};

export const EnemySpriteSvg: React.FC<{
  type: EnemyType;
  size: number;
  isHit?: boolean;
}> = ({ type, size, isHit = false }) => {
  const filterClass = isHit ? 'brightness-200 contrast-150 saturate-50' : '';

  if (type === 'DemonicGeneral') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        fill="none"
        className={`transition-transform duration-75 ${filterClass}`}
      >
        {/* Abyssal Sovereign Aura */}
        <circle cx="22" cy="22" r="20" fill="#2e1065" stroke="#c084fc" strokeWidth="2" />
        {/* Curved Demon Horns */}
        <path
          d="M9 14C6 7 12 4 16 11M35 14C38 7 32 4 28 11"
          stroke="#f59e0b"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Armored Warlord Mask */}
        <polygon
          points="22,8 34,18 30,35 14,35 10,18"
          fill="#4c1d95"
          stroke="#e879f9"
          strokeWidth="1.5"
        />
        {/* Glowing Crimson Eyes */}
        <polygon points="15,20 20,22 16,24" fill="#f43f5e" />
        <polygon points="29,20 24,22 28,24" fill="#f43f5e" />
        {/* Forehead Blood Sigil */}
        <polygon points="22,12 24,16 22,19 20,16" fill="#fbbf24" />
      </svg>
    );
  }

  if (type === 'BeastTideWolf') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        className={filterClass}
      >
        <polygon
          points="16,3 27,11 24,27 16,30 8,27 5,11"
          fill="#451a03"
          stroke="#f97316"
          strokeWidth="1.6"
        />
        {/* Wolf Ears */}
        <polygon points="7,11 9,3 14,8" fill="#9a3412" stroke="#fdba74" strokeWidth="1" />
        <polygon points="25,11 23,3 18,8" fill="#9a3412" stroke="#fdba74" strokeWidth="1" />
        {/* Feral Eyes */}
        <circle cx="12" cy="16" r="2" fill="#fde047" />
        <circle cx="20" cy="16" r="2" fill="#fde047" />
      </svg>
    );
  }

  if (type === 'ArmoredDisciple') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        className={filterClass}
      >
        {/* Heavy Octagonal Iron Shield */}
        <polygon
          points="18,2 29,7 34,18 29,29 18,34 7,29 2,18 7,7"
          fill="#1c1917"
          stroke="#a8a29e"
          strokeWidth="2.2"
        />
        <polygon
          points="18,7 26,11 29,18 26,25 18,29 10,25 7,18 10,11"
          fill="#44403c"
          stroke="#ef4444"
          strokeWidth="1.4"
        />
        <line x1="11" y1="16" x2="25" y2="16" stroke="#f87171" strokeWidth="2.2" />
      </svg>
    );
  }

  if (type === 'DemonicScout') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        className={filterClass}
      >
        {/* Blood-Wing Bat Silhouette */}
        <polygon
          points="16,3 30,16 22,20 16,29 10,20 2,16"
          fill="#881337"
          stroke="#fb7185"
          strokeWidth="1.6"
        />
        <circle cx="13" cy="14" r="1.8" fill="#fef08a" />
        <circle cx="19" cy="14" r="1.8" fill="#fef08a" />
      </svg>
    );
  }

  if (type === 'RogueCultivator') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        className={filterClass}
      >
        <circle cx="16" cy="16" r="13" fill="#450a0a" stroke="#f43f5e" strokeWidth="1.75" />
        {/* Straw Conical Hat / Bamboo Hat Top-Down */}
        <circle cx="16" cy="16" r="9" fill="#27272a" stroke="#fb7185" strokeWidth="1.2" strokeDasharray="3 2" />
        <circle cx="16" cy="16" r="3.5" fill="#e11d48" />
      </svg>
    );
  }

  // Default: Tier1Enemy (Miasma Imp)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={filterClass}
    >
      <circle cx="16" cy="16" r="12" fill="#064e3b" stroke="#34d399" strokeWidth="1.6" />
      <polygon points="10,9 13,4 15,10" fill="#10b981" />
      <polygon points="22,9 19,4 17,10" fill="#10b981" />
      <circle cx="12.5" cy="15.5" r="2" fill="#fde047" />
      <circle cx="19.5" cy="15.5" r="2" fill="#fde047" />
      <path d="M12 21Q16 24 20 21" stroke="#6ee7b7" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};
