import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PageNav from '../../components/PageNav/PageNav';
import { useAuth } from '../../context/AuthContext';

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/useDarkMode', () => ({
  useDarkMode: () => [false, vi.fn()],
}));

vi.mock('../../components/SearchBar/SearchBar', () => ({
  default: () => <div data-testid="search-bar-stub" />,
}));

function renderNav(active = 'collections') {
  return render(
    <MemoryRouter>
      <PageNav active={active} />
    </MemoryRouter>
  );
}

describe('PageNav', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('when rendered, expect main section links visible', () => {
    useAuth.mockReturnValue({ user: { nickname: 'reader' }, logout: vi.fn(), isAdmin: false });
    renderNav();
    expect(screen.getByRole('link', { name: 'Mis cómics' })).toHaveAttribute('href', '/catalog');
    expect(screen.getByRole('link', { name: 'Mis colecciones' })).toHaveAttribute('href', '/collections');
    expect(screen.getByRole('link', { name: 'Cómics publicados' })).toHaveAttribute('href', '/published/comics');
    expect(screen.getByRole('link', { name: 'Colecciones publicadas' })).toHaveAttribute('href', '/published/collections');
  });

  it('when user is not admin, expect no "Gestión" link', () => {
    useAuth.mockReturnValue({ user: { nickname: 'reader' }, logout: vi.fn(), isAdmin: false });
    renderNav();
    expect(screen.queryByRole('link', { name: 'Gestión' })).not.toBeInTheDocument();
  });

  it('when user is admin, expect "Gestión" link pointing to /admin', () => {
    useAuth.mockReturnValue({ user: { nickname: 'admin' }, logout: vi.fn(), isAdmin: true });
    renderNav();
    expect(screen.getByRole('link', { name: 'Gestión' })).toHaveAttribute('href', '/admin');
  });
});
