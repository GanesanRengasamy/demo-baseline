import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import Knowledge from '../pages/Knowledge';

function renderPage() {
  const target = document.createElement('div');
  target.className = 'app-shell__main';
  document.body.appendChild(target);
  render(
    <MemoryRouter>
      <Knowledge />
    </MemoryRouter>,
  );
}

// The Syncfusion grid does not render rows in jsdom: stand in a button per row.
vi.mock('../components/knowledge/KbGrid', () => ({
  default: ({ rows, onRowSelect }: { rows: { id: string }[]; onRowSelect: (id: string) => void }) => (
    <button type="button" data-testid="row" onClick={() => onRowSelect(rows[0].id)}>
      row
    </button>
  ),
}));

// Syncfusion moves the dialog node out of React's tree, which breaks
// re-renders in jsdom: stand in a plain dialog that honours the same props.
vi.mock('@syncfusion/ej2-react-popups', () => ({
  DialogComponent: ({
    visible,
    children,
    footerTemplate,
  }: {
    visible: boolean;
    children: ReactNode;
    footerTemplate: () => ReactNode;
  }) =>
    visible ? (
      <div role="dialog">
        {children}
        {footerTemplate()}
      </div>
    ) : null,
}));

function openArticle() {
  fireEvent.click(screen.getByTestId('row'));
}

describe('Knowledge escalate to request', () => {
  afterEach(() => {
    try {
      cleanup();
    } catch {
      // Syncfusion DialogComponent detaches its portal node on unmount in jsdom
    }
    document.body.innerHTML = '';
  });

  it('asks to confirm, and Cancel keeps the article open and creates nothing', async () => {
    renderPage();
    openArticle();
    fireEvent.click(await screen.findByText('Escalate to request', { selector: 'button' }));
    expect(await screen.findByLabelText('Confirm escalation')).toBeTruthy();
    expect(screen.queryByTestId('kb-escalated')).toBeNull();

    await act(async () => {
      fireEvent.click(screen.getByLabelText('Cancel escalation'));
    });
    expect(screen.queryByTestId('kb-escalated')).toBeNull();
    expect(document.querySelector('.kb-detail-panel.is-open')).not.toBeNull();
    expect(screen.getByText('Escalate to request', { selector: 'button' })).toBeTruthy();
  });

  it('Confirm creates the request and shows a message with a link', async () => {
    renderPage();
    openArticle();
    fireEvent.click(await screen.findByText('Escalate to request', { selector: 'button' }));
    await act(async () => {
      fireEvent.click(await screen.findByLabelText('Confirm escalation'));
    });
    const msg = await screen.findByTestId('kb-escalated');
    const link = msg.querySelector('a');
    expect(link?.getAttribute('href')).toMatch(/^\/requests\?id=r-\d{5}$/);
  });
});
