import {
  RENTAL_STATUS_LABELS,
  RENTAL_STATUS_VARIANTS,
  getRentalStatusLabel,
  getRentalStatusVariant,
} from '../types/rental';

describe('Rental Status', () => {
  describe('RENTAL_STATUS_LABELS', () => {
    it('should have all status labels', () => {
      expect(RENTAL_STATUS_LABELS.request_sent).toBe('Request Sent');
      expect(RENTAL_STATUS_LABELS.confirmed).toBe('Confirmed');
      expect(RENTAL_STATUS_LABELS.picked_up).toBe('Picked Up');
      expect(RENTAL_STATUS_LABELS.active).toBe('Active');
      expect(RENTAL_STATUS_LABELS.returned).toBe('Returned');
      expect(RENTAL_STATUS_LABELS.checked).toBe('Checked');
      expect(RENTAL_STATUS_LABELS.completed).toBe('Complete');
      expect(RENTAL_STATUS_LABELS.cancelled).toBe('Cancelled');
      expect(RENTAL_STATUS_LABELS.overdue).toBe('Overdue');
      expect(RENTAL_STATUS_LABELS.converted_to_purchase).toBe('Converted to Purchase');
    });
  });

  describe('RENTAL_STATUS_VARIANTS', () => {
    it('should have correct variant mappings', () => {
      expect(RENTAL_STATUS_VARIANTS.completed).toBe('success');
      expect(RENTAL_STATUS_VARIANTS.cancelled).toBe('error');
      expect(RENTAL_STATUS_VARIANTS.confirmed).toBe('info');
      expect(RENTAL_STATUS_VARIANTS.active).toBe('success');
    });
  });

  describe('getRentalStatusLabel', () => {
    it('should return correct label for status', () => {
      expect(getRentalStatusLabel('request_sent')).toBe('Request Sent');
      expect(getRentalStatusLabel('completed')).toBe('Complete');
    });
  });

  describe('getRentalStatusVariant', () => {
    it('should return correct variant for status', () => {
      expect(getRentalStatusVariant('active')).toBe('success');
      expect(getRentalStatusVariant('cancelled')).toBe('error');
    });
  });
});
