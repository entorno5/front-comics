import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SearchBar from '../../components/SearchBar/SearchBar';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

const renderSearchBar = (initialEntries = ['/']) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <SearchBar />
    </MemoryRouter>
  );

describe('SearchBar', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('when mounted, expect toggle button visible and input hidden', () => {
    renderSearchBar();
    expect(screen.getByRole('button', { name: /buscar cómics/i })).toBeInTheDocument();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it('when toggle clicked, expect search input to appear', () => {
    renderSearchBar();
    fireEvent.click(screen.getByRole('button', { name: /buscar cómics/i }));
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('when toggle clicked twice, expect input to close', () => {
    renderSearchBar();
    fireEvent.click(screen.getByRole('button', { name: /buscar cómics/i }));
    fireEvent.click(screen.getByRole('button', { name: /cerrar búsqueda/i }));
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it('when Escape pressed on input, expect input to close', () => {
    renderSearchBar();
    fireEvent.click(screen.getByRole('button', { name: /buscar cómics/i }));
    const input = screen.getByRole('searchbox');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it('when submitted with term, expect navigate to /published/comics with q param', () => {
    renderSearchBar();
    fireEvent.click(screen.getByRole('button', { name: /buscar cómics/i }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Spider' } });
    fireEvent.submit(screen.getByRole('search'));
    expect(mockNavigate).toHaveBeenCalledWith('/published/comics?q=Spider');
  });

  it('when submitted with spaces only, expect navigate to /published/comics without q', () => {
    renderSearchBar();
    fireEvent.click(screen.getByRole('button', { name: /buscar cómics/i }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '   ' } });
    fireEvent.submit(screen.getByRole('search'));
    expect(mockNavigate).toHaveBeenCalledWith('/published/comics');
  });

  it('when submitted empty, expect navigate to /published/comics without q param', () => {
    renderSearchBar();
    fireEvent.click(screen.getByRole('button', { name: /buscar cómics/i }));
    fireEvent.submit(screen.getByRole('search'));
    expect(mockNavigate).toHaveBeenCalledWith('/published/comics');
  });

  it('when URL has q param, expect input pre-filled after opening', () => {
    renderSearchBar(['/catalog?q=Batman']);
    fireEvent.click(screen.getByRole('button', { name: /buscar cómics/i }));
    expect(screen.getByRole('searchbox')).toHaveValue('Batman');
  });
});
