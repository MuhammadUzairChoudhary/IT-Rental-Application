import React from 'react';
import { Page, Steps } from '../../features/account/ui';

export default function RentToOwnScreen() {
  return (
    <Page title="Rent-to-own explained" subtitle="Try gear first, then apply your rental credit toward buying it.">
      <Steps
        steps={[
          ['Look for “Rent credit applies”', 'Listings with buy-out enabled show the purchase price and a rent credit badge.'],
          ['Request to buy anytime', 'Tap Buy in your active rental or message the shop to convert your rental into a purchase.'],
          ['Settle the remaining balance', 'Paid rental days reduce the buy price. Your refundable deposit is returned or applied separately.'],
        ]}
      />
    </Page>
  );
}
