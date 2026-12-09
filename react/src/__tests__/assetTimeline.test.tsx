import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import AssetTimeline from '../components/assets/AssetTimeline';
import type { AssetTimelineEvent } from '../types/assets';

const doc = {
  id: 'd1',
  name: 'Invoice.pdf',
  kind: 'pdf',
  sizeBytes: 10,
  uploadedAt: '2026-01-01',
  uploadedBy: 'Dana',
};

const events: AssetTimelineEvent[] = [
  { at: '2026-01-01', actor: 'A', title: 'Oldest' },
  { at: '2026-03-01', actor: 'B', title: 'Newest', note: 'A note', attachments: [doc] },
  { at: '2026-02-01', actor: 'C', title: 'Middle' },
];

describe('AssetTimeline', () => {
  afterEach(cleanup);

  it('renders events newest first', () => {
    render(<AssetTimeline events={events} onAttachment={vi.fn()} />);
    const titles = Array.from(document.querySelectorAll('.timeline__title')).map(
      (n) => n.textContent,
    );
    expect(titles).toEqual(['Newest', 'Middle', 'Oldest']);
    expect(screen.getByText(/2026-03-01 · B/)).toBeTruthy();
  });

  it('shows the empty message', () => {
    render(<AssetTimeline events={[]} onAttachment={vi.fn()} />);
    expect(screen.getByText('No timeline events recorded.')).toBeTruthy();
  });

  it('renders notes only when present', () => {
    render(<AssetTimeline events={events} onAttachment={vi.fn()} />);
    expect(screen.getByText('A note')).toBeTruthy();
    expect(document.querySelectorAll('.timeline__note')).toHaveLength(1);
  });

  it('opens an attachment with view: true', () => {
    const onAttachment = vi.fn();
    render(<AssetTimeline events={events} onAttachment={onAttachment} />);
    fireEvent.click(screen.getByRole('button', { name: 'Open Invoice.pdf' }));
    expect(onAttachment).toHaveBeenCalledWith({ ...doc, view: true });
  });
});
