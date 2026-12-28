import React from 'react';
import { Page, Steps } from '../../features/account/ui';

export default function DepositsGuideScreen() {
  return (
    <Page title="How deposits work" subtitle="Refundable deposits protect gear and are settled directly with the shop.">
      <Steps
        steps={[
          ['Agree on method in chat', 'Decide with the shop whether to pay the deposit in cash at pickup or via bank transfer.'],
          ['Recorded at handoff', 'Once handed over, the shop logs the deposit so it appears in your Deposits & payments.'],
          ['Returned after inspection', 'At return, both parties inspect the item and the shop returns your deposit or logs an agreed deduction.'],
        ]}
      />
    </Page>
  );
}
