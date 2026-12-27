import React, { useState } from 'react';
import { View, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { BackButton } from '../../components/ui/BackButton';
import { Screen } from '../../components/ui/Screen';
import { AppText } from '../../components/ui/AppText';
import { AppButton } from '../../components/ui/AppButton';
import { TextInput } from '../../components/ui/TextInput';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { spacing } from '../../theme/spacing';
import { registerSchema } from '../../schemas';
import { ROUTES } from '../../constants/routes';
import { z } from '../../theme/scale';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signUp } = useAuthContext();

  const handleRegister = async () => {
    setError(null);

    const result = registerSchema.safeParse({ email, password, confirmPassword, fullName });
    if (result.error) {
      setError(result.error.issues[0]?.message ?? 'Check what you entered.');
      return;
    }

    setIsSubmitting(true);
    const { error: signUpError } = await signUp(email, password, fullName);
    setIsSubmitting(false);

    if (signUpError) {
      setError(signUpError);
      return;
    }

    router.replace(ROUTES.AUTH.VERIFY);
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={{ paddingHorizontal: z(spacing.xxl), paddingTop: z(spacing.lg), alignItems: 'flex-start' }}>
          <BackButton />
        </View>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingHorizontal: z(spacing.xxl),
          }}
          keyboardShouldPersistTaps="handled"
        >
          <AppText variant="displayMedium" style={{ marginBottom: z(spacing.sm) }}>
            Join RentIT
          </AppText>
          <AppText
            variant="bodyLarge"
            color="textSecondary"
            style={{ marginBottom: z(spacing.xxxxl) }}
          >
            Create an account to get started.
          </AppText>

          {error && (
            <AppText
              variant="bodyMedium"
              color="error"
              style={{ marginBottom: z(spacing.md) }}
              accessibilityRole="alert"
            >
              {error}
            </AppText>
          )}

          <TextInput
            label="Full name"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            autoComplete="name"
            placeholder="Alex Morgan"
          />

          <View style={{ height: z(spacing.lg) }} />

          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            placeholder="your@email.com"
          />

          <View style={{ height: z(spacing.lg) }} />

          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            placeholder="At least 8 characters"
          />

          <View style={{ height: z(spacing.lg) }} />

          <TextInput
            label="Confirm password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            placeholder="Repeat your password"
          />

          <View style={{ height: z(spacing.xxl) }} />

          <AppButton
            title="Create account"
            onPress={handleRegister}
            variant="primary"
            fullWidth
            loading={isSubmitting}
          />

          <View style={{ height: z(spacing.lg) }} />

          <AppButton
            title="Already have an account? Sign in"
            onPress={() => router.push(ROUTES.AUTH.SIGN_IN)}
            variant="ghost"
            fullWidth
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
