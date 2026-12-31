export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xxl: 24,
  xxxl: 32,
  xxxxxl: 48,
} as const;

export type SpacingToken = keyof typeof spacing;
export type SpacingValue = (typeof spacing)[SpacingToken];

export const radius = {
  button: 8,
  card: 10,
  input: 8,
  chip: 6,
  image: 10,
  bottomSheet: 18,
  sm: 8,
  md: 12,
  lg: 14,
  panel: 16,
  sheet: 24,
  pill: 999,
} as const;

export type RadiusToken = keyof typeof radius;

export const hitSlop = {
  sm: { top: 4, bottom: 4, left: 4, right: 4 },
  md: { top: 8, bottom: 8, left: 8, right: 8 },
  lg: { top: 12, bottom: 12, left: 12, right: 12 },
} as const;

export const minTouchSize = 48;

export const touchSizes = {
  buttonLarge: 52,
  buttonMedium: 48,
  buttonSmall: 40,
  buttonCompact: 32,
  buttonMinWidth: 88,
  formMaxWidth: 480,
  iconButton: 40,
  fab: 56,
  chip: 36,
  chipGap: 8,
  segmentedTab: 44,
  tabBar: 64,
  topBar: 56,
  listRowOneLine: 56,
  listRowTwoLine: 72,
  input: 52,
} as const;

export const iconSizes = {
  inline: 20,
  standard: 24,
} as const;
