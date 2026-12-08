import { render, screen } from '@testing-library/react';
import KanbanBoard from '../components/requests/KanbanBoard';
import type { ColumnCounts } from '../components/requests/useRequestsData';
import type { ColumnOption, Request } from '../types/requests';

const COLUMNS: ColumnOption[] = [
  { key: 'New', label: 'New', badgeToken: 'neutral' },
  { key: 'Triaged', label: 'Triaged', badgeToken: 'info' },
  { key: 'In progress', label: 'In progress', badgeToken: 'warning' },
  { key: 'Resolved', label: 'Resolved', badgeToken: 'success' },
];

const SAMPLE_REQUEST: Request = {
  id: 'REQ-1001',
  title: 'Laptop replacement',
  requester: 'Jane Doe',
  requesterDept: 'Engineering',
  type: 'Hardware',
  priority: 'Medium',
  status: 'New',
  assignee: 'IT Support',
  createdAt: '2025-05-01T10:00:00Z',
  slaDueAt: '2025-05-03T10:00:00Z',
  notes: '',
};

describe('KanbanBoard empty column state', () => {
  it('renders "No requests" only for columns with zero requests', () => {
    const columnCounts: ColumnCounts = {
      New: 1,
      Triaged: 0,
      'In progress': 0,
      Resolved: 2,
    };

    const { container } = render(
      <KanbanBoard
        rows={[SAMPLE_REQUEST]}
        columnOptions={COLUMNS}
        columnCounts={columnCounts}
        rowSignature="sig-1"
        onMove={() => {}}
      />,
    );

    const emptySlots = container.querySelectorAll('.kanban-col__empty');
    expect(emptySlots).toHaveLength(2);
    expect(
      Array.from(emptySlots).map((el) => el.getAttribute('data-status')),
    ).toEqual(['Triaged', 'In progress']);

    const emptyLabels = screen.getAllByText('No requests');
    expect(emptyLabels).toHaveLength(2);
  });
});
