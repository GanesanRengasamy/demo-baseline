import { render, screen, fireEvent } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import QuickHandover from '../pages/QuickHandover';
import assetsFixture from '../data/assets.json';
import type { Asset } from '../types/assets';

const asset = (assetsFixture as { assets: Asset[] }).assets[0];

const fill = (id: string, value: string) => {
  const input = document.getElementById(id) as HTMLInputElement;
  input.value = value;
  fireEvent.input(input, { target: { value } });
};

const fillForm = (assetId: string, from: string, to: string) => {
  fill('quick-asset-id', assetId);
  fill('quick-from', from);
  fill('quick-to', to);
};

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

afterEach(() => {
  vi.restoreAllMocks();
});

describe('QuickHandover validation', () => {
  it('requires Asset ID, From and To and saves nothing', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    render(<QuickHandover />);
    click('Save and print');
    expect(screen.getByText('Asset ID is required.')).toBeTruthy();
    expect(screen.getByText('From is required.')).toBeTruthy();
    expect(screen.getByText('To is required.')).toBeTruthy();
    expect(screen.queryByText(/saved\./)).toBeNull();
    expect(print).not.toHaveBeenCalled();
  });

  it('clears a field message once corrected', () => {
    render(<QuickHandover />);
    fillForm(asset.id, '', 'Bob');
    click('Save');
    expect(screen.getByText('From is required.')).toBeTruthy();
    fill('quick-from', 'Alice');
    click('Save');
    expect(screen.queryByText('From is required.')).toBeNull();
  });

  it('rejects the same person in From and To', () => {
    render(<QuickHandover />);
    fillForm(asset.id, 'Alice', ' alice ');
    click('Save');
    expect(screen.getByText('From and To cannot be the same person.')).toBeTruthy();
    expect(screen.queryByText(/saved\./)).toBeNull();
  });

  it('reports an unknown Asset ID', () => {
    render(<QuickHandover />);
    fillForm('NOPE-1', 'Alice', 'Bob');
    click('Save');
    expect(screen.getByText('Asset ID "NOPE-1" was not found.')).toBeTruthy();
    expect(screen.queryByText(/saved\./)).toBeNull();
  });

  it('shows an error when saving fails', () => {
    vi.spyOn(window, 'print').mockImplementation(() => {
      throw new Error('boom');
    });
    render(<QuickHandover />);
    fillForm(asset.id, 'Alice', 'Bob');
    click('Save and print');
    expect(screen.getByText('The handover could not be saved. Please try again.')).toBeTruthy();
    expect(screen.queryByText(/ saved\.$/)).toBeNull();
  });
});

describe('QuickHandover valid handover', () => {
  it('Save shows the confirmation line', () => {
    render(<QuickHandover />);
    fillForm(asset.id, ' Alice ', ' Bob ');
    click('Save');
    expect(
      screen.getByText(`Handover of ${asset.title} from Alice to Bob saved.`),
    ).toBeTruthy();
  });

  it('Save and print shows the same line and prints', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    render(<QuickHandover />);
    fillForm(asset.id, 'Alice', 'Bob');
    click('Save and print');
    expect(
      screen.getByText(`Handover of ${asset.title} from Alice to Bob saved.`),
    ).toBeTruthy();
    expect(print).toHaveBeenCalledTimes(1);
  });
});
