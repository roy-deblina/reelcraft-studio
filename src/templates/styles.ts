import type { ColorPreset, FontTheme } from './types';

export interface ColorPresetConfig {
  id: ColorPreset;
  label: string;
  cssFilter: string;
  overlayColor: string;
  overlayBlend: 'soft-light' | 'multiply' | 'overlay' | 'screen' | 'normal';
  swatch: string;
}

export const COLOR_PRESETS: Record<ColorPreset, ColorPresetConfig> = {
  original: {
    id: 'original',
    label: 'Original',
    cssFilter: 'none',
    overlayColor: 'transparent',
    overlayBlend: 'normal',
    swatch: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
  },
  'warm-film': {
    id: 'warm-film',
    label: 'Warm Film',
    cssFilter: 'contrast(1.06) saturate(1.12) sepia(0.18) brightness(1.02)',
    overlayColor: 'rgba(255, 196, 130, 0.14)',
    overlayBlend: 'soft-light',
    swatch: 'linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #78350f 100%)',
  },
  'golden-hour': {
    id: 'golden-hour',
    label: 'Golden Hour',
    cssFilter:
      'contrast(1.08) saturate(1.24) sepia(0.24) hue-rotate(-8deg) brightness(1.04)',
    overlayColor: 'rgba(255, 145, 77, 0.22)',
    overlayBlend: 'soft-light',
    swatch: 'linear-gradient(135deg, #fb923c 0%, #f97316 50%, #9a3412 100%)',
  },
  'moody-teal': {
    id: 'moody-teal',
    label: 'Moody Teal',
    cssFilter: 'contrast(1.14) saturate(0.88) brightness(0.94) hue-rotate(8deg)',
    overlayColor: 'rgba(13, 148, 136, 0.22)',
    overlayBlend: 'multiply',
    swatch: 'linear-gradient(135deg, #0f766e 0%, #155e75 50%, #0f172a 100%)',
  },
  'vintage-bw': {
    id: 'vintage-bw',
    label: 'Vintage B&W',
    cssFilter: 'grayscale(1) contrast(1.22) brightness(0.98) sepia(0.08)',
    overlayColor: 'rgba(24, 24, 27, 0.12)',
    overlayBlend: 'multiply',
    swatch: 'linear-gradient(135deg, #e4e4e7 0%, #71717a 50%, #18181b 100%)',
  },
};

export interface FontThemeConfig {
  id: FontTheme;
  label: string;
  sample: string;
  displayFamily: string;
  bodyFamily: string;
  accentFamily: string;
}

export const FONT_THEMES: Record<FontTheme, FontThemeConfig> = {
  'editorial-serif': {
    id: 'editorial-serif',
    label: 'Editorial Serif',
    sample: 'Aa',
    displayFamily: '"Playfair Display", "Cormorant Garamond", Georgia, serif',
    bodyFamily: '"Cormorant Garamond", Georgia, serif',
    accentFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
  },
  'modern-sans': {
    id: 'modern-sans',
    label: 'Modern Sans',
    sample: 'Aa',
    displayFamily: '"Plus Jakarta Sans", "Inter", -apple-system, sans-serif',
    bodyFamily: '"Inter", -apple-system, sans-serif',
    accentFamily: '"JetBrains Mono", monospace',
  },
  handwritten: {
    id: 'handwritten',
    label: 'Handwritten',
    sample: 'Aa',
    displayFamily: '"Caveat", "Playfair Display", cursive',
    bodyFamily: '"Caveat", cursive',
    accentFamily: '"Plus Jakarta Sans", sans-serif',
  },
};

export interface PlaceholderPalette {
  name: string;
  imageUrl: string;
  thumbUrl: string;
  sky: string;
  glow: string;
  glowPosition: string;
  horizonFar: string;
  horizonNear: string;
  accent: string;
  style: 'coastal' | 'mountain' | 'city' | 'desert' | 'forest' | 'minimal';
}

const unsplash = (id: string, w = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=82`;

export const PLACEHOLDER_PALETTES: Record<string, PlaceholderPalette> = {
  'amalfi-sunset': {
    name: 'Amalfi Coast Sunset',
    imageUrl: unsplash('1533105079780-92b9be482077'),
    thumbUrl: unsplash('1533105079780-92b9be482077', 320),
    sky: 'linear-gradient(168deg, #1b2845 0%, #6b3b5b 38%, #d97757 74%, #f4b97f 100%)',
    glow: 'radial-gradient(circle, rgba(255,214,153,0.72) 0%, rgba(255,148,96,0.22) 45%, transparent 72%)',
    glowPosition: '70% 42%',
    horizonFar: '#40263f',
    horizonNear: '#1a1523',
    accent: '#ffd8a8',
    style: 'coastal',
  },
  'kyoto-dusk': {
    name: 'Kyoto Lantern Dusk',
    imageUrl: unsplash('1493976040374-85c8e12f0c0e'),
    thumbUrl: unsplash('1493976040374-85c8e12f0c0e', 320),
    sky: 'linear-gradient(170deg, #14172b 0%, #312c51 42%, #7c4d6b 78%, #d68c7c 100%)',
    glow: 'radial-gradient(circle, rgba(255,193,174,0.65) 0%, rgba(162,92,135,0.22) 50%, transparent 74%)',
    glowPosition: '32% 48%',
    horizonFar: '#271e38',
    horizonNear: '#120e1c',
    accent: '#fbcfe8',
    style: 'mountain',
  },
  'alpine-mist': {
    name: 'Alpine Mountain Pass',
    imageUrl: unsplash('1464822759023-fed622ff2c3b'),
    thumbUrl: unsplash('1464822759023-fed622ff2c3b', 320),
    sky: 'linear-gradient(175deg, #0f2027 0%, #203a43 44%, #4f7782 78%, #b9d6dc 100%)',
    glow: 'radial-gradient(circle, rgba(230,247,250,0.62) 0%, rgba(124,185,196,0.22) 48%, transparent 74%)',
    glowPosition: '55% 34%',
    horizonFar: '#223842',
    horizonNear: '#0f1c24',
    accent: '#bae6fd',
    style: 'mountain',
  },
  'desert-gold': {
    name: 'Ladakh Desert Ridge',
    imageUrl: unsplash('1509316975850-ff9c5deb0cd9'),
    thumbUrl: unsplash('1509316975850-ff9c5deb0cd9', 320),
    sky: 'linear-gradient(172deg, #2d1b24 0%, #7f3f2d 42%, #c97c46 76%, #f2cf94 100%)',
    glow: 'radial-gradient(circle, rgba(255,233,176,0.78) 0%, rgba(234,148,79,0.28) 46%, transparent 72%)',
    glowPosition: '62% 38%',
    horizonFar: '#592c1e',
    horizonNear: '#27120c',
    accent: '#fde68a',
    style: 'desert',
  },
  'pacific-blue': {
    name: 'Turquoise Ocean Cove',
    imageUrl: unsplash('1507525428034-b723cf961d3e'),
    thumbUrl: unsplash('1507525428034-b723cf961d3e', 320),
    sky: 'linear-gradient(170deg, #0b1b32 0%, #164e63 46%, #38bdf8 85%, #bae6fd 100%)',
    glow: 'radial-gradient(circle, rgba(224,242,254,0.68) 0%, rgba(56,189,248,0.24) 48%, transparent 72%)',
    glowPosition: '46% 36%',
    horizonFar: '#0c3547',
    horizonNear: '#071b26',
    accent: '#7dd3fc',
    style: 'coastal',
  },
  'urban-neon': {
    name: 'Tokyo Night Streets',
    imageUrl: unsplash('1503899036084-c55cdd92da26'),
    thumbUrl: unsplash('1503899036084-c55cdd92da26', 320),
    sky: 'linear-gradient(165deg, #09091a 0%, #1e153d 45%, #5b21b6 82%, #db2777 100%)',
    glow: 'radial-gradient(circle, rgba(244,114,182,0.6) 0%, rgba(124,58,237,0.28) 52%, transparent 74%)',
    glowPosition: '68% 52%',
    horizonFar: '#161130',
    horizonNear: '#080714',
    accent: '#f472b6',
    style: 'city',
  },
  'terracotta-morning': {
    name: 'Morning Café Light',
    imageUrl: unsplash('1495474472287-4d71bcdd2085'),
    thumbUrl: unsplash('1495474472287-4d71bcdd2085', 320),
    sky: 'linear-gradient(168deg, #3b2421 0%, #8c4a3c 44%, #d18666 78%, #f5d8bc 100%)',
    glow: 'radial-gradient(circle, rgba(255,232,205,0.72) 0%, rgba(217,132,96,0.25) 48%, transparent 74%)',
    glowPosition: '28% 36%',
    horizonFar: '#522c24',
    horizonNear: '#241310',
    accent: '#fed7aa',
    style: 'desert',
  },
  'nordic-pine': {
    name: 'Misty Pine Valley',
    imageUrl: unsplash('1441974231531-c6227db76b6e'),
    thumbUrl: unsplash('1441974231531-c6227db76b6e', 320),
    sky: 'linear-gradient(175deg, #0e1a18 0%, #1c3b36 48%, #476c63 82%, #a8c2b9 100%)',
    glow: 'radial-gradient(circle, rgba(212,240,231,0.58) 0%, rgba(71,108,99,0.25) 50%, transparent 74%)',
    glowPosition: '50% 30%',
    horizonFar: '#162c28',
    horizonNear: '#0a1412',
    accent: '#a7f3d0',
    style: 'forest',
  },
  'studio-noir': {
    name: 'Twilight City Skyline',
    imageUrl: unsplash('1519501025264-65ba15a82390'),
    thumbUrl: unsplash('1519501025264-65ba15a82390', 320),
    sky: 'linear-gradient(160deg, #090a0f 0%, #171a26 48%, #2a3147 84%, #444d69 100%)',
    glow: 'radial-gradient(circle, rgba(167,139,250,0.45) 0%, rgba(56,189,248,0.16) 52%, transparent 75%)',
    glowPosition: '52% 40%',
    horizonFar: '#141824',
    horizonNear: '#07080d',
    accent: '#c4b5fd',
    style: 'minimal',
  },
  'coastal-film': {
    name: 'Coastal Road Drive',
    imageUrl: unsplash('1500530855697-b586d89ba3ee'),
    thumbUrl: unsplash('1500530855697-b586d89ba3ee', 320),
    sky: 'linear-gradient(170deg, #1b3644 0%, #3d6b7d 46%, #88a9b5 78%, #e5d8c5 100%)',
    glow: 'radial-gradient(circle, rgba(255,244,225,0.68) 0%, rgba(166,192,199,0.24) 50%, transparent 74%)',
    glowPosition: '74% 34%',
    horizonFar: '#274352',
    horizonNear: '#13212a',
    accent: '#fef3c7',
    style: 'coastal',
  },
  'himalayan-lake': {
    name: 'Himalayan Blue Lake',
    imageUrl: unsplash('1506744038136-46273834b3fb'),
    thumbUrl: unsplash('1506744038136-46273834b3fb', 320),
    sky: 'linear-gradient(172deg, #0f172a 0%, #1d4ed8 46%, #38bdf8 82%, #e0f2fe 100%)',
    glow: 'radial-gradient(circle, rgba(224,242,254,0.62) 0%, rgba(56,189,248,0.2) 50%, transparent 74%)',
    glowPosition: '50% 32%',
    horizonFar: '#1e3a5f',
    horizonNear: '#0c1a2e',
    accent: '#93c5fd',
    style: 'mountain',
  },
  'santorini-white': {
    name: 'Mediterranean Cliff',
    imageUrl: unsplash('1570077188670-e3a8d69ac5ff'),
    thumbUrl: unsplash('1570077188670-e3a8d69ac5ff', 320),
    sky: 'linear-gradient(170deg, #1e3a8a 0%, #3b82f6 48%, #93c5fd 82%, #fef3c7 100%)',
    glow: 'radial-gradient(circle, rgba(255,251,235,0.75) 0%, rgba(147,197,253,0.22) 50%, transparent 74%)',
    glowPosition: '66% 36%',
    horizonFar: '#1e40af',
    horizonNear: '#0f172a',
    accent: '#fde68a',
    style: 'coastal',
  },
  'autumn-train': {
    name: 'Scenic Autumn Rail',
    imageUrl: unsplash('1476514525535-07fb3b4ae5f1'),
    thumbUrl: unsplash('1476514525535-07fb3b4ae5f1', 320),
    sky: 'linear-gradient(170deg, #1f2937 0%, #92400e 48%, #d97706 80%, #fde68a 100%)',
    glow: 'radial-gradient(circle, rgba(253,230,138,0.68) 0%, rgba(217,119,6,0.24) 50%, transparent 74%)',
    glowPosition: '42% 38%',
    horizonFar: '#451a03',
    horizonNear: '#1c1917',
    accent: '#fcd34d',
    style: 'mountain',
  },
  'paris-boulevard': {
    name: 'Paris Golden Dusk',
    imageUrl: unsplash('1502602898657-3e91760cbb34'),
    thumbUrl: unsplash('1502602898657-3e91760cbb34', 320),
    sky: 'linear-gradient(170deg, #1e1b4b 0%, #6d28d9 44%, #f472b6 80%, #fde68a 100%)',
    glow: 'radial-gradient(circle, rgba(253,230,138,0.66) 0%, rgba(244,114,182,0.22) 50%, transparent 74%)',
    glowPosition: '58% 40%',
    horizonFar: '#312e81',
    horizonNear: '#1e1b4b',
    accent: '#fbcfe8',
    style: 'city',
  },
  'tropical-palms': {
    name: 'Tropical Golden Palms',
    imageUrl: unsplash('1507525428034-b723cf961d3e'),
    thumbUrl: unsplash('1507525428034-b723cf961d3e', 320),
    sky: 'linear-gradient(168deg, #0c4a6e 0%, #0284c7 46%, #38bdf8 82%, #fed7aa 100%)',
    glow: 'radial-gradient(circle, rgba(254,215,170,0.72) 0%, rgba(56,189,248,0.24) 50%, transparent 74%)',
    glowPosition: '60% 34%',
    horizonFar: '#075985',
    horizonNear: '#082f49',
    accent: '#fed7aa',
    style: 'coastal',
  },
  'snowy-peaks': {
    name: 'Snowy Mountain Ridge',
    imageUrl: unsplash('1519681393784-d120267933ba'),
    thumbUrl: unsplash('1519681393784-d120267933ba', 320),
    sky: 'linear-gradient(175deg, #090d16 0%, #1e293b 48%, #475569 84%, #cbd5e1 100%)',
    glow: 'radial-gradient(circle, rgba(226,232,240,0.52) 0%, rgba(148,163,184,0.2) 50%, transparent 74%)',
    glowPosition: '50% 26%',
    horizonFar: '#1e293b',
    horizonNear: '#020617',
    accent: '#e2e8f0',
    style: 'mountain',
  },
};

export function getPlaceholderPalette(key: string): PlaceholderPalette {
  return PLACEHOLDER_PALETTES[key] ?? PLACEHOLDER_PALETTES['amalfi-sunset'];
}
