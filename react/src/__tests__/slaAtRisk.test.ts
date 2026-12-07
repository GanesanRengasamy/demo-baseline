import { renderHook } from '@testing-library/react';
import { useSlaAtRiskRequests } from '../components/dashboard/useSlaAtRiskRequests';

function minutes(text: string): number {
  const h = text.match(/(\d+)\s*h/);
  const m = text.match(/(\d+)\s*m/);
  return (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0);
}

describe('useSlaAtRiskRequests', () => {
  it('lists at-risk requests with the least time left first', () => {
    const { result } = renderHook(() => useSlaAtRiskRequests());
    const times = result.current.rows.map((r) => minutes(r.sla.text));
    expect(times.length).toBeGreaterThan(1);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });

  it('limits the list to the requested number of rows', () => {
    const { result } = renderHook(() => useSlaAtRiskRequests(0, 2));
    expect(result.current.rows).toHaveLength(2);
  });
});
