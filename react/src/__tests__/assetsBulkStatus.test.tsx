import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Assets from '../pages/Assets';

describe('Assets bulk status', () => {
  it('disables Apply to selected when no rows are selected', () => {
    render(
      <MemoryRouter>
        <Assets />
      </MemoryRouter>,
    );

    const applyButton = screen.getByRole('button', { name: 'Apply to selected' });
    expect(applyButton).toBeDisabled();
  });

  it('allows changing the target bulk status', () => {
    render(
      <MemoryRouter>
        <Assets />
      </MemoryRouter>,
    );

    const select = screen.getByLabelText('Set status') as HTMLSelectElement;
    expect(select.value).toBe('Available');

    fireEvent.change(select, { target: { value: 'InRepair' } });
    expect(select.value).toBe('InRepair');
  });
});
