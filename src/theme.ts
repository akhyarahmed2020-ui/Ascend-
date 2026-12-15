// Colours, themes and the weak-to-strongest level scale.
// Values come from the agreed schematic (design/schematic.dc.html).

export const C = {
  bg: '#0E0E10',
  card: '#1A1A1E',
  cardHi: '#232328',
  line: '#2A2A30',
  lineHi: '#3A3A42',
  text: '#F4F4F6',
  textSoft: '#E4E4EC',
  textDim: '#C9C9D1',
  muted: '#9A9AA6',
  white: '#FFFFFF',
};

export const F = {
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semi: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  display: 'SpaceGrotesk_700Bold',
};

export type ThemePreset = { name: string; accent: string; accent2: string };

export const THEMES: ThemePreset[] = [
  { name: 'Ember', accent: '#FF4F1F', accent2: '#8E7CF8' },
  { name: 'Ocean', accent: '#2DD4BF', accent2: '#60A5FA' },
  { name: 'Gold', accent: '#F5B83D', accent2: '#F472B6' },
  { name: 'Toxic', accent: '#A3E635', accent2: '#22D3EE' },
  { name: 'Crimson', accent: '#EF4444', accent2: '#F59E0B' },
  { name: 'Neon', accent: '#E879F9', accent2: '#22D3EE' },
  { name: 'Frost', accent: '#7DD3FC', accent2: '#E2E8F0' },
  { name: 'Forest', accent: '#4ADE80', accent2: '#FACC15' },
  { name: 'Sunset', accent: '#FB7185', accent2: '#FDBA74' },
  { name: 'Royal', accent: '#818CF8', accent2: '#FBBF24' },
  { name: 'Lava', accent: '#F97316', accent2: '#DC2626' },
  { name: 'Mint', accent: '#6EE7B7', accent2: '#C4B5FD' },
];

// Swatches offered by every colour picker in Settings.
export const SWATCHES: { name: string; hex: string }[] = [
  { name: 'Orange', hex: '#FF4F1F' },
  { name: 'Purple', hex: '#8E7CF8' },
  { name: 'Teal', hex: '#2DD4BF' },
  { name: 'Gold', hex: '#F5B83D' },
  { name: 'Pink', hex: '#F472B6' },
  { name: 'Red', hex: '#EF4444' },
  { name: 'Lime', hex: '#A3E635' },
  { name: 'Sky', hex: '#60A5FA' },
  { name: 'Magenta', hex: '#E879F9' },
  { name: 'Mint', hex: '#6EE7B7' },
  { name: 'White', hex: '#E2E8F0' },
  { name: 'Grey', hex: '#6B6B75' },
];

export function rgba(hex: string, a: number): string {
  const v = parseInt(hex.replace('#', '').slice(0, 6), 16);
  return `rgba(${v >> 16}, ${(v >> 8) & 255}, ${v & 255}, ${a})`;
}

// Level scale used by the avatar, the power bar and the month/year grids.
// 0 Drained, 1 Weak, 2 Warming up, 3 Getting stronger, 4 Strong, 5 Strongest
export const TIER_NAMES = ['Drained', 'Weak', 'Warming up', 'Getting stronger', 'Strong', 'Strongest'];

export type StateColors = { progress: string; full: string; timeout: string };

export function tierColors(sc: StateColors): string[] {
  return [rgba(sc.timeout, 0.55), '#2E2E35', rgba(sc.progress, 0.35), rgba(sc.progress, 0.65), sc.progress, sc.full];
}

// Default header "pictures" until the user picks their own from the gallery.
export const DEFAULT_HEADERS: Record<string, string[]> = {
  home: ['#FDBA74', '#FB7185', '#6D28D9', '#1E1B4B'],
  morning: ['#FCD34D', '#F97316', '#9A3412', '#431407'],
  day: ['#7DD3FC', '#0EA5E9', '#075985', '#0C2A3F'],
  night: ['#4338CA', '#312E81', '#1E1B4B', '#0B0B1A'],
};
