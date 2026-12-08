import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const html = readFileSync(resolve(__dirname, '../../index.html'), 'utf8');

function inlineScript(): string {
  const match = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!match) throw new Error('No inline theme script in index.html');
  return match[1];
}

function runInlineScript(): void {
  new Function(inlineScript())();
}

describe('index.html theme bootstrap', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('runs in <head>, before the app module script', () => {
    const inline = html.indexOf('<script>');
    expect(inline).toBeGreaterThan(-1);
    expect(inline).toBeLessThan(html.indexOf('</head>'));
    expect(inline).toBeLessThan(html.indexOf('type="module"'));
  });

  it('applies a saved dark theme', () => {
    localStorage.setItem('it-portal-theme', 'dark');
    runInlineScript();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('applies a saved light theme', () => {
    localStorage.setItem('it-portal-theme', 'light');
    runInlineScript();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('leaves <html> unchanged when nothing is saved', () => {
    runInlineScript();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('ignores a value other than light or dark', () => {
    localStorage.setItem('it-portal-theme', 'blue');
    runInlineScript();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('keeps loading when localStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage disabled');
    });
    expect(runInlineScript).not.toThrow();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });
});
