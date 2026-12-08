import { createElement } from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Requests from '../pages/Requests';
import { useRequestsData } from '../components/requests/useRequestsData';
import { DEFAULT_NEW_REQUEST } from '../types/requests';

vi.mock('../components/requests/NewRequestDialog', () => ({
  default: () => null,
}));

vi.mock('../components/requests/KanbanBoard', () => ({
  default: ({ rows }: { rows: unknown[] }) =>
    createElement('div', { 'data-testid': 'kanban-board', 'data-count': rows.length }),
}));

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
});

describe('Requests page empty state', () => {
  it('shows an empty state message and Clear filters button when no requests match, and resets on click', () => {
    render(createElement(Requests));

    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'zzzz-no-such-request-xyz' } });

    expect(screen.getByRole('status')).toHaveTextContent(
      'No requests match the current filters.',
    );

    const clearButton = screen.getByRole('button', { name: 'Clear filters' });
    fireEvent.click(clearButton);

    expect(searchInput).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
    expect(screen.getByTestId('kanban-board')).toBeInTheDocument();
  });
});
