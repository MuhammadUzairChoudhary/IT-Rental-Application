/** The two rating sheets: give stars and a few words, then the thank-you (Figma "08 Final"). */
import { Sheet } from '../../components/motion';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View, type LayoutChangeEvent } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { useEdges } from '../../theme/edges';
import { Icon } from '../market/Icon';
import { PrimaryButton, RoundButton, amber } from '../market/ui';
import { SentHero } from '../market/SentHero';
import { font } from '../onboarding/ui';
import { useCreateReview } from '../../hooks/useReviews';
import { createStyles, z } from '../../theme/scale';
import { shadows } from '../../theme/figma';
import type { Rental } from '../../types/rental';
import { ink } from './ui';
import { colors } from '../../theme/colors';

const TAGS = ['Clean device', 'Fast handover', 'Fair deposit'];
/** What a shop can say about a renter. */
const RENTER_TAGS = ['On time', 'Careful with the item', 'Easy to deal with'];

export function RateSheet({ rental, userId, onClose }: { rental: Rental | null; userId: string; onClose: () => void }) {
  return (
    <Sheet visible={rental !== null} onClose={onClose}>
      {rental ? <Body rental={rental} userId={userId} onClose={onClose} /> : <View />}
    </Sheet>
  );
}

function Body({
  rental,
  userId,
  onClose,
  onLayout,
}: {
  rental: Rental;
  userId: string;
  onClose: () => void;
  onLayout?: (e: LayoutChangeEvent) => void;
}) {
  const insets = useEdges();
  const create = useCreateReview();
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);
  // The shop rates the renter; the renter rates the shop.
  const byShop = userId === rental.ownerId;
  const shop = byShop ? (rental.renter?.fullName ?? 'the renter') : (rental.owner?.fullName ?? 'the shop');
  const item = rental.listing?.gearItem?.name ?? 'this item';
  const feedback = [text.trim(), tags.join(', ')].filter(Boolean).join(' — ');

  const submit = () =>
    create.mutate(
      {
        reviewerId: userId,
        rentalId: rental.id,
        reviewedUserId: byShop ? rental.renterId : rental.ownerId,
        listingId: rental.listingId,
        rating: { overall: stars, communication: stars, reliability: stars, equipmentCondition: stars },
        feedback: feedback || null,
      },
      {
        onSuccess: () => setSent(true),
      },
    );

  return (
    <KeyboardAvoidingView
      pointerEvents="box-none"
      style={s.fill}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View onLayout={onLayout} style={[s.sheet, { paddingBottom: Math.max(insets.bottom, z(36)) }]}>
        <View style={s.grabber} />
        <View style={{ alignItems: 'flex-end' }}>
          <RoundButton small icon="xmark" label="Close" onPress={onClose} />
        </View>
        <ScrollView
          style={{ flexGrow: 1, flexShrink: 1 }}
          contentContainerStyle={{ gap: z(16), paddingBottom: z(8) }}
          keyboardShouldPersistTaps="handled"
        >
          {sent ? (
            <>
              <View style={{ alignItems: 'center', gap: z(12) }}>
                <SentHero />
                <Text style={s.thanks}>Thanks for your review!</Text>
                <Text style={s.note}>
                  {byShop
                    ? `Your ${stars}-star rating for ${shop} helps other shops.`
                    : `Your ${stars}-star rating for ${item} helps renters${rental.listing?.pickupArea ? ` in ${rental.listing.pickupArea}` : ''}.`}
                </Text>
              </View>
              <View style={s.summary}>
                <View style={s.spread}>
                  <Text style={s.shop} numberOfLines={1}>
                    {shop}
                  </Text>
                  <Text style={s.score}>
                    {'★'.repeat(stars)} {stars.toFixed(1)}
                  </Text>
                </View>
                {feedback ? <Text style={s.quote}>“{feedback}”</Text> : null}
              </View>
            </>
          ) : (
            <>
              <Text style={s.title}>Rate your experience</Text>
              <View style={s.row}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable feel="icon"
                    key={n}
                    onPress={() => setStars(n)}
                    style={s.star}
                    accessibilityRole="button"
                    accessibilityLabel={`${n} star${n === 1 ? '' : 's'}`}
                    accessibilityState={{ selected: stars === n }}
                  >
                    <Icon name="starFill" color={n <= stars ? amber : colors.border} />
                  </Pressable>
                ))}
              </View>
              <View style={[s.row, { flexWrap: 'wrap' }]}>
                {(byShop ? RENTER_TAGS : TAGS).map((tag) => {
                  const on = tags.includes(tag);
                  return (
                    <Pressable feel="chip"
                      // Remounted on change: Android drops the rounding otherwise.
                      key={`${tag}-${on}`}
                      onPress={() => setTags(on ? tags.filter((t) => t !== tag) : [...tags, tag])}
                      style={[s.tag, on && s.tagOn]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                    >
                      <Text style={[s.tagText, on && { color: colors.accent }]}>{tag}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <TextInput
                value={text}
                onChangeText={setText}
                multiline
                maxLength={500}
                placeholder={byShop ? 'How was this renter?' : 'How was the device and the shop?'}
                placeholderTextColor={colors.textDisabled}
                style={s.input}
                accessibilityLabel="Your review"
              />
            </>
          )}
        </ScrollView>
        {create.isError ? (
          <Text style={s.error} accessibilityRole="alert">
            {create.error instanceof Error ? create.error.message : 'Could not save your review'}
          </Text>
        ) : null}
        {sent ? (
          <PrimaryButton title="Done" onPress={onClose} />
        ) : (
          <PrimaryButton
            title={create.isPending ? 'Sending...' : 'Submit review'}
            disabled={!stars || create.isPending}
            onPress={submit}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const s = createStyles({
  fill: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: 480,
    height: '65.5%',
    minHeight: 500,
    maxHeight: '96%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 16,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...shadows.sheet,
  },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border },
  title: { fontFamily: font.bold, fontSize: 20, color: ink },
  row: { flexDirection: 'row', gap: 8 },
  star: { flex: 1, height: 44, borderRadius: 12, backgroundColor: colors.surfaceSunken, alignItems: 'center', justifyContent: 'center' },
  tag: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: 'transparent', backgroundColor: colors.surfaceSunken },
  tagOn: { backgroundColor: colors.accentSubtle, borderColor: colors.accent },
  tagText: { fontFamily: font.medium, fontSize: 12, color: colors.textSecondary },
  input: {
    height: 96,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: colors.surfaceSunken,
    fontFamily: font.regular,
    fontSize: 13.5,
    color: ink,
    textAlignVertical: 'top',
  },
  error: { fontFamily: font.medium, fontSize: 13, color: colors.error, textAlign: 'center' },
  thanks: { fontFamily: font.bold, fontSize: 22, color: colors.textPrimary, textAlign: 'center' },
  note: { fontFamily: font.regular, fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
  summary: { paddingHorizontal: 16, paddingVertical: 14, gap: 12, borderRadius: 14, backgroundColor: colors.surfaceSunken },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  shop: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 13.5, color: ink },
  score: { fontFamily: font.bold, fontSize: 13, color: colors.warning },
  quote: { fontFamily: font.regular, fontSize: 13, color: colors.textSecondary },
});
