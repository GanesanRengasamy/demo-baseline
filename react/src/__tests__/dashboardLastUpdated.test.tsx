import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';

vi.mock('../hooks/useTheme', () => ({
  useTheme: () => ({ theme: 'light' }),
}));

vi.mock('../components/dashboard/RequestVolumeChart', () => ({
  default: () => null,
}));
vi.mock('../components/dashboard/SlaHealthChart', () => ({
  default: () => null,
}));
vi.mock('../components/dashboard/SlaAtRiskGrid', () => ({
  default: () => null,
}));

function renderDashboard() {
  return render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  );
}

describe('Dashboard last updated and refresh', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-03-10T09:05:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a last updated time under the page title', () => {
    renderDashboard();
    const title = screen.getByRole('heading', { level: 1, name: 'Dashboard' });
    const line = screen.getByText(/^Last updated /);
    expect(line.textContent).toContain('2025');
    expect(title.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('updates the last updated time when the refresh button is clicked', () => {
    renderDashboard();
    const before = screen.getByText(/^Last updated /).textContent;

    act(() => {
      vi.setSystemTime(new Date('2025-03-10T11:30:00Z'));
    });
    fireEvent.click(screen.getByRole('button', { name: 'Refresh dashboard' }));

    const after = screen.getByText(/^Last updated /).textContent;
    expect(after).not.toBe(before);
    expect(screen.getByText('Dashboard refreshed')).toBeTruthy();
  });
});
