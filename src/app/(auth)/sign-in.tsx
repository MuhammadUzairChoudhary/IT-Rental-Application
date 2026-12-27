import React, { useState } from 'react';
import { View, Text, TextInput as RNTextInput, KeyboardAvoidingView, Platform, ScrollView, type ViewStyle, type TextStyle } from 'react-native';
import { Tap as TouchableOpacity } from '../../components/motion';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Screen } from '../../components/ui/Screen';
import { BackButton } from '../../components/ui/BackButton';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/spacing';
import { fontFamilies, typography } from '../../theme/typography';
import { rf } from '../../theme/responsiveFont';
import { signInSchema } from '../../schemas';
import { ROUTES } from '../../constants/routes';
import { z, zs } from '../../theme/scale';

export default function SignInScreen() {
  const { colors, isDark } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn, pendingAction, setPendingAction } = useAuthContext();

  // Figma light-mode colors (hardcoded for precise match)
  const figma = {
    textDark: '#0B1220',
    textLabel: '#475569',
    textSubtitle: '#475569',
    textPlaceholder: '#94A3B8',
    textMuted: '#94A3B8',
    border: '#E2E8F0',
    darkBg: '#131C2E',
    darkBorder: '#0B1220',
  };

  // Derive mode-aware values
  const effectiveTextColor = isDark ? colors.textPrimary : figma.textDark;
  const effectiveLabelColor = isDark ? colors.textSecondary : figma.textLabel;
  const effectivePlaceholderColor = isDark ? colors.textTertiary : figma.textPlaceholder;
  const effectiveBorderColor = isDark ? colors.border : figma.border;
  const effectiveSubtitleColor = isDark ? colors.textSecondary : figma.textSubtitle;
  const effectiveMutedColor = isDark ? colors.textTertiary : figma.textMuted;
  const effectiveDarkBg = isDark ? colors.carbon850 : figma.darkBg;
  const effectiveDarkBorder = isDark ? colors.graphite700 : figma.darkBorder;

  const handleSignIn = async () => {
    setError(null);

    const result = signInSchema.safeParse({ email, password });
    if (result.error) {
      setError(result.error.issues[0]?.message ?? 'Check what you entered.');
      return;
    }

    setIsSubmitting(true);
    const { error: signInError } = await signIn(email, password);
    setIsSubmitting(false);

    if (signInError) {
      setError(signInError);
      return;
    }

    // Return user to their intended action
    if (pendingAction) {
      const { type, listingId } = pendingAction;
      setPendingAction(null);

      switch (type) {
        case 'request-rental':
          router.replace(`/rental/request/${listingId}` as any);
          break;
        case 'message-owner':
          router.replace(`/listing/${listingId}` as any);
          break;
        case 'save-listing':
          router.replace(`/listing/${listingId}` as any);
          break;
        default:
          router.replace(ROUTES.TABS.DISCOVER);
      }
    } else {
      router.replace(ROUTES.TABS.DISCOVER);
    }
  };

  // ======= Styles =======

  const inputContainerStyle: ViewStyle = {
    gap: z(8),
    width: '100%',
  };

  const labelStyle: TextStyle = {
    fontFamily: fontFamilies.inter.semiBold,
    fontSize: rf(z(12)),
    lineHeight: rf(z(16)),
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: effectiveLabelColor,
  };

  const inputStyle: ViewStyle = {
    width: '100%',
    height: z(56),
    backgroundColor: isDark ? colors.surface : colors.white,
    borderWidth: 1,
    borderColor: effectiveBorderColor,
    borderRadius: z(radius.input),
    paddingHorizontal: z(spacing.lg),
    justifyContent: 'center',
  };

  const inputTextStyle: TextStyle = {
    fontFamily: fontFamilies.inter.medium,
    fontSize: rf(z(16)),
    lineHeight: rf(z(19)),
    color: isDark ? colors.textPrimary : effectiveTextColor,
    padding: 0,
    margin: 0,
  };

  return (
    <Screen safeArea padded={false} scrollable={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ===== Header with Back Button ===== */}
          <View
            style={{
              paddingTop: z(spacing.xxxxxl),
              paddingHorizontal: z(spacing.xxl),
              paddingBottom: z(spacing.lg),
            }}
          >
            <BackButton />
          </View>

          {/* ===== Heading Area ===== */}
          <View
            style={{
              paddingHorizontal: z(spacing.xxl),
              paddingBottom: z(spacing.xxxxl),
              gap: z(12),
            }}
          >
            <Text
              style={{
                fontFamily: fontFamilies.spaceGrotesk.bold,
                fontSize: rf(z(36)),
                lineHeight: rf(z(40)),
                letterSpacing: z(-0.9),
                color: effectiveTextColor,
              }}
            >
              Sign In
            </Text>

            <Text
              style={{
                fontFamily: fontFamilies.inter.regular,
                fontSize: rf(z(16)),
                lineHeight: rf(z(26)),
                color: effectiveSubtitleColor,
              }}
            >
              Access your rentals and equipment.
            </Text>
          </View>

          {/* ===== Form ===== */}
          <View
            style={{
              paddingHorizontal: z(spacing.xxl),
              gap: z(24),
            }}
          >
            {/* Error Message */}
            {error && (
              <View
                style={{
                  backgroundColor: isDark ? colors.errorBackground : '#FEF2F2',
                  paddingHorizontal: z(spacing.lg),
                  paddingVertical: z(spacing.md),
                  borderRadius: z(radius.input),
                  borderWidth: 1,
                  borderColor: isDark ? colors.error : '#FECACA',
                }}
              >
                <Text
                  style={[
                    zs(typography.bodyMedium),
                    { color: colors.error },
                  ]}
                  accessibilityRole="alert"
                >
                  {error}
                </Text>
              </View>
            )}

            {/* Email Field */}
            <View style={inputContainerStyle}>
              <Text style={labelStyle}>Email Address</Text>
              <View style={inputStyle}>
                <RNTextInput
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  placeholder="name@example.com"
                  placeholderTextColor={effectivePlaceholderColor}
                  style={inputTextStyle}
                />
              </View>
            </View>

            {/* Password Field */}
            <View style={inputContainerStyle}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text style={labelStyle}>Password</Text>
                <TouchableOpacity feel="link"
                  onPress={() => {
                    // TODO: Navigate to Forgot Password
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Forgot password"
                >
                  <Text
                    style={{
                      fontFamily: fontFamilies.inter.medium,
                      fontSize: rf(z(12)),
                      lineHeight: rf(z(16)),
                      letterSpacing: 0.3,
                      textTransform: 'uppercase',
                      color: isDark ? colors.textPrimary : figma.textDark,
                    }}
                  >
                    Forgot?
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                style={[
                  inputStyle,
                  {
                    paddingRight: z(48),
                    flexDirection: 'row',
                    alignItems: 'center',
                  },
                ]}
              >
                <RNTextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="password"
                  placeholder="••••••••"
                  placeholderTextColor={effectivePlaceholderColor}
                  style={[inputTextStyle, { flex: 1 }]}
                />
                <TouchableOpacity feel="icon"
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={{
                    position: 'absolute',
                    right: z(spacing.lg),
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={z(18)}
                    color={effectiveMutedColor}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Sign In Button */}
            <TouchableOpacity
              onPress={handleSignIn}
              disabled={isSubmitting}
              activeOpacity={0.8}
              style={{
                width: '100%',
                height: z(56),
                backgroundColor: colors.primary,
                borderRadius: z(radius.button),
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: z(20),
                elevation: 4,
                opacity: isSubmitting ? 0.7 : 1,
              }}
              accessibilityRole="button"
              accessibilityLabel="Sign In"
            >
              {isSubmitting ? (
                <Ionicons name="sync-outline" size={z(22)} color={colors.white} />
              ) : (
                <Text
                  style={{
                    fontFamily: fontFamilies.spaceGrotesk.bold,
                    fontSize: rf(z(16)),
                    lineHeight: rf(z(24)),
                    letterSpacing: 0.8,
                    textTransform: 'uppercase',
                    color: colors.white,
                  }}
                >
                  Sign In
                </Text>
              )}
            </TouchableOpacity>

            {/* ===== "or continue with" Divider ===== */}
            <View
              style={{
                paddingVertical: z(spacing.xxxxl),
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: z(16),
                }}
              >
                <View
                  style={{
                    flex: 1,
                    height: 1,
                    backgroundColor: isDark ? colors.graphite700 : figma.border,
                  }}
                />
                <Text
                  style={{
                    fontFamily: fontFamilies.inter.bold,
                    fontSize: rf(z(11)),
                    lineHeight: rf(z(16)),
                    letterSpacing: z(1.1),
                    textTransform: 'uppercase',
                    color: effectiveLabelColor,
                  }}
                >
                  or continue with
                </Text>
                <View
                  style={{
                    flex: 1,
                    height: 1,
                    backgroundColor: isDark ? colors.graphite700 : figma.border,
                  }}
                />
              </View>
            </View>

            {/* ===== Social Buttons ===== */}
            <View
              style={{
                flexDirection: 'row',
                gap: z(16),
              }}
            >
              {/* Apple Button */}
              <TouchableOpacity
                onPress={() => {
                  // TODO: Implement Apple Sign In
                }}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  height: z(56),
                  backgroundColor: effectiveDarkBg,
                  borderWidth: 1,
                  borderColor: effectiveDarkBorder,
                  borderRadius: z(radius.button),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: z(12),
                }}
                accessibilityRole="button"
                accessibilityLabel="Sign in with Apple"
              >
                <Ionicons name="logo-apple" size={z(18)} color={colors.white} />
                <Text
                  style={{
                    fontFamily: fontFamilies.inter.medium,
                    fontSize: rf(z(14)),
                    lineHeight: rf(z(20)),
                    color: colors.white,
                    letterSpacing: 0.021,
                  }}
                >
                  Apple
                </Text>
              </TouchableOpacity>

              {/* Google Button */}
              <TouchableOpacity
                onPress={() => {
                  // TODO: Implement Google Sign In
                }}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  height: z(56),
                  backgroundColor: effectiveDarkBg,
                  borderWidth: 1,
                  borderColor: effectiveDarkBorder,
                  borderRadius: z(radius.button),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: z(12),
                }}
                accessibilityRole="button"
                accessibilityLabel="Sign in with Google"
              >
                <Ionicons name="logo-google" size={z(18)} color={colors.white} />
                <Text
                  style={{
                    fontFamily: fontFamilies.inter.medium,
                    fontSize: rf(z(14)),
                    lineHeight: rf(z(20)),
                    color: colors.white,
                    letterSpacing: 0.018,
                  }}
                >
                  Google
                </Text>
              </TouchableOpacity>
            </View>

            {/* ===== "Don't have an account? Register" ===== */}
            <View
              style={{
                paddingTop: z(spacing.xxxxxl),
                paddingBottom: z(spacing.xxxl),
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  gap: z(4),
                }}
              >
                <Text
                  style={{
                    fontFamily: fontFamilies.inter.regular,
                    fontSize: rf(z(14)),
                    lineHeight: rf(z(20)),
                    color: effectiveMutedColor,
                  }}
                >
                  Don't have an account?
                </Text>
                <TouchableOpacity feel="link"
                  onPress={() => router.push(ROUTES.AUTH.REGISTER)}
                  accessibilityRole="button"
                  accessibilityLabel="Register"
                >
                  <Text
                    style={{
                      fontFamily: fontFamilies.inter.semiBold,
                      fontSize: rf(z(14)),
                      lineHeight: rf(z(20)),
                      letterSpacing: 0.0049,
                      color: isDark ? colors.textPrimary : figma.darkBg,
                    }}
                  >
                    Register
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* ===== Page Indicator ===== */}
            <View
              style={{
                paddingBottom: z(spacing.xxxl),
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: z(8),
                  opacity: 0.2,
                }}
              >
                <View
                  style={{
                    width: z(6),
                    height: z(6),
                    borderRadius: z(9999),
                    backgroundColor: colors.primary,
                  }}
                />
                <View
                  style={{
                    width: z(48),
                    height: 1,
                    backgroundColor: colors.primary,
                  }}
                />
                <View
                  style={{
                    width: z(6),
                    height: z(6),
                    borderRadius: z(9999),
                    backgroundColor: colors.primary,
                  }}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
