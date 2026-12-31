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
import { ChatThreadSkeleton } from '../../components/feedback/ScreenSkeletons';
import { ErrorState } from '../../components/feedback/ErrorState';
import { useDeferredReady } from '../../hooks/useDeferredReady';
import { Tap as Pressable } from '../../components/motion';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { Icon } from '../../features/market/Icon';
import { RoundButton, goBack, page, rs } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { ink, line, muted, tint } from '../../features/rentals/ui';
import { useRentalActions } from '../../features/rentals/actions';
import { RenterSheets } from '../../features/rentals/RenterSheets';
import { chipOf, dateRange, phaseOf, shortDate } from '../../features/rentals/view';
import { Bubble, PinnedItem } from '../../features/chat/ui';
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
import { colors } from '../../theme/colors';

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

  const ready = useDeferredReady();
  const isLoading =
    !ready || authLoading || rentalLoading || (!rental && listingFallbackLoading) || messagesLoading;
  const isError =
    rentalError || messagesError || (!rental && !listingFallback && listingFallbackError);

  if (isLoading) {
    return (
      <Screen>
        <ChatThreadSkeleton />
      </Screen>
    );
  }

  if (!isAuthenticated) {
    return (
      <Screen>
        <View style={{ paddingTop: z(spacing.xxxl) }}>
          <AppText variant="display">Chat</AppText>
          <AppText variant="secondary" color="textSecondary" style={{ marginTop: z(spacing.sm) }}>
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

  // What the chat is about (text-only messaging screen).
  const phase = rental ? phaseOf(rental) : null;
  const detail = !rental
    ? listing
      ? `${rs(listing.dailyPrice)}/day`
      : ''
    : phase === 'confirmed'
      ? chipOf(rental).label === 'Confirmed'
        ? `Confirmed · Pickup ${shortDate(rental.startDate)}`
        : `Confirmed · ${chipOf(rental).label}`
      : `${chipOf(rental).label} · ${dateRange(rental)}`;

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
            {otherParty?.verificationStatus === 'verified' ? <Icon name="verified" box={15} color={colors.accent} /> : null}
          </View>
          {presence ? (
            <Text style={[s.presence, presence.isOnline && { color: colors.success }]}>
              {presence.label.replace('Last online · ', 'Last seen ')}
            </Text>
          ) : null}
        </Pressable>
        <RoundButton small icon="phone" label={`Call ${otherPartyName}`} onPress={handleCall} />
      </View>

      {listing ? (
        <View style={s.pinnedWrap}>
          <PinnedItem
            name={listingName}
            detail={detail}
            uri={listing.images?.[0]?.storagePath}
            onPress={() => (rental ? act.open(rental) : router.push(ROUTES.LISTING(listing.id)))}
          />
        </View>
      ) : null}

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item: Message) => item.id}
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
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onContentSizeChange={handleContentSizeChange}
        showsVerticalScrollIndicator={false}
      />

      <View style={[s.composer, { paddingBottom: insets.bottom }]}>
        <View style={s.column}>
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
                <ActivityIndicator size="small" color={colors.surface} />
              ) : (
                <Icon name="arrowRight" box={18} color={colors.surface} />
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingBottom: 12, backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: line },
  who: { flex: 1, minWidth: 0, gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { flexShrink: 1, fontFamily: font.bold, fontSize: 16, color: ink },
  presence: { fontFamily: font.medium, fontSize: 12, color: muted },
  pinnedWrap: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4 },
  list: { flexGrow: 1, gap: 16, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  turn: { gap: 16 },
  day: { fontFamily: font.medium, fontSize: 12, color: muted, textAlign: 'center' },
  empty: { marginTop: 48, paddingHorizontal: 24, fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: muted, textAlign: 'center' },
  composer: { paddingTop: 10, paddingHorizontal: 16, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: line },
  column: { gap: 10 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minWidth: 0, height: 44, paddingHorizontal: 16, paddingVertical: 0, borderRadius: 999, backgroundColor: tint, fontFamily: font.regular, fontSize: 14, color: ink },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
});
