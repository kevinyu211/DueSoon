// Shared colors and the class color palette.

export const Colors = {
  tint: '#3B82F6',
  background: '#F2F2F7',
  card: '#FFFFFF',
  text: '#11181C',
  secondaryText: '#687076',
  border: '#E3E3E8',
  danger: '#EF4444',
  success: '#22C55E',
  warning: '#F59E0B',
} as const;

export interface ColorSwatch {
  name: string;
  hex: string;
}

/** Curated palette so the class list stays easy to scan. */
export const CLASS_PALETTE: ColorSwatch[] = [
  { name: 'Blue', hex: '#3B82F6' },
  { name: 'Purple', hex: '#8B5CF6' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Red', hex: '#EF4444' },
  { name: 'Orange', hex: '#F97316' },
  { name: 'Amber', hex: '#F59E0B' },
  { name: 'Green', hex: '#22C55E' },
  { name: 'Teal', hex: '#14B8A6' },
  { name: 'Indigo', hex: '#6366F1' },
  { name: 'Slate', hex: '#64748B' },
];

export const DEFAULT_CLASS_COLOR = CLASS_PALETTE[0].hex;

/** Adds an alpha channel to a `#RRGGBB` hex string (alpha 0..1). */
export function withAlpha(hex: string, alpha: number): string {
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
}
