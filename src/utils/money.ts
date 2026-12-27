/**
 * Monetary amounts are Pakistani rupees, stored as integer minor units (paisa).
 * Example: Rs 25.50 is stored as 2550.
 */

const DEFAULT_CURRENCY = 'PKR';

/** "2500" -> "2,500"; paisa are only shown when there are some. */
function groupRupees(majorUnits: number): string {
  const [whole = '0', fraction] = majorUnits.toFixed(2).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction === '00' ? grouped : `${grouped}.${fraction}`;
}

export function formatMoney(
  minorUnits: number,
  options?: {
    showSymbol?: boolean;
    showCode?: boolean;
  },
): string {
  const { showSymbol = true, showCode = false } = options ?? {};
  const majorUnits = minorUnits / 100;

  if (showCode) {
    return `${majorUnits.toFixed(2)} ${DEFAULT_CURRENCY}`;
  }

  return showSymbol ? `Rs. ${groupRupees(majorUnits)}` : groupRupees(majorUnits);
}

export function formatDepositDescription(minorUnits: number): string {
  const formatted = formatMoney(minorUnits);
  return `Security deposit: ${formatted}`;
}

export function formatDailyPrice(minorUnits: number): string {
  const formatted = formatMoney(minorUnits, { showSymbol: true });
  return `${formatted}/day`;
}

export function parseMoneyInput(input: string): number {
  const cleaned = input.replace(/[^0-9.]/g, '');
  const majorUnits = parseFloat(cleaned);
  if (Number.isNaN(majorUnits)) return 0;
  return Math.round(majorUnits * 100);
}

export function calculateTotalPrice(dailyPrice: number, days: number, fees: number): number {
  return dailyPrice * days + fees;
}

export function calculateRentalDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = end.getTime() - start.getTime();
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
