/** Edit one item, section by section (Figma "08 Final"). */
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Tap as Pressable } from '../../components/motion';
import { MAX_PHOTOS, type PhotoItem } from '../../components/listing/PhotoPicker';
import { Field, Money, Select } from '../addItem/ui';
import { Icon } from '../market/Icon';
import { rs } from '../market/ui';
import { font, ob } from '../onboarding/ui';
import { ActionButton } from '../rentals/ui';
import { CATALOG, findType, kindOf } from '../../constants/catalog';
import { CITIES } from '../../constants/cities';
import { brandsFor, chooseType, emptyDraft, specFields } from '../../utils/addItem';
import { rupeesToMinor } from '../../utils/listingForm';
import { useEdges } from '../../theme/edges';
import { createStyles, z } from '../../theme/scale';
import { glass, shadows } from '../../theme/figma';
import type { GearCondition } from '../../types/gear';
import type { Listing, ListingSaveInput } from '../../types/listing';
import { colors } from '../../theme/colors';

/** Photo changes to apply once the listing itself is saved. */
export interface PhotoChanges {
  add: string[];
  remove: string[];
  /** Sort order for the first new photo (after the ones kept). */
  startOrder: number;
}

const ink = colors.textPrimary;
const slate = colors.textSecondary;
const line = colors.divider;
const blue = colors.accent;

const AREAS = ['Blue Area', 'F-7 Markaz', 'G-9 Markaz', 'I-8 Markaz'].map((a) => `${a}, ${CITIES[0]}`);
const GRADES: Record<string, GearCondition> = { 'Grade A': 'a', 'Grade B': 'b', 'Grade C': 'c' };
/** Every kind of equipment, named by where it sits in the catalogue. */
const KINDS = CATALOG.flatMap((c) =>
  c.subcategories.flatMap((sub) => sub.types.map((t) => ({ id: t.id, label: `${c.label} · ${sub.label} · ${t.label}` }))),
);

const digits = (minor: number | null | undefined) => (minor ? String(Math.round(minor / 100)) : '');
const units = (n: number) => `${n} unit${n === 1 ? '' : 's'}`;

function Section({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <View style={s.section}>
      <Pressable feel="row" style={s.head} onPress={() => setOpen((v) => !v)} accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ expanded: open }}>
        <View style={{ flex: 1, minWidth: 0, gap: z(4) }}>
          <Text style={s.title}>{title}</Text>
          <Text style={s.sub} numberOfLines={1}>{sub}</Text>
        </View>
        <Icon name={open ? 'chevronUp' : 'chevronDown'} box={15} color={ink} />
      </Pressable>
      {open ? (
        <>
          <View style={s.divider} />
          <View style={s.body}>{children}</View>
        </>
      ) : null}
    </View>
  );
}

export function EditItemForm({
  listing,
  saving,
  saveError,
  onSubmit,
  onDiscard,
}: {
  listing: Listing;
  saving: boolean;
  saveError: string | null;
  onSubmit: (input: ListingSaveInput, photos: PhotoChanges) => void;
  onDiscard: () => void;
}) {
  const edges = useEdges();
  const gear = listing.gearItem!;
  const images = listing.images ?? [];
  const isPublished = listing.publishedStatus === 'published';

  const [typeId, setTypeId] = useState(() => {
    // Told from the brand and model; failing that, from the broad category.
    const set = kindOf(gear.brand, gear.model)?.set;
    const found = KINDS.find((k) => (set ? findType(k.id)!.type.specs === set : findType(k.id)!.type.gear === gear.category));
    return found?.id ?? null;
  });
  const [brand, setBrand] = useState(gear.brand ?? '');
  const [model, setModel] = useState(gear.model ?? '');
  const [specs, setSpecs] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(gear.specifications ?? {}).map(([key, value]) => [key, String(value)])),
  );
  const [pickup, setPickup] = useState(listing.pickupArea ?? '');
  const [description, setDescription] = useState(gear.description ?? '');
  const [daily, setDaily] = useState(digits(listing.dailyPrice));
  const [deposit, setDeposit] = useState(digits(listing.depositAmount));
  const [damage, setDamage] = useState(digits(listing.damageFeeFixed));
  const [sell, setSell] = useState(Boolean(listing.salePrice));
  const [salePrice, setSalePrice] = useState(digits(listing.salePrice));
  const [explain, setExplain] = useState(false);
  const [condition, setCondition] = useState<GearCondition>(gear.condition);
  const [stock, setStock] = useState(listing.stock ?? 1);
  const [photos, setPhotos] = useState<PhotoItem[]>(() => images.map((i) => ({ uri: i.storagePath, existingId: i.id })));
  const [problem, setProblem] = useState('');

  const draft = { ...emptyDraft(), typeId, brand, model, specs };
  const brands = brandsFor(draft);
  const models = brands[brand] ?? [];
  const fields = specFields(draft);
  const kind = KINDS.find((k) => k.id === typeId)?.label ?? '';
  const name = `${brand} ${model}`.trim();

  const pick = async () => {
    setProblem('');
    const room = MAX_PHOTOS - photos.length;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: room, quality: 0.7 });
      if (!result.canceled) setPhotos((now) => [...now, ...result.assets.slice(0, room).map((a) => ({ uri: a.uri }))]);
    } catch {
      setProblem('Could not open your photos.');
    }
  };

  const save = () => {
    const price = rupeesToMinor(daily);
    const sale = sell ? rupeesToMinor(salePrice) : null;
    const missing = !brand.trim()
      ? 'Enter the brand'
      : !model.trim()
        ? 'Enter the model'
        : !price
          ? 'Enter the rent per day'
          : sell && !sale
            ? 'Enter the buy price'
            : !photos.length
              ? 'Add at least one photo'
              : '';
    setProblem(missing);
    if (missing) return;

    // An item keeps its own name until its brand or model changes.
    const renamed = brand !== (gear.brand ?? '') || model !== (gear.model ?? '');
    const kept = photos.filter((p) => p.existingId);
    onSubmit(
      {
        gear: {
          category: findType(typeId)?.type.gear ?? gear.category,
          name: renamed ? name : gear.name,
          description: description.trim() || [name, ...Object.values(specs)].join(', '),
          condition,
          replacementValue: gear.replacementValue,
          brand: brand.trim(),
          model: model.trim(),
          specifications: Object.keys(specs).length ? specs : null,
          includedComponents: gear.includedComponents ?? null,
        },
        listing: {
          dailyPrice: price!,
          depositAmount: rupeesToMinor(deposit || '0')!,
          salePrice: sale,
          damageFeeFixed: rupeesToMinor(damage || '0')!,
          stock,
          pickupArea: pickup || null,
          publishedStatus: isPublished ? 'published' : 'draft',
        },
      },
      {
        add: photos.filter((p) => !p.existingId).map((p) => p.uri),
        remove: images.filter((i) => !kept.some((p) => p.existingId === i.id)).map((i) => i.id),
        startOrder: kept.length,
      },
    );
  };

  /** A list to pick from, or a box to type in when the catalogue has no list. */
  const choice = (label: string, value: string, options: string[], onChange: (next: string) => void) => (
    <Field label={label} gap={6}>
      {options.length ? (
        <Select label={label} value={value} options={value && !options.includes(value) ? [value, ...options] : options} onChange={onChange} />
      ) : (
        <TextInput value={value} onChangeText={onChange} accessibilityLabel={label} style={s.typed} />
      )}
    </Field>
  );

  const [first, ...rest] = fields;
  const wide = first?.key === 'cpu' ? first : null;
  const cells = wide ? rest : fields;
  const spec = (field: (typeof fields)[number]) => (
    <Field key={field.key} label={field.key === 'screenSize' ? 'Display' : field.label} gap={6}>
      <Select
        label={field.label}
        value={specs[field.key] ?? ''}
        options={field.options}
        onChange={(option) => setSpecs((now) => ({ ...now, [field.key]: option }))}
      />
    </Field>
  );
  const rows = cells.flatMap((_, i) => (i % 2 ? [] : [cells.slice(i, i + 2)]));

  return (
    <>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Section title="Photos" sub={`${photos.length} of ${MAX_PHOTOS} photos added`}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: z(10) }}>
            {photos.length < MAX_PHOTOS ? (
              <Pressable style={[s.photo, s.add]} onPress={pick} accessibilityRole="button" accessibilityLabel="Add photo">
                <Icon name="plus" box={15} color={blue} />
                <Text style={s.addText}>Add</Text>
              </Pressable>
            ) : null}
            {photos.map((photo, i) => (
              <View key={`${photo.uri}-${i}`} style={s.photo}>
                <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                <Pressable feel="icon" style={s.remove} hitSlop={8} onPress={() => setPhotos((now) => now.filter((_, at) => at !== i))} accessibilityRole="button" accessibilityLabel={`Remove photo ${i + 1}`}>
                  <Icon name="xmark" box={10} color={ink} />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </Section>

        <Section title="Category, brand & specs" sub={[findType(typeId)?.subcategory.label, name, ...Object.values(specs)].filter(Boolean).join(' · ')}>
          <Field label="Category" gap={6}>
            <Select
              label="Category"
              value={kind}
              options={KINDS.map((k) => k.label)}
              onChange={(label) => {
                const next = KINDS.find((k) => k.label === label)!.id;
                const patch = chooseType(draft, next);
                setTypeId(next);
                if (patch.specs) {
                  setBrand('');
                  setModel('');
                  setSpecs({});
                }
              }}
            />
          </Field>
          <View style={s.pair}>
            {choice('Brand', brand, Object.keys(brands), (next) => {
              setBrand(next);
              if (next !== brand && brands[next]) setModel('');
            })}
            {choice('Model', model, models, setModel)}
          </View>
          {wide ? spec(wide) : null}
          {rows.map((row) => (
            <View key={row[0]!.key} style={s.pair}>
              {row.map(spec)}
            </View>
          ))}
        </Section>

        <Section title="Pickup & description" sub={[pickup.split(',')[0], description.trim()].filter(Boolean).join(' · ')}>
          <Field label="Pickup location" gap={6}>
            <Select
              label="Pickup location"
              icon="location"
              value={pickup}
              display={pickup.split(',')[0]}
              options={pickup && !AREAS.includes(pickup) ? [pickup, ...AREAS] : AREAS}
              onChange={setPickup}
            />
          </Field>
          <Field label="Description (optional)" gap={6}>
            <TextInput value={description} onChangeText={setDescription} multiline accessibilityLabel="Description" style={[s.typed, s.area]} />
          </Field>
        </Section>

        <Section title="Pricing" sub={`${rs(Number(daily || 0) * 100)}/day · Deposit ${rs(Number(deposit || 0) * 100)}`}>
          <Field label="Rent per day" gap={6}>
            <Money label="Rent per day" value={daily} onChange={setDaily} suffix="/ day" tall />
          </Field>
          <View style={s.pair}>
            <Field label="Deposit" gap={6}>
              <Money label="Deposit" value={deposit} onChange={setDeposit} tall />
            </Field>
            <Field label="Damage cap" gap={6}>
              <Money label="Damage cap" value={damage} onChange={setDamage} tall />
            </Field>
          </View>
          <View style={{ gap: z(8) }}>
            <View style={s.between}>
              <Text style={s.label}>Allow renter to buy</Text>
              <Pressable
                feel="chip"
                hitSlop={10}
                onPress={() => setSell((v) => !v)}
                style={[s.toggle, sell && { backgroundColor: blue, alignItems: 'flex-end' }]}
                accessibilityRole="switch"
                accessibilityLabel="Allow renter to buy"
                accessibilityState={{ checked: sell }}
              >
                <View style={s.knob} />
              </Pressable>
            </View>
            {sell ? (
              <>
                <Money label="Buy price" value={salePrice} onChange={setSalePrice} suffix="Buy price" />
                <Pressable feel="link" onPress={() => setExplain((v) => !v)} style={s.credit} accessibilityRole="button" accessibilityLabel="About rent credit">
                  <Text style={s.label}>Rent credit applies</Text>
                  <View style={s.info}>
                    <Text style={s.infoText}>i</Text>
                  </View>
                </Pressable>
                {explain ? <Text style={s.sub}>If the renter buys later, rent they have paid counts toward the price.</Text> : null}
              </>
            ) : null}
          </View>
        </Section>

        <Section title="Stock & condition" sub={`Grade ${condition.toUpperCase()} · ${units(stock)} in stock`}>
          <View style={s.pair}>
            <Field label="Grade" gap={6}>
              <Select label="Grade" value={`Grade ${condition.toUpperCase()}`} options={Object.keys(GRADES)} onChange={(next) => setCondition(GRADES[next]!)} />
            </Field>
            <Field label="Quantity" gap={6}>
              <Select
                label="Quantity"
                value={units(stock)}
                options={Array.from({ length: Math.max(20, stock) }, (_, i) => units(i + 1))}
                onChange={(next) => setStock(parseInt(next, 10))}
              />
            </Field>
          </View>
        </Section>
      </ScrollView>

      <View style={[s.bar, { paddingBottom: Math.max(edges.bottom, z(32)) }]}>
        {problem || saveError ? <Text style={s.error} accessibilityRole="alert">{problem || saveError}</Text> : null}
        <View style={s.barRow}>
          <ActionButton height={48} kind="outline" label="Discard changes" onPress={onDiscard} />
          <ActionButton height={48} kind="primary" label={saving ? 'Saving…' : isPublished ? 'Save changes' : 'Publish'} onPress={() => !saving && save()} />
        </View>
      </View>
    </>
  );
}

const s = createStyles({
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 16, gap: 16 },
  section: { borderRadius: 16, borderWidth: 1, borderColor: line, backgroundColor: colors.surface },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 14 },
  title: { fontFamily: font.bold, fontSize: 15, color: ink },
  sub: { fontFamily: font.regular, fontSize: 12, color: slate },
  divider: { height: 1, backgroundColor: colors.surfaceSunken },
  body: { gap: 14, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16 },
  pair: { flexDirection: 'row', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: font.semiBold, fontSize: 12, color: colors.textPrimary },
  typed: { height: 44, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', backgroundColor: 'rgba(255,255,255,0.82)', fontFamily: font.medium, fontSize: 13, color: colors.textPrimary, ...shadows.soft, ...glass(8), ...({ outlineStyle: 'none' } as object) },
  area: { height: 84, paddingVertical: 12, borderRadius: 16, textAlignVertical: 'top' },
  photo: { width: 68, height: 68, borderRadius: 12, borderWidth: 1, borderColor: line, overflow: 'hidden', backgroundColor: colors.surfaceSunken },
  add: { alignItems: 'center', justifyContent: 'center', gap: 3, borderStyle: 'dashed', backgroundColor: colors.surface },
  addText: { fontFamily: font.medium, fontSize: 11, color: blue },
  remove: { position: 'absolute', right: 4, top: 4, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.92)' },
  toggle: { width: 44, height: 24, borderRadius: 12, padding: 2, justifyContent: 'center', backgroundColor: ob.secondary },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.surface },
  credit: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  info: { width: 15, height: 15, borderRadius: 8, borderWidth: 1.25, borderColor: colors.textSecondary, alignItems: 'center', justifyContent: 'center' },
  infoText: { fontFamily: font.semiBold, fontSize: 9.5, color: colors.textSecondary },
  error: { fontFamily: font.medium, fontSize: 12, color: colors.error, textAlign: 'center' },
  bar: { gap: 8, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: line, backgroundColor: colors.surface },
  barRow: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 520, alignSelf: 'center' },
});
