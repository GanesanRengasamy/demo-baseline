import { act, renderHook } from '@testing-library/react';
import { useKnowledgeData } from '../components/knowledge/useKnowledgeData';

describe('useKnowledgeData', () => {
  it('searches without regard to case', () => {
    const { result } = renderHook(() => useKnowledgeData());

    act(() => {
      result.current.setSearch('VPN');
    });
    const upperIds = result.current.filtered.map((a) => a.id);

    act(() => {
      result.current.setSearch('vpn');
    });
    const lowerIds = result.current.filtered.map((a) => a.id);

    expect(upperIds.length).toBeGreaterThan(0);
    expect(upperIds).toContain('kb-vpn');
    expect(lowerIds).toEqual(upperIds);

    for (const article of result.current.filtered) {
      expect(`${article.title} ${article.summary}`.toLowerCase()).toContain('vpn');
    }
  });
});
