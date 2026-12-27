import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { OnboardingLayout, font, ob, styles } from '../../features/onboarding/ui';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { getRepositories } from '../../repositories';
import { createStyles, z } from '../../theme/scale';

export default function NameScreen() {
  const { user } = useAuthContext();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const fullName = name.trim();
    if (!fullName) {
      setError('Enter your name.');
      return;
    }
    setBusy(true);
    try {
      if (user) await getRepositories().profiles.updateProfile(user.id, { fullName });
      router.replace('/onboarding/done');
    } catch {
      setError('Your name could not be saved. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <OnboardingLayout
      title="Tell us your name"
      subtitle="Use the same profile to rent equipment or list it for others."
      action="Continue"
      onAction={save}
      busy={busy}
    >
      <View style={{ gap: z(8) }}>
        <Text style={styles.label}>Full name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Ahmed Khan"
          placeholderTextColor={ob.placeholder}
          autoComplete="name"
          accessibilityLabel="Full name"
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
      <View style={local.photoRow}>
        <View style={local.icon}>
          <Ionicons name="camera-outline" size={z(18)} color={ob.blue} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={local.photoTitle}>Add a profile photo</Text>
          <Text style={styles.cardBody}>Optional</Text>
        </View>
        <Ionicons name="chevron-forward" size={z(16)} color={ob.blue} />
      </View>
    </OnboardingLayout>
  );
}

const local = createStyles({
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 70,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: ob.border,
    paddingHorizontal: 16,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: ob.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoTitle: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 20, color: ob.text },
});
