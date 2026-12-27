import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { OnboardingLayout, ob, styles } from '../../features/onboarding/ui';
import { sendPhoneCode } from '../../features/auth/authService';
import { z } from '../../theme/scale';

export default function PhoneScreen() {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const number = phone.replace(/[\s-]/g, '');
    if (!/^\+\d{10,15}$/.test(number)) {
      setError('Enter your number with the country code, like +92 300 555 1234.');
      return;
    }
    setError(null);
    setBusy(true);
    const result = await sendPhoneCode(number);
    setBusy(false);
    if (result.error) setError(result.error);
    else router.push({ pathname: '/onboarding/code', params: { phone: number } });
  };

  return (
    <OnboardingLayout
      title="Sign in with phone"
      subtitle="We’ll send a verification code by SMS. You’ll return to what you were doing after sign-in."
      action="Send verification code"
      onAction={send}
      busy={busy}
      links={[{ label: 'Change country code', onPress: () => setPhone('+') }]}
    >
      <View style={{ gap: z(8) }}>
        <Text style={styles.label}>Phone number</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+92 300 555 1234"
          placeholderTextColor={ob.placeholder}
          accessibilityLabel="Phone number"
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </OnboardingLayout>
  );
}
