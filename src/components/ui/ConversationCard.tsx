import React from 'react';
import { Text, View } from 'react-native';
import { Tap as Pressable } from '../motion';
import { Initials } from '../../features/chat/ui';
import { fontFamilies } from '../../theme/typography';
import { formatDayDivider, formatPresence, formatRelativeTime } from '../../utils/format';
import { createStyles } from '../../theme/scale';
import type { Conversation } from '../../types/message';
import { colors } from '../../theme/colors';

const font = fontFamilies.inter;

interface ConversationCardProps {
  conversation: Conversation;
  onPress?: () => void;
  testID?: string;
}

/** "2m" today, then "Yesterday", then "Dec 12". */
function whenLabel(value: string): string {
  const date = new Date(value);
  if (Date.now() - date.getTime() < 86400000) return formatRelativeTime(value).replace(' ago', '');
  const day = formatDayDivider(value);
  if (day === 'Yesterday') return day;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** A chat in the inbox (Figma "08 Final" thread card). */
export function ConversationCard({
  conversation,
  onPress,
  testID,
}: ConversationCardProps) {
  const { otherParty, listingName, lastMessage, unreadCount } = conversation;
  const unread = unreadCount > 0;
  const online = formatPresence(otherParty.lastActiveAt)?.isOnline;

  return (
    <Pressable feel="card"
      onPress={onPress}
      style={s.card}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`${unread ? `${unreadCount} unread messages. ` : ''}Conversation with ${otherParty.fullName} about ${listingName}`}
    >
      <View>
        <Initials name={otherParty.fullName} id={otherParty.id} />
        {online ? <View style={s.online} /> : null}
      </View>
      <View style={s.column}>
        <View style={s.row}>
          <Text numberOfLines={1} style={unread ? s.nameUnread : s.name}>
            {otherParty.fullName}
          </Text>
          {lastMessage && (
            <Text style={unread ? s.whenUnread : s.when}>{whenLabel(lastMessage.createdAt)}</Text>
          )}
        </View>
        <View style={s.item}>
          <Text numberOfLines={1} style={s.itemText}>
            {listingName}
          </Text>
        </View>
        <View style={s.row}>
          <Text numberOfLines={1} style={unread ? s.previewUnread : s.preview}>
            {lastMessage?.body ?? 'Tap to start the conversation'}
          </Text>
          {unread && (
            <View style={s.badge}>
              <Text style={s.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const when = { fontSize: 11.5 } as const;
const preview = { flex: 1, fontSize: 13 } as const;
const name = { flexShrink: 1, fontSize: 14.5, color: colors.textPrimary } as const;

const s = createStyles({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16 },
  online: { position: 'absolute', left: 34, top: 34, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: colors.surface, backgroundColor: colors.success },
  column: { flex: 1, minWidth: 0, gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { ...name, fontFamily: font.semiBold },
  nameUnread: { ...name, fontFamily: font.bold },
  when: { ...when, fontFamily: font.regular, color: colors.textSecondary },
  whenUnread: { ...when, fontFamily: font.semiBold, color: colors.accent },
  item: { alignSelf: 'flex-start', maxWidth: '100%', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: colors.surfaceSunken },
  itemText: { fontFamily: font.regular, fontSize: 11.5, color: colors.textSecondary },
  preview: { ...preview, fontFamily: font.regular, color: colors.textSecondary },
  previewUnread: { ...preview, fontFamily: font.medium, color: colors.textPrimary },
  badge: { minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: font.bold, fontSize: 11, color: colors.surface },
});
