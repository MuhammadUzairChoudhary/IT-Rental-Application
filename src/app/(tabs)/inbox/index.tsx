import { SignedOut } from '../../../components/feedback/SignedOut';
import { useTabBarSpace } from '../../../components/ui/tabBarSpace';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { useScrollToTop } from "expo-router/react-navigation";
import { useEdges } from '../../../theme/edges';
import { Segmented } from '../../../features/profile/Segmented';
import { Icon } from '../../../features/market/Icon';
import { page } from '../../../features/market/ui';
import { font } from '../../../features/onboarding/ui';
import { ink, muted } from '../../../features/rentals/ui';
import { shadows } from '../../../theme/figma';
import { router } from 'expo-router';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { Screen } from '../../../components/ui/Screen';
import { ConversationCard } from '../../../components/ui/ConversationCard';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { SkeletonList } from '../../../components/feedback/SkeletonList';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { useConversations } from '../../../hooks/useMessages';
import { ROUTES } from '../../../constants/routes';
import { COPY } from '../../../constants/copy';
import { filterConversations } from '../../../utils/conversations';
import { getAnalyticsService } from '../../../services/analytics';
import type { Conversation } from '../../../types/message';
import { createStyles, z } from '../../../theme/scale';
import { colors } from '../../../theme/colors';

export default function InboxScreen() {
  const tabBarSpace = useTabBarSpace();
  const { isAuthenticated, isLoading: authLoading, user } = useAuthContext();
  const {
    data: conversations,
    isLoading: conversationsLoading,
    isError,
    refetch,
    isFetching,
  } = useConversations(isAuthenticated ? (user?.id ?? '') : '');
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'lenders' | 'renters'>('lenders');
  useEffect(() => {
    getAnalyticsService().trackEvent({ name: 'inbox_tab_changed', params: { tab: activeTab } });
  }, [activeTab]);

  const fromLenders = useMemo(() => (conversations ?? []).filter((c) => c.otherPartyRole !== 'renter'), [conversations]);
  const fromRenters = useMemo(() => (conversations ?? []).filter((c) => c.otherPartyRole === 'renter'), [conversations]);
  // Tab first, then the search query narrows within the active tab.
  const tabConversations = activeTab === 'renters' ? fromRenters : fromLenders;
  const filteredConversations = useMemo(
    () => filterConversations(tabConversations, query),
    [tabConversations, query],
  );
  const lenderUnread = useMemo(() => fromLenders.filter((c) => c.unreadCount > 0).length, [fromLenders]);
  const renterUnread = useMemo(() => fromRenters.filter((c) => c.unreadCount > 0).length, [fromRenters]);

  const renderConversation = useCallback(
    ({ item }: { item: Conversation }) => (
      <View style={s.rowWrap}>
        <ConversationCard conversation={item} onPress={() => router.push(ROUTES.CHAT(item.rentalId))} />
      </View>
    ),
    [],
  );

  const insets = useEdges();
  const listRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(listRef);

  if (authLoading || conversationsLoading) {
    return (
      <Screen padded={false} style={{ backgroundColor: page, paddingBottom: 0 }}>
        <View style={[s.content, { paddingTop: z(24) }]}>
          <SkeletonList variant="row" count={5} />
        </View>
      </Screen>
    );
  }

  if (!isAuthenticated) {
    return (
      <SignedOut
        icon="chatbubble-outline"
        title="Chat"
        message="Sign in to message equipment owners and renters."
      />
    );
  }

  if (isError) {
    return (
      <Screen style={{ paddingBottom: 0 }}>
        <ErrorState onRetry={() => refetch()} />
      </Screen>
    );
  }

  const hasConversations = (conversations?.length ?? 0) > 0;

  const empty = !hasConversations ? (
    <EmptyState
      icon="chatbubble-outline"
      title={COPY.inbox.emptyTitle}
      description={COPY.inbox.emptyDesc}
      actionLabel={COPY.common.browseItems}
      onAction={() => router.push(ROUTES.TABS.DISCOVER)}
    />
  ) : tabConversations.length === 0 ? (
    <EmptyState
      icon="chatbubble-outline"
      title={activeTab === 'lenders' ? COPY.inbox.emptyLenders : COPY.inbox.emptyRenters}
      description={
        activeTab === 'lenders'
          ? 'Conversations with shops you rent from appear here.'
          : 'Conversations with renters requesting your items appear here.'
      }
    />
  ) : (
    <EmptyState
      icon="search-outline"
      title={COPY.inbox.emptySearchTitle}
      description={COPY.inbox.emptySearchDesc}
      actionLabel={COPY.common.clearSearch}
      onAction={() => setQuery('')}
    />
  );

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <ScrollView
        ref={listRef}
        stickyHeaderIndices={[1]}
        contentContainerStyle={[s.content, { paddingBottom: tabBarSpace }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={() => { void refetch(); }} />}
      >
        <View style={s.titleRow}>
          <Text style={s.title}>Messages</Text>
        </View>

        <View style={s.sticky}>
          {hasConversations ? (
            <View style={s.search}>
              <Icon name="magnifyingglass" box={18} color={colors.textSecondary} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search conversations..."
                placeholderTextColor={colors.textSecondary}
                style={s.searchInput}
                accessibilityLabel="Search messages by shop or equipment"
              />
            </View>
          ) : null}
        </View>

        <View style={s.body}>
          {hasConversations ? (
            <Segmented
              options={[
                { key: 'lenders', label: lenderUnread ? `From lenders (${lenderUnread})` : 'From lenders' },
                { key: 'renters', label: renterUnread ? `From renters (${renterUnread})` : 'From renters' },
              ]}
              value={activeTab}
              onChange={setActiveTab}
            />
          ) : null}

          {filteredConversations.length === 0 ? (
            empty
          ) : (
            <View style={s.cardList}>
              {filteredConversations.map((item, idx) => (
                <React.Fragment key={item.rentalId}>
                  {idx > 0 ? <View style={s.divider} /> : null}
                  {renderConversation({ item })}
                </React.Fragment>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const s = createStyles({
  screen: { flex: 1, backgroundColor: page },
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20 },
  titleRow: { height: 36, marginBottom: 12, justifyContent: 'center' },
  title: { fontFamily: font.bold, fontSize: 24, color: ink },
  sticky: { backgroundColor: 'transparent', paddingVertical: 6 },
  body: { gap: 12, paddingTop: 6 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.98)', backgroundColor: 'rgba(255,255,255,0.96)', ...shadows.overlay },
  searchInput: { flex: 1, minWidth: 0, height: '100%', padding: 0, fontFamily: font.regular, fontSize: 14, color: ink },
  cardList: { borderRadius: 18, backgroundColor: colors.surface, overflow: 'hidden', borderWidth: 1, borderColor: colors.divider },
  rowWrap: { paddingHorizontal: 14, backgroundColor: colors.surface },
  divider: { height: 1, marginHorizontal: 14, backgroundColor: colors.surfaceSunken },
});
