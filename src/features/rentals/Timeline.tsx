/** The steps of a rental, one below the other (Figma "08 Final"). */
import React from 'react';
import { Text, View } from 'react-native';
import { Icon } from '../market/Icon';
import { font } from '../onboarding/ui';
import { createStyles } from '../../theme/scale';
import { colors } from '../../theme/colors';

export interface Step {
  label: string;
  state: 'done' | 'current' | 'todo';
  /** Said on the right: a date, or what is being waited for. */
  note?: string;
  /** Colour of the current step's dot and note. */
  color?: string;
}

export const STEP_GREEN = colors.success;
export const STEP_BLUE = colors.accent;
export const STEP_ORANGE = colors.warning;
export const STEP_RED = colors.error;
export const STEP_GREY = colors.textSecondary;

export function Timeline({ steps }: { steps: Step[] }) {
  return (
    <View style={s.track}>
      {steps.map((step) => (
        <View key={step.label} style={s.step} accessibilityLabel={`${step.label}: ${step.state}`}>
          {step.state === 'done' ? (
            <View style={s.done}>
              <Icon name="check" box={9} color={colors.textPrimary} />
            </View>
          ) : step.state === 'current' ? (
            <View style={s.current}>
              <View style={[s.dot, { backgroundColor: step.color ?? STEP_BLUE }]} />
            </View>
          ) : (
            <View style={s.todo} />
          )}
          <Text style={[s.label, step.state === 'current' && s.labelCurrent, step.state === 'todo' && s.labelTodo]}>{step.label}</Text>
          {step.note ? (
            <Text style={[s.note, step.state === 'current' && { fontFamily: font.medium, color: step.color ?? STEP_BLUE }]}>{step.note}</Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const s = createStyles({
  track: { gap: 6 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  done: { width: 9, height: 16, alignItems: 'center', justifyContent: 'center' },
  current: { width: 6, height: 16, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  todo: { width: 16, height: 16, borderRadius: 8, backgroundColor: colors.surfaceSunken },
  label: { flex: 1, fontFamily: font.regular, fontSize: 12.5, color: colors.textPrimary },
  labelCurrent: { fontFamily: font.semiBold },
  labelTodo: { color: colors.textSecondary },
  note: { fontFamily: font.regular, fontSize: 11.5, color: colors.textSecondary },
});
