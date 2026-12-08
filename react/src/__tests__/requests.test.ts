import { act, renderHook } from '@testing-library/react';
import { useRequestsData } from '../components/requests/useRequestsData';
import { DEFAULT_NEW_REQUEST } from '../types/requests';

describe('useRequestsData', () => {
  it('shows only at-risk cards for the SLA at risk chip', () => {
    const { result } = renderHook(() => useRequestsData('', 'sla-risk'));
    expect(result.current.filteredTotal).toBeGreaterThan(0);
    expect(result.current.filtered.every((r) => r.sla.kind === 'risk')).toBe(true);
  });

  it('finds a request by id', () => {
    const { result } = renderHook(() => useRequestsData('r-00055'));
    expect(result.current.filtered.map((r) => r.id)).toEqual(['r-00055']);
  });

  it('adds a request at the top with the next id and a trimmed title', () => {
    const { result } = renderHook(() => useRequestsData());
    const expectedId = result.current.nextId;
    const before = result.current.total;
    act(() => {
      result.current.addRequest({ ...DEFAULT_NEW_REQUEST, title: '  Replace dock  ' });
    });
    expect(result.current.total).toBe(before + 1);
    expect(result.current.rows[0]).toMatchObject({ id: expectedId, title: 'Replace dock', status: 'New' });
  });

  it('moves a card to another column and updates the counts', () => {
    const { result } = renderHook(() => useRequestsData());
    const card = result.current.rows.find((r) => r.status === 'New')!;
    const resolvedBefore = result.current.columnCounts.Resolved;
    act(() => result.current.moveRequest(card.id, 'Resolved'));
    expect(result.current.rows.find((r) => r.id === card.id)!.status).toBe('Resolved');
    expect(result.current.columnCounts.Resolved).toBe(resolvedBefore + 1);
  });

  it('marks all open requests as Resolved when markAllDone is called', () => {
    const { result } = renderHook(() => useRequestsData());
    const total = result.current.total;
    expect(result.current.rows.some((r) => r.status !== 'Resolved')).toBe(true);
    act(() => result.current.markAllDone());
    expect(result.current.rows.every((r) => r.status === 'Resolved')).toBe(true);
    expect(result.current.columnCounts.Resolved).toBe(total);
    expect(result.current.columnCounts.New).toBe(0);
    expect(result.current.columnCounts.Triaged).toBe(0);
    expect(result.current.columnCounts.InProgress).toBe(0);
  });
});
