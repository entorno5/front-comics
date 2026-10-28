import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Catalog from '../../pages/Catalog';
import * as catalogHook from '../../hooks/useCatalog';
import * as darkModeHook from '../../hooks/useDarkMode';

// Stub SearchBar para no necesitar router con navigate en estos tests
vi.mock('../../components/SearchBar/SearchBar', () => ({
  default: () => <div data-testid="search-bar-stub" />,
}));

// Default stub: empty catalog, idle state
const defaultHook = {
  comics: [],
  totalElements: null,
  loading: false,
  error: null,
  hasMore: true,
  sentinelRef: { current: null },
  retry: vi.fn(),
};

const withRouter = (ui, path = '/catalog') =>
  <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>;

describe('Catalog', () => {
  beforeEach(() => {
    vi.spyOn(darkModeHook, 'useDarkMode').mockReturnValue([false, vi.fn()]);
    vi.spyOn(catalogHook, 'useCatalog').mockReturnValue(defaultHook);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('when loading, expect spinner to be visible', () => {
    vi.spyOn(catalogHook, 'useCatalog').mockReturnValue({ ...defaultHook, loading: true });

    render(withRouter(<Catalog />));

    expect(screen.getByRole('status', { name: /cargando/i })).toBeInTheDocument();
    expect(screen.queryByTestId('comics-grid')).not.toBeInTheDocument();
  });

  it('when comics loaded, expect grid with comic cards', () => {
    const comics = [
      { id: '1', title: 'Spider-Man', number: 1, publisher: 'Marvel', price: 3.99, description: '' },
      { id: '2', title: 'Batman',     number: 1, publisher: 'DC',     price: 3.99, description: '' },
    ];
    vi.spyOn(catalogHook, 'useCatalog').mockReturnValue({
      ...defaultHook, comics, totalElements: 42, loading: false,
    });

    render(withRouter(<Catalog />));

    expect(screen.getByTestId('comics-grid')).toBeInTheDocument();
    expect(screen.getByText('Spider-Man')).toBeInTheDocument();
    expect(screen.getByText('Batman')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('when error, expect error message and retry button', () => {
    const retry = vi.fn();
    vi.spyOn(catalogHook, 'useCatalog').mockReturnValue({
      ...defaultHook, error: 'Error 503', loading: false, retry,
    });

    render(withRouter(<Catalog />));

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/Error 503/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it('when hasMore is false and not loading, expect end message', () => {
    const comics = [{ id: '1', title: 'X', number: 1, publisher: 'Marvel', price: 3.99 }];
    vi.spyOn(catalogHook, 'useCatalog').mockReturnValue({
      ...defaultHook, comics, totalElements: 1, loading: false, hasMore: false,
    });

    render(withRouter(<Catalog />));

    expect(screen.getByText(/final de tus cómics/i)).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('when not loading and no error, expect no spinner', () => {
    render(withRouter(<Catalog />));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('when URL has q param, expect useCatalog called with matching filter', () => {
    render(withRouter(<Catalog />, '/catalog?q=batman'));
    expect(catalogHook.useCatalog).toHaveBeenCalledWith(
      expect.objectContaining({ q: 'batman' }),
      expect.any(Function)
    );
  });

  it('when no results and filter active, expect empty message with term', () => {
    vi.spyOn(catalogHook, 'useCatalog').mockReturnValue({
      ...defaultHook, comics: [], totalElements: 0, loading: false,
    });

    render(withRouter(<Catalog />, '/catalog?q=xmen'));

    // El mensaje cubre tanto «no encontrado» como el término buscado
    expect(screen.getByText(/no se encontraron c.mics para/i)).toBeInTheDocument();
  });

  it('when no results and no filter, expect no empty message', () => {
    vi.spyOn(catalogHook, 'useCatalog').mockReturnValue({
      ...defaultHook, comics: [], totalElements: 0, loading: false,
    });

    render(withRouter(<Catalog />));

    expect(screen.queryByText(/no se encontraron/i)).not.toBeInTheDocument();
  });

  it('when viewing my comics, expect collection transfer button opens a modal', () => {
    render(withRouter(<Catalog />));

    const heading = screen.getByRole('heading', { name: 'Mis cómics' });
    const trigger = screen.getByRole('button', { name: 'Importar y exportar' });
    expect(heading.closest('section')).toContainElement(trigger);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(trigger);

    expect(screen.getByRole('dialog', { name: 'Importar y exportar' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Importar y exportar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descargar copia JSON' })).toBeInTheDocument();
  });

  it('when viewing published comics, expect personal collection transfer controls hidden', () => {
    render(withRouter(<Catalog published />));

    expect(screen.queryByRole('button', { name: 'Importar y exportar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Importar y exportar' })).not.toBeInTheDocument();
  });
});
