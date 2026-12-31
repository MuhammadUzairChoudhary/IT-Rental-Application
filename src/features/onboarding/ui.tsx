/**
 * Shared pieces of the onboarding screens, measured from the Figma "Final" page
 * (390pt wide frames). The design is light only, so these colours are fixed.
 */
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEdges } from '../../theme/edges';
import { fontFamilies } from '../../theme/typography';
import { ROUTES } from '../../constants/routes';
import { colors } from '../../theme/colors';
import { createStyles, z } from '../../theme/scale';
import { fill, glass, shadows } from '../../theme/figma';

export const ob = {
  blue: colors.accent,
  soft: colors.accentSubtle,
  text: colors.textPrimary,
  secondary: colors.textSecondary,
  placeholder: colors.textDisabled,
  field: colors.surfaceSunken,
  border: colors.divider,
  white: colors.surface,
} as const;

export const font = fontFamilies.inter;

interface LayoutProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  action: string;
  onAction: () => void;
  busy?: boolean;
  links?: { label: string; onPress: () => void }[];
}

export function OnboardingLayout({
  title,
  subtitle,
  children,
  action,
  onAction,
  busy,
  links,
}: LayoutProps) {
  const insets = useEdges();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace(ROUTES.TABS.DISCOVER));

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.frame, { paddingTop: Math.max(insets.top, z(44)) + z(4) }]}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Pressable feel="icon" onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
              <Ionicons name="chevron-back" size={z(20)} color={ob.text} />
            </Pressable>
            <Ionicons name="ellipsis-horizontal" size={z(18)} color={ob.secondary} />
          </View>
          <View style={styles.heading}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {children}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, z(32)) }]}>
          <Pressable
            onPress={onAction}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, (pressed || busy) && styles.pressed]}
          >
            <Text style={styles.buttonText}>{action}</Text>
          </Pressable>
          {links ? (
            <View style={styles.links}>
              {links.map((link, i) => (
                <React.Fragment key={link.label}>
                  {i > 0 ? <Text style={styles.link}> · </Text> : null}
                  <Pressable feel="link" onPress={link.onPress} accessibilityRole="button" hitSlop={8}>
                    <Text style={styles.link}>{link.label}</Text>
                  </Pressable>
                </React.Fragment>
              ))}
            </View>
          ) : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

export const styles = createStyles({
  root: { flex: 1, backgroundColor: ob.white, alignItems: 'center' },
  frame: { flex: 1, width: '100%', maxWidth: 440 },
  content: { paddingHorizontal: 21, gap: 16, paddingBottom: 16 },
  header: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -4,
  },
  heading: { gap: 4 },
  title: { fontFamily: font.bold, fontSize: 24, lineHeight: 32, color: ob.text },
  subtitle: { fontFamily: font.regular, fontSize: 16, lineHeight: 22, color: ob.secondary },
  footer: { paddingHorizontal: 21, gap: 8 },
  button: {
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...fill.primary,
    ...shadows.primary,
    ...glass(10),
  },
  pressed: { opacity: 0.7 },
  buttonText: { fontFamily: font.bold, fontSize: 15, lineHeight: 20, color: ob.white },
  links: { flexDirection: 'row', justifyContent: 'center' },
  link: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 19, color: ob.blue },
  card: {
    backgroundColor: ob.field,
    borderWidth: 1,
    borderColor: ob.border,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  cardTitle: { fontFamily: font.bold, fontSize: 19, lineHeight: 26, color: ob.text },
  cardBody: { fontFamily: font.regular, fontSize: 14, lineHeight: 19, color: ob.secondary },
  label: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 18, color: ob.text },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ob.border,
    backgroundColor: ob.field,
    paddingHorizontal: 16,
    fontFamily: font.regular,
    fontSize: 14,
    color: ob.text,
  },
  error: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: colors.error },
});
