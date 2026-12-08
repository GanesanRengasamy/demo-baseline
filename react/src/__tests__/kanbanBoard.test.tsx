import { render } from '@testing-library/react';
import KanbanBoard from '../components/requests/KanbanBoard';
import type { ColumnOption } from '../types/requests';
import type { ColumnCounts } from '../components/requests/useRequestsData';

const COLUMN_OPTIONS: ColumnOption[] = [
  { key: 'New', label: 'New', badgeToken: 'neutral' },
  { key: 'In Progress', label: 'In Progress', badgeToken: 'info' },
  { key: 'Waiting', label: 'Waiting', badgeToken: 'warning' },
  { key: 'Resolved', label: 'Resolved', badgeToken: 'success' },
];

describe('KanbanBoard empty state', () => {
  it('shows "No requests" only for columns with zero requests', () => {
    const columnCounts: ColumnCounts = {
      New: 2,
      'In Progress': 0,
      Waiting: 1,
      Resolved: 0,
    };

    const { container } = render(
      <KanbanBoard
        rows={[]}
        columnOptions={COLUMN_OPTIONS}
        columnCounts={columnCounts}
        rowSignature="test-sig"
        onMove={vi.fn()}
      />,
    );

    const emptySlots = container.querySelectorAll('.kanban-col__empty');
    expect(emptySlots).toHaveLength(2);
    expect(
      Array.from(emptySlots).map((el) => ({
        status: el.getAttribute('data-status'),
        text: el.textContent?.trim(),
      })),
    ).toEqual([
      { status: 'In Progress', text: 'No requests' },
      { status: 'Resolved', text: 'No requests' },
    ]);
  });
});
