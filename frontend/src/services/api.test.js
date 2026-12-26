// Runtime validation coverage for secure account API requests.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiRequest } from './api.js';

const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json' }
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('account API requests', () => {
  it('fetches a CSRF token before sending authenticated mutations', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ token: 'csrf-test-token' }))
      .mockResolvedValueOnce(jsonResponse({ id: 'user-test-id' }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email: 'person@example.test' })
    });

    expect(result.id).toBe('user-test-id');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/csrf');
    expect(fetchMock.mock.calls[1][1].credentials).toBe('include');
    expect(fetchMock.mock.calls[1][1].headers.get('X-XSRF-TOKEN')).toBe('csrf-test-token');
  });

  it('preserves the backend message and status for failed requests', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(jsonResponse({ message: 'Email already exists' }, 409));
    vi.stubGlobal('fetch', fetchMock);

    await expect(apiRequest('/auth/register')).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Email already exists',
      status: 409
    });
  });
});
