import { specEntries } from '../utils/specs';
import { nextRange } from '../components/rental/RentalCalendar';
import { whatsappUrl } from '../utils/whatsapp';

describe('picking rental dates', () => {
  it('takes pickup then return', () => {
    expect(nextRange('', '', '2027-01-05')).toEqual(['2027-01-05', '']);
    expect(nextRange('2027-01-05', '', '2027-01-08')).toEqual(['2027-01-05', '2027-01-08']);
  });

  it('starts again on an earlier day or after a full range', () => {
    expect(nextRange('2027-01-05', '', '2027-01-02')).toEqual(['2027-01-02', '']);
    expect(nextRange('2027-01-05', '2027-01-08', '2027-01-10')).toEqual(['2027-01-10', '']);
  });
});

describe('whatsappUrl', () => {
  it('turns local and spaced numbers into a wa.me link', () => {
    expect(whatsappUrl('0300 1234567')).toBe('https://wa.me/923001234567');
    expect(whatsappUrl('+92 300 1234567')).toBe('https://wa.me/923001234567');
  });
});

describe('specEntries', () => {
  it('leaves out specs that do not apply', () => {
    expect(specEntries({ ram: '', batteryHealth: 0, screenSize: '27 inch' })).toEqual([
      ['Screen', '27 inch'],
    ]);
  });
});
