import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Collections from '../../pages/Collections';
import { getCollections } from '../../services/collectionService';
import { getMyCollections } from '../../services/myCollectionService';

vi.mock('../../services/collectionService', () => ({
  getCollections: vi.fn(),
}));

vi.mock('../../services/myCollectionService', () => ({
  getMyCollections: vi.fn(),
  addMyCollection: vi.fn(),
  updateMyCollection: vi.fn(),
  deleteMyCollection: vi.fn(),
}));

vi.mock('../../components/PageNav/PageNav', () => ({
  default: ({ active }) => <nav data-testid="page-nav" data-active={active} />,
}));

const CATALOG_COLLECTION = {
  id: 'col-1', name: 'Batman', publisher: 'DC', issueCount: 4, ongoingCollection: true,
};

function renderPage(published = false) {
  return render(
    <MemoryRouter>
      <Collections published={published} />
    </MemoryRouter>
  );
}

describe('Collections page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCollections.mockResolvedValue([CATALOG_COLLECTION]);
    getMyCollections.mockResolvedValue([CATALOG_COLLECTION]);
  });

  it('when variant is "mis colecciones", expect own title and "collections" nav active', async () => {
    renderPage(false);
    expect(await screen.findByText('Mis colecciones')).toBeInTheDocument();
    expect(screen.getByTestId('page-nav')).toHaveAttribute('data-active', 'collections');
  });

  it('when variant is "mis colecciones", expect getMyCollections called', async () => {
    renderPage(false);
    await screen.findByText('Mis colecciones');
    expect(getMyCollections).toHaveBeenCalled();
  });

  it('when variant is "publicadas", expect published title and published-collections nav active', async () => {
    renderPage(true);
    expect(await screen.findByText('Colecciones publicadas')).toBeInTheDocument();
    expect(screen.getByTestId('page-nav')).toHaveAttribute('data-active', 'published-collections');
  });

  it('when variant is "publicadas", expect getCollections called (not getMyCollections)', async () => {
    renderPage(true);
    await screen.findByText('Colecciones publicadas');
    expect(getCollections).toHaveBeenCalled();
    expect(getMyCollections).not.toHaveBeenCalled();
  });

  it('when "mis" variant is empty, expect message linking to published comics', async () => {
    getMyCollections.mockResolvedValue([]);
    renderPage(false);
    expect(await screen.findByText(/Aún no tienes colecciones/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cómics publicados' })).toHaveAttribute(
      'href',
      '/published/comics'
    );
  });

  it('when collections load, expect grid with cards', async () => {
    renderPage(false);
    expect(await screen.findByText('Batman')).toBeInTheDocument();
    expect(screen.getByTestId('collections-grid')).toBeInTheDocument();
  });
});
