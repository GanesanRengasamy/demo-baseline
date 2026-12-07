import { isWarrantyExpiringSoon } from '../components/assets/warranty';

const now = new Date(2025, 5, 10, 15, 30);
const iso = (offset: number) => {
  const d = new Date(2025, 5, 10 + offset);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

describe('isWarrantyExpiringSoon', () => {
  it('includes today and today + 30 days', () => {
    expect(isWarrantyExpiringSoon(iso(0), now)).toBe(true);
    expect(isWarrantyExpiringSoon(iso(30), now)).toBe(true);
  });
  it('excludes today + 31 days and past dates', () => {
    expect(isWarrantyExpiringSoon(iso(31), now)).toBe(false);
    expect(isWarrantyExpiringSoon(iso(-1), now)).toBe(false);
  });
  it('excludes missing or invalid dates', () => {
    expect(isWarrantyExpiringSoon(undefined, now)).toBe(false);
    expect(isWarrantyExpiringSoon('not-a-date', now)).toBe(false);
  });
});
