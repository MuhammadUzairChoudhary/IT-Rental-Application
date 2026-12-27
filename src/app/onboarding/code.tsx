import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { OnboardingLayout, font, ob, styles } from '../../features/onboarding/ui';
import { sendPhoneCode, verifyPhoneCode } from '../../features/auth/authService';
import { createStyles } from '../../theme/scale';

export default function CodeScreen() {
  const { phone = '' } = useLocalSearchParams<{ phone: string }>();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const shownPhone = phone.replace(/^(\+\d{2})(\d{3})(\d{3})(\d+)$/, '$1 $2 $3 $4');

  const verify = async () => {
    if (code.length !== 6) {
      setError('Enter all 6 digits.');
      return;
    }
    setError(null);
    setBusy(true);
    const result = await verifyPhoneCode(phone, code);
    setBusy(false);
    if (result.error) setError(result.error);
    else router.replace('/onboarding/name');
  };

  const resend = async () => {
    const result = await sendPhoneCode(phone);
    setError(result.error ?? null);
  };

  return (
    <OnboardingLayout
      title="Enter verification code"
      subtitle={`Enter the 6-digit code sent to ${shownPhone}.`}
      action="Verify code"
      onAction={verify}
      busy={busy}
      links={[
        { label: 'Resend code', onPress: resend },
        { label: 'Change number', onPress: () => router.back() },
      ]}
    >
      <View style={local.boxes}>
        {Array.from({ length: 6 }, (_, i) => (
          <View key={i} style={local.box}>
            <Text style={local.digit}>{code[i] ?? ''}</Text>
          </View>
        ))}
        {/* One real field over the boxes, so paste and SMS autofill work. */}
        <TextInput
          value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          maxLength={6}
          autoFocus
          caretHidden
          accessibilityLabel="Verification code"
          style={local.hidden}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </OnboardingLayout>
  );
}

const local = createStyles({
  boxes: { flexDirection: 'row', gap: 10 },
  box: {
    flex: 1,
    height: 58,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ob.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontFamily: font.bold, fontSize: 24, lineHeight: 32, color: ob.text },
  hidden: { ...StyleSheet.absoluteFillObject, opacity: 0 },
});
