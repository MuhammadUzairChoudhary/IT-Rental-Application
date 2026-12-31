import { colors, themeColors, spacing, radius, typography } from '../theme';

describe('Theme Tokens', () => {
  describe('colors', () => {
    it('should preserve the exact accent color and semantic surface/text tokens', () => {
      expect(colors.accent).toBe('#1D4ED8');
      expect(colors.accentPressed).toBe('#1E40AF');
      expect(colors.canvas).toBe('#EEF1F6');
      expect(colors.surface).toBe('#FFFFFF');
      expect(colors.textPrimary).toBe('#111827');
    });

    it('should have WCAG AA semantic color sets', () => {
      expect(colors.success).toBe('#047857');
      expect(colors.warning).toBe('#B45309');
      expect(colors.error).toBe('#B91C1C');
      expect(colors.info).toBe('#1D4ED8');
    });
  });

  describe('themeColors', () => {
    it('should have light theme', () => {
      expect(themeColors.light.canvas).toBe('#EEF1F6');
      expect(themeColors.light.textPrimary).toBe('#111827');
    });

    it('should have dark theme with the same token keys', () => {
      expect(Object.keys(themeColors.dark).sort()).toEqual(Object.keys(themeColors.light).sort());
      expect(themeColors.dark.accent).toBe('#1D4ED8');
    });
  });

  describe('spacing', () => {
    it('should have the 7-token spacing scale (4, 8, 12, 16, 24, 32, 48)', () => {
      expect(Object.values(spacing)).toEqual([4, 8, 12, 16, 24, 32, 48]);
    });
  });

  describe('radius', () => {
    it('should have all radius values', () => {
      expect(radius.button).toBe(8);
      expect(radius.card).toBe(10);
      expect(radius.input).toBe(8);
      expect(radius.chip).toBe(6);
      expect(radius.image).toBe(10);
      expect(radius.bottomSheet).toBe(18);
    });
  });

  describe('typography', () => {
    it('should have the 10-role scale with 400, 600, 700 weights', () => {
      expect(typography.display.fontSize).toBe(28);
      expect(typography.display.lineHeight).toBe(34);
      expect(typography.title.fontSize).toBe(22);
      expect(typography.title.lineHeight).toBe(28);
      expect(typography.heading.fontSize).toBe(18);
      expect(typography.heading.lineHeight).toBe(24);
      expect(typography.body.fontSize).toBe(16);
      expect(typography.body.lineHeight).toBe(24);
      expect(typography.bodyStrong.fontSize).toBe(16);
      expect(typography.secondary.fontSize).toBe(14);
      expect(typography.caption.fontSize).toBe(12);
      expect(typography.button.fontSize).toBe(16);
      expect(typography.price.fontSize).toBe(20);
      expect(typography.price.fontVariant).toEqual(['tabular-nums']);
      expect(typography.code.fontSize).toBe(40);
      expect(typography.code.letterSpacing).toBe(8);
    });
  });
});
