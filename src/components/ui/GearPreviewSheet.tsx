import { Sheet } from '../motion';
import React, { useState } from 'react';
import { View, Text, ScrollView, Image, Dimensions } from 'react-native';
import { Tap as TouchableOpacity } from '../motion';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/spacing';
import { fontFamilies } from '../../theme/typography';
import { rf } from '../../theme/responsiveFont';
import { AppIcon } from './Icons';
import { formatMoney } from '../../utils/money';
import type { Listing } from '../../types/listing';

interface GearPreviewSheetProps {
  visible: boolean;
  listing: Listing | null | undefined;
  onClose: () => void;
  testID?: string;
}

const CONDITION_LABELS: Record<string, string> = {
  new: 'New',
  like_new: 'Like New',
  good: 'Good',
  fair: 'Fair',
  wear: 'Worn',
};

import { specEntries } from '../../utils/specs';
import { z } from '../../theme/scale';

const titleCase = (value: string) =>
  value.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase());

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * Gear preview bottom sheet — the shared product detail shown from the rental
 * flow's "gear preview card" and the chat window's gear card.
 *
 * Mirrors the full listing detail screen ("product gear screen") exactly:
 * hero image with pagination dots, category, title, rating + ID badges, the
 * pricing card (estimated total + security deposit), technical specifications,
 * gear condition, the owner card with verified badge, description, and
 * platform policies. Fully data-driven — falls back gracefully when a section
 * has no data (no phantom placeholder content).
 */
export function GearPreviewSheet({ visible, listing, onClose, testID }: GearPreviewSheetProps) {
  const { colors } = useTheme();
  const [activeImage, setActiveImage] = useState(0);

  const gear = listing?.gearItem;
  const owner = listing?.owner;
  const images = listing?.images ?? [];
  const specs = specEntries(gear?.specifications);
  const policies = listing?.policies ?? [];
  const price = listing?.dailyPrice ?? 0;
  const deposit = listing?.depositAmount ?? 0;
  const estTotal = price * 3;
  const rating = owner?.ratingAverage ?? 0;
  const ratingCount = owner?.ratingCount ?? 0;
  const isVerified = owner?.verificationStatus === 'verified';
  const categoryLabel = gear?.category ? titleCase(gear.category) : '';

  // Pair spec entries into 2-column rows, exactly like the product screen.
  const specRows: Array<[string, string][]> = [];
  for (let i = 0; i < specs.length; i += 2) {
    specRows.push(specs.slice(i, i + 2) as Array<[string, string]>);
  }

  return (
    <Sheet visible={visible} onClose={onClose} backdrop="rgba(0,0,0,0.3)" testID={testID}>
        {/* Sheet */}
        <View
          style={{
            backgroundColor: colors.canvas,
            borderRadius: z(radius.bottomSheet),
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
            overflow: 'hidden',
            height: '85%',
          }}
        >
          {/* Drag handle */}
          <View
            style={{
              width: z(40),
              height: z(4),
              backgroundColor: colors.divider,
              borderRadius: z(2),
              alignSelf: 'center',
              marginTop: z(spacing.sm),
              marginBottom: z(spacing.sm),
            }}
          />

          {/* ── Hero image — full-bleed, pagination dots, floating close ── */}
          <View>
            {images.length > 0 ? (
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => {
                  const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
                  setActiveImage(index);
                }}
              >
                {images.map((img) => (
                  <Image
                    key={img.id}
                    source={{ uri: img.storagePath }}
                    style={{ width: SCREEN_WIDTH, height: z(220), backgroundColor: colors.surfaceSunken }}
                    resizeMode="cover"
                    accessibilityRole="image"
                    accessibilityLabel="Item photo"
                  />
                ))}
              </ScrollView>
            ) : (
              <View
                style={{
                  width: '100%',
                  height: z(220),
                  backgroundColor: colors.border,
                  opacity: 0.3,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="image-outline" size={z(28)} color="rgba(22,35,59,0.25)" />
              </View>
            )}

            {/* Pagination dots */}
            {images.length > 1 && (
              <View
                style={{
                  position: 'absolute',
                  bottom: z(16),
                  alignSelf: 'center',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: z(6),
                  paddingHorizontal: z(12),
                  paddingVertical: z(8),
                  backgroundColor: 'rgba(22,35,59,0.3)',
                  borderRadius: z(9999),
                }}
              >
                {images.map((_, j) => (
                  <View
                    key={j}
                    style={{
                      width: z(6),
                      height: z(6),
                      backgroundColor: j === activeImage ? colors.accent : 'rgba(255,255,255,0.5)',
                      borderRadius: z(9999),
                    }}
                  />
                ))}
              </View>
            )}

            {/* Close — floating like the product screen's header actions */}
            <TouchableOpacity feel="icon"
              onPress={onClose}
              style={{
                position: 'absolute',
                top: z(12),
                right: z(spacing.lg),
                width: z(40),
                height: z(40),
                backgroundColor: 'rgba(255,255,255,0.9)',
                borderWidth: 1,
                borderColor: colors.divider,
                borderRadius: z(10),
                alignItems: 'center',
                justifyContent: 'center',
              }}
              accessibilityLabel="Close item details"
            >
              <Ionicons name="close" size={z(16)} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: z(40) }}>
            {/* ── Listing info — category, title, rating + ID badges ── */}
            <View style={{ paddingHorizontal: z(spacing.lg), paddingTop: z(24), gap: z(14) }}>
              {categoryLabel ? (
                <Text
                  style={{
                    fontFamily: fontFamilies.inter.semiBold,
                    fontSize: rf(z(10)),
                    lineHeight: rf(z(15)),
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                    color: 'rgba(22,35,59,0.68)',
                  }}
                >
                  {categoryLabel}
                </Text>
              ) : null}

              <Text
                style={{
                  fontFamily: fontFamilies.inter.bold,
                  fontSize: rf(z(24)),
                  lineHeight: rf(z(32)),
                  letterSpacing: z(-0.6),
                  color: colors.textPrimary,
                }}
              >
                {gear?.name ?? 'Product Details'}
              </Text>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(12) }}>
                {/* Rating badge */}
                {rating > 0 && (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: z(4),
                      paddingHorizontal: z(8),
                      paddingVertical: z(4),
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.divider,
                      borderRadius: z(4),
                    }}
                  >
                    <Text style={{ fontSize: rf(z(11.25)), color: colors.warning, lineHeight: rf(z(12)) }}>★</Text>
                    <Text
                      style={{
                        fontFamily: fontFamilies.inter.bold,
                        fontSize: rf(z(10)),
                        lineHeight: rf(z(15)),
                        letterSpacing: z(-0.009),
                        color: colors.textPrimary,
                      }}
                    >
                      {rating.toFixed(1)} ({ratingCount} reviews)
                    </Text>
                  </View>
                )}

                {/* ID badge */}
                {listing?.id ? (
                  <View style={{ paddingHorizontal: z(8), paddingVertical: z(4), backgroundColor: colors.textPrimary, borderRadius: z(4) }}>
                    <Text
                      style={{
                        fontFamily: fontFamilies.inter.regular,
                        fontSize: rf(z(9)),
                        lineHeight: rf(z(14)),
                        letterSpacing: 0.9,
                        textTransform: 'uppercase',
                        color: colors.surface,
                      }}
                    >
                      ID: {listing.id.toUpperCase().slice(0, 8)}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {/* ── Pricing card — estimated total + deposit ── */}
            <View
              style={{
                marginHorizontal: z(spacing.lg),
                marginTop: z(20),
                padding: z(spacing.lg),
                backgroundColor: colors.surfaceSunken,
                borderWidth: 1,
                borderColor: colors.divider,
                borderRadius: z(radius.card),
              }}
            >
              <Text
                style={{
                  fontFamily: fontFamilies.inter.semiBold,
                  fontSize: rf(z(10)),
                  lineHeight: rf(z(15)),
                  letterSpacing: 1,
                  textTransform: 'uppercase',
                  color: 'rgba(22,35,59,0.68)',
                  marginBottom: z(8),
                }}
              >
                Estimated Total
              </Text>

              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: z(8), marginBottom: z(4), flexShrink: 1 }}>
                <Text
                  numberOfLines={1}
                  style={{
                    flexShrink: 1,
                    fontFamily: fontFamilies.inter.bold,
                    fontSize: rf(z(28)),
                    lineHeight: rf(z(34)),
                    letterSpacing: z(-0.5),
                    color: colors.textPrimary,
                  }}
                >
                  {formatMoney(estTotal)}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    flexShrink: 1,
                    fontFamily: fontFamilies.inter.semiBold,
                    fontSize: rf(z(14)),
                    lineHeight: rf(z(20)),
                    color: 'rgba(22,35,59,0.68)',
                  }}
                >
                  for 3 days
                </Text>
              </View>

              <Text
                numberOfLines={1}
                style={{
                  flexShrink: 1,
                  fontFamily: fontFamilies.inter.regular,
                  fontSize: rf(z(12)),
                  lineHeight: rf(z(16)),
                  letterSpacing: 0.2,
                  color: 'rgba(22,35,59,0.68)',
                  marginBottom: z(20),
                }}
              >
                ({formatMoney(price)} / day)
              </Text>

              <View style={{ height: 1, backgroundColor: colors.surfaceSunken, marginBottom: z(20) }} />

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(5) }}>
                  <Text
                    style={{
                      fontFamily: fontFamilies.inter.semiBold,
                      fontSize: rf(z(10)),
                      lineHeight: rf(z(15)),
                      letterSpacing: 1,
                      textTransform: 'uppercase',
                      color: 'rgba(22,35,59,0.68)',
                    }}
                  >
                    Security Deposit
                  </Text>
                  <AppIcon name="info" size={10} color="rgba(22,35,59,0.68)" />
                </View>
                <Text
                  style={{
                    fontFamily: fontFamilies.inter.semiBold,
                    fontSize: rf(z(16)),
                    lineHeight: rf(z(22)),
                    letterSpacing: 0.015,
                    color: colors.textPrimary,
                  }}
                >
                  {formatMoney(deposit)}
                </Text>
              </View>
            </View>

            {/* ── Technical specifications — 2-column rows ── */}
            {specRows.length > 0 && (
              <View style={{ paddingHorizontal: z(spacing.lg), paddingTop: z(24), gap: z(16) }}>
                <Text
                  style={{
                    fontFamily: fontFamilies.inter.bold,
                    fontSize: rf(z(12)),
                    lineHeight: rf(z(16)),
                    letterSpacing: z(1.2),
                    textTransform: 'uppercase',
                    color: colors.textPrimary,
                    paddingBottom: z(8),
                  }}
                >
                  Technical Specifications
                </Text>
                <View
                  style={{
                    padding: z(spacing.lg),
                    backgroundColor: colors.surfaceSunken,
                    borderWidth: 1,
                    borderColor: colors.divider,
                    borderRadius: z(radius.card),
                  }}
                >
                  {specRows.map((row, rowIndex) => (
                    <React.Fragment key={rowIndex}>
                      {rowIndex > 0 && <View style={{ height: 1, backgroundColor: colors.surfaceSunken }} />}
                      <View style={{ flexDirection: 'row' }}>
                        {row.map(([label, value]) => (
                          <View key={label} style={{ flex: 1, paddingVertical: z(8) }}>
                            <Text
                              style={{
                                fontFamily: fontFamilies.inter.semiBold,
                                fontSize: rf(z(10)),
                                lineHeight: rf(z(15)),
                                letterSpacing: 1,
                                textTransform: 'uppercase',
                                color: 'rgba(22,35,59,0.68)',
                              }}
                            >
                              {label}
                            </Text>
                            <View style={{ paddingTop: z(4) }}>
                              <Text
                                style={{
                                  fontFamily: fontFamilies.inter.semiBold,
                                  fontSize: rf(z(12)),
                                  lineHeight: rf(z(20)),
                                  color: colors.textPrimary,
                                }}
                              >
                                {value}
                              </Text>
                            </View>
                          </View>
                        ))}
                      </View>
                    </React.Fragment>
                  ))}
                </View>
              </View>
            )}

            {/* ── Gear condition ── */}
            {gear?.condition && (
              <View style={{ paddingHorizontal: z(spacing.lg), paddingTop: z(24), gap: z(16) }}>
                <Text
                  style={{
                    fontFamily: fontFamilies.inter.bold,
                    fontSize: rf(z(12)),
                    lineHeight: rf(z(16)),
                    letterSpacing: z(1.2),
                    textTransform: 'uppercase',
                    color: colors.textPrimary,
                    paddingBottom: z(8),
                  }}
                >
                  Condition
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    gap: z(16),
                    padding: z(spacing.lg),
                    backgroundColor: colors.surfaceSunken,
                    borderWidth: 1,
                    borderColor: colors.divider,
                    borderRadius: z(radius.card),
                  }}
                >
                  <View
                    style={{
                      width: z(48),
                      height: z(48),
                      backgroundColor: 'rgba(31,58,95,0.4)',
                      borderRadius: z(4),
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <AppIcon name="flash" size={24} color={colors.textPrimary} />
                  </View>
                  <View style={{ flex: 1, gap: z(4.5) }}>
                    <Text
                      style={{
                        fontFamily: fontFamilies.inter.bold,
                        fontSize: rf(z(14)),
                        lineHeight: rf(z(20)),
                        textTransform: 'uppercase',
                        color: colors.textPrimary,
                      }}
                    >
                      {CONDITION_LABELS[gear.condition] ?? titleCase(gear.condition)}
                    </Text>
                    {gear.description ? (
                      <Text
                        style={{
                          fontFamily: fontFamilies.inter.regular,
                          fontSize: rf(z(12)),
                          lineHeight: rf(z(20)),
                          color: 'rgba(22,35,59,0.68)',
                        }}
                      >
                        {gear.description.slice(0, 120)}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </View>
            )}

            {/* ── Gear owner — avatar with verified badge, like the product screen ── */}
            {owner && (
              <View style={{ paddingHorizontal: z(spacing.lg), paddingTop: z(24), gap: z(16) }}>
                <Text
                  style={{
                    fontFamily: fontFamilies.inter.bold,
                    fontSize: rf(z(12)),
                    lineHeight: rf(z(16)),
                    letterSpacing: z(1.2),
                    textTransform: 'uppercase',
                    color: colors.textPrimary,
                    paddingBottom: z(8),
                  }}
                >
                  Shop
                </Text>
                <View
                  style={{
                    padding: z(spacing.lg),
                    backgroundColor: colors.surfaceSunken,
                    borderWidth: 1,
                    borderColor: colors.divider,
                    borderRadius: z(radius.card),
                  }}
                >
                  <View style={{ flexDirection: 'row', gap: z(16), alignItems: 'flex-start' }}>
                    <View style={{ width: z(56), height: z(56), position: 'relative' }}>
                      {owner.avatarUrl ? (
                        <Image
                          source={{ uri: owner.avatarUrl }}
                          style={{ width: z(56), height: z(56), borderRadius: z(9999), backgroundColor: colors.border }}
                          accessibilityRole="image"
                          accessibilityLabel={`${owner.fullName}'s avatar`}
                        />
                      ) : (
                        <View style={{ width: z(56), height: z(56), backgroundColor: colors.border, borderRadius: z(9999) }} />
                      )}
                      {isVerified && (
                        <View
                          style={{
                            position: 'absolute',
                            right: z(-4),
                            bottom: z(-4),
                            width: z(20),
                            height: z(20),
                            backgroundColor: colors.accent,
                            borderWidth: 2,
                            borderColor: colors.surfaceSunken,
                            borderRadius: z(9999),
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Text style={{ fontSize: rf(z(7)), color: colors.surface, fontWeight: '700' }}>✓</Text>
                        </View>
                      )}
                    </View>

                    <View style={{ flex: 1, gap: z(2) }}>
                      <Text
                        style={{
                          fontFamily: fontFamilies.inter.bold,
                          fontSize: rf(z(14)),
                          lineHeight: rf(z(20)),
                          color: colors.textPrimary,
                        }}
                      >
                        {owner.fullName}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(8) }}>
                        <Text
                          style={{
                            fontFamily: fontFamilies.inter.bold,
                            fontSize: rf(z(10)),
                            lineHeight: rf(z(15)),
                            color: 'rgba(22,35,59,0.68)',
                          }}
                        >
                          {isVerified ? 'Verified Shop' : 'Member'}
                        </Text>
                        {owner.ratingCount != null && (
                          <>
                            <View style={{ width: z(4), height: z(4), backgroundColor: colors.divider, borderRadius: z(9999) }} />
                            <Text
                              style={{
                                fontFamily: fontFamilies.inter.bold,
                                fontSize: rf(z(10)),
                                lineHeight: rf(z(15)),
                                color: 'rgba(22,35,59,0.68)',
                              }}
                            >
                              {owner.ratingCount} Rentals
                            </Text>
                          </>
                        )}
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* ── Description ── */}
            {gear?.description ? (
              <View style={{ paddingHorizontal: z(spacing.lg), paddingTop: z(24), gap: z(15) }}>
                <View style={{ gap: z(4) }}>
                  <Text
                    style={{
                      fontFamily: fontFamilies.inter.bold,
                      fontSize: rf(z(12)),
                      lineHeight: rf(z(16)),
                      letterSpacing: z(1.2),
                      textTransform: 'uppercase',
                      color: colors.textPrimary,
                    }}
                  >
                    Description
                  </Text>
                  <View style={{ height: 1, backgroundColor: colors.surfaceSunken }} />
                </View>
                <Text
                  style={{
                    fontFamily: fontFamilies.inter.regular,
                    fontSize: rf(z(14)),
                    lineHeight: rf(z(23)),
                    color: colors.textPrimary,
                  }}
                >
                  {gear.description}
                </Text>
              </View>
            ) : null}

            {/* ── Policies — icon rows with dividers, like the product screen ── */}
            {policies.length > 0 && (
              <View style={{ paddingHorizontal: z(spacing.lg), paddingTop: z(24), gap: z(16), paddingBottom: z(8) }}>
                <View style={{ gap: z(4) }}>
                  <Text
                    style={{
                      fontFamily: fontFamilies.inter.bold,
                      fontSize: rf(z(12)),
                      lineHeight: rf(z(16)),
                      letterSpacing: z(1.2),
                      textTransform: 'uppercase',
                      color: colors.textPrimary,
                    }}
                  >
                    Platform Policies
                  </Text>
                  <View style={{ height: 1, backgroundColor: colors.surfaceSunken }} />
                </View>
                <View
                  style={{
                    backgroundColor: colors.surfaceSunken,
                    borderWidth: 1,
                    borderColor: colors.divider,
                    borderRadius: z(radius.card),
                    paddingHorizontal: z(spacing.lg),
                  }}
                >
                  {policies.map((policy, j) => (
                    <View
                      key={j}
                      style={{
                        flexDirection: 'row',
                        gap: z(12),
                        paddingVertical: z(12),
                        borderBottomWidth: j === policies.length - 1 ? 0 : 1,
                        borderBottomColor: colors.surfaceSunken,
                      }}
                    >
                      <View style={{ marginTop: z(2) }}>
                        <Ionicons name="checkmark-circle-outline" size={z(15)} color={colors.textPrimary} />
                      </View>
                      <Text
                        style={{
                          flex: 1,
                          fontFamily: fontFamilies.inter.regular,
                          fontSize: rf(z(11)),
                          lineHeight: rf(z(16)),
                          color: 'rgba(22,35,59,0.7)',
                        }}
                      >
                        {policy}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>
        </View>
    </Sheet>
  );
}
