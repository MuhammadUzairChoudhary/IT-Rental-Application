import React from 'react';
import { Dimensions } from 'react-native';
import { render } from '@testing-library/react-native';
import { ThemeProvider } from '../theme/ThemeContext';
import { AppButton } from '../components/ui/AppButton';
import { Divider } from '../components/ui/Divider';
import { Stack, Row } from '../components/ui/Layout';
import { ListRow } from '../components/ui/ListRow';
import { MoneyBreakdown } from '../components/ui/MoneyBreakdown';
import { spacing, touchSizes } from '../theme/spacing';

function withTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('Layout & Spacing Stress Tests', () => {
  it.each([320, 360, 390, 412])('renders AppButton, MoneyBreakdown, and ListRow cleanly at width %i', (width) => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({ width, height: 800, scale: 2, fontScale: 1.8 });

    const { getByText } = withTheme(
      <Stack gap="lg" padding="lg">
        <ListRow
          title="Ultra-Long Laptop Model Name Dell Precision 7780 Workstation 17-inch i9 64GB"
          subtitle="Islamabad Pro Photography & Cinema Gear Rentals Superstore"
          onPress={jest.fn()}
        />
        <Divider inset="leading" />
        <MoneyBreakdown
          rentTotal={125000000}
          refundableDeposit={35000000}
          damageFee={15000000}
          totalDue={160000000}
        />
        <Row gap="sm" wrap>
          <AppButton title="Request to rent" onPress={jest.fn()} size="large" fullWidth />
        </Row>
      </Stack>,
    );

    expect(getByText(/Ultra-Long Laptop Model Name/)).toBeTruthy();
    expect(getByText('Rs. 1,600,000')).toBeTruthy();
    expect(getByText('Request to rent')).toBeTruthy();
  });

  it('caps AppButton width at 480 on wide screens', () => {
    const { getByRole } = withTheme(
      <AppButton title="Continue" onPress={jest.fn()} size="large" fullWidth />,
    );
    const btn = getByRole('button', { name: 'Continue' });
    const raw = typeof btn.props.style === 'function' ? btn.props.style({ pressed: false }) : btn.props.style;
    const flat = Object.assign({}, ...(Array.isArray(raw) ? raw.flat(Infinity) : [raw]));
    expect(flat.maxWidth).toBe(touchSizes.formMaxWidth);
    expect(flat.minHeight).toBe(touchSizes.buttonLarge);
  });

  it('uses logical start/end insets on Divider', () => {
    const { getByTestId } = withTheme(<Divider inset="card" testID="div" />);
    const div = getByTestId('div');
    expect(div.props.style.marginStart).toBe(spacing.lg);
    expect(div.props.style.marginEnd).toBe(spacing.lg);
    expect(div.props.style.height).toBe(1);
  });
});
