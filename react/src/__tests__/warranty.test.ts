import { isWarrantyExpiringSoon } from '../components/assets/warranty';

const NOW = new Date('2025-06-01T15:30:00Z');

describe('isWarrantyExpiringSoon', () => {
  it('includes today and today + 30 days', () => {
    expect(isWarrantyExpiringSoon('2025-06-01', NOW)).toBe(true);
    expect(isWarrantyExpiringSoon('2025-07-01', NOW)).toBe(true);
  });

  it('excludes today + 31 days and yesterday', () => {
    expect(isWarrantyExpiringSoon('2025-07-02', NOW)).toBe(false);
    expect(isWarrantyExpiringSoon('2025-05-31', NOW)).toBe(false);
  });

  it('excludes missing or invalid dates', () => {
    expect(isWarrantyExpiringSoon(null, NOW)).toBe(false);
    expect(isWarrantyExpiringSoon(undefined, NOW)).toBe(false);
    expect(isWarrantyExpiringSoon('not-a-date', NOW)).toBe(false);
  });
});
