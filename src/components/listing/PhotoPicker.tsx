import React, { useState } from 'react';
import { View, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AppText } from '../ui/AppText';
import { AppButton } from '../ui/AppButton';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { z } from '../../theme/scale';

export const MAX_PHOTOS = 6;

export interface PhotoItem {
  /** Local file for a new photo, or the public URL of one already saved. */
  uri: string;
  /** Set for photos already saved on the listing. */
  existingId?: string;
}

interface PhotoPickerProps {
  photos: PhotoItem[];
  onChange: (photos: PhotoItem[]) => void;
}

export function PhotoPicker({ photos, onChange }: PhotoPickerProps) {
  const { colors } = useTheme();
  const [error, setError] = useState<string | null>(null);

  const pick = async () => {
    setError(null);
    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) return;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: room,
        quality: 0.7,
      });
      if (result.canceled) return;
      onChange([...photos, ...result.assets.slice(0, room).map((asset) => ({ uri: asset.uri }))]);
    } catch {
      setError('Could not open your photos. Check that RentIT may access them.');
    }
  };

  const remove = (index: number) => onChange(photos.filter((_, i) => i !== index));

  return (
    <View style={{ gap: z(spacing.md) }}>
      <AppText variant="bodySmall" color="textSecondary">
        Add up to {MAX_PHOTOS} photos. The first one is the cover. Real photos of the actual item
        help renters trust the listing.
      </AppText>
      {photos.length > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: z(spacing.sm) }}>
          {photos.map((photo, index) => (
            <View key={`${photo.uri}-${index}`} style={{ width: z(96), gap: z(spacing.xs) }}>
              <Image
                source={{ uri: photo.uri }}
                accessibilityLabel={`Photo ${index + 1}${index === 0 ? ', cover' : ''}`}
                style={{
                  width: z(96),
                  height: z(96),
                  borderRadius: z(radius.image),
                  backgroundColor: colors.surface,
                }}
              />
              <AppButton
                title="Remove"
                size="small"
                variant="tertiary"
                onPress={() => remove(index)}
                accessibilityLabel={`Remove photo ${index + 1}`}
              />
            </View>
          ))}
        </View>
      ) : null}
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
      <AppButton
        title={photos.length === 0 ? 'Add photos' : 'Add more photos'}
        variant="secondary"
        onPress={pick}
        disabled={photos.length >= MAX_PHOTOS}
      />
    </View>
  );
}
