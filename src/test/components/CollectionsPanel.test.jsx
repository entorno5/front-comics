import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CollectionsPanel from '../../components/admin/CollectionsPanel';
import {
  getCollectionsPage,
  createCollection,
} from '../../services/collectionService';

vi.mock('../../services/collectionService', () => ({
  getCollectionsPage: vi.fn(),
  createCollection: vi.fn(),
  updateCollection: vi.fn(),
  deleteCollection: vi.fn(),
}));

const COLLECTIONS = [
  { id: 'col-1', name: 'Batman', publisher: 'DC', issueCount: 4, ongoingCollection: true, wantToComplete: true },
];

const PAGE = { content: COLLECTIONS, totalElements: 1, totalPages: 1 };

describe('CollectionsPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCollectionsPage.mockResolvedValue(PAGE);
  });

  it('when loaded, expect collections table visible', async () => {
    render(<CollectionsPanel />);
    expect(await screen.findByText('Batman')).toBeInTheDocument();
    expect(screen.getByText('DC')).toBeInTheDocument();
  });

  it('when submitting empty form, expect validation error and no API call', async () => {
    render(<CollectionsPanel />);
    await screen.findByText('Batman');

    fireEvent.click(screen.getByRole('button', { name: '+ Nueva colección' }));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Nombre y editorial son obligatorios.')).toBeInTheDocument();
    expect(createCollection).not.toHaveBeenCalled();
  });

  it('when API returns duplicate error, expect message visible in form', async () => {
    createCollection.mockRejectedValue(new Error("Collection with name 'Batman' already exists"));
    render(<CollectionsPanel />);
    await screen.findByText('Batman');

    fireEvent.click(screen.getByRole('button', { name: '+ Nueva colección' }));
    fireEvent.change(screen.getByLabelText('Nombre *'), { target: { value: 'Batman' } });
    fireEvent.change(screen.getByLabelText('Editorial *'), { target: { value: 'DC' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText(/already exists/)).toBeInTheDocument();
  });

  it('when valid form is submitted, expect createCollection called and list reloaded', async () => {
    createCollection.mockResolvedValue({ id: 'col-2', name: 'Saga' });
    render(<CollectionsPanel />);
    await screen.findByText('Batman');

    fireEvent.click(screen.getByRole('button', { name: '+ Nueva colección' }));
    fireEvent.change(screen.getByLabelText('Nombre *'), { target: { value: 'Saga' } });
    fireEvent.change(screen.getByLabelText('Editorial *'), { target: { value: 'Image' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(createCollection).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Saga', publisher: 'Image' })
    ));
    // recarga: la primera página se pide al montar y de nuevo tras guardar
    await waitFor(() => expect(getCollectionsPage).toHaveBeenCalledTimes(2));
  });
});
