import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getUsersPage, updateUserRoles, updateUserStatus } from '../../services/userService';

describe('userService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.setItem('comics_token', 'test-token');
    globalThis.fetch = vi.fn();
  });

  it('when listing users, expect pagination and authorization sent', async () => {
    const page = { content: [], number: 1, totalPages: 2 };
    fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve(page) });

    await expect(getUsersPage(1, 20)).resolves.toEqual(page);

    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/users?page=1&size=20',
      expect.objectContaining({ headers: { Authorization: 'Bearer test-token' } })
    );
  });

  it('when changing status, expect activate or deactivate endpoint called', async () => {
    fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve({ active: true }) });

    await updateUserStatus('user/1', true);

    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/users/user%2F1/activate',
      expect.objectContaining({ method: 'PATCH' })
    );
  });

  it('when changing roles, expect JSON patch sent', async () => {
    fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve({ roles: ['USER', 'ADMIN'] }) });

    await updateUserRoles('user-1', ['USER', 'ADMIN']);

    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/users/user-1/roles',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ roles: ['USER', 'ADMIN'] }),
      })
    );
  });

  it('when the API rejects a status update, expect the error surfaced', async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 409,
      statusText: 'Conflict',
      json: () => Promise.resolve({ message: 'No se puede desactivar al último administrador' }),
    });

    await expect(updateUserStatus('user-1', false))
      .rejects.toThrow('No se puede desactivar al último administrador');
  });
});
