/** Edit one item: photos, what it is, its prices and where to pick it up. */
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Tap as Pressable } from '../../components/motion';
import { MAX_PHOTOS, type PhotoItem } from '../../components/listing/PhotoPicker';
import { Money, Select } from '../addItem/ui';
import { Icon } from '../market/Icon';
import { font, ob } from '../onboarding/ui';
import { ActionButton, ink, line, muted } from '../rentals/ui';
import { Segmented } from '../profile/Segmented';
import { ALL_CATEGORY_LABELS, getCategorySpecs, PRODUCT_CATEGORY_LABELS } from '../../constants/categorySpecs';
import { CITIES } from '../../constants/cities';
import { validateListingForm, type ListingFormErrors, type ListingFormValues } from '../../utils/listingForm';
import { useEdges } from '../../theme/edges';
import { createStyles, z } from '../../theme/scale';
import { fill, glass, shadows } from '../../theme/figma';
import type { GearCategory, GearCondition } from '../../types/gear';
import type { ListingImage, ListingSaveInput } from '../../types/listing';

/** Photo changes to apply once the listing itself is saved. */
export interface PhotoChanges {
  add: string[];
  remove: string[];
  /** Sort order for the first new photo (after the ones kept). */
  startOrder: number;
}

const AREAS = ['Blue Area', 'F-7 Markaz', 'G-9 Markaz', 'I-8 Markaz'].map((a) => `${a}, ${CITIES[0]}`);
const GRADES: { key: GearCondition; label: string }[] = [
  { key: 'a', label: 'A · Like new' },
  { key: 'b', label: 'B · Good' },
  { key: 'c', label: 'C · Worn' },
];
const CATEGORIES = Object.keys(PRODUCT_CATEGORY_LABELS) as GearCategory[];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.card}>
      <Text style={s.heading}>{title}</Text>
      {children}
    </View>
  );
}

function Labelled({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: z(6) }}>
      <Text style={s.label}>{label}</Text>
      {children}
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

export function EditItemForm({
  initial,
  existingImages,
  isPublished,
  saving,
  saveError,
  onSubmit,
}: {
  initial: ListingFormValues;
  existingImages: ListingImage[];
  /** True when renters can already see it. */
  isPublished: boolean;
  saving: boolean;
  saveError: string | null;
  onSubmit: (input: ListingSaveInput, photos: PhotoChanges) => void;
}) {
  const edges = useEdges();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<ListingFormErrors>({});
  const [photos, setPhotos] = useState<PhotoItem[]>(() => existingImages.map((i) => ({ uri: i.storagePath, existingId: i.id })));
  const [photoError, setPhotoError] = useState('');

  const set = <K extends keyof ListingFormValues>(key: K) => (value: ListingFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const pick = async () => {
    setPhotoError('');
    const room = MAX_PHOTOS - photos.length;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: room, quality: 0.7 });
      if (!result.canceled) setPhotos((now) => [...now, ...result.assets.slice(0, room).map((a) => ({ uri: a.uri }))]);
    } catch {
      setPhotoError('Could not open your photos.');
    }
  };

  const submit = (publish: boolean) => {
    const result = validateListingForm(values, publish);
    setErrors(result.errors);
    if (!result.input) return;
    const kept = photos.filter((p) => p.existingId);
    onSubmit(result.input, {
      add: photos.filter((p) => !p.existingId).map((p) => p.uri),
      remove: existingImages.filter((i) => !kept.some((p) => p.existingId === i.id)).map((i) => i.id),
      startOrder: kept.length,
    });
  };

  const text = (key: 'name' | 'brand' | 'model' | 'description' | 'includedComponents', label: string, placeholder: string) => (
    <Labelled label={label} error={errors[key]}>
      <TextInput
        value={values[key]}
        onChangeText={set(key)}
        placeholder={placeholder}
        placeholderTextColor={ob.placeholder}
        accessibilityLabel={label}
        multiline={key === 'description'}
        style={[s.input, key === 'description' && s.area]}
      />
    </Labelled>
  );
  const money = (key: 'dailyPrice' | 'depositAmount' | 'damageFee' | 'salePrice' | 'replacementValue', label: string, suffix?: string) => (
    <Labelled label={label} error={errors[key]}>
      <Money label={label} value={values[key].replace(/\..*$/, '')} onChange={set(key)} suffix={suffix} tall />
    </Labelled>
  );

  const specs = getCategorySpecs(values.category);
  const stock = Math.max(1, Number(values.stock) || 1);
  const invalid = Object.values(errors).some((v) => (typeof v === 'string' ? v : v && Object.keys(v).length));

  return (
    <>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Card title={`Photos (${photos.length}/${MAX_PHOTOS})`}>
          <View style={s.photos}>
            {photos.map((photo, i) => (
              <View key={`${photo.uri}-${i}`} style={s.photo}>
                <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                {i === 0 ? <Text style={s.cover}>Cover</Text> : null}
                <Pressable style={s.remove} hitSlop={8} onPress={() => setPhotos((now) => now.filter((_, at) => at !== i))} accessibilityRole="button" accessibilityLabel={`Remove photo ${i + 1}`}>
                  <Icon name="xmark" box={11} color={ink} />
                </Pressable>
              </View>
            ))}
            {photos.length < MAX_PHOTOS ? (
              <Pressable style={[s.photo, s.add]} onPress={pick} accessibilityRole="button" accessibilityLabel="Add photo">
                <Icon name="plus" box={18} color="#1D4ED8" />
                <Text style={s.addText}>Add</Text>
              </Pressable>
            ) : null}
          </View>
          {photoError ? <Text style={s.error}>{photoError}</Text> : null}
        </Card>

        <Card title="Item">
          <Labelled label="Category" error={errors.category}>
            <Select
              label="Category"
              value={values.category ? ALL_CATEGORY_LABELS[values.category] : ''}
              options={CATEGORIES.map((c) => ALL_CATEGORY_LABELS[c])}
              onChange={(label) => {
                const category = CATEGORIES.find((c) => ALL_CATEGORY_LABELS[c] === label)!;
                setValues((prev) => ({ ...prev, category, specs: prev.category === category ? prev.specs : {} }));
                setErrors((prev) => ({ ...prev, category: undefined, specs: undefined }));
              }}
            />
          </Labelled>
          {text('name', 'Name', 'Dell Latitude 5430')}
          {text('brand', 'Brand', 'Dell')}
          {text('model', 'Model', 'Latitude 5430')}
          {text('description', 'Description', 'What it is good for, and anything the renter should know')}
          <Labelled label="Condition" error={errors.condition}>
            <Segmented options={GRADES} value={values.condition ?? 'a'} onChange={set('condition')} />
          </Labelled>
        </Card>

        {specs.length ? (
          <Card title="Specifications">
            {specs.map((field) => (
              <Labelled key={field.key} label={`${field.label}${field.required ? ' *' : ''}`} error={errors.specs?.[field.key]}>
                <Select
                  label={field.label}
                  value={values.specs[field.key] ?? ''}
                  options={field.options}
                  onChange={(option) => {
                    setValues((prev) => ({ ...prev, specs: { ...prev.specs, [field.key]: option } }));
                    setErrors((prev) => ({ ...prev, specs: undefined }));
                  }}
                />
              </Labelled>
            ))}
          </Card>
        ) : null}

        <Card title="Prices">
          {money('dailyPrice', 'Rent per day', '/day')}
          {money('depositAmount', 'Security deposit')}
          {money('damageFee', 'Damage fee')}
          {money('salePrice', 'Buy price (optional)')}
          {money('replacementValue', 'Replacement value')}
        </Card>

        <Card title="Stock and pickup">
          <View style={s.stock}>
            <Text style={[s.label, { flex: 1 }]}>Units in stock</Text>
            <Pressable style={s.step} onPress={() => set('stock')(String(Math.max(1, stock - 1)))} accessibilityRole="button" accessibilityLabel="One fewer unit">
              <Text style={s.stepText}>−</Text>
            </Pressable>
            <Text style={s.count}>{stock}</Text>
            <Pressable style={s.step} onPress={() => set('stock')(String(stock + 1))} accessibilityRole="button" accessibilityLabel="One more unit">
              <Text style={s.stepText}>+</Text>
            </Pressable>
          </View>
          <Labelled label="Pickup area">
            <Select
              label="Pickup area"
              value={values.pickupArea}
              options={values.pickupArea && !AREAS.includes(values.pickupArea) ? [values.pickupArea, ...AREAS] : AREAS}
              onChange={set('pickupArea')}
            />
          </Labelled>
          {text('includedComponents', 'Included in the box', 'Charger, Laptop bag')}
        </Card>

        {saveError ? <Text style={s.error} accessibilityRole="alert">{saveError}</Text> : null}
      </ScrollView>

      <View style={[s.bar, { paddingBottom: edges.bottom }]}>
        {invalid ? <Text style={s.error} accessibilityRole="alert">Please fix the highlighted fields.</Text> : null}
        <View style={s.barRow}>
          <ActionButton height={48} kind="neutral" label={isPublished ? 'Unpublish' : 'Save draft'} onPress={() => !saving && submit(false)} />
          <ActionButton height={48} kind="primary" label={saving ? 'Saving…' : isPublished ? 'Save changes' : 'Publish'} onPress={() => !saving && submit(true)} />
        </View>
      </View>
    </>
  );
}

const s = createStyles({
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 16, gap: 14 },
  card: { gap: 12, padding: 16, borderRadius: 16, backgroundColor: '#FFFFFF', ...shadows.panel },
  heading: { fontFamily: font.semiBold, fontSize: 15, color: ink },
  label: { fontFamily: font.medium, fontSize: 13, color: muted },
  error: { fontFamily: font.medium, fontSize: 12, color: '#DC2626' },
  input: { height: 46, paddingHorizontal: 16, borderRadius: 999, fontFamily: font.regular, fontSize: 14, color: ink, ...fill.control, ...shadows.soft, ...glass(8), ...({ outlineStyle: 'none' } as object) },
  area: { height: 104, paddingVertical: 12, borderRadius: 20, textAlignVertical: 'top' },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photo: { width: 92, height: 92, borderRadius: 14, overflow: 'hidden', backgroundColor: '#F4F6F9' },
  cover: { position: 'absolute', left: 6, bottom: 6, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.92)', fontFamily: font.semiBold, fontSize: 10.5, color: ink },
  remove: { position: 'absolute', right: 6, top: 6, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.92)' },
  add: { alignItems: 'center', justifyContent: 'center', gap: 4, borderWidth: 1, borderStyle: 'dashed', borderColor: line, backgroundColor: '#FFFFFF' },
  addText: { fontFamily: font.medium, fontSize: 12, color: '#1D4ED8' },
  stock: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  step: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: line },
  stepText: { fontFamily: font.bold, fontSize: 18, color: ink },
  count: { minWidth: 24, textAlign: 'center', fontFamily: font.bold, fontSize: 16, color: ink },
  bar: { gap: 8, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: line, backgroundColor: '#FFFFFF' },
  barRow: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 520, alignSelf: 'center' },
});
