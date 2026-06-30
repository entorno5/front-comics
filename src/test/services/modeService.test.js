import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getMode } from '../../services/modeService';

describe('modeService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('when backend returns mock profile, expect "mock"', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ profile: 'mock' }),
    });
    expect(await getMode()).toBe('mock');
  });

  it('when backend returns default profile, expect "default"', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ profile: 'default' }),
    });
    expect(await getMode()).toBe('default');
  });

  it('when response has no profile field, expect "default"', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    });
    expect(await getMode()).toBe('default');
  });

  it('when response is not ok, expect "default"', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500 });
    expect(await getMode()).toBe('default');
  });

  it('when network error, expect "default"', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
    expect(await getMode()).toBe('default');
  });
});
