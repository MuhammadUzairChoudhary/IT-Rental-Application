import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemeProvider } from '../theme/ThemeContext';
import { StatusRail } from '../components/ui/StatusRail';
import type { RentalStatus } from '../types/rental';

function renderRail(status: RentalStatus) {
  return render(
    <ThemeProvider>
      <StatusRail currentStatus={status} />
    </ThemeProvider>,
  );
}

describe('StatusRail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should expose a full text description for the active state (never colour alone)', () => {
    const { getByLabelText } = renderRail('active');
    expect(getByLabelText(/Rental status: Active/)).toBeTruthy();
    expect(getByLabelText(/Rental is in progress/)).toBeTruthy();
  });

  it('should describe the request-sent stage', () => {
    const { getByLabelText } = renderRail('request_sent');
    expect(getByLabelText(/Rental status: Request Sent/)).toBeTruthy();
    expect(getByLabelText(/awaiting the shop.s confirmation/)).toBeTruthy();
  });

  it('should describe the confirmed stage', () => {
    const { getByLabelText } = renderRail('confirmed');
    expect(getByLabelText(/Rental status: Confirmed/)).toBeTruthy();
    expect(getByLabelText(/Pickup confirmed at the shop/)).toBeTruthy();
  });

  it('should describe the picked-up stage', () => {
    const { getByLabelText } = renderRail('picked_up');
    expect(getByLabelText(/Rental status: Picked Up/)).toBeTruthy();
  });

  it('should describe the returned stage', () => {
    const { getByLabelText } = renderRail('returned');
    expect(getByLabelText(/Rental status: Returned/)).toBeTruthy();
    expect(getByLabelText(/Item returned to the shop/)).toBeTruthy();
  });

  it('should describe the checked stage', () => {
    const { getByLabelText } = renderRail('checked');
    expect(getByLabelText(/Rental status: Checked/)).toBeTruthy();
    expect(getByLabelText(/Item checked by the shop/)).toBeTruthy();
  });

  it('should describe the overdue stage', () => {
    const { getByLabelText } = renderRail('overdue');
    expect(getByLabelText(/Rental status: Overdue/)).toBeTruthy();
    expect(getByLabelText(/past its return due date/)).toBeTruthy();
  });

  it('should describe the converted-to-purchase stage', () => {
    const { getByLabelText } = renderRail('converted_to_purchase');
    expect(getByLabelText(/Rental status: Converted to Purchase/)).toBeTruthy();
  });

  it('should render an explicit cancelled message instead of a rail', () => {
    const { getByText } = renderRail('cancelled');
    expect(getByText('This rental was cancelled')).toBeTruthy();
  });
});
