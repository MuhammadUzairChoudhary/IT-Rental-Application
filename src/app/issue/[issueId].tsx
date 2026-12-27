import React from 'react';
import { View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../components/ui/Screen';
import { AppText } from '../../components/ui/AppText';
import { PageHeader } from '../../components/ui/PageHeader';
import { page } from '../../features/market/ui';
import { EmptyState } from '../../components/feedback/EmptyState';

export default function IssueDetailScreen() {
  const { issueId } = useLocalSearchParams<{ issueId: string }>();

  return (
    <Screen style={{ backgroundColor: page }}>
      <Stack.Screen options={{ headerShown: false }} />
      <PageHeader title="Issue" />
      <EmptyState
        icon="warning-outline"
        title="Issue Details"
        description="Issue reporting and dispute resolution will be available in a future update."
      />
    </Screen>
  );
}
