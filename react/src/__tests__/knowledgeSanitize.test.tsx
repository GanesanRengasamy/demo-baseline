import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import KbDetail from '../components/knowledge/KbDetail';
import type { KbArticle } from '../types/knowledge';

function article(body: string[]): KbArticle {
  return {
    id: 'KB-X',
    title: 'Test article',
    summary: 'summary',
    category: 'Security',
    updated: '2025-01-01',
    helpful: 50,
    revision: 'Rev 1.0',
    owner: { name: 'Owner' },
    body,
  } as unknown as KbArticle;
}

function renderBody(body: string[]) {
  return render(<KbDetail article={article(body)} feedback={{}} onFeedback={() => {}} />);
}

afterEach(cleanup);

describe('KbDetail article HTML', () => {
  it('removes scripts, event handlers and javascript: URLs', () => {
    const { container } = renderBody([
      'Hello <script>window.__xss = 1</script>',
      '<img src="x" onerror="window.__xss = 1">',
      '<a href="javascript:alert(1)">click</a>',
    ]);
    const body = container.querySelector('.kb-article__body') as HTMLElement;
    expect(body.querySelector('script')).toBeNull();
    expect(body.innerHTML).not.toContain('onerror');
    expect(body.innerHTML).not.toContain('javascript:');
    expect(body.textContent).toContain('Hello');
  });

  it('keeps safe markup such as <strong>', () => {
    const { container } = renderBody(['Press <strong>Win</strong> now']);
    expect(container.querySelector('.kb-article__body strong')?.textContent).toBe('Win');
  });
});
