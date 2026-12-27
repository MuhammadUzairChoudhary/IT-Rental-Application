import { SignedOut } from '../../../components/feedback/SignedOut';
import { useTabBarSpace } from '../../../components/ui/tabBarSpace';
import React, { useEffect, useMemo, useState } from 'react';
import { View, ScrollView, RefreshControl, Text, TextInput } from 'react-native';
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
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { useConversations } from '../../../hooks/useMessages';
import { ROUTES } from '../../../constants/routes';
import { filterConversations } from '../../../utils/conversations';
import { getAnalyticsService } from '../../../services/analytics';
import type { Conversation } from '../../../types/message';
import { createStyles } from '../../../theme/scale';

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
  const [activeTab, setActiveTab] = useState<'all' | 'updates'>('all');
  useEffect(() => {
    getAnalyticsService().trackEvent({ name: 'inbox_tab_changed', params: { tab: activeTab } });
  }, [activeTab]);

  const unread = useMemo(() => (conversations ?? []).filter((c) => c.unreadCount > 0), [conversations]);
  // Tab first, then the search query narrows within the active tab.
  const tabConversations = activeTab === 'updates' ? unread : (conversations ?? []);
  const filteredConversations = useMemo(
    () => filterConversations(tabConversations, query),
    [tabConversations, query],
  );
  const unreadChats = unread.length;

  if (authLoading) {
    return (
      <Screen style={{ paddingBottom: 0 }}>
        <LoadingState message="Loading messages..." />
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

  if (conversationsLoading) {
    return (
      <Screen style={{ paddingBottom: 0 }}>
        <LoadingState message="Loading messages..." />
      </Screen>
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
      title="No conversations yet"
      description="When you request a rental or an owner responds, your messages will appear here."
      actionLabel="Browse Equipment"
      onAction={() => router.push(ROUTES.TABS.DISCOVER)}
    />
  ) : tabConversations.length === 0 ? (
    activeTab === 'updates' ? (
      <EmptyState
        icon="checkmark-done-outline"
        title="You're all caught up"
        description="Conversations with new messages will appear here."
      />
    ) : null
  ) : (
    <EmptyState
      icon="search-outline"
      title="No matching conversations"
      description="Try a different shop or equipment name."
      actionLabel="Clear Search"
      onAction={() => setQuery('')}
    />
  );

  return (
    <Screen padded={false} style={{ backgroundColor: page, paddingBottom: 0 }}>
      <ScrollView
        contentContainerStyle={[s.content, { paddingBottom: tabBarSpace }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
      >
        <View style={s.head}>
          <View style={s.titleRow}>
            <Text style={s.title}>Messages</Text>
          </View>

          {hasConversations ? (
            <View style={s.search}>
              <Icon name="magnifyingglass" box={18} color="#636366" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search conversations..."
                placeholderTextColor="#636366"
                style={s.searchInput}
                accessibilityLabel="Search messages by shop or equipment"
              />
            </View>
          ) : null}

          {hasConversations ? (
            <Segmented
              options={[
                { key: 'all', label: 'All' },
                { key: 'updates', label: unreadChats ? `Unread (${unreadChats})` : 'Unread' },
              ]}
              value={activeTab}
              onChange={setActiveTab}
            />
          ) : null}
        </View>

        {filteredConversations.length > 0 ? (
          <View style={s.list}>
            {filteredConversations.map((item: Conversation, index) => (
              <React.Fragment key={item.rentalId}>
                {index > 0 ? <View style={s.divider} /> : null}
                <ConversationCard conversation={item} onPress={() => router.push(ROUTES.CHAT(item.rentalId))} />
              </React.Fragment>
            ))}
          </View>
        ) : (
          empty
        )}
      </ScrollView>
    </Screen>
  );
}

const s = createStyles({
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12 },
  head: { gap: 12, marginBottom: 16 },
  titleRow: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: font.bold, fontSize: 24, color: ink },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', backgroundColor: 'rgba(255,255,255,0.82)', ...shadows.panel },
  searchInput: { flex: 1, minWidth: 0, height: '100%', padding: 0, fontFamily: font.regular, fontSize: 14, color: ink },
  list: { paddingHorizontal: 14, paddingVertical: 4, borderRadius: 18, backgroundColor: '#FFFFFF', ...shadows.panel },
  divider: { height: 1, backgroundColor: '#F1F3F6' },
});
