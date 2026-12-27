import React, { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { ROUTES } from '../constants/routes';
import { useAuthContext } from '../features/auth/AuthProvider';
import { hasSeenOnboarding } from '../features/onboarding/seen';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuthContext();
  const [seen, setSeen] = useState<boolean | null>(null);

  useEffect(() => {
    hasSeenOnboarding().then(setSeen);
  }, []);

  if (seen === null || isLoading) return null;
  return <Redirect href={seen || isAuthenticated ? ROUTES.TABS.DISCOVER : '/onboarding'} />;
}
