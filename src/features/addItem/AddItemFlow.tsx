/**
 * "Add item" as eight steps and a finishing screen. The header and the bottom
 * buttons stay put while the steps slide between them.
 */
import { useProfile, useShopProfile } from '../../hooks/useProfile';
import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Steps } from '../../components/motion';
import { useCreateListing, useListingPhotos } from '../../hooks/useListings';
import { useKeyboardHeight } from '../../hooks/useKeyboardHeight';
import { useAddItemStore } from '../../stores/useAddItemStore';
import { useToast } from '../../providers/ToastProvider';
import { CATALOG, findType } from '../../constants/catalog';
import { ROUTES } from '../../constants/routes';
import { COPY } from '../../constants/copy';
import { STEP_COUNT, emptyDraft, firstGap, missing, toSaveInput, type AddItemDraft } from '../../utils/addItem';
import { RoundButton, goBack } from '../market/ui';
import { SentHero } from '../market/SentHero';
import { ob, font } from '../onboarding/ui';
import { createStyles, z } from '../../theme/scale';
import { useEdges } from '../../theme/edges';
import { BarButton, ink, line, muted } from './ui';
import { colors } from '../../theme/colors';
import {
  CategoryStep,
  ConditionStep,
  PhotosStep,
  PriceStep,
  ReviewStep,
  SpecsStep,
  SubcategoryStep,
  TypeStep,
} from './steps';

export function AddItemFlow({
  ownerId,
  shopName,
  shopPickup,
  verified,
}: {
  ownerId: string;
  shopName: string;
  shopPickup: string;
  verified: boolean;
}) {
  const edges = useEdges();
  const keyboard = useKeyboardHeight();
  const { showToast } = useToast();
  const create = useCreateListing(ownerId);
  const { data: shop } = useShopProfile(ownerId);
  const { data: profile } = useProfile(ownerId);
  const upload = useListingPhotos();
  const { draft: saved, restore, save, clear } = useAddItemStore();
  const [fresh] = useState(() => emptyDraft(shopPickup));
  const draft = saved ?? fresh;
  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState<{ id: string; area: string } | null>(null);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const step = Math.min(draft.step, STEP_COUNT - 1);
  const busy = create.isPending || upload.isPending;

  useEffect(() => {
    restore();
  }, [restore]);

  const change = (patch: Partial<AddItemDraft>) => {
    setError(null);
    save({ ...(useAddItemStore.getState().draft ?? fresh), ...patch });
  };

  const go = (next: number, patch: Partial<AddItemDraft> = {}) => {
    change({ ...patch, step: next });
    scroller.current?.scrollTo({ y: 0, animated: false });
  };

  const prevStep = (current: number) => {
    if (current === 3) {
      const found = findType(draft.typeId);
      if (found && found.subcategory.types.length <= 1) {
        return found.category.subcategories.length <= 1 ? 0 : 1;
      }
    }
    if (current === 2) {
      const cat = CATALOG.find((c) => c.id === draft.categoryId);
      if (cat && cat.subcategories.length <= 1) return 0;
    }
    return Math.max(0, current - 1);
  };

  // The phone's back button goes to the previous step before it leaves.
  useEffect(() => {
    if (Platform.OS !== 'android' || published || step === 0) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      go(prevStep(step));
      return true;
    });
    return () => sub.remove();
  });

  const next = () => {
    const message = missing(draft, step);
    if (message) setError(message);
    else go(step + 1);
  };

  const finish = async (publish: boolean) => {
    const gap = firstGap(draft);
    if (gap) {
      if (publish) {
        go(gap.step);
        setError(gap.message);
      } else {
        // Not enough for the shop's list yet; it stays on this device.
        showToast('Saved on this device. Open Add item to carry on.', 'success');
        goBack();
      }
      return;
    }
    setError(null);
    try {
      const input = toSaveInput(draft, publish);
      const listing = await create.mutateAsync(input);
      const { failed } = await upload.mutateAsync({ listingId: listing.id, add: draft.photos, remove: [], startOrder: 0 });
      if (failed > 0) {
        showToast(`${failed} photo(s) could not be uploaded. Edit the item to add them again.`, 'error');
      }
      if (publish) setPublished({ id: listing.id, area: draft.pickup.replace(/^(shop|office|floor|plot)\b[^,-]*[,-]\s*/i, '') });
      else {
        showToast('Draft saved', 'success');
        router.replace(ROUTES.OWNER.LISTINGS);
      }
      clear();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the listing');
    }
  };

  if (published) {
    return (
      <View style={s.screen}>
        <View style={[s.column, { flex: 1 }]}>
          <View style={[s.done, { paddingTop: edges.top + z(40) }]}>
            <SentHero />
            <Text style={s.doneTitle} accessibilityRole="header">
              {COPY.addItem.publishedTitle}
            </Text>
            <Text style={s.doneText}>{COPY.addItem.publishedBody(published.area)}</Text>
          </View>
          <View style={[s.bar, { paddingBottom: edges.bottom }]}>
            <BarButton title="View listing" onPress={() => router.replace(ROUTES.LISTING(published.id))} />
            <BarButton title="Done" primary onPress={() => router.replace(ROUTES.OWNER.LISTINGS)} />
          </View>
        </View>
      </View>
    );
  }

  const props = { draft, change, go };
  const last = step === STEP_COUNT - 1;

  return (
    <View style={[s.screen, { paddingBottom: keyboard }]}>
      <View style={[s.column, { flex: 1 }]}>
        <View style={[s.progress, { paddingTop: edges.top }]} accessibilityLabel={`Step ${step + 1} of ${STEP_COUNT}`}>
          {Array.from({ length: STEP_COUNT }, (_, i) => (
            <View key={i} style={[s.segment, i <= step && { backgroundColor: ob.blue }]} />
          ))}
        </View>
        <View style={s.nav}>
          {step > 0 ? <RoundButton small icon="chevronLeft" label="Previous step" onPress={() => go(prevStep(step))} /> : <View />}
          <RoundButton small icon="xmark" label="Close" onPress={goBack} />
        </View>

        <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <Steps order={step} style={{ flexGrow: 1 }}>
            <View style={[s.content, { gap: z(step === 3 || step === 4 ? 12 : 14) }]}>
              {step === 0 ? <CategoryStep {...props} /> : null}
              {step === 1 ? <SubcategoryStep {...props} /> : null}
              {step === 2 ? <TypeStep {...props} /> : null}
              {step === 3 ? <SpecsStep {...props} shopPickup={shopPickup} /> : null}
              {step === 4 ? <ConditionStep {...props} /> : null}
              {step === 5 ? <PhotosStep {...props} /> : null}
              {step === 6 ? <PriceStep {...props} /> : null}
              {step === 7 ? <ReviewStep draft={draft} shopName={shopName} verified={verified} hours={shop?.openingHours} rating={profile} /> : null}
            </View>
          </Steps>
        </ScrollView>

        {error ? (
          <Text style={s.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
        {/* The first three steps move on when a row is picked. */}
        {step >= 3 ? (
          <View style={[s.bar, { paddingBottom: keyboard ? z(12) : edges.bottom }]}>
            <BarButton title={last ? 'Save draft' : COPY.owner.saveForLater} disabled={busy} onPress={() => finish(false)} />
            <BarButton
              title={last ? (busy ? 'Saving...' : 'Publish') : COPY.common.next}
              primary
              disabled={busy}
              onPress={() => (last ? finish(true) : next())}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const s = createStyles({
  screen: { flex: 1, backgroundColor: colors.canvas },
  column: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  progress: { flexDirection: 'row', gap: 4, paddingHorizontal: 20, paddingBottom: 4 },
  segment: { flex: 1, height: 4, borderRadius: 999, backgroundColor: line },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 46, paddingTop: 10, paddingHorizontal: 20 },
  content: { paddingTop: 14, paddingBottom: 16, paddingHorizontal: 20 },
  error: { paddingHorizontal: 20, paddingVertical: 6, fontFamily: font.medium, fontSize: 13, lineHeight: 17, color: colors.error, textAlign: 'center' },
  bar: { flexDirection: 'row', gap: 10, paddingTop: 12, paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: line, backgroundColor: ob.white },
  done: { flex: 1, alignItems: 'center', gap: 14, paddingHorizontal: 20 },
  doneTitle: { fontFamily: font.bold, fontSize: 22, lineHeight: 27, color: ink, textAlign: 'center' },
  doneText: { width: 254, fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: muted, textAlign: 'center' },
});
