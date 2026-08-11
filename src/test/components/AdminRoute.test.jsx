import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AdminRoute from '../../components/AdminRoute/AdminRoute';
import { useAuth } from '../../context/AuthContext';

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

function renderAt(path = '/admin') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<div>Login page</div>} />
        <Route path="/" element={<div>Home page</div>} />
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<div>Admin page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe('AdminRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('when user is admin, expect admin page rendered', () => {
    useAuth.mockReturnValue({ isAuthenticated: true, isAdmin: true });
    renderAt();
    expect(screen.getByText('Admin page')).toBeInTheDocument();
  });

  it('when user is authenticated but not admin, expect redirect to home', () => {
    useAuth.mockReturnValue({ isAuthenticated: true, isAdmin: false });
    renderAt();
    expect(screen.getByText('Home page')).toBeInTheDocument();
    expect(screen.queryByText('Admin page')).not.toBeInTheDocument();
  });

  it('when user is not authenticated, expect redirect to login', () => {
    useAuth.mockReturnValue({ isAuthenticated: false, isAdmin: false });
    renderAt();
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });
});
