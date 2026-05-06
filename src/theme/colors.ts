// eBatwa — Design System Color Tokens
// The ONLY source of truth for all colors in the app.
// No hardcoded hex values outside this file.

export const colors = {
  // Backgrounds
  background: '#0a0a0a',
  surface: '#111111',
  surfaceLight: '#1a1a1a',
  surfaceElevated: '#222222',

  // Accents — red → orange spectrum ONLY
  accentPrimary: '#e8360a',
  accentSecondary: '#ff5a1f',
  accentTertiary: '#ff8c42',

  // Semantic
  success: '#22d3a5',
  danger: '#ff2d2d',

  // Text
  textPrimary: '#f5f0eb',
  textMuted: '#8a8a8a',
  textDimmed: '#5a5a5a',

  // Borders
  border: 'rgba(255,255,255,0.06)',
  borderHover: 'rgba(255,255,255,0.12)',
  borderAccent: 'rgba(232,54,10,0.25)',

  // Gradients (as arrays for LinearGradient)
  gradientPrimary: ['#e8360a', '#ff5a1f'] as const,
  gradientWarm: ['#ff5a1f', '#ff8c42'] as const,
  gradientCard: ['rgba(232,54,10,0.18)', 'rgba(255,107,0,0.08)'] as const,

  // Glows / Shadows
  shadowAccent: 'rgba(232,54,10,0.35)',
  glowAccent: 'rgba(255,90,31,0.12)',

  // Transparent overlays
  overlay: 'rgba(0,0,0,0.65)',
  overlayLight: 'rgba(0,0,0,0.35)',
} as const;

// Typography
export const fonts = {
  mono: 'SpaceMono',
  heading: 'Syne-Bold',
  headingFallback: 'System',
  body: 'System',
} as const;

// Spacing scale
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Border radii
export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;
