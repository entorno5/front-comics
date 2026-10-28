import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import UserManagementPanel from '../../components/admin/UserManagementPanel';
import { getUsersPage, updateUserRoles, updateUserStatus } from '../../services/userService';

vi.mock('../../services/userService', () => ({
  getUsersPage: vi.fn(),
  updateUserRoles: vi.fn(),
  updateUserStatus: vi.fn(),
}));

const USERS = [
  {
    id: 'user-1',
    nickname: 'reader',
    name: 'Comic Reader',
    mail: 'reader@example.com',
    roles: ['USER'],
    active: true,
  },
];

const FIRST_PAGE = { content: USERS, number: 0, totalPages: 1, totalElements: 1 };

describe('UserManagementPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getUsersPage.mockResolvedValue(FIRST_PAGE);
    window.confirm = vi.fn().mockReturnValue(true);
  });

  it('when loaded, expect user profile, role controls and status visible', async () => {
    render(<UserManagementPanel />);

    expect(await screen.findByText('reader')).toBeInTheDocument();
    expect(screen.getByText('reader@example.com')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Roles de reader' })).toBeInTheDocument();
    expect(screen.getByText('Activa')).toBeInTheDocument();
  });

  it('when changing roles, expect selected roles saved and visible', async () => {
    updateUserRoles.mockResolvedValue({ ...USERS[0], roles: ['USER', 'ADMIN'] });
    render(<UserManagementPanel />);
    await screen.findByText('reader');

    fireEvent.click(screen.getByLabelText('ADMIN'));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar roles' }));

    await waitFor(() => expect(updateUserRoles).toHaveBeenCalledWith('user-1', ['USER', 'ADMIN']));
    expect(await screen.findByText('Roles actualizados para reader.')).toBeInTheDocument();
  });

  it('when deactivating an account, expect confirmation and updated state', async () => {
    updateUserStatus.mockResolvedValue({ ...USERS[0], active: false });
    render(<UserManagementPanel />);
    await screen.findByText('reader');

    fireEvent.click(screen.getByRole('button', { name: 'Desactivar' }));

    expect(window.confirm).toHaveBeenCalledWith('¿Quieres desactivar la cuenta de reader?');
    await waitFor(() => expect(updateUserStatus).toHaveBeenCalledWith('user-1', false));
    expect(await screen.findByText('Inactiva')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Activar' })).toBeInTheDocument();
  });

  it('when loading fails, expect an error with retry action', async () => {
    getUsersPage.mockRejectedValueOnce(new Error('Servicio no disponible'));
    render(<UserManagementPanel />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Servicio no disponible');
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('reader')).toBeInTheDocument();
  });

  it('when another page is selected, expect page index requested', async () => {
    getUsersPage.mockResolvedValueOnce({ ...FIRST_PAGE, totalPages: 2, totalElements: 21 }).mockResolvedValueOnce({
      content: [{ ...USERS[0], id: 'user-2', nickname: 'collector' }],
      number: 1,
      totalPages: 2,
      totalElements: 21,
    });
    render(<UserManagementPanel />);
    await screen.findByText('reader');

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));

    expect(await screen.findByText('collector')).toBeInTheDocument();
    expect(getUsersPage).toHaveBeenLastCalledWith(1, 20);
  });
});
