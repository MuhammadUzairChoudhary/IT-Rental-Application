import React, { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/spacing';
import { getRentalStatusLabel, type RentalStatus } from '../../types/rental';
import { motionDuration, motionEasing, usePrefersReducedMotion } from '../../theme/motion';
import { AppText } from './AppText';
import { z } from '../../theme/scale';

interface StatusRailProps {
  currentStatus: RentalStatus;
  testID?: string;
}

const STATUS_POSITION: Record<RentalStatus, number> = {
  request_sent: 0,
  confirmed: 1,
  picked_up: 2,
  active: 3,
  returned: 4,
  checked: 5,
  completed: 6,
  cancelled: -1,
  overdue: 3,
  converted_to_purchase: 6,
};

const DISPLAY_STAGES: RentalStatus[] = [
  'request_sent',
  'confirmed',
  'picked_up',
  'active',
  'returned',
  'checked',
  'completed',
];

/** Screen-reader description — never communicates state by colour alone. */
function statusDescription(status: RentalStatus): string {
  const base = `Rental status: ${getRentalStatusLabel(status)}.`;
  if (status === 'cancelled') {
    return 'This rental was cancelled.';
  }
  if (status === 'overdue') {
    return `${base} The rental is past its return due date.`;
  }
  if (status === 'converted_to_purchase') {
    return `${base} The rental was converted to a purchase.`;
  }
  switch (status) {
    case 'request_sent':
      return `${base} Your request is awaiting the shop's confirmation.`;
    case 'confirmed':
      return `${base} Pickup confirmed at the shop.`;
    case 'picked_up':
      return `${base} Item picked up at the shop.`;
    case 'active':
      return `${base} Rental is in progress.`;
    case 'returned':
      return `${base} Item returned to the shop.`;
    case 'checked':
      return `${base} Item checked by the shop.`;
    case 'completed':
      return `${base} Rental complete.`;
    default:
      return base;
  }
}

/**
 * Alpine status rail: REQUEST — CONFIRMED — PICKUP — ACTIVE — RETURN — COMPLETE
 * (rendered as the four key milestones).
 *
 * - Current state: Signal Lime. Completed: muted lime track. Future: graphite.
 * - Animates only when the status changes: 240 ms linear fill, short settle, no pulse.
 * - Future steps are not tappable — the rail is a status summary, not a timeline.
 */
export function StatusRail({ currentStatus, testID }: StatusRailProps) {
  const { colors } = useTheme();
  const reducedMotion = usePrefersReducedMotion();

  const currentIndex = STATUS_POSITION[currentStatus];
  const isCancelled = currentStatus === 'cancelled';

  // Progress across 4 milestones (0…4). Initialized to the current status so
  // freshly-mounted cards render without an entrance animation.
  const progress = useRef(new Animated.Value(Math.max(currentIndex, 0))).current;
  const previousStatus = useRef(currentStatus);

  useEffect(() => {
    if (previousStatus.current === currentStatus) return;
    previousStatus.current = currentStatus;

    const next = STATUS_POSITION[currentStatus];
    if (next < 0 || reducedMotion) {
      progress.setValue(Math.max(next, 0));
      return;
    }

    Animated.timing(progress, {
      toValue: next,
      duration: motionDuration.deliberate,
      easing: motionEasing.standard,
      useNativeDriver: true,
    }).start();
  }, [currentStatus, progress, reducedMotion]);

  if (isCancelled) {
    return (
      <View testID={testID}>
        <AppText variant="caption" color="error">
          This rental was cancelled
        </AppText>
      </View>
    );
  }

  return (
    <View
      testID={testID}
      style={{ flexDirection: 'row', alignItems: 'center', gap: z(spacing.xs) }}
      accessibilityRole="summary"
      accessibilityLabel={statusDescription(currentStatus)}
    >
      {DISPLAY_STAGES.map((status, index) => {
        const position = STATUS_POSITION[status]!;
        const isLast = index === DISPLAY_STAGES.length - 1;

        // Node i is reached when progress >= i.
        const nodeOpacity = progress.interpolate({
          inputRange: [position - 1, position],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        });
        // Segment i (between node i and i+1) fills as progress moves from i to i+1.
        const segmentScale = progress.interpolate({
          inputRange: [position, position + 1],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        });

        return (
          <React.Fragment key={status}>
            <View style={{ position: 'relative', width: z(24), height: z(24), alignItems: 'center', justifyContent: 'center' }}>
              {/* Base (future) node */}
              <View
                style={{
                  width: z(24),
                  height: z(24),
                  borderRadius: z(12),
                  backgroundColor: colors.textSecondary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <View style={{ width: z(8), height: z(8), borderRadius: z(4), backgroundColor: colors.textSecondary }} />
              </View>
              {/* Active (lime) node overlay */}
              <Animated.View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: z(24),
                  height: z(24),
                  borderRadius: z(12),
                  backgroundColor: colors.accent,
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: nodeOpacity,
                }}
              >
                <View style={{ width: z(8), height: z(8), borderRadius: z(4), backgroundColor: colors.surface }} />
              </Animated.View>
            </View>
            {!isLast && (
              <View
                style={{
                  flex: 1,
                  height: z(2),
                  backgroundColor: colors.textSecondary,
                  borderRadius: z(radius.chip),
                  overflow: 'hidden',
                }}
              >
                <Animated.View
                  style={{
                    width: '100%',
                    height: z(2),
                    backgroundColor: colors.accent,
                    transform: [{ scaleX: segmentScale }],
                    transformOrigin: 'left center',
                  }}
                />
              </View>
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

