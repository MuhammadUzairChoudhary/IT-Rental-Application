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
        screenOptions={pageOptions(colors.canvas)}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="listing/[listingId]" />
        <Stack.Screen name="browse" />
        <Stack.Screen name="search/index" />
        <Stack.Screen name="rental/[rentalId]" />
        <Stack.Screen name="rental/pickup-code/[rentalId]" />          <Stack.Screen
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
        <Stack.Screen name="account" />
        <Stack.Screen name="settings/edit-profile" />
        <Stack.Screen name="settings/saved" />
        <Stack.Screen name="settings/payments" />
        <Stack.Screen name="settings/notifications" />
        <Stack.Screen name="settings/language" />
        <Stack.Screen name="settings/help" />
        <Stack.Screen name="settings/deposits-guide" />
        <Stack.Screen name="settings/damage" />
        <Stack.Screen name="settings/rent-to-own" />
        <Stack.Screen name="settings/terms" />
        <Stack.Screen name="settings/report" />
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
