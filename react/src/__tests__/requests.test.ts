import { createElement } from 'react';
import { afterEach } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { vi } from 'vitest';
import NewRequestDialog from '../components/requests/NewRequestDialog';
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
});

describe('NewRequestDialog', () => {
  afterEach(() => {
    try {
      cleanup();
    } catch {
      // Syncfusion DialogComponent detaches its portal node on unmount in jsdom
    }
    document.body.innerHTML = '';
  });

  it('shows an error and does not call onSave when title is empty', () => {
    const onSave = vi.fn();
    const onClose = vi.fn();

    const target = document.createElement('div');
    target.className = 'app-shell__main';
    document.body.appendChild(target);

    render(
      createElement(NewRequestDialog, {
        open: true,
        onClose,
        onSave,
        ownerOptions: [],
        slaOptions: [],
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save new request' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Title is required.');
  });
});
