import React from 'react';
import { Stack, pageOptions, sheetOptions } from '../components/navigation/AppStack';
import { StatusBar } from 'expo-status-bar';
import { AppProviders } from '../providers/AppProviders';
import { FontGate } from '../components/layout/FontGate';
import { pageLayout } from '../components/layout/pageLayout';
import { useTheme } from '../theme/ThemeContext';

// The navigator is a separate component so it renders *inside* AppProviders:
// useTheme() requires ThemeProvider, which is mounted by AppProviders.
function RootNavigator() {
  const { colors } = useTheme();

  return (
    <FontGate>
      <StatusBar style="light" />
      <Stack
        screenLayout={pageLayout}
        screenOptions={pageOptions(colors.background)}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="listing/[listingId]" />
        <Stack.Screen name="browse" />
        <Stack.Screen name="search/index" />
        <Stack.Screen name="rental/[rentalId]" />          <Stack.Screen
            name="rental/request/[listingId]"
            options={sheetOptions}
          />
        <Stack.Screen name="category/[slug]" />
          <Stack.Screen name="chat/[rentalId]" />
          <Stack.Screen name="profile/[userId]" />
        <Stack.Screen name="owner" />
        <Stack.Screen name="owner/listing/new" />
        <Stack.Screen name="owner/listing/[listingId]" />
        <Stack.Screen name="issue/[issueId]" />
      </Stack>
    </FontGate>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
