import React, { useState } from 'react';
import { Image, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Tap as Pressable } from '../../components/motion';
import { Select } from '../../features/addItem/ui';
import { BarButton, Page } from '../../features/account/ui';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { Icon } from '../../features/market/Icon';
import { font, ob } from '../../features/onboarding/ui';
import { ink } from '../../features/rentals/ui';
import { useUserRentals } from '../../hooks/useRentals';
import { useToast } from '../../providers/ToastProvider';
import { createStyles } from '../../theme/scale';
import { fill, glass, shadows } from '../../theme/figma';
import { colors } from '../../theme/colors';

const ISSUES = ['Deposit or condition dispute', 'Missing item or accessory', 'Item not working', 'Late return', 'App problem or bug', 'Something else'];

export default function ReportScreen() {
  const { user, isAuthenticated } = useAuthContext();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const { data: rentals } = useUserRentals(userId);
  const { showToast } = useToast();
  const [rental, setRental] = useState('');
  const [issue, setIssue] = useState('');
  const [story, setStory] = useState('');
  const [photo, setPhoto] = useState('');

  const choices = [...new Set((rentals ?? []).map((r) => `${r.listing?.gearItem?.name ?? 'Equipment'} · RIT-${r.id.replace(/\D/g, '').padStart(4, '0')}`))];
  const close = () => (router.canGoBack() ? router.back() : router.replace('/account'));

  const addPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (!result.canceled) setPhoto(result.assets[0]?.uri ?? '');
    } catch {
      showToast('Could not open your photos', 'error');
    }
  };

  return (
    <Page
      title="Report a problem"
      subtitle="Tell us what happened so our team can review it."
      bar={
        <>
          <BarButton kind="quiet" title="Cancel" onPress={close} />
          {/* There is nowhere to send a report to yet, so it says so. */}
          <BarButton title="Send report" disabled={!issue || !story.trim()} onPress={() => showToast('Sending reports is coming in the full release', 'info')} />
        </>
      }
    >
      <View style={s.field}>
        <Text style={s.label}>Related rental</Text>
        <Select label="Related rental" value={rental} options={choices} onChange={setRental} empty="You have no rentals yet." />
      </View>
      <View style={s.field}>
        <Text style={s.label}>Issue type</Text>
        <Select label="Issue type" value={issue} options={ISSUES} onChange={setIssue} />
      </View>
      <View style={s.field}>
        <Text style={s.label}>What happened?</Text>
        <TextInput
          value={story}
          onChangeText={setStory}
          multiline
          accessibilityLabel="What happened?"
          placeholder="Describe the problem"
          placeholderTextColor={ob.placeholder}
          style={s.input}
        />
      </View>
      <View style={s.field}>
        <Text style={s.label}>Supporting photo (optional)</Text>
        <Pressable style={s.add} onPress={addPhoto} accessibilityRole="button" accessibilityLabel="Add photo from gallery or camera">
          {photo ? <Image source={{ uri: photo }} style={s.thumb} /> : <Icon name="plus" box={15} color={ink} />}
          <Text style={s.addText}>{photo ? 'Change photo' : 'Add photo from gallery or camera'}</Text>
        </Pressable>
      </View>
    </Page>
  );
}

const s = createStyles({
  field: { gap: 6 },
  label: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 20, color: colors.textPrimary, paddingHorizontal: 4 },
  input: { height: 104, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 20, textAlignVertical: 'top', fontFamily: font.regular, fontSize: 15, color: ink, ...fill.control, ...shadows.soft, ...glass(8), ...({ outlineStyle: 'none' } as object) },
  add: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 48, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.divider, backgroundColor: colors.surface },
  addText: { fontFamily: font.medium, fontSize: 14, color: colors.accent },
  thumb: { width: 32, height: 32, borderRadius: 8 },
});
