import React from 'react';
import { router } from 'expo-router';
import { Card, LinkRow, Page, Section } from '../../features/account/ui';
import { ROUTES } from '../../constants/routes';
import { useToast } from '../../providers/ToastProvider';

export default function HelpScreen() {
  const { showToast } = useToast();
  return (
    <Page title="Help & policies">
      <Section title="Policies & guides">
        <Card>
          <LinkRow icon="shield" title="How deposits work" note="Cash or transfer holds and refunds" onPress={() => router.push(ROUTES.SETTINGS.DEPOSITS_GUIDE)} />
          <LinkRow icon="alert" title="Damage & protection policy" note="Wear & tear vs. accidental damage" onPress={() => router.push(ROUTES.SETTINGS.DAMAGE)} />
          <LinkRow icon="arrowRight" title="Rent-to-own explained" note="Apply rental credit toward purchase" onPress={() => router.push(ROUTES.SETTINGS.RENT_TO_OWN)} />
          <LinkRow icon="lock" title="Terms & privacy" note="User agreement and data privacy" onPress={() => router.push(ROUTES.SETTINGS.TERMS)} />
        </Card>
      </Section>
      <Section title="Support">
        <Card>
          <LinkRow icon="alert" title="Report a problem" note="Disputes, missing items, or bugs" onPress={() => router.push(ROUTES.SETTINGS.REPORT)} />
          <LinkRow icon="message" title="Contact Rent IT support" note="Typically replies within 2 hours" onPress={() => showToast('Support chat is coming in the full release', 'info')} />
        </Card>
      </Section>
    </Page>
  );
}
