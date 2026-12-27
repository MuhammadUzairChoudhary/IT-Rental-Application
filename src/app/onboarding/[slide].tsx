import React from 'react';
import { Image, Text, View, type ImageSourcePropType } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { OnboardingLayout, styles } from '../../features/onboarding/ui';
import { createStyles, z } from '../../theme/scale';

interface Slide {
  title: string;
  subtitle: string;
  cardTitle: string;
  cardBody: string;
  /** Photo from the Figma file. */
  image: ImageSourcePropType;
  imageHeight: number;
  next: '/onboarding/buy' | '/onboarding/pickup' | '/onboarding/account';
}

const SLIDES: Record<string, Slide> = {
  rent: {
    title: 'Rent what you need',
    subtitle: 'For as long as you need it.',
    cardTitle: 'Find equipment nearby',
    cardBody: 'Browse laptops, projectors, monitors and more in Blue Area.',
    image: require('../../../assets/onboarding/rent.jpg'),
    imageHeight: z(230),
    next: '/onboarding/buy',
  },
  buy: {
    title: 'Try it, then buy it',
    subtitle: 'Try equipment before deciding if it’s right for you.',
    cardTitle: 'Buy instead',
    cardBody: 'On eligible items, rent credit can lower the balance you pay at the shop.',
    image: require('../../../assets/onboarding/buy.jpg'),
    imageHeight: z(230),
    next: '/onboarding/pickup',
  },
  pickup: {
    title: 'Pick up and return at the shop',
    subtitle: 'Meet the shop in person and pay a refundable deposit at pickup.',
    cardTitle: 'Local pickup, easy returns',
    cardBody: 'Check the equipment together when you pick it up and return it.',
    image: require('../../../assets/onboarding/pickup.jpg'),
    imageHeight: z(208),
    next: '/onboarding/account',
  },
};

export default function SlideScreen() {
  const { slide } = useLocalSearchParams<{ slide: string }>();
  const content = SLIDES[slide ?? ''];
  if (!content) return <Redirect href="/onboarding" />;

  return (
    <OnboardingLayout
      title={content.title}
      subtitle={content.subtitle}
      action="Next"
      onAction={() => router.push(content.next)}
      links={[{ label: 'Skip', onPress: () => router.push('/onboarding/account') }]}
    >
      <View style={styles.card}>
        <Image
          source={content.image}
          style={[local.photo, { height: content.imageHeight }]}
          resizeMode="cover"
        />
        <Text style={styles.cardTitle}>{content.cardTitle}</Text>
        <Text style={styles.cardBody}>{content.cardBody}</Text>
      </View>
    </OnboardingLayout>
  );
}

const local = createStyles({
  photo: { width: '100%', borderRadius: 12 },
});
