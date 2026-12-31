/** What each of the eight "Add item" steps shows below the header. */
import React, { useState } from 'react';
import { Image, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Tap } from '../../components/motion';
import { MAX_PHOTOS } from '../../components/listing/PhotoPicker';
import { CATALOG, TYPE_KEYWORDS, findType } from '../../constants/catalog';
import { CITIES, cityOf } from '../../constants/cities';
import { calculateRentalTerms } from '../../utils/rentalTerms';
import { specEntries } from '../../utils/specs';
import {
  MIN_PHOTOS,
  brandsFor,
  chooseType,
  itemName,
  selectBrand,
  specFields,
  unitsOf,
  type AddItemDraft,
} from '../../utils/addItem';
import { rupeesToMinor } from '../../utils/listingForm';
import type { Listing } from '../../types/listing';
import type { GearCondition } from '../../types/gear';
import { Icon } from '../market/Icon';
import { GradeChip, GRADE_COLORS, rs } from '../market/ui';
import { ob, font } from '../onboarding/ui';
import { createStyles, z } from '../../theme/scale';
import { shadows } from '../../theme/figma';
import { Field, Money, Row, Select, Title, ink, line, muted } from './ui';
import { colors } from '../../theme/colors';

export interface StepProps {
  draft: AddItemDraft;
  change: (patch: Partial<AddItemDraft>) => void;
  /** Moves to a step, saving the patch with it. */
  go: (step: number, patch?: Partial<AddItemDraft>) => void;
}

export function CategoryStep({ draft, go }: StepProps) {
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();

  // Search matching categories/subcategories/types first (including singular terms
  // like "mouse" -> "Mice"), plus specific named models (excluding generic brand+noun fallbacks).
  const hits = words
    ? (() => {
        const typeHits: { key: string; icon: typeof CATALOG[0]['icon']; label: string; note: string; patch: Partial<AddItemDraft> }[] = [];
        const modelHits: { key: string; icon: typeof CATALOG[0]['icon']; label: string; note: string; patch: Partial<AddItemDraft> }[] = [];
        for (const category of CATALOG) {
          for (const subcategory of category.subcategories) {
            const path = `${category.label} · ${subcategory.label}`;
            for (let index = 0; index < subcategory.types.length; index++) {
              const type = subcategory.types[index]!;
              const patch = chooseType(draft, type.id);
              const searchable = `${type.label} ${subcategory.label} ${TYPE_KEYWORDS[type.specs] ?? ''}`.toLowerCase();
              if (searchable.includes(words)) {
                typeHits.push({ key: type.id, icon: type.icon, label: type.label, note: path, patch });
              }
              if (index === 0) {
                for (const [brand, models] of Object.entries(brandsFor({ ...draft, typeId: type.id }))) {
                  for (const model of models) {
                    // Skip generic fallback entries (e.g. "Corsair Mouse") when searching a category word
                    if (models.length === 1 && model.toLowerCase() === (TYPE_KEYWORDS[type.specs]?.split(' ').pop() ?? '')) continue;
                    if (`${brand} ${model}`.toLowerCase().includes(words)) {
                      modelHits.push({
                        key: `${type.id}-${brand}-${model}`,
                        icon: type.icon,
                        label: `${brand} ${model}`,
                        note: path,
                        patch: { ...patch, brand, model },
                      });
                    }
                  }
                }
              }
            }
          }
        }
        return [...typeHits, ...modelHits].slice(0, 8);
      })()
    : [];

  return (
    <>
      <Title text="What are you listing?" />
      <View style={s.search}>
        <Icon name="magnifyingglass" box={18} color={ob.secondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search catalog (e.g. Dell Latitude)..."
          placeholderTextColor={ob.secondary}
          accessibilityLabel="Search catalog"
          style={s.searchInput}
        />
      </View>
      {words ? (
        hits.length ? (
          hits.map((hit) => <Row key={hit.key} icon={hit.icon} label={hit.label} note={hit.note} onPress={() => go(3, hit.patch)} />)
        ) : (
          <Text style={s.note}>Nothing matches. Pick a category instead.</Text>
        )
      ) : null}
      {words
        ? null
        : CATALOG.map((category) => {
            const singleSub = category.subcategories.length === 1 ? category.subcategories[0]! : null;
            const singleType = singleSub && singleSub.types.length === 1 ? singleSub.types[0]! : null;
            return (
              <Row
                key={category.id}
                icon={category.icon}
                label={category.label}
                selected={draft.categoryId === category.id}
                onPress={() =>
                  singleType
                    ? go(3, chooseType(draft, singleType.id))
                    : go(1, draft.categoryId === category.id ? {} : { categoryId: category.id, subId: null, typeId: null })
                }
              />
            );
          })}
    </>
  );
}

export function SubcategoryStep({ draft, go }: StepProps) {
  const category = CATALOG.find((c) => c.id === draft.categoryId);
  return (
    <>
      <Title text="Choose a subcategory" />
      {category?.subcategories.map((sub) => (
        <Row
          key={sub.id}
          icon={sub.icon}
          label={sub.label}
          selected={draft.subId === sub.id}
          onPress={() =>
            sub.types.length === 1
              ? go(3, chooseType(draft, sub.types[0]!.id))
              : go(2, draft.subId === sub.id ? {} : { subId: sub.id, typeId: null })
          }
        />
      ))}
    </>
  );
}

export function TypeStep({ draft, go }: StepProps) {
  const sub = CATALOG.find((c) => c.id === draft.categoryId)?.subcategories.find((x) => x.id === draft.subId);
  return (
    <>
      <Title text="Choose equipment type" />
      {sub?.types.map((type) => (
        <Row
          key={type.id}
          icon={type.icon}
          label={type.label}
          selected={draft.typeId === type.id}
          onPress={() => go(3, chooseType(draft, type.id))}
        />
      ))}
    </>
  );
}

const AREAS = ['Blue Area', 'F-7 Markaz', 'G-9 Markaz', 'I-8 Markaz'].map((a) => `${a}, ${CITIES[0]}`);

/** The neighbourhood of an address such as "Shop 12, Blue Area, Islamabad". */
const areaOf = (place: string) => {
  const parts = place.split(/,| - /).map((part) => part.trim());
  return parts.find((part) => part && !/^(shop|office|floor|plot|#|\d)/i.test(part)) ?? parts[0];
};

export function SpecsStep({ draft, change, shopPickup }: StepProps & { shopPickup: string }) {
  const brands = brandsFor(draft);
  const models = brands[draft.brand] ?? [];
  // A brand or model that is not in the lists is typed by hand.
  const [byHand, setByHand] = useState(
    () => Boolean(draft.model) && !models.includes(draft.model),
  );
  const places = [...new Set([shopPickup, draft.pickup, ...AREAS, ...CITIES.slice(1)].filter(Boolean))];

  const specs = specFields(draft).map((field) => (
    <Field key={field.key} label={field.key === 'screenSize' && draft.typeId?.includes('laptop') ? 'Display' : field.label}>
      <Select
        label={field.label}
        value={draft.specs[field.key] ?? ''}
        options={field.options}
        onChange={(option) => change({ specs: { ...draft.specs, [field.key]: option } })}
      />
    </Field>
  ));
  const pickup = (
    <Field key="pickup" label="Pickup location">
      <Select
        label="Pickup location"
        icon="location"
        value={draft.pickup}
        display={areaOf(draft.pickup)}
        options={places}
        onChange={(value) => change({ pickup: value })}
      />
    </Field>
  );

  // The processor takes a whole line; the rest go two by two, pickup last.
  const wide = specFields(draft)[0]?.key === 'cpu' ? specs.shift() : null;
  const cells = [...specs, pickup];
  const rows = cells.flatMap((_, i) => (i % 2 ? [] : [cells.slice(i, i + 2)]));

  return (
    <>
      <Title text="Brand, model & specs" />
      <View style={{ gap: z(16) }}>
        <View style={s.pair}>
          <Field label="Brand">
            {byHand ? (
              <Typed label="Brand" value={draft.brand} onChange={(brand) => change({ brand })} />
            ) : (
              <Select label="Brand" value={draft.brand} options={Object.keys(brands)} onChange={(brand) => change(selectBrand(draft, brand))} />
            )}
          </Field>
          <Field label="Model">
            {byHand ? (
              <Typed label="Model" value={draft.model} onChange={(model) => change({ model })} />
            ) : (
              <Select label="Model" value={draft.model} options={models} empty="Choose the brand first." onChange={(model) => change({ model })} />
            )}
          </Field>
        </View>
        {wide ? <View style={s.pair}>{wide}</View> : null}
        {rows.map((row, i) => (
          <View key={i} style={s.pair}>
            {row}
            {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
          </View>
        ))}
        <Field label="Description (optional)">
          <TextInput
            value={draft.description}
            onChangeText={(description) => change({ description })}
            multiline
            placeholder="What comes with it, and anything the renter should know."
            placeholderTextColor={ob.placeholder}
            accessibilityLabel="Description"
            style={s.description}
          />
        </Field>
      </View>
      <Tap feel="link" onPress={() => setByHand((v) => !v)} style={{ alignSelf: 'flex-start' }} accessibilityRole="button">
        <Text style={s.link}>{byHand ? 'Pick from the catalog instead →' : "Can't find your model? Type it in →"}</Text>
      </Tap>
    </>
  );
}

function Typed({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={label}
      placeholderTextColor={ob.placeholder}
      accessibilityLabel={label}
      style={s.typed}
    />
  );
}

const GRADE_NOTES: Record<GearCondition, string> = {
  a: 'Grade A: Like new, no visible wear, 100% tested and working.',
  b: 'Grade B: Minor cosmetic wear, 100% tested and working.',
  c: 'Grade C: Visible wear or marks, fully tested and working.',
};

export function ConditionStep({ draft, change }: StepProps) {
  const units = unitsOf(draft);
  return (
    <>
      <Title text="Condition & quantity" />
      <View style={[s.card, { gap: z(12) }]}>
        <Text style={s.cardTitle}>Condition grade</Text>
        <View style={{ flexDirection: 'row', gap: z(10) }}>
          {(['a', 'b', 'c'] as const).map((grade) => (
            <Tap
              key={grade}
              feel="chip"
              onPress={() => change({ condition: grade })}
              style={[s.grade, draft.condition === grade && { borderColor: GRADE_COLORS[grade].fg }]}
              accessibilityRole="button"
              accessibilityLabel={`Grade ${grade.toUpperCase()}`}
              accessibilityState={{ selected: draft.condition === grade }}
            >
              <GradeChip grade={grade} />
            </Tap>
          ))}
        </View>
        <View style={s.gradeNote}>
          <Text style={s.noteSmall}>{draft.condition ? GRADE_NOTES[draft.condition] : 'Pick the grade that fits this item.'}</Text>
        </View>
      </View>
      <View style={[s.card, s.between]}>
        <View style={{ flex: 1, gap: z(2) }}>
          <Text style={s.cardTitle}>Available units</Text>
          <Text style={s.noteTiny}>Units ready at your shop</Text>
        </View>
        <View style={s.stepper}>
          <Tap feel="icon" style={s.stepButton} disabled={units <= 1} onPress={() => change({ units: String(units - 1) })} accessibilityRole="button" accessibilityLabel="One fewer">
            <Text style={[s.sign, units <= 1 && { color: ob.secondary }]}>−</Text>
          </Tap>
          <TextInput
            value={draft.units}
            onChangeText={(text) => change({ units: text.replace(/\D/g, '').slice(0, 3) })}
            onBlur={() => change({ units: String(units) })}
            keyboardType="number-pad"
            selectTextOnFocus
            accessibilityLabel="Available units"
            style={s.count}
          />
          <Tap feel="icon" style={s.stepButton} disabled={units >= 999} onPress={() => change({ units: String(units + 1) })} accessibilityRole="button" accessibilityLabel="One more">
            <Text style={s.sign}>+</Text>
          </Tap>
        </View>
      </View>
    </>
  );
}

export function PhotosStep({ draft, change }: StepProps) {
  const [error, setError] = useState<string | null>(null);
  const room = MAX_PHOTOS - draft.photos.length;

  const pick = async () => {
    setError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: room,
        quality: 0.7,
      });
      if (result.canceled) return;
      change({ photos: [...draft.photos, ...result.assets.slice(0, room).map((a) => a.uri)] });
    } catch {
      setError('Could not open your photos. Check that RentIT may access them.');
    }
  };

  return (
    <>
      <Title text="Add photos" sub={`Add up to ${MAX_PHOTOS} photos (at least ${MIN_PHOTOS} required)`} />
      <View style={s.grid}>
        {room > 0 ? (
          <Tap feel="card" onPress={pick} style={[s.cell, s.addCell]} accessibilityRole="button" accessibilityLabel="Add photo">
            <Icon name="camera" box={22} color={muted} />
            <Text style={s.addText}>Add photo</Text>
          </Tap>
        ) : null}
        {draft.photos.map((uri, i) => (
          <View key={`${uri}-${i}`} style={s.cell}>
            <Image source={{ uri }} style={s.photo} resizeMode="cover" accessibilityLabel={`Photo ${i + 1}${i === 0 ? ', cover' : ''}`} />
            <Tap
              feel="icon"
              hitSlop={8}
              style={s.remove}
              onPress={() => change({ photos: draft.photos.filter((_, x) => x !== i) })}
              accessibilityRole="button"
              accessibilityLabel={`Remove photo ${i + 1}`}
            >
              <Icon name="xmark" box={12} color={ob.white} />
            </Tap>
          </View>
        ))}
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </>
  );
}

export function PriceStep({ draft, change }: StepProps) {
  const [explain, setExplain] = useState(false);
  return (
    <>
      <Title text="Set your prices" />
      <View style={{ gap: z(16) }}>
        <Field label="Rent per day" gap={8}>
          <Money label="Rent per day" value={draft.daily} onChange={(daily) => change({ daily })} suffix="/ day" tall />
        </Field>
        <View style={s.pair}>
          <Field label="Security deposit" gap={8}>
            <Money label="Security deposit" value={draft.deposit} onChange={(deposit) => change({ deposit })} />
          </Field>
          <Field label="Damage cap" gap={8}>
            <Money label="Damage cap" value={draft.damage} onChange={(damage) => change({ damage })} />
          </Field>
        </View>
        <View style={{ gap: z(8) }}>
          <View style={s.between}>
            <Text style={s.label}>Also sell this item</Text>
            <Tap
              feel="chip"
              hitSlop={10}
              onPress={() => change({ sell: !draft.sell })}
              style={[s.toggle, draft.sell && { backgroundColor: ob.blue, alignItems: 'flex-end' }]}
              accessibilityRole="switch"
              accessibilityLabel="Also sell this item"
              accessibilityState={{ checked: draft.sell }}
            >
              <View style={s.knob} />
            </Tap>
          </View>
          {draft.sell ? (
            <>
              <Money label="Buy price" value={draft.salePrice} onChange={(salePrice) => change({ salePrice })} suffix="Buy price" />
              <Tap feel="link" onPress={() => setExplain((v) => !v)} style={s.credit} accessibilityRole="button" accessibilityLabel="About rent credit">
                <Text style={s.creditText}>Rent credit applies</Text>
                <View style={s.info}>
                  <Text style={s.infoText}>i</Text>
                </View>
              </Tap>
              {explain ? (
                <Text style={s.noteTiny}>
                  If the renter buys later, all rent paid in the first 7 days counts toward the price, and half of it after that.
                </Text>
              ) : null}
            </>
          ) : null}
        </View>
      </View>
    </>
  );
}

export function ReviewStep({
  draft,
  shopName,
  verified,
}: {
  draft: AddItemDraft;
  shopName: string;
  verified: boolean;
}) {
  const [width, setWidth] = useState(0);
  const [mode, setMode] = useState<'rent' | 'buy'>('rent');
  const daily = rupeesToMinor(draft.daily) ?? 0;
  const deposit = rupeesToMinor(draft.deposit || '0') ?? 0;
  const damage = rupeesToMinor(draft.damage || '0') ?? 0;
  const sale = draft.sell ? rupeesToMinor(draft.salePrice) : null;
  const buying = mode === 'buy' && Boolean(sale);
  const units = unitsOf(draft);
  const [quantity, setQuantity] = useState(1);
  const wanted = Math.min(quantity, units);
  const lateFee = calculateRentalTerms({ dailyPrice: daily, depositAmount: deposit } as Listing, '2026-01-01', '2026-01-01').lateFeePerDay;
  const specs = specEntries(draft.specs);
  const set = findType(draft.typeId)?.type;

  const terms: [string, string][] = buying
    ? [
        ['Security deposit', 'None for a purchase'],
        ['Payment', 'At the shop'],
      ]
    : [
        ['Refundable security deposit', rs(deposit)],
        ['Fixed damage price', damage ? `Up to ${rs(damage)}` : 'Ask the shop'],
        ['Late return fee', `${rs(lateFee)} a day`],
      ];

  return (
    <>
      <Title text="Review & publish" sub="Preview how renters will see your listing" />
      <View style={s.preview} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={s.gallery}>
          {draft.photos[0] ? (
            <Image source={{ uri: draft.photos[0] }} style={{ width: width || '100%', height: '100%' }} resizeMode="cover" accessibilityLabel="Cover photo" />
          ) : null}
          <View style={s.galleryRow}>
            <View style={s.stock}>
              <View style={s.dot} />
              <Text style={s.stockText}>{`${units} in stock`}</Text>
            </View>
            {draft.photos.length > 1 ? (
              <View style={s.counter}>
                <Text style={s.counterText}>{`1 / ${draft.photos.length}`}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={{ paddingHorizontal: z(16), paddingBottom: z(16), gap: z(16) }}>
          <View style={{ gap: z(8), paddingTop: z(16) }}>
            <View style={[s.between, { gap: z(10) }]}>
              <Text style={s.name}>{itemName(draft)}</Text>
              {draft.condition ? <GradeChip grade={draft.condition} /> : null}
            </View>
            <Text style={s.noteSmall}>No reviews yet</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(6) }}>
              <Icon name="location" box={14} color={ob.secondary} />
              <Text style={s.address}>{draft.pickup}</Text>
              <Icon name="arrowUpRight" box={16} color={ob.secondary} />
            </View>
          </View>

          <View style={s.pricing}>
            {sale ? (
              <View style={s.segment}>
                {(['rent', 'buy'] as const).map((m) => (
                  <Tap key={m} feel="link" onPress={() => setMode(m)} style={[s.tab, mode === m && { backgroundColor: ob.blue }]} accessibilityRole="button">
                    <Text style={[s.tabText, mode === m && { color: ob.white, fontFamily: font.semiBold }]}>
                      {m === 'rent' ? 'Rent' : `Buy · ${rs(sale)}`}
                    </Text>
                  </Tap>
                ))}
              </View>
            ) : null}
            <View style={{ gap: z(4) }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: z(4) }}>
                <Text style={s.price}>{rs(buying ? sale! : daily)}</Text>
                {buying ? null : <Text style={s.per}>/ day</Text>}
              </View>
              {sale && !buying ? <Text style={s.green}>Rent credit applies if you decide to buy later</Text> : null}
            </View>
            <View style={s.divider} />
            <View style={s.between}>
              <View style={{ gap: z(2) }}>
                <Text style={s.quantityTitle}>Quantity</Text>
                <Text style={s.noteTiny}>{`${units} unit${units === 1 ? '' : 's'} available at shop`}</Text>
              </View>
              <View style={s.stepper}>
                <Tap feel="icon" style={s.stepButton} disabled={wanted <= 1} onPress={() => setQuantity(wanted - 1)} accessibilityRole="button" accessibilityLabel="Preview one fewer">
                  <Text style={[s.sign, wanted <= 1 && { color: ob.secondary }]}>−</Text>
                </Tap>
                <Text style={[s.count, { lineHeight: z(30) }]}>{wanted}</Text>
                <Tap feel="icon" style={s.stepButton} disabled={wanted >= units} onPress={() => setQuantity(wanted + 1)} accessibilityRole="button" accessibilityLabel="Preview one more">
                  <Text style={[s.sign, wanted >= units && { color: ob.secondary }]}>+</Text>
                </Tap>
              </View>
            </View>
            <View style={{ gap: z(8) }}>
              {terms.map(([label, value]) => (
                <View key={label} style={s.between}>
                  <Text style={s.term}>{label}</Text>
                  <Text style={s.termValue}>{value}</Text>
                </View>
              ))}
            </View>
          </View>

          {specs.length && set ? (
            <View style={{ gap: z(8) }}>
              <Text style={s.section}>Specifications</Text>
              <View style={[s.panel, { gap: z(10) }]}>
                {specs.map(([label, value]) => (
                  <View key={label} style={[s.between, { gap: z(12) }]}>
                    <Text style={s.term}>{label}</Text>
                    <Text style={[s.specValue, { flexShrink: 1, textAlign: 'right' }]}>{value}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {draft.description.trim() ? (
            <View style={{ gap: z(8) }}>
              <Text style={s.section}>Description</Text>
              <Text style={s.body}>{draft.description.trim()}</Text>
            </View>
          ) : null}

          <View style={[s.panel, { gap: z(10) }]}>
            <View style={s.between}>
              <Text style={s.shop}>{shopName}</Text>
              {verified ? (
                <View style={s.verified}>
                  <Text style={s.verifiedText}>Verified</Text>
                </View>
              ) : null}
            </View>
            {/* A picture of the button renters get; there is nobody to message here. */}
            <View style={s.message}>
              <Icon name="message" box={17} color={ob.blue} />
              <Text style={s.messageText}>Message</Text>
            </View>
          </View>
        </View>
      </View>
      {draft.pickup && !cityOf(draft.pickup) ? (
        <Text style={s.noteTiny}>Tip: a pickup location with a city name shows up in city searches.</Text>
      ) : null}
    </>
  );
}

const s = createStyles({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 46, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', backgroundColor: 'rgba(255,255,255,0.82)', ...shadows.soft },
  searchInput: { flex: 1, minWidth: 0, height: 32, padding: 0, fontFamily: font.regular, fontSize: 14, color: ink, ...({ outlineStyle: 'none' } as object) },
  note: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: muted },
  noteSmall: { fontFamily: font.regular, fontSize: 12.5, lineHeight: 15, color: muted },
  noteTiny: { fontFamily: font.regular, fontSize: 12, lineHeight: 15, color: muted },
  error: { fontFamily: font.medium, fontSize: 13, lineHeight: 17, color: colors.error },
  pair: { flexDirection: 'row', gap: 10 },
  description: { height: 68, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', backgroundColor: 'rgba(255,255,255,0.82)', fontFamily: font.regular, fontSize: 12.5, lineHeight: 15, color: ink, textAlignVertical: 'top', ...shadows.soft, ...({ outlineStyle: 'none' } as object) },
  typed: { height: 44, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(29,78,216,0.6)', backgroundColor: ob.white, fontFamily: font.medium, fontSize: 13, color: ink, ...({ outlineStyle: 'none' } as object) },
  link: { fontFamily: font.semiBold, fontSize: 12.5, lineHeight: 15, color: ob.blue },
  card: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: 16, backgroundColor: ob.white, ...shadows.panel },
  cardTitle: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 17, color: ink },
  // The ring of the chosen grade sits just outside the chip.
  grade: { margin: -3, padding: 1.5, borderRadius: 999, borderWidth: 1.5, borderColor: 'transparent' },
  gradeNote: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: colors.surfaceSunken },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 3, borderRadius: 10, borderWidth: 1, borderColor: ob.border, backgroundColor: ob.field },
  stepButton: { width: 30, height: 30, borderRadius: 8, backgroundColor: ob.white, alignItems: 'center', justifyContent: 'center' },
  sign: { fontFamily: font.semiBold, fontSize: 16, lineHeight: 19, color: ob.text },
  count: { width: 34, height: 30, padding: 0, textAlign: 'center', fontFamily: font.semiBold, fontSize: 14, color: ob.text, ...({ outlineStyle: 'none' } as object) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cell: { width: '48%', flexGrow: 0, height: 148, borderRadius: 16, overflow: 'hidden', backgroundColor: colors.surfaceSunken },
  addCell: { alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderStyle: 'dashed', borderColor: line, backgroundColor: ob.white },
  addText: { fontFamily: font.medium, fontSize: 13, lineHeight: 16, color: muted },
  photo: { width: '100%', height: '100%' },
  remove: { position: 'absolute', top: 10, right: 10, width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(17,24,39,0.72)', alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.semiBold, fontSize: 12, lineHeight: 15, color: ink },
  toggle: { width: 44, height: 24, padding: 2, borderRadius: 12, backgroundColor: colors.border, alignItems: 'flex-start', justifyContent: 'center' },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: ob.white },
  credit: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6 },
  creditText: { fontFamily: font.medium, fontSize: 12, lineHeight: 15, color: ink },
  info: { width: 15, height: 15, borderRadius: 8, borderWidth: 1.25, borderColor: muted, alignItems: 'center', justifyContent: 'center' },
  infoText: { fontFamily: font.semiBold, fontSize: 9.5, lineHeight: 11, color: muted },
  preview: { borderRadius: 20, borderWidth: 1, borderColor: line, backgroundColor: colors.canvas, overflow: 'hidden' },
  gallery: { height: 290, backgroundColor: ob.field },
  galleryRow: { position: 'absolute', left: 16, right: 16, bottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stock: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 32, paddingHorizontal: 16, borderRadius: 16, backgroundColor: 'rgba(236,253,245,0.86)' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success },
  stockText: { fontFamily: font.bold, fontSize: 12, lineHeight: 16, color: colors.success },
  counter: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(17,17,19,0.65)' },
  counterText: { fontFamily: font.semiBold, fontSize: 11, lineHeight: 13, color: ob.white },
  name: { flex: 1, fontFamily: font.bold, fontSize: 22, lineHeight: 27, color: ob.text },
  address: { flexShrink: 1, fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: ob.secondary, textDecorationLine: 'underline' },
  pricing: { padding: 16, gap: 14, borderRadius: 16, backgroundColor: ob.white, ...shadows.panel },
  segment: { flexDirection: 'row', gap: 4, height: 44, padding: 4, borderRadius: 12, backgroundColor: ob.field },
  tab: { flex: 1, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontFamily: font.medium, fontSize: 14, lineHeight: 17, color: ob.secondary },
  price: { fontFamily: font.bold, fontSize: 26, lineHeight: 31, color: ob.text },
  per: { fontFamily: font.medium, fontSize: 14, lineHeight: 24, color: ob.secondary },
  green: { fontFamily: font.medium, fontSize: 12, lineHeight: 15, color: colors.success },
  divider: { height: 1, marginHorizontal: -16, backgroundColor: ob.border },
  quantityTitle: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 17, color: ob.text },
  term: { fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: ob.secondary },
  termValue: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 16, color: ob.text },
  specValue: { fontFamily: font.medium, fontSize: 13, lineHeight: 16, color: ob.text },
  section: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 18, color: ob.text },
  panel: { padding: 16, borderRadius: 16, backgroundColor: ob.white, ...shadows.panel },
  body: { fontFamily: font.regular, fontSize: 13, lineHeight: 19, color: ob.secondary },
  shop: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 16, lineHeight: 19, color: ob.text },
  verified: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(5,150,105,0.1)' },
  verifiedText: { fontFamily: font.semiBold, fontSize: 12, lineHeight: 15, color: colors.success },
  message: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(29,78,216,0.25)', backgroundColor: ob.soft },
  messageText: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 20, color: ob.blue },
});
