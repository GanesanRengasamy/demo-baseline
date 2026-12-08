import { act, renderHook } from '@testing-library/react';
import { useKnowledgeData } from '../components/knowledge/useKnowledgeData';

describe('useKnowledgeData search', () => {
  it('matches case-insensitively', () => {
    const { result } = renderHook(() => useKnowledgeData());
    act(() => result.current.setSearch('ASSET HANDOVER SOP'));
    expect(result.current.filtered.length).toBeGreaterThan(0);
  });
});
