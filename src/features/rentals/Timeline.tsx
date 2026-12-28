import React from 'react';
import { Text, View } from 'react-native';
import { Icon } from '../market/Icon';
import { font } from '../onboarding/ui';
import { createStyles } from '../../theme/scale';
import { ink, line } from './ui';

const green = '#059669';
const blue = '#1D4ED8';

export interface Step {
  steps: string[];
  /** The step in progress; past the end once all are done. */
  current: number;
}

/** Done steps are ticked green, the one in progress is ringed blue. */
export function Timeline({ steps, current }: Step) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {steps.map((label, i) => {
        const done = i < current;
        const now = i === current;
        return (
          <View key={label} style={s.step}>
            <View style={s.track}>
              <View style={[s.join, i === 0 && s.hidden, i <= current && { backgroundColor: green }]} />
              <View style={s.marker}>
                {done ? (
                  <View style={s.done}>
                    <Icon name="check" box={10} size={10} color="#FFFFFF" />
                  </View>
                ) : now ? (
                  <View style={s.now}>
                    <View style={s.nowDot} />
                  </View>
                ) : (
                  <View style={s.todo} />
                )}
              </View>
              <View style={[s.join, i === steps.length - 1 && s.hidden, done && { backgroundColor: green }]} />
            </View>
            <Text style={[s.stepText, done && s.stepDone, now && s.stepNow]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const s = createStyles({
  step: { flex: 1, alignItems: 'center', gap: 6 },
  track: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', height: 20 },
  join: { flex: 1, height: 2, backgroundColor: line },
  hidden: { opacity: 0 },
  marker: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  done: { width: 18, height: 18, borderRadius: 9, backgroundColor: green, alignItems: 'center', justifyContent: 'center' },
  now: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: blue, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  nowDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: blue },
  todo: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: line, backgroundColor: '#FFFFFF' },
  stepText: { fontFamily: font.regular, fontSize: 11, color: '#94A3B8', textAlign: 'center' },
  stepDone: { fontFamily: font.semiBold, color: ink },
  stepNow: { fontFamily: font.semiBold, color: blue },
});
