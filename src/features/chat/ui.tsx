/** Pieces of the Chat inbox and thread (Figma "08 Final"). */
import React from 'react';
import { Image, Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Icon } from '../market/Icon';
import { fontFamilies } from '../../theme/typography';
import { formatTime } from '../../utils/format';
import { createStyles, z } from '../../theme/scale';
import { shadows } from '../../theme/figma';
import type { Message } from '../../types/message';
import { colors } from '../../theme/colors';

const font = fontFamilies.inter;
const ink = colors.textPrimary;
const muted = colors.textSecondary;
const line = colors.divider;
const tint = colors.surfaceSunken;
const BLUE = colors.accent;

const AVATARS = [
  { bg: colors.accentSubtle, fg: BLUE },
  { bg: colors.warningSubtle, fg: colors.warning },
  { bg: colors.surfaceSunken, fg: ink },
  { bg: colors.successSubtle, fg: colors.success },
];

/** The shop's initials in a circle. The same shop always gets the same colour. */
export function Initials({ name, id }: { name: string; id: string }) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  const c = AVATARS[hash % AVATARS.length]!;
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('');
  return (
    <View style={[s.avatar, { backgroundColor: c.bg }]}>
      <Text style={[s.avatarText, { color: c.fg }]}>{letters}</Text>
    </View>
  );
}

export function Bubble({ message, mine, from }: { message: Message; mine: boolean; from: string }) {
  if (message.messageType !== 'text') {
    return (
      <Text style={s.event} accessibilityLabel={message.body}>
        {message.body}
      </Text>
    );
  }
  const time = formatTime(message.createdAt);
  const state = mine ? (message.readAt ? 'Read. ' : 'Sent. ') : '';
  return (
    <View
      style={{ alignItems: mine ? 'flex-end' : 'flex-start' }}
      accessible
      accessibilityLabel={`${mine ? 'You' : from}: ${message.body}. ${state}${time}`}
    >
      <View style={[s.bubble, mine ? s.mine : s.theirs]}>
        <Text style={[s.body, mine && { color: colors.surface }]}>{message.body}</Text>
        <Text style={[s.time, mine && { color: colors.accentSubtle }]}>{time}</Text>
      </View>
    </View>
  );
}

/** The item the chat is about, pinned above the messages. */
export function PinnedItem({
  name,
  detail,
  uri,
  onPress,
}: {
  name: string;
  detail: string;
  uri?: string;
  onPress?: () => void;
}) {
  return (
    <Pressable feel="card" onPress={onPress} disabled={!onPress} style={s.pinned} accessibilityRole="button" accessibilityLabel={`${name}. ${detail}`}>
      <View style={s.thumb}>{uri ? <Image source={{ uri }} style={s.thumbImage} resizeMode="cover" /> : null}</View>
      <View style={s.grow}>
        <Text numberOfLines={1} style={s.pinnedName}>
          {name}
        </Text>
        <Text numberOfLines={1} style={s.pinnedDetail}>
          {detail}
        </Text>
      </View>
      {onPress ? <Icon name="chevronRight" box={14} color={muted} /> : null}
    </Pressable>
  );
}

export function CounterOffer({
  price,
  total,
  onDecline,
  onAccept,
  acceptLabel,
}: {
  price: string;
  total: string;
  acceptLabel: string;
  onDecline: () => void;
  onAccept: () => void;
}) {
  return (
    <View style={s.offer}>
      <View style={s.badge}>
        <Text style={s.badgeText}>Shop counter-offer</Text>
      </View>
      <Text style={s.offerPrice}>{price}</Text>
      <Text style={s.offerTotal}>{total}</Text>
      <View style={s.offerButtons}>
        <Pressable onPress={onDecline} style={[s.offerButton, { backgroundColor: tint }]} accessibilityRole="button">
          <Text style={[s.offerButtonText, { color: ink }]}>Decline</Text>
        </Pressable>
        <Pressable onPress={onAccept} style={[s.offerButton, { backgroundColor: BLUE }]} accessibilityRole="button">
          <Text style={[s.offerButtonText, { color: colors.surface }]}>{acceptLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function LocationCard({ shop, address, onMap }: { shop: string; address: string; onMap: () => void }) {
  return (
    <Pressable feel="card" onPress={onMap} style={s.location} accessibilityRole="button" accessibilityLabel={`Map to ${shop}`}>
      <View style={s.pin}>
        <Icon name="location" box={18} color={BLUE} />
      </View>
      <View style={s.grow}>
        <Text style={s.shop}>{shop}</Text>
        <Text style={s.address}>{address}</Text>
      </View>
      <Text style={s.map}>Map</Text>
    </Pressable>
  );
}

export function QuickReplies({ replies, onPick }: { replies: string[]; onPick: (text: string) => void }) {
  return (
    <View style={s.replies}>
      {replies.map((reply) => (
        <Pressable feel="chip" key={reply} onPress={() => onPick(reply)} style={s.reply} hitSlop={{ top: z(8), bottom: z(8) }} accessibilityRole="button">
          <Text style={s.replyText}>{reply}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = createStyles({
  grow: { flex: 1, minWidth: 0, gap: 2 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: font.bold, fontSize: 14 },
  event: { fontFamily: font.medium, fontSize: 11.5, color: muted, textAlign: 'center' },
  bubble: { maxWidth: 268, gap: 4, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
  mine: { backgroundColor: BLUE, borderBottomRightRadius: 4 },
  theirs: { backgroundColor: colors.surface, borderBottomLeftRadius: 4, ...shadows.panel },
  body: { fontFamily: font.regular, fontSize: 13.5, lineHeight: 16, color: ink },
  time: { fontFamily: font.regular, fontSize: 10.5, color: muted, textAlign: 'right', minWidth: 48, alignSelf: 'stretch' },
  pinned: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: colors.surface,
  },
  thumb: { width: 40, height: 40, borderRadius: 10, overflow: 'hidden', backgroundColor: tint },
  thumbImage: { width: '100%', height: '100%' },
  pinnedName: { fontFamily: font.bold, fontSize: 13.5, color: ink },
  pinnedDetail: { fontFamily: font.regular, fontSize: 11.5, color: muted },
  offer: { gap: 10, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16, borderWidth: 1, borderColor: line, backgroundColor: colors.surface, ...shadows.panel },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, backgroundColor: colors.warningSubtle },
  badgeText: { fontFamily: font.semiBold, fontSize: 11, color: colors.warning },
  offerPrice: { fontFamily: font.bold, fontSize: 16, color: ink },
  offerTotal: { fontFamily: font.regular, fontSize: 12, color: muted },
  offerButtons: { flexDirection: 'row', gap: 8 },
  offerButton: { flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  offerButtonText: { fontFamily: font.semiBold, fontSize: 12.5 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16, borderWidth: 1, borderColor: line, backgroundColor: colors.surface, ...shadows.panel },
  pin: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.accentSubtle, alignItems: 'center', justifyContent: 'center' },
  shop: { fontFamily: font.semiBold, fontSize: 13.5, color: ink },
  address: { fontFamily: font.regular, fontSize: 12, color: muted },
  map: { fontFamily: font.semiBold, fontSize: 12.5, color: BLUE },
  replies: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reply: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99, backgroundColor: tint },
  replyText: { fontFamily: font.medium, fontSize: 11.5, color: colors.textSecondary },
});
