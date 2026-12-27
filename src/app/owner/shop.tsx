import React, { useEffect, useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Stack, router } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { Screen } from '../../components/ui/Screen';
import { AppText } from '../../components/ui/AppText';
import { AppButton } from '../../components/ui/AppButton';
import { BackButton } from '../../components/ui/BackButton';
import { TextInput } from '../../components/ui/TextInput';
import { EmptyState } from '../../components/feedback/EmptyState';
import { LoadingState } from '../../components/feedback/LoadingState';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { useSaveShopProfile, useShopProfile } from '../../hooks/useProfile';
import { useToast } from '../../providers/ToastProvider';
import { shopProfileSchema } from '../../schemas';
import { spacing } from '../../theme/spacing';
import { ROUTES } from '../../constants/routes';
import { z } from '../../theme/scale';

interface ShopForm {
  shopName: string;
  area: string;
  address: string;
  contactPhone: string;
  whatsappNumber: string;
  openingHours: string;
}

const EMPTY: ShopForm = {
  shopName: '',
  area: '',
  address: '',
  contactPhone: '',
  whatsappNumber: '',
  openingHours: '',
};

export default function ShopSetupScreen() {
  const { colors } = useTheme();
  const { isAuthenticated, user } = useAuthContext();
  const userId = user?.id ?? '';
  const { data: shop, isLoading } = useShopProfile(userId);
  const save = useSaveShopProfile(userId);
  const { showToast } = useToast();
  const [form, setForm] = useState<ShopForm>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof ShopForm, string>>>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (shop) {
      setForm({
        shopName: shop.shopName,
        area: shop.area ?? '',
        address: shop.address ?? '',
        contactPhone: shop.contactPhone ?? '',
        whatsappNumber: shop.whatsappNumber ?? '',
        openingHours: shop.openingHours ?? '',
      });
    }
  }, [shop]);

  const set = (key: keyof ShopForm) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = () => {
    setSaveError(null);
    const blank = (text: string) => (text.trim() === '' ? null : text.trim());
    const parsed = shopProfileSchema.safeParse({
      shopName: form.shopName.trim(),
      area: blank(form.area),
      address: blank(form.address),
      contactPhone: blank(form.contactPhone),
      whatsappNumber: blank(form.whatsappNumber),
      openingHours: blank(form.openingHours),
    });
    if (!parsed.success) {
      const next: Partial<Record<keyof ShopForm, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ShopForm;
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    const v = parsed.data;
    save.mutate(
      {
        shopName: v.shopName,
        area: v.area ?? null,
        address: v.address ?? null,
        contactPhone: v.contactPhone ?? null,
        whatsappNumber: v.whatsappNumber ?? null,
        openingHours: v.openingHours ?? null,
      },
      {
        onSuccess: () => {
          showToast('Shop saved', 'success');
          router.replace(ROUTES.OWNER.INDEX);
        },
        onError: (error) =>
          setSaveError(error instanceof Error ? error.message : 'Could not save the shop'),
      },
    );
  };

  const field = (
    key: keyof ShopForm,
    label: string,
    extra: Partial<React.ComponentProps<typeof TextInput>> = {},
  ) => (
    <TextInput label={label} value={form[key]} onChangeText={set(key)} error={errors[key]} {...extra} />
  );

  let body: React.ReactNode;
  if (!isAuthenticated) {
    body = (
      <EmptyState
        icon="storefront-outline"
        title="Sign in to set up your shop"
        actionLabel="Sign In"
        onAction={() => router.push(ROUTES.AUTH.SIGN_IN)}
      />
    );
  } else if (isLoading) {
    body = <LoadingState />;
  } else {
    body = (
      <ScrollView
        contentContainerStyle={{ gap: z(spacing.xl), paddingBottom: z(spacing.xxxxl) }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ gap: z(spacing.sm), paddingTop: z(spacing.lg) }}>
          <AppText variant="displayMedium">{shop ? 'Your shop' : 'Set up your shop'}</AppText>
          <AppText variant="bodyMedium" color="textSecondary">
            Renters see these details and come to your shop to pick up and return items.
          </AppText>
        </View>
        {field('shopName', 'Shop name', { required: true, placeholder: 'Ali Computers' })}
        {field('area', 'Area and city', { placeholder: 'Gulberg, Lahore' })}
        {field('address', 'Address', { placeholder: 'Shop 12, Plot 5, your market' })}
        {field('contactPhone', 'Phone', { keyboardType: 'phone-pad', placeholder: '+92 300 1234567' })}
        {field('whatsappNumber', 'WhatsApp number', {
          keyboardType: 'phone-pad',
          placeholder: '+92 300 1234567',
          hint: 'Renters can message you here about their rental',
        })}
        {field('openingHours', 'Opening hours', { placeholder: 'Mon-Sat 10:00-20:00' })}
        {saveError ? (
          <AppText variant="bodyMedium" color="error" accessibilityRole="alert">
            {saveError}
          </AppText>
        ) : null}
        <AppButton
          title={shop ? 'Save shop' : 'Create shop'}
          onPress={submit}
          loading={save.isPending}
          disabled={save.isPending}
          fullWidth
        />
      </ScrollView>
    );
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: 'Shop details',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerLeft: () => <BackButton inHeader />,
        }}
      />
      {body}
    </Screen>
  );
}
