import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  FlatList,
  Text,
  TextInput as RNTextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { useEdges } from '../../theme/edges';
import { Screen } from '../../components/ui/Screen';
import { AppText } from '../../components/ui/AppText';
import { AppButton } from '../../components/ui/AppButton';
import { LoadingState } from '../../components/feedback/LoadingState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { Tap as Pressable } from '../../components/motion';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { Icon } from '../../features/market/Icon';
import { RoundButton, goBack, page, rs } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { ink, line, muted, tint } from '../../features/rentals/ui';
import { useRentalActions } from '../../features/rentals/actions';
import { RenterSheets } from '../../features/rentals/RenterSheets';
import { chipOf, dateRange, notesOf, phaseOf, rentalDays, shortDate } from '../../features/rentals/view';
import { Bubble, CounterOffer, LocationCard, PinnedItem, QuickReplies } from '../../features/chat/ui';
import { useRental } from '../../hooks/useRentals';
import { useListing } from '../../hooks/useListings';
import { useConversationActions, useRentalMessages, useSendMessage } from '../../hooks/useMessages';
import { useToast } from '../../providers/ToastProvider';
import { haptics } from '../../services/feedback/haptics';
import { getAnalyticsService } from '../../services/analytics';
import { spacing } from '../../theme/spacing';
import { formatDayDivider, formatShortDate, formatPresence } from '../../utils/format';
import { ROUTES } from '../../constants/routes';
import type { Message } from '../../types/message';
import { createStyles, z } from '../../theme/scale';

function isSameDay(a: string, b: string) {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

export default function ChatScreen() {
  const { rentalId } = useLocalSearchParams<{ rentalId: string }>();
  const insets = useEdges();
  const { isAuthenticated, isLoading: authLoading, user } = useAuthContext();

  // Real rental context; falls back to the listing so demo "Message owner"
  // flows (which pass a listing id) still open a working thread.
  const {
    data: rental,
    isLoading: rentalLoading,
    isError: rentalError,
    refetch: refetchRental,
  } = useRental(rentalId ?? '');
  const {
    data: listingFallback,
    isLoading: listingFallbackLoading,
    isError: listingFallbackError,
    refetch: refetchListing,
  } = useListing(rental ? '' : (rentalId ?? ''));

  const {
    data: messages = [],
    isLoading: messagesLoading,
    isError: messagesError,
    refetch: refetchMessages,
  } = useRentalMessages(rentalId ?? '');
  const sendMessage = useSendMessage();
  const { mutate: markRead } = useConversationActions();
  const { showToast } = useToast();

  const [draft, setDraft] = useState('');
  const act = useRentalActions();
  const listRef = useRef<FlatList<Message>>(null);
  // Stay pinned to the newest message only when the user is already near the
  // bottom — never yank someone who scrolled up to read history.
  const stickToEnd = useRef(true);

  const listing = rental?.listing ?? listingFallback;

  const hasUnread = messages.some((m) => m.senderId !== user?.id && !m.readAt);
  useEffect(() => {
    if (hasUnread && user?.id && rentalId) markRead({ action: 'read', rentalIds: [rentalId], userId: user.id });
  }, [hasUnread, user?.id, rentalId, markRead]);
  const isRenter = rental != null && rental.renterId === user?.id;
  const otherParty = rental
    ? isRenter
      ? rental.owner
      : (rental.renter ?? rental.owner)
    : listingFallback?.owner;
  const otherPartyName = otherParty?.fullName ?? 'the owner';
  const listingName = listing?.gearItem?.name ?? 'Rental';
  const firstName = otherParty ? otherPartyName.split(' ')[0] : 'owner';
  // Presence readout — "Online" when recently active, else "Last seen …".
  const presence = formatPresence(otherParty?.lastActiveAt ?? null);

  const handleOpenProfile = useCallback(() => {
    const profileId = otherParty?.id;
    if (profileId) router.push(ROUTES.PROFILE(profileId));
  }, [otherParty?.id]);

  const handleCall = useCallback(() => {
    haptics.selection();
    showToast('Calling isn’t available in this demo.', 'info');
  }, [showToast]);

  const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    const distanceFromBottom = contentSize.height - (contentOffset.y + layoutMeasurement.height);
    stickToEnd.current = distanceFromBottom < 64;
  }, []);

  const handleContentSizeChange = useCallback(() => {
    if (stickToEnd.current) {
      listRef.current?.scrollToEnd({ animated: true });
    }
  }, []);

  const send = useCallback(
    (text: string) => {
      const body = text.trim();
      if (!body || !user?.id || !rentalId || sendMessage.isPending) return;
      sendMessage.mutate(
        { rentalId, body, senderId: user.id },
        {
          onSuccess: () => {
            setDraft('');
            stickToEnd.current = true;
            haptics.action();
            getAnalyticsService().trackEvent({ name: 'message_sent', params: { rentalId } });
          },
          onError: () => showToast('Your message was not sent. Try again.', 'error'),
        },
      );
    },
    [rentalId, user?.id, sendMessage, showToast],
  );
  const handleSend = useCallback(() => send(draft), [send, draft]);

  const isLoading =
    authLoading || rentalLoading || (!rental && listingFallbackLoading) || messagesLoading;
  const isError =
    rentalError || messagesError || (!rental && !listingFallback && listingFallbackError);

  if (isLoading) {
    return (
      <Screen>
        <LoadingState message="Loading conversation..." />
      </Screen>
    );
  }

  if (!isAuthenticated) {
    return (
      <Screen>
        <View style={{ paddingTop: z(spacing.xxxl) }}>
          <AppText variant="displayMedium">Chat</AppText>
          <AppText variant="bodyMedium" color="textSecondary" style={{ marginTop: z(spacing.sm) }}>
            Sign in to message the owner.
          </AppText>
          <View style={{ marginTop: z(spacing.xxl) }}>
            <AppButton
              title="Sign in"
              onPress={() => router.push(ROUTES.AUTH.SIGN_IN)}
              variant="primary"
              fullWidth
            />
          </View>
        </View>
      </Screen>
    );
  }

  if (isError) {
    return (
      <View style={{ flex: 1, backgroundColor: page }}>
        <Stack.Screen options={{ headerShown: false }} />
        <ErrorState
          onRetry={() => {
            refetchRental();
            refetchListing();
            refetchMessages();
          }}
        />
      </View>
    );
  }

  const canSend = Boolean(draft.trim()) && !sendMessage.isPending;

  // What the chat is about, and what can be done about it from here.
  const phase = rental ? phaseOf(rental) : null;
  const counter = rental && isRenter && phase === 'counter' ? (notesOf(rental).counterOfferPerDay ?? null) : null;
  const pickup = rental && phase === 'confirmed' ? rental : null;
  const detail = !rental
    ? listing
      ? `${rs(listing.dailyPrice)}/day`
      : ''
    : counter
      ? `Counter-offer · ${rs(counter)}/day`
      : phase === 'confirmed'
        ? chipOf(rental).label === 'Confirmed'
          ? `Confirmed · Pickup ${shortDate(rental.startDate)}`
          : `Confirmed · ${chipOf(rental).label}`
        : `${chipOf(rental).label} · ${dateRange(rental)}`;
  const replies = counter
    ? [`Accept ${rs(counter)}`, 'On my way', 'Confirm pickup time']
    : pickup
      ? ["I'm outside", 'Running 15 min late', 'Thanks!']
      : ['Is it still available?', 'Thanks!'];

  // The offer sits after what you last said; the shop's address after their first line.
  const lastMine = messages.map((m) => m.senderId === user?.id).lastIndexOf(true);
  const firstTheirs = messages.findIndex((m) => m.senderId !== user?.id);
  const cardAfter = counter ? lastMine : pickup ? firstTheirs : -1;

  const card =
    counter && rental ? (
      <CounterOffer
        price={`${rs(counter)}/day`}
        total={`Total ${rs(counter * rentalDays(rental))} + ${rs(rental.depositHold)} refundable deposit`}
        acceptLabel={`Accept ${rs(counter)}`}
        onDecline={() => act.askCancel(rental)}
        // There is no column for an accepted offer, so the shop is told in the chat.
        onAccept={() => send(`I accept your offer of ${rs(counter)} a day.`)}
      />
    ) : pickup ? (
      <LocationCard
        shop={pickup.owner?.fullName ?? otherPartyName}
        address={pickup.listing?.pickupArea ?? 'Ask the shop for the address'}
        onMap={() => act.directions(pickup)}
      />
    ) : null;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[s.header, { paddingTop: insets.top }]}>
        <RoundButton small icon="chevronLeft" label="Back" onPress={goBack} />
        <Pressable feel="row"
          style={s.who}
          onPress={handleOpenProfile}
          accessibilityRole="button"
          accessibilityLabel={`View ${otherPartyName}`}
        >
          <View style={s.nameRow}>
            <Text numberOfLines={1} style={s.name}>
              {otherPartyName}
            </Text>
            {otherParty?.verificationStatus === 'verified' ? <Icon name="verified" box={15} color="#1D4ED8" /> : null}
          </View>
          {presence ? (
            <Text style={[s.presence, presence.isOnline && { color: '#059669' }]}>
              {presence.label.replace('Last online · ', 'Last seen ')}
            </Text>
          ) : null}
        </Pressable>
        <RoundButton small icon="phone" label={`Call ${otherPartyName}`} onPress={handleCall} />
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item: Message) => item.id}
        ListHeaderComponent={
          listing ? (
            <PinnedItem
              name={listingName}
              detail={detail}
              uri={listing.images?.[0]?.storagePath}
              onPress={() => (rental ? act.open(rental) : router.push(ROUTES.LISTING(listing.id)))}
            />
          ) : null
        }
        renderItem={({ item, index }) => {
          const prev = messages[index - 1];
          const newDay = !prev || !isSameDay(prev.createdAt, item.createdAt);
          return (
            <View style={s.turn}>
              {newDay ? (
                <Text style={s.day} accessibilityRole="header">
                  {formatDayDivider(item.createdAt)}
                </Text>
              ) : null}
              <Bubble message={item} mine={item.senderId === user?.id} from={otherPartyName} />
              {index === cardAfter ? card : null}
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={s.empty}>
            {rental
              ? `Ask ${firstName} about pickup on ${formatShortDate(rental.startDate)}, the item's condition, or anything else.`
              : `Ask ${firstName} about availability, pickup, or condition of ${listingName}.`}
          </Text>
        }
        ListFooterComponent={cardAfter < 0 ? card : null}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onContentSizeChange={handleContentSizeChange}
        showsVerticalScrollIndicator={false}
      />

      <View style={[s.composer, { paddingBottom: insets.bottom }]}>
        <View style={s.column}>
          <QuickReplies replies={replies} onPick={setDraft} />
          <View style={s.inputRow}>
            <RNTextInput
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={handleSend}
              placeholder={`Message ${otherParty ? otherPartyName : 'owner'}...`}
              placeholderTextColor={muted}
              returnKeyType="send"
              style={s.input}
              accessibilityLabel={`Message ${firstName}`}
            />
            <Pressable feel="icon"
              onPress={handleSend}
              disabled={!canSend}
              style={s.send}
              accessibilityRole="button"
              accessibilityLabel="Send message"
              accessibilityState={{ disabled: !canSend, busy: sendMessage.isPending }}
            >
              {sendMessage.isPending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Icon name="arrowRight" box={18} color="#FFFFFF" />
              )}
            </Pressable>
          </View>
        </View>
      </View>

      <RenterSheets {...act.sheets} />
    </KeyboardAvoidingView>
  );
}

const s = createStyles({
  screen: { flex: 1, backgroundColor: page },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingBottom: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderColor: line },
  who: { flex: 1, minWidth: 0, gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { flexShrink: 1, fontFamily: font.bold, fontSize: 15.5, color: ink },
  presence: { fontFamily: font.medium, fontSize: 12, color: muted },
  list: { flexGrow: 1, gap: 14, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  turn: { gap: 14 },
  day: { fontFamily: font.medium, fontSize: 11.5, color: muted, textAlign: 'center' },
  empty: { marginTop: 48, paddingHorizontal: 24, fontFamily: font.regular, fontSize: 13.5, lineHeight: 19, color: muted, textAlign: 'center' },
  composer: { paddingTop: 10, paddingHorizontal: 16, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderColor: line },
  column: { gap: 10 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minWidth: 0, height: 42, paddingHorizontal: 14, paddingVertical: 0, borderRadius: 999, backgroundColor: tint, fontFamily: font.regular, fontSize: 13.5, color: ink },
  send: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#1D4ED8', alignItems: 'center', justifyContent: 'center' },
});
