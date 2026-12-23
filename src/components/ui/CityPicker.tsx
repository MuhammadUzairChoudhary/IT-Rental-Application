import React from 'react';
import { Modal, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CITIES } from '../../constants/cities';
import { fontFamilies } from '../../theme/typography';
import { useTheme } from '../../theme/ThemeContext';

interface Props {
  visible: boolean;
  selected: string | null;
  onSelect: (city: string | null) => void;
  onClose: () => void;
  /** Offer "All cities" (browsing) or not (a shop must pick one). */
  allowAll?: boolean;
  title?: string;
}

/** A simple sheet listing cities. Used to browse by city and to place a listing. */
export function CityPicker({ visible, selected, onSelect, onClose, allowAll = true, title = 'Where are you?' }: Props) {
  const { colors } = useTheme();
  const rows: (string | null)[] = allowAll ? [null, ...CITIES] : [...CITIES];
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        accessibilityLabel="Close city list"
        style={{ flex: 1, backgroundColor: 'rgba(11,18,32,0.45)', justifyContent: 'flex-end' }}
      >
        <Pressable
          onPress={() => {}}
          style={{
            backgroundColor: colors.surfaceElevated,
            borderTopLeftRadius: 22,
            borderTopRightRadius: 22,
            paddingTop: 18,
            paddingBottom: 28,
            maxHeight: '75%',
            width: '100%',
            maxWidth: 560,
            alignSelf: 'center',
          }}
        >
          <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: 20, color: colors.textPrimary, paddingHorizontal: 20, paddingBottom: 8 }}>
            {title}
          </Text>
          <ScrollView>
            {rows.map((c) => {
              const active = c === selected;
              return (
                <TouchableOpacity
                  key={c ?? 'all'}
                  onPress={() => {
                    onSelect(c);
                    onClose();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, gap: 12 }}
                >
                  <Ionicons name={c ? 'location-outline' : 'globe-outline'} size={20} color={colors.primary} />
                  <Text
                    style={{
                      flex: 1,
                      fontFamily: active ? fontFamilies.inter.bold : fontFamilies.inter.regular,
                      fontSize: 16,
                      color: colors.textPrimary,
                    }}
                  >
                    {c ?? 'All cities'}
                  </Text>
                  {active ? <Ionicons name="checkmark" size={20} color={colors.primary} /> : null}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
