import { countSlaAtRisk } from '../components/dashboard/useDashboardData';
import type { RequestsFixture } from '../types/requests';

describe('countSlaAtRisk', () => {
  it('does not count resolved requests', () => {
    const fixture = {
      requests: [
        { id: 'a', status: 'New', sla: { kind: 'risk', text: '1h' } },
        { id: 'b', status: 'Resolved', sla: { kind: 'risk', text: '1h' } },
        { id: 'c', status: 'In progress', sla: { kind: 'safe', text: '2d' } },
      ],
    } as unknown as RequestsFixture;
    expect(countSlaAtRisk(fixture)).toBe(1);
  });
});
