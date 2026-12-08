import { describe, expect, it } from 'vitest';
import { assetsToCsv } from '../components/assets/exportCsv';
import type { Asset } from '../types/assets';

const base: Asset = {
  id: 'a1',
  title: 'MacBook Pro',
  sub: 'sub',
  type: 'Laptop',
  status: 'InUse',
  owner: { name: 'Ada Lovelace', initials: 'AL' },
  location: 'London',
  purchased: '2023-04-05T10:00:00Z',
  icon: 'laptop',
} as unknown as Asset;

const HEADER = 'Asset,Type,Status,Owner,Location,Purchased';

describe('assetsToCsv', () => {
  it('starts with a UTF-8 BOM and the header row', () => {
    const csv = assetsToCsv([base]);
    expect(csv.startsWith('\uFEFF' + HEADER + '\r\n')).toBe(true);
  });

  it('returns only the header for empty input', () => {
    expect(assetsToCsv([])).toBe('\uFEFF' + HEADER + '\r\n');
  });

  it('maps status labels, owner and formatted date', () => {
    const rows = assetsToCsv([base]).split('\r\n');
    expect(rows[1]).toBe('MacBook Pro,Laptop,Allocated,Ada Lovelace,London,2023-04-05');
  });

  it.each([
    ['InUse', 'Allocated'],
    ['Available', 'Available'],
    ['InRepair', 'In repair'],
    ['Retired', 'Retired'],
  ])('labels %s as %s', (status, label) => {
    const csv = assetsToCsv([{ ...base, status } as Asset]);
    expect(csv.split('\r\n')[1].split(',')[2]).toBe(label);
  });

  it('falls back to Unassigned when there is no owner', () => {
    const csv = assetsToCsv([{ ...base, owner: undefined } as unknown as Asset]);
    expect(csv.split('\r\n')[1]).toContain(',Unassigned,');
  });

  it('escapes commas, quotes and newlines per RFC 4180', () => {
    const csv = assetsToCsv([
      { ...base, title: 'Dock, "Pro"', location: 'Floor 1\nRoom 2' } as unknown as Asset,
    ]);
    expect(csv).toContain('"Dock, ""Pro"""');
    expect(csv).toContain('"Floor 1\nRoom 2"');
  });
});
