import React from 'react';
import { Stack, pageOptions } from '../../components/navigation/AppStack';
import { useTheme } from '../../theme/ThemeContext';
import { StatusBar } from 'expo-status-bar';

export default function OnboardingStack() {
  const { colors } = useTheme();
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={pageOptions(colors.background)} />
    </>
  );
}
