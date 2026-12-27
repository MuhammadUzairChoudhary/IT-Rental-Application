import React, { useState } from 'react';
import { CITIES, cityOf } from '../../constants/cities';
import { View } from 'react-native';
import { AppText } from '../ui/AppText';
import { AppButton } from '../ui/AppButton';
import { Chip } from '../ui/Chip';
import { TextInput } from '../ui/TextInput';
import { PhotoPicker, type PhotoItem } from './PhotoPicker';
import { spacing } from '../../theme/spacing';
import type { GearCondition } from '../../types/gear';
import type { ListingImage, ListingSaveInput } from '../../types/listing';
import { CATALOG, findType, optionsOf } from '../../constants/catalog';
import { Select } from '../../features/addItem/ui';
import {
  CONDITION_LABELS,
  validateListingForm,
  type ListingFormErrors,
  type ListingFormValues,
} from '../../utils/listingForm';
import { z } from '../../theme/scale';

/** Photo changes to apply once the listing itself is saved. */
export interface PhotoChanges {
  add: string[];
  remove: string[];
  /** Sort order for the first new photo (after the ones kept). */
  startOrder: number;
}

interface ListingFormProps {
  initial: ListingFormValues;
  /** Photos already saved on the listing (edit only). */
  existingImages?: ListingImage[];
  /** True when editing a listing that is already visible to renters. */
  isPublished?: boolean;
  saving?: boolean;
  /** Error from the last save attempt. */
  saveError?: string | null;
  onSubmit: (input: ListingSaveInput, photos: PhotoChanges) => void;
}

const CONDITIONS = Object.keys(CONDITION_LABELS) as GearCondition[];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: z(spacing.md) }}>
      <AppText variant="titleSmall">{title}</AppText>
      {children}
    </View>
  );
}

/** Puts the chosen city into the pickup text, swapping any city already there. */
function withCity(text: string, city: string): string {
  const current = cityOf(text);
  if (current) return text.replace(new RegExp(current, 'i'), city);
  const base = text.trim().replace(/[,\s-]+$/, '');
  return base ? `${base}, ${city}` : city;
}

export function ListingForm({
  initial,
  existingImages = [],
  isPublished = false,
  saving = false,
  saveError,
  onSubmit,
}: ListingFormProps) {
  const [values, setValues] = useState<ListingFormValues>(initial);
  const [errors, setErrors] = useState<ListingFormErrors>({});
  const [photos, setPhotos] = useState<PhotoItem[]>(() =>
    existingImages.map((image) => ({ uri: image.storagePath, existingId: image.id })),
  );

  const set =
    <K extends keyof ListingFormValues>(key: K) =>
    (value: ListingFormValues[K]) => {
      setValues((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

  const selectType = (category: string) => {
    setValues((prev) => ({
      ...prev,
      category,
      specs: prev.category === category ? prev.specs : {},
    }));
    setErrors((prev) => ({ ...prev, category: undefined, specs: undefined }));
  };

  const setSpec = (specKey: string, option: string) => {
    setValues((prev) => ({
      ...prev,
      specs: { ...prev.specs, [specKey]: option },
    }));
    setErrors((prev) => {
      if (!prev.specs?.[specKey]) return prev;
      const nextSpecs = { ...prev.specs };
      delete nextSpecs[specKey];
      return {
        ...prev,
        specs: Object.keys(nextSpecs).length > 0 ? nextSpecs : undefined,
      };
    });
  };

  const submit = (publish: boolean) => {
    const result = validateListingForm(values, publish);
    setErrors(result.errors);
    if (result.input) {
      const kept = photos.filter((p) => p.existingId);
      onSubmit(result.input, {
        add: photos.filter((p) => !p.existingId).map((p) => p.uri),
        remove: existingImages
          .filter((image) => !kept.some((p) => p.existingId === image.id))
          .map((image) => image.id),
        startOrder: kept.length,
      });
    }
  };

  const field = (
    key: Exclude<keyof ListingFormValues, 'specs'>,
    label: string,
    extra: Partial<React.ComponentProps<typeof TextInput>> = {},
  ) => (
    <TextInput
      label={label}
      value={values[key] as string}
      onChangeText={set(key) as (text: string) => void}
      error={errors[key]}
      {...extra}
    />
  );

  const hasErrors =
    Object.entries(errors).some(([k, v]) =>
      k === 'specs' ? Boolean(v && Object.keys(v).length > 0) : Boolean(v),
    );
  const chosen = findType(values.category);
  const categorySpecs = chosen?.type.fields ?? [];
  const [group, setGroup] = useState(chosen?.category.id ?? '');
  const groupTypes = CATALOG.find((c) => c.id === group)?.types ?? [];

  return (
    <View style={{ gap: z(spacing.xxl) }}>
      <Section title="Photos">
        <PhotoPicker photos={photos} onChange={setPhotos} />
      </Section>

      <Section title="What is it?">
        <View style={{ gap: z(spacing.xs) }}>
          <AppText variant="labelMedium" color={errors.category ? 'error' : 'textSecondary'}>
            Category *
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: z(spacing.sm) }}>
            {CATALOG.map((c) => (
              <Chip key={c.id} label={c.label} variant={group === c.id ? 'active' : 'default'} onPress={() => setGroup(c.id)} />
            ))}
          </View>
          {groupTypes.length ? (
            <Select
              label="Equipment type"
              value={chosen?.category.id === group ? chosen.type.label : ''}
              options={groupTypes.map((t) => t.label)}
              onChange={(label) => selectType(groupTypes.find((t) => t.label === label)!.id)}
            />
          ) : null}
          {errors.category ? (
            <AppText variant="bodySmall" color="error">
              {errors.category}
            </AppText>
          ) : null}
        </View>
        {field('name', 'Name', { required: true, placeholder: 'Dell Latitude 5430' })}
        {field('brand', 'Brand', { placeholder: 'Dell' })}
        {field('model', 'Model', { placeholder: 'Latitude 5430' })}
        {field('description', 'Description', {
          required: true,
          multiline: true,
          placeholder: 'What it is good for, and anything the renter should know',
        })}
      </Section>

      <Section title="Condition">
        <View style={{ gap: z(spacing.xs) }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: z(spacing.sm) }}>
            {CONDITIONS.map((condition) => (
              <Chip
                key={condition}
                label={CONDITION_LABELS[condition]}
                variant={values.condition === condition ? 'active' : 'default'}
                onPress={() => set('condition')(condition)}
              />
            ))}
          </View>
          {errors.condition ? (
            <AppText variant="bodySmall" color="error">
              {errors.condition}
            </AppText>
          ) : null}
        </View>
      </Section>

      {values.category && categorySpecs.length === 0 ? null : (
      <Section title="Required specifications">
        {categorySpecs.length === 0 ? (
          <AppText variant="bodySmall" color="textSecondary">
            Choose a category above to select its required specifications.
          </AppText>
        ) : (
          <View style={{ gap: z(spacing.lg) }}>
            {categorySpecs.map((specField) => {
              const selected = values.specs[specField.key] ?? '';
              const specErr = errors.specs?.[specField.key];
              return (
                <View key={specField.key} style={{ gap: z(spacing.xs) }}>
                  <AppText variant="labelMedium" color={specErr ? 'error' : 'textSecondary'}>
                    {specField.label}
                    {specField.required ? ' *' : ''}
                  </AppText>
                  <Select
                    label={specField.label}
                    custom
                    value={selected}
                    options={optionsOf(specField, values.brand)}
                    onChange={(option) => setSpec(specField.key, option)}
                  />
                  {specErr ? (
                    <AppText variant="bodySmall" color="error">
                      {specErr}
                    </AppText>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}
      </Section>

      )}

      <Section title="What comes in the box">
        {field('includedComponents', 'Included items', {
          placeholder: 'Charger, Laptop bag',
          hint: 'Separate items with commas',
        })}
      </Section>

      <Section title="Prices (Rs)">
        {field('stock', 'Units in stock', {
          keyboardType: 'numeric',
          placeholder: '1',
          hint: 'Identical items renters can take',
        })}
        {field('dailyPrice', 'Rent per day', {
          required: true,
          keyboardType: 'numeric',
          placeholder: '2500',
        })}
        {field('depositAmount', 'Security deposit', {
          required: true,
          keyboardType: 'numeric',
          placeholder: '85000',
          hint: 'Held at your shop and returned with the item',
        })}
        {field('damageFee', 'Fixed damage fee', {
          required: true,
          keyboardType: 'numeric',
          placeholder: '5000',
          hint: 'Agreed in advance if the item comes back damaged',
        })}
        {field('salePrice', 'Buy price (optional)', {
          keyboardType: 'numeric',
          placeholder: '85000',
          hint: 'Leave empty if this item is for rent only',
        })}
        {field('replacementValue', 'Replacement value', {
          keyboardType: 'numeric',
          placeholder: 'Same as buy price if left empty',
        })}
      </Section>

      <Section title="Pickup">
        <View style={{ gap: z(spacing.xs) }}>
          <AppText variant="labelMedium" color="textSecondary">
            City
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: z(spacing.sm) }}>
            {CITIES.map((city) => (
              <Chip
                key={city}
                label={city}
                variant={cityOf(values.pickupArea) === city ? 'active' : 'default'}
                onPress={() => set('pickupArea')(withCity(values.pickupArea, city))}
              />
            ))}
          </View>
        </View>
        {field('pickupArea', 'Pickup location', {
          placeholder: 'Gulberg III, Lahore - Shop 4',
          hint: 'Area and shop name. Pick your city above.',
        })}
      </Section>

      {saveError ? (
        <AppText variant="bodyMedium" color="error" accessibilityRole="alert">
          {saveError}
        </AppText>
      ) : null}
      {hasErrors ? (
        <AppText variant="bodyMedium" color="error" accessibilityRole="alert">
          Please fix the highlighted fields.
        </AppText>
      ) : null}

      <View style={{ gap: z(spacing.md) }}>
        <AppButton
          title={isPublished ? 'Save changes' : 'Publish listing'}
          onPress={() => submit(true)}
          loading={saving}
          disabled={saving}
          fullWidth
        />
        <AppButton
          title={isPublished ? 'Unpublish and save as draft' : 'Save as draft'}
          onPress={() => submit(false)}
          variant="secondary"
          disabled={saving}
          fullWidth
        />
      </View>
    </View>
  );
}
