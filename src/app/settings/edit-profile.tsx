import React, { useState } from 'react';
import { Image, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Tap as Pressable } from '../../components/motion';
import { LoadingState } from '../../components/feedback/LoadingState';
import { Select } from '../../features/addItem/ui';
import { BarButton, Page, slate } from '../../features/account/ui';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { Icon } from '../../features/market/Icon';
import { font, ob } from '../../features/onboarding/ui';
import { ink } from '../../features/rentals/ui';
import { useProfile, useUpdateProfile } from '../../hooks/useProfile';
import { useToast } from '../../providers/ToastProvider';
import { CITIES } from '../../constants/cities';
import { isMockDataEnabled } from '../../constants/env';
import { createStyles } from '../../theme/scale';
import { fill, glass, shadows } from '../../theme/figma';
import type { Profile } from '../../types/profile';
import { colors } from '../../theme/colors';

const AREAS = ['Blue Area', 'F-7 Markaz', 'G-9 Markaz', 'I-8 Markaz'].map((a) => `${a}, ${CITIES[0]}`);

/** "+923005551234" as "+92 300 555 1234". */
const phoneLabel = (phone: string) => phone.replace(/^\+?(92)(\d{3})(\d{3})(\d{4})$/, '+$1 $2 $3 $4');

function Form({ profile, userId, phone, email }: { profile: Profile; userId: string; phone: string; email: string }) {
  const { showToast } = useToast();
  const update = useUpdateProfile();
  const [name, setName] = useState(profile.fullName);
  const [area, setArea] = useState(profile.location ?? '');
  const [avatar, setAvatar] = useState(profile.avatarUrl);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('');

  const changePhoto = async () => {
    // Only the sample data can keep a picture from this phone; there is no upload yet.
    if (!isMockDataEnabled()) {
      showToast('Profile photos are coming in the full release', 'info');
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
      if (!result.canceled) setAvatar(result.assets[0]?.uri ?? avatar);
    } catch {
      showToast('Could not open your photos', 'error');
    }
  };

  const save = () =>
    update.mutate(
      { userId, input: { fullName: name.trim(), location: area || null, avatarUrl: avatar } },
      {
        onSuccess: () => {
          showToast('Profile updated', 'success');
          if (router.canGoBack()) router.back();
          else router.replace('/account');
        },
        onError: () => showToast('Could not save your profile. Please try again.', 'error'),
      },
    );

  return (
    <Page title="Edit profile" tight bar={<BarButton title="Save changes" onPress={save} disabled={!name.trim() || update.isPending} />}>
      <View style={s.photo}>
        <Pressable style={s.avatar} onPress={changePhoto} accessibilityRole="button" accessibilityLabel="Change photo">
          <View style={s.circle}>
            <Text style={s.initials}>{initials}</Text>
            {avatar ? <Image source={{ uri: avatar }} style={StyleSheet.absoluteFill} /> : null}
          </View>
          <View style={s.badge}>
            <Icon name="camera" box={13} color={ink} />
          </View>
        </Pressable>
        <Pressable feel="link" onPress={changePhoto} hitSlop={8}>
          <Text style={s.change}>Change photo</Text>
        </Pressable>
      </View>

      <View style={s.field}>
        <Text style={s.label}>Full name</Text>
        <TextInput value={name} onChangeText={setName} accessibilityLabel="Full name" style={s.input} />
      </View>
      <View style={s.field}>
        <View style={s.labelRow}>
          <Text style={s.label}>Phone number</Text>
          {phone && profile.verificationStatus === 'verified' ? (
            <View style={s.verified}>
              <Icon name="check" box={14} color={colors.accent} />
              <Text style={s.verifiedText}>Verified</Text>
            </View>
          ) : null}
        </View>
        <TextInput value={phone ? phoneLabel(phone) : ''} editable={false} placeholder="Not added" placeholderTextColor={ob.placeholder} accessibilityLabel="Phone number" style={s.input} />
      </View>
      <View style={s.field}>
        <Text style={s.label}>Email address</Text>
        <TextInput value={email} editable={false} placeholder="Not added" placeholderTextColor={ob.placeholder} accessibilityLabel="Email address" style={s.input} />
      </View>
      <View style={s.field}>
        <Text style={s.label}>Default pickup area</Text>
        <Select label="Default pickup area" value={area} options={AREAS} onChange={setArea} />
      </View>
    </Page>
  );
}

export default function EditProfileScreen() {
  const { user, isAuthenticated } = useAuthContext();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const { data: profile } = useProfile(userId);

  if (!profile) {
    return (
      <Page title="Edit profile" tight>
        <LoadingState message="Loading profile..." />
      </Page>
    );
  }
  return <Form profile={profile} userId={userId} phone={user?.phone ?? ''} email={user?.email ?? ''} />;
}

const s = createStyles({
  photo: { alignItems: 'center', gap: 8, paddingBottom: 4 },
  avatar: { width: 72, height: 74 },
  circle: { width: 72, height: 72, borderRadius: 36, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surfaceSunken },
  initials: { fontFamily: font.bold, fontSize: 22, color: ink },
  badge: { position: 'absolute', left: 48, top: 48, width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface },
  change: { fontFamily: font.semiBold, fontSize: 13, color: colors.accent },
  field: { gap: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 20 },
  label: { fontFamily: font.medium, fontSize: 13, lineHeight: 20, color: slate, paddingHorizontal: 4 },
  verified: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, width: 120, height: 32, borderRadius: 16, backgroundColor: 'rgba(239,246,255,0.9)', ...shadows.chip },
  verifiedText: { fontFamily: font.bold, fontSize: 12, lineHeight: 16, color: colors.accent },
  input: { height: 46, paddingHorizontal: 16, borderRadius: 999, fontFamily: font.regular, fontSize: 15, color: ink, ...fill.control, ...shadows.soft, ...glass(8), ...({ outlineStyle: 'none' } as object) },
});
