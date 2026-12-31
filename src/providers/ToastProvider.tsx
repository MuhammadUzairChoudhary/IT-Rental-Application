import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, Text, View, type ViewStyle } from 'react-native';
import { Tap as TouchableOpacity } from '../components/motion';
import { Icon, type IconName } from '../features/market/Icon';
import { useTheme } from '../theme/ThemeContext';
import { typography } from '../theme/typography';
import { spacing, radius } from '../theme/spacing';
import { motionDuration, motionEasing, toastMotion, usePrefersReducedMotion } from '../theme/motion';
import { z, zs } from '../theme/scale';

type ToastType = 'success' | 'error' | 'info';

interface ToastAction {
  label: string;
  onPress: () => void;
}

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  action?: ToastAction;
}

interface ToastOptions {
  action?: ToastAction;
  durationMs?: number;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, options?: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const MAX_VISIBLE_TOASTS = 3;

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const animValues = useRef<Record<string, Animated.Value>>({});
  const idCounter = useRef(0);

  const dismiss = useCallback(
    (id: string) => {
      const anim = animValues.current[id];
      if (anim) {
        Animated.timing(anim, {
          toValue: 0,
          duration: reducedMotion ? motionDuration.instant : toastMotion.exitDuration,
          easing: motionEasing.exit,
          useNativeDriver: true,
        }).start(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        });
      } else {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }
    },
    [reducedMotion],
  );

  const showToast = useCallback(
    (message: string, type: ToastType = 'info', options?: ToastOptions) => {
      idCounter.current += 1;
      const id = `toast-${idCounter.current}`;
      const anim = new Animated.Value(0);
      animValues.current[id] = anim;

      setToasts((prev) => {
        // Keep the stack compact — trim the oldest beyond the cap in the same,
        // pure update (no nested setState).
        const next = [...prev, { id, message, type, action: options?.action }];
        return next.length > MAX_VISIBLE_TOASTS
          ? next.slice(next.length - MAX_VISIBLE_TOASTS)
          : next;
      });

      Animated.timing(anim, {
        toValue: 1,
        duration: reducedMotion ? motionDuration.instant : toastMotion.enterDuration,
        easing: motionEasing.enter,
        useNativeDriver: true,
      }).start();

      setTimeout(() => dismiss(id), options?.durationMs ?? toastMotion.visibleMs);
    },
    [dismiss, reducedMotion],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  const iconFor: Record<ToastType, IconName> = {
    success: 'check',
    error: 'alert',
    info: 'bell',
  };
  const tintFor: Record<ToastType, string> = {
    success: colors.success,
    error: colors.error,
    info: colors.accent,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <View
        style={{
          position: 'absolute',
          bottom: z(100),
          left: z(spacing.lg),
          right: z(spacing.lg),
          gap: z(spacing.sm),
          pointerEvents: 'box-none',
        }}
      >
        {toasts.map((toast) => {
          const tint = tintFor[toast.type];

          const toastStyle: ViewStyle = {
            flexDirection: 'row',
            alignItems: 'center',
            gap: z(spacing.md),
            backgroundColor: colors.surfaceSunken,
            borderRadius: z(radius.card),
            paddingHorizontal: z(spacing.lg),
            paddingVertical: z(spacing.md),
            borderWidth: 1,
            borderColor: colors.textSecondary,
          };

          return (
            <Animated.View
              key={toast.id}
              style={[
                toastStyle,
                {
                  opacity: animValues.current[toast.id],
                  transform: [
                    {
                      translateY:
                        animValues.current[toast.id]?.interpolate({
                          inputRange: [0, 1],
                          outputRange: [16, 0],
                        }) ?? 0,
                    },
                  ],
                },
              ]}
              accessible
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
            >
              <Icon name={iconFor[toast.type]} box={18} color={tint} />
              <Text
                style={[
                  zs(typography.secondary),
                  { color: colors.surfaceSunken, flex: 1 },
                ]}
              >
                {toast.message}
              </Text>
              {toast.action && (
                <TouchableOpacity feel="link"
                  onPress={() => {
                    toast.action?.onPress();
                    dismiss(toast.id);
                  }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel={toast.action.label}
                  style={{ paddingVertical: z(2), paddingHorizontal: z(4) }}
                >
                  <Text
                    style={[
                      zs(typography.caption),
                      { color: colors.accent },
                    ]}
                  >
                    {toast.action.label}
                  </Text>
                </TouchableOpacity>
              )}
            </Animated.View>
          );
        })}
      </View>
    </ToastContext.Provider>
  );
}
