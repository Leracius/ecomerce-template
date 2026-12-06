import type { CSSProperties } from 'react';
import { PalettePresetId, ShapeStyle, ThemeConfig } from '../types/store';

export interface PalettePreset {
  id: Exclude<PalettePresetId, 'custom'>;
  name: string;
  description: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  headerBg: string;
  topbarBg: string;
}

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 'cobalt',
    name: 'Titanio & Cobalto',
    description: 'Precisión técnica y blanco arquitectónico',
    accent: '#2563EB',
    accentHover: '#1D4ED8',
    accentSoft: 'rgba(37, 99, 235, 0.09)',
    headerBg: '#0F172A',
    topbarBg: '#090E1A',
  },
  {
    id: 'emerald',
    name: 'Grafito & Esmeralda',
    description: 'Hardware limpio con acento verde mineral',
    accent: '#059669',
    accentHover: '#047857',
    accentSoft: 'rgba(5, 150, 105, 0.09)',
    headerBg: '#111827',
    topbarBg: '#0B0F17',
  },
  {
    id: 'violet',
    name: 'Índigo Studio',
    description: 'Diseño digital de alto contraste',
    accent: '#4F46E5',
    accentHover: '#4338CA',
    accentSoft: 'rgba(79, 70, 229, 0.09)',
    headerBg: '#131224',
    topbarBg: '#0B0A17',
  },
  {
    id: 'amber',
    name: 'Ónix & Cobre',
    description: 'Estética industrial en tonos cálidos',
    accent: '#C2410C',
    accentHover: '#9A3412',
    accentSoft: 'rgba(194, 65, 12, 0.09)',
    headerBg: '#18181B',
    topbarBg: '#101012',
  },
  {
    id: 'crimson',
    name: 'Cian Ártico',
    description: 'Azul glaciar frío y superficies neutras',
    accent: '#0284C7',
    accentHover: '#0369A1',
    accentSoft: 'rgba(2, 132, 199, 0.09)',
    headerBg: '#0C1726',
    topbarBg: '#070F1A',
  },
];

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  paletteId: 'cobalt',
  customAccent: '#2563EB',
  surfaceMode: 'light',
  shapeStyle: 'balanced',
  bannerStyle: 'split-editorial',
  gridColumns: 3,
  showCategoryBanners: true,
  showHotDeal: true,
  showComparisonColumns: true,
};

function darkenHex(hex: string, amount = 0.16): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.floor(((num >> 16) & 0xff) * (1 - amount)));
  const g = Math.max(0, Math.floor(((num >> 8) & 0xff) * (1 - amount)));
  const b = Math.max(0, Math.floor((num & 0xff) * (1 - amount)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(37, 99, 235, ${alpha})`;
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const SHAPE_RADII: Record<ShapeStyle, { card: string; control: string; pill: string }> = {
  sharp: { card: '2px', control: '2px', pill: '4px' },
  balanced: { card: '12px', control: '8px', pill: '9999px' },
  rounded: { card: '20px', control: '14px', pill: '9999px' },
};

export function getThemeCssVars(config: ThemeConfig): CSSProperties {
  const preset =
    PALETTE_PRESETS.find((p) => p.id === config.paletteId) ?? PALETTE_PRESETS[0];

  const accent = config.paletteId === 'custom' ? config.customAccent : preset.accent;
  const accentHover =
    config.paletteId === 'custom' ? darkenHex(config.customAccent, 0.16) : preset.accentHover;
  const accentSoft =
    config.paletteId === 'custom' ? hexToRgba(config.customAccent, 0.11) : preset.accentSoft;

  const isDark = config.surfaceMode === 'dark';
  const radii = SHAPE_RADII[config.shapeStyle];

  return {
    '--accent': accent,
    '--accent-hover': accentHover,
    '--accent-soft': accentSoft,
    '--header-bg': isDark ? '#0B0F19' : preset.headerBg,
    '--topbar-bg': isDark ? '#060911' : preset.topbarBg,
    '--nav-bg': isDark ? '#0F1524' : '#FFFFFF',
    '--bg-page': isDark ? '#0A0E17' : '#FFFFFF',
    '--bg-subtle': isDark ? '#111827' : '#F8FAFC',
    '--bg-stage': isDark ? '#161F30' : '#F1F5F9',
    '--bg-card': isDark ? '#111827' : '#FFFFFF',
    '--text-main': isDark ? '#F8FAFC' : '#0F172A',
    '--text-muted': isDark ? '#94A3B8' : '#475569',
    '--text-subtle': isDark ? '#64748B' : '#94A3B8',
    '--border-color': isDark ? '#1E293B' : '#E2E8F0',
    '--border-soft': isDark ? '#172033' : '#F1F5F9',
    '--btn-dark': isDark ? '#1E293B' : '#0F172A',
    '--radius-card': radii.card,
    '--radius-control': radii.control,
    '--radius-pill': radii.pill,
  } as CSSProperties;
}
