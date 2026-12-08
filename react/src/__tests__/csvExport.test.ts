import { describe, expect, it } from 'vitest';
import { assetsToCsv } from '../components/assets/csvExport';
import type { Asset } from '../types/assets';

const make = (over: Partial<Asset>): Asset => ({
  id: 'A1',
  title: 'MacBook',
  sub: 'sub',
  type: 'Laptop',
  status: 'InUse',
  owner: { name: 'Ann Lee', initials: 'AL' },
  location: 'London',
  purchased: '2024-03-05T00:00:00Z',
  icon: 'laptop',
  ...over,
} as Asset);

const BOM = '\uFEFF';
const HEADER = 'Asset,Type,Status,Owner,Location,Purchased';

describe('assetsToCsv', () => {
  it('starts with BOM and header; empty input gives header only', () => {
    expect(assetsToCsv([])).toBe(`${BOM}${HEADER}\r\n`);
  });

  it('formats a row with displayed status label and owner name', () => {
    const lines = assetsToCsv([make({})]).split('\r\n');
    expect(lines[1]).toBe('MacBook,Laptop,Allocated,Ann Lee,London,2024-03-05');
  });

  it('escapes commas, quotes and newlines', () => {
    const csv = assetsToCsv([make({ title: 'A, "B"\nC' })]);
    expect(csv).toContain('"A, ""B""\nC",Laptop');
  });

  it('preserves row order', () => {
    const csv = assetsToCsv([make({ title: 'Z' }), make({ title: 'A' })]);
    const lines = csv.split('\r\n');
    expect(lines[1].startsWith('Z,')).toBe(true);
    expect(lines[2].startsWith('A,')).toBe(true);
  });
});
