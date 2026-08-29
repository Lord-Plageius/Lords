// Guild Sigil & Banner Generator Engine
// Supports both AI prompt interpretation, procedural heraldry synth, and SVG/Canvas high-res rendering

export interface SigilConfig {
  icon: string; // 'dragon' | 'phoenix' | 'lion' | 'wolf' | 'crown' | 'swords' | 'shield' | 'quantum' | 'skull' | 'valkyrie' | 'eagle' | 'lotus'
  frame: string; // 'heater' | 'hexagon' | 'diamond' | 'gothic' | 'circle' | 'spartan'
  primaryColor: string; // Hex color for core glow & emblem
  secondaryColor: string; // Hex color for background & accents
  accentColor?: string; // Highlight glow
  texture: string; // 'obsidian' | 'carbon' | 'solar' | 'nebula' | 'runic' | 'steel'
  guildTag: string; // e.g. "TITAN", "NEXUS"
  motto?: string;
  glowIntensity?: number;
}

export const SIGIL_ICONS = [
  { id: 'dragon', label: 'Shadow Sovereign Dragon', emoji: '🐉', path: 'dragon' },
  { id: 'phoenix', label: 'Solar Phoenix Rebirth', emoji: '🔥', path: 'phoenix' },
  { id: 'lion', label: 'Imperial Cyber Lion', emoji: '🦁', path: 'lion' },
  { id: 'wolf', label: 'Fenrir Dire Wolf', emoji: '🐺', path: 'wolf' },
  { id: 'crown', label: 'Monarch Imperial Crown', emoji: '👑', path: 'crown' },
  { id: 'swords', label: 'Twin Astral Katanas', emoji: '⚔️', path: 'swords' },
  { id: 'shield', label: 'Aegis Sentinel Barrier', emoji: '🛡️', path: 'shield' },
  { id: 'quantum', label: 'Quantum Singularity Sigil', emoji: '⚛️', path: 'quantum' },
  { id: 'valkyrie', label: 'Valkyrie Wings of Valor', emoji: '🪽', path: 'valkyrie' },
  { id: 'eagle', label: 'Apex Sovereign Eagle', emoji: '🦅', path: 'eagle' },
  { id: 'skull', label: 'Phantom Monarch Skull', emoji: '💀', path: 'skull' },
  { id: 'lotus', label: 'Ethereal Void Lotus', emoji: '🪷', path: 'lotus' },
];

export const SIGIL_FRAMES = [
  { id: 'heater', label: 'Classic Heater Shield' },
  { id: 'hexagon', label: 'Cybernetic Tech Hexagon' },
  { id: 'diamond', label: 'Imperial Sovereign Diamond' },
  { id: 'gothic', label: 'Gothic Crest Shield' },
  { id: 'circle', label: 'Celestial Ring Buckler' },
  { id: 'spartan', label: 'Spartan War Shield' },
];

export const COLOR_PALETTES = [
  { id: 'void', name: 'Void Monarch', primary: '#8b5cf6', secondary: '#1e1b4b', accent: '#c084fc', glow: '#a855f7' },
  { id: 'blood', name: 'Crimson Berserker', primary: '#f43f5e', secondary: '#4c0519', accent: '#fb7185', glow: '#e11d48' },
  { id: 'solar', name: 'Solar Sovereign', primary: '#f59e0b', secondary: '#451a03', accent: '#fde047', glow: '#d97706' },
  { id: 'cyber', name: 'Neon Cyberpunk', primary: '#06b6d4', secondary: '#083344', accent: '#67e8f9', glow: '#0891b2' },
  { id: 'emerald', name: 'Jade Overlord', primary: '#10b981', secondary: '#022c22', accent: '#6ee7b7', glow: '#059669' },
  { id: 'abyssal', name: 'Abyssal Platinum', primary: '#94a3b8', secondary: '#0f172a', accent: '#f8fafc', glow: '#cbd5e1' },
];

export const TEXTURE_PRESETS = [
  { id: 'obsidian', label: 'Obsidian Plate' },
  { id: 'carbon', label: 'Carbon Fiber Weave' },
  { id: 'solar', label: 'Solar Flares' },
  { id: 'nebula', label: 'Astral Void Nebula' },
  { id: 'runic', label: 'Ancient Runic Glyphs' },
  { id: 'steel', label: 'Damascene Forged Steel' },
];

// Generate an SVG Sigil Emblem data URI
export function generateSigilSvgDataUri(config: SigilConfig): string {
  const p = config.primaryColor || '#8b5cf6';
  const s = config.secondaryColor || '#1e1b4b';
  const a = config.accentColor || '#c084fc';
  const tag = config.guildTag || 'GUILD';

  // Frame path logic
  let framePath = 'M 100 15 L 175 40 L 175 110 C 175 160 100 190 100 190 C 100 190 25 160 25 110 L 25 40 Z'; // default heater
  if (config.frame === 'hexagon') {
    framePath = 'M 100 15 L 180 55 L 180 145 L 100 185 L 20 145 L 20 55 Z';
  } else if (config.frame === 'diamond') {
    framePath = 'M 100 10 L 190 100 L 100 190 L 10 100 Z';
  } else if (config.frame === 'circle') {
    framePath = 'M 100 10 A 90 90 0 1 0 100 190 A 90 90 0 1 0 100 10 Z';
  } else if (config.frame === 'gothic') {
    framePath = 'M 100 10 Q 185 20 185 100 Q 185 160 100 190 Q 15 160 15 100 Q 15 20 100 10 Z';
  } else if (config.frame === 'spartan') {
    framePath = 'M 100 15 L 170 30 L 185 90 C 185 150 130 185 100 190 C 70 185 15 150 15 90 L 30 30 Z';
  }

  // Heraldic Icon Paths / Symbols
  let iconSvg = '';
  switch (config.icon) {
    case 'dragon':
      iconSvg = `
        <path d="M 80 50 Q 100 35 120 50 Q 140 70 125 90 Q 140 100 155 90 C 145 120 115 125 100 145 C 85 125 55 120 45 90 Q 60 100 75 90 Q 60 70 80 50 Z" fill="${p}" filter="url(#glow)"/>
        <circle cx="90" cy="65" r="3" fill="${a}"/>
        <circle cx="110" cy="65" r="3" fill="${a}"/>
        <path d="M 100 80 L 100 135 M 85 100 L 115 100" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
      `;
      break;
    case 'phoenix':
      iconSvg = `
        <path d="M 100 40 Q 130 65 160 60 Q 140 90 120 105 Q 150 130 100 155 Q 50 130 80 105 Q 60 90 40 60 Q 70 65 100 40 Z" fill="${p}" filter="url(#glow)"/>
        <path d="M 100 45 Q 115 75 100 130 Q 85 75 100 45 Z" fill="${a}"/>
      `;
      break;
    case 'lion':
      iconSvg = `
        <circle cx="100" cy="95" r="38" fill="none" stroke="${p}" stroke-width="4" filter="url(#glow)"/>
        <path d="M 75 75 L 85 60 L 95 72 L 105 72 L 115 60 L 125 75" fill="none" stroke="${p}" stroke-width="3"/>
        <polygon points="100,80 115,100 85,100" fill="${p}"/>
        <circle cx="90" cy="90" r="3" fill="${a}"/>
        <circle cx="110" cy="90" r="3" fill="${a}"/>
        <path d="M 85 110 Q 100 125 115 110" stroke="${a}" stroke-width="2" fill="none"/>
      `;
      break;
    case 'wolf':
      iconSvg = `
        <polygon points="100,50 125,65 140,50 130,95 100,140 70,95 60,50 75,65" fill="${p}" filter="url(#glow)"/>
        <polygon points="100,75 115,105 85,105" fill="${s}"/>
        <circle cx="85" cy="85" r="3" fill="${a}"/>
        <circle cx="115" cy="85" r="3" fill="${a}"/>
      `;
      break;
    case 'crown':
      iconSvg = `
        <polygon points="60,115 60,75 78,95 100,60 122,95 140,75 140,115" fill="${p}" filter="url(#glow)"/>
        <circle cx="60" cy="70" r="4" fill="${a}"/>
        <circle cx="100" cy="55" r="5" fill="${a}"/>
        <circle cx="140" cy="70" r="4" fill="${a}"/>
        <rect x="60" y="118" width="80" height="8" rx="2" fill="${a}"/>
      `;
      break;
    case 'swords':
      iconSvg = `
        <line x1="55" y1="55" x2="145" y2="145" stroke="${p}" stroke-width="6" stroke-linecap="round" filter="url(#glow)"/>
        <line x1="145" y1="55" x2="55" y2="145" stroke="${p}" stroke-width="6" stroke-linecap="round" filter="url(#glow)"/>
        <line x1="70" y1="60" x2="60" y2="70" stroke="${a}" stroke-width="8" stroke-linecap="round"/>
        <line x1="130" y1="60" x2="140" y2="70" stroke="${a}" stroke-width="8" stroke-linecap="round"/>
        <circle cx="100" cy="100" r="10" fill="${s}" stroke="${a}" stroke-width="2"/>
      `;
      break;
    case 'quantum':
      iconSvg = `
        <ellipse cx="100" cy="100" rx="45" ry="18" fill="none" stroke="${p}" stroke-width="3" transform="rotate(30 100 100)" filter="url(#glow)"/>
        <ellipse cx="100" cy="100" rx="45" ry="18" fill="none" stroke="${p}" stroke-width="3" transform="rotate(-30 100 100)" filter="url(#glow)"/>
        <ellipse cx="100" cy="100" rx="45" ry="18" fill="none" stroke="${p}" stroke-width="3" transform="rotate(90 100 100)" filter="url(#glow)"/>
        <circle cx="100" cy="100" r="8" fill="${a}"/>
      `;
      break;
    case 'valkyrie':
      iconSvg = `
        <path d="M 100 90 C 130 50 170 50 160 110 C 140 110 120 100 100 125 C 80 100 60 110 40 110 C 30 50 70 50 100 90 Z" fill="${p}" filter="url(#glow)"/>
        <polygon points="100,55 108,125 92,125" fill="${a}"/>
        <circle cx="100" cy="50" r="4" fill="${a}"/>
      `;
      break;
    default:
      iconSvg = `
        <polygon points="100,50 135,115 65,115" fill="${p}" filter="url(#glow)"/>
        <circle cx="100" cy="95" r="12" fill="${s}" stroke="${a}" stroke-width="3"/>
        <line x1="100" y1="40" x2="100" y2="135" stroke="${a}" stroke-width="2"/>
      `;
      break;
  }

  const rawSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${s}"/>
          <stop offset="100%" stop-color="#020617"/>
        </linearGradient>
        <linearGradient id="borderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${a}"/>
          <stop offset="50%" stop-color="${p}"/>
          <stop offset="100%" stop-color="${s}"/>
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <!-- Frame Outline & Fill -->
      <path d="${framePath}" fill="url(#bgGrad)" stroke="url(#borderGrad)" stroke-width="4" filter="url(#glow)"/>
      <path d="${framePath}" fill="none" stroke="${a}" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.6"/>

      <!-- Central Heraldic Emblem -->
      <g>
        ${iconSvg}
      </g>

      <!-- Tag Banner Plaque -->
      <rect x="50" y="162" width="100" height="20" rx="4" fill="${s}" stroke="${a}" stroke-width="1.5"/>
      <text x="100" y="176" fill="${a}" font-family="monospace" font-weight="bold" font-size="10" text-anchor="middle" letter-spacing="2">${tag}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(rawSvg)}`;
}

// Generate Full Guild Banner SVG Data URI
export function generateGuildBannerSvgDataUri(config: SigilConfig, guildName: string): string {
  const p = config.primaryColor || '#8b5cf6';
  const s = config.secondaryColor || '#1e1b4b';
  const a = config.accentColor || '#c084fc';
  const tag = config.guildTag || 'TITAN';
  const motto = config.motto || 'DISCIPLINE • MASTERY • SOVEREIGNTY';

  const rawSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 240" width="800" height="240">
      <defs>
        <linearGradient id="bannerBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#020617"/>
          <stop offset="50%" stop-color="${s}"/>
          <stop offset="100%" stop-color="#020617"/>
        </linearGradient>
        <linearGradient id="goldText" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="50%" stop-color="${a}"/>
          <stop offset="100%" stop-color="${p}"/>
        </linearGradient>
        <filter id="bglow">
          <feGaussianBlur stdDeviation="8" result="blur"/>
          <feComposite in="SourceGraphic" in2="blur" operator="over"/>
        </filter>
      </defs>

      <!-- Main Banner Background -->
      <rect x="0" y="0" width="800" height="240" rx="16" fill="url(#bannerBg)"/>
      <rect x="6" y="6" width="788" height="228" rx="12" fill="none" stroke="${p}" stroke-width="2" opacity="0.4"/>
      
      <!-- Tech Grid & Accents -->
      <line x1="20" y1="20" x2="120" y2="20" stroke="${a}" stroke-width="2"/>
      <line x1="20" y1="20" x2="20" y2="120" stroke="${a}" stroke-width="2"/>
      <line x1="780" y1="220" x2="680" y2="220" stroke="${a}" stroke-width="2"/>
      <line x1="780" y1="220" x2="780" y2="120" stroke="${a}" stroke-width="2"/>

      <!-- Ambient Glow Orbs -->
      <circle cx="120" cy="120" r="70" fill="${p}" opacity="0.18" filter="url(#bglow)"/>
      <circle cx="680" cy="120" r="60" fill="${a}" opacity="0.12" filter="url(#bglow)"/>

      <!-- Embedded Sigil Placeholder (Left) -->
      <g transform="translate(40, 20)">
        <polygon points="80,10 140,30 140,110 80,170 20,110 20,30" fill="${s}" stroke="${a}" stroke-width="3" filter="url(#bglow)"/>
        <text x="80" y="105" fill="${a}" font-family="sans-serif" font-weight="900" font-size="28" text-anchor="middle">★</text>
        <rect x="35" y="145" width="90" height="18" rx="3" fill="#020617" stroke="${p}" stroke-width="1.5"/>
        <text x="80" y="158" fill="${a}" font-family="monospace" font-weight="bold" font-size="10" text-anchor="middle">[${tag}]</text>
      </g>

      <!-- Guild Header & Details (Center/Right) -->
      <g transform="translate(230, 60)">
        <!-- Tag Pill -->
        <rect x="0" y="0" width="80" height="22" rx="4" fill="${p}" opacity="0.25"/>
        <rect x="0" y="0" width="80" height="22" rx="4" fill="none" stroke="${a}" stroke-width="1"/>
        <text x="40" y="15" fill="${a}" font-family="monospace" font-weight="bold" font-size="11" text-anchor="middle">[${tag}]</text>

        <text x="95" y="16" fill="${p}" font-family="monospace" font-size="11" letter-spacing="2">OFFICIAL HUNTER BROTHERHOOD</text>

        <!-- Guild Name -->
        <text x="0" y="60" fill="url(#goldText)" font-family="system-ui, sans-serif" font-weight="900" font-size="34" letter-spacing="1">${guildName.toUpperCase()}</text>

        <!-- Guild Motto -->
        <text x="0" y="90" fill="#94a3b8" font-family="monospace" font-size="12" letter-spacing="1.5">“${motto}”</text>

        <!-- Perks Badges -->
        <g transform="translate(0, 115)">
          <rect x="0" y="0" width="130" height="24" rx="12" fill="#020617" stroke="${p}" stroke-width="1"/>
          <text x="65" y="16" fill="${a}" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">⚡ +5% EXP RESONANCE</text>

          <rect x="140" y="0" width="130" height="24" rx="12" fill="#020617" stroke="${p}" stroke-width="1"/>
          <text x="205" y="16" fill="${a}" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">🏆 BI-MONTHLY WARS</text>
        </g>
      </g>
    </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(rawSvg)}`;
}
