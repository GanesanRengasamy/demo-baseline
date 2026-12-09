import {
  getWarrantyEndsAt,
  isAssetWarrantyExpiring,
  isWarrantyExpiringSoon,
} from '../components/assets/warranty';

const NOW = new Date('2025-06-01T15:30:00Z');

describe('isWarrantyExpiringSoon', () => {
  it('includes today', () => {
    expect(isWarrantyExpiringSoon('2025-06-01', NOW)).toBe(true);
  });
  it('includes today + 30 days', () => {
    expect(isWarrantyExpiringSoon('2025-07-01', NOW)).toBe(true);
  });
  it('excludes today + 31 days', () => {
    expect(isWarrantyExpiringSoon('2025-07-02', NOW)).toBe(false);
  });
  it('excludes yesterday', () => {
    expect(isWarrantyExpiringSoon('2025-05-31', NOW)).toBe(false);
  });
  it('excludes missing or invalid dates', () => {
    expect(isWarrantyExpiringSoon(null, NOW)).toBe(false);
    expect(isWarrantyExpiringSoon(undefined, NOW)).toBe(false);
    expect(isWarrantyExpiringSoon('not-a-date', NOW)).toBe(false);
  });
});

describe('isAssetWarrantyExpiring', () => {
  it('reads the asset warranty date from the fixture', () => {
    expect(getWarrantyEndsAt('A-00125')).toBe('2025-06-14');
    expect(isAssetWarrantyExpiring('A-00125', NOW)).toBe(true);
    expect(isAssetWarrantyExpiring('A-00125', new Date('2025-08-01T00:00:00Z'))).toBe(false);
  });
  it('returns false for an unknown asset', () => {
    expect(isAssetWarrantyExpiring('A-NOPE', NOW)).toBe(false);
  });
});
