import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ComicDetail from '../../pages/ComicDetail';
import { getComic } from '../../services/comicService';
import { addMyComic, deleteMyComic, getMyComic, updateMyComic } from '../../services/myComicService';
import { DEFAULT_COMIC_IMAGE } from '../../utils/comicImage';

vi.mock('../../services/comicService', () => ({
  getComic: vi.fn(),
}));

vi.mock('../../services/myComicService', () => ({
  addMyComic: vi.fn(),
  deleteMyComic: vi.fn(),
  updateMyComic: vi.fn(),
  getMyComic: vi.fn(),
}));

vi.mock('../../components/PageNav/PageNav', () => ({
  default: () => <nav data-testid="page-nav" />,
}));

const COMIC = {
  id: 'comic-1',
  title: 'Batman',
  collectionName: 'Batman',
  number: 2,
  publisher: 'DC',
  price: 3.99,
  description: 'The Joker escapes Arkham Asylum.',
  publishedDate: '2019-04-01',
  imageUrl: null,
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/comics/comic-1']}>
      <Routes>
        <Route path="/comics/:id" element={<ComicDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('ComicDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getMyComic.mockResolvedValue(null);
  });

  it('when comic loads, expect full details rendered', async () => {
    getComic.mockResolvedValue(COMIC);
    renderPage();

    expect(await screen.findByText('Batman', { selector: 'h1' })).toBeInTheDocument();
    expect(screen.getByText('#002')).toBeInTheDocument();
    expect(screen.getByText('DC')).toBeInTheDocument();
    expect(screen.getByText('The Joker escapes Arkham Asylum.')).toBeInTheDocument();
    expect(screen.getByText(/3,99/)).toBeInTheDocument();
    expect(getComic).toHaveBeenCalledWith('comic-1');
  });

  it('when comic has no imageUrl, expect placeholder image', async () => {
    getComic.mockResolvedValue(COMIC);
    renderPage();

    expect(await screen.findByRole('img')).toHaveAttribute('src', DEFAULT_COMIC_IMAGE);
  });

  it('when comic has imageUrl, expect that image rendered', async () => {
    getComic.mockResolvedValue({ ...COMIC, imageUrl: 'https://example.com/cover.jpg' });
    renderPage();

    expect(await screen.findByRole('img')).toHaveAttribute('src', 'https://example.com/cover.jpg');
  });

  it('when comic loads, expect "Añadir a mi colección" button visible', async () => {
    getComic.mockResolvedValue(COMIC);
    renderPage();

    expect(await screen.findByRole('button', { name: /añadir a mi colección/i })).toBeInTheDocument();
  });

  it('when "Añadir" is clicked, expect addMyComic called and "Quitar" button appears', async () => {
    getComic.mockResolvedValue(COMIC);
    addMyComic.mockResolvedValue({});
    renderPage();

    const addBtn = await screen.findByRole('button', { name: /añadir a mi colección/i });
    fireEvent.click(addBtn);

    expect(addMyComic).toHaveBeenCalledWith('comic-1');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /quitar de mi colección/i })).toBeInTheDocument()
    );
  });

  it('when "Quitar" is clicked after adding, expect deleteMyComic called', async () => {
    getComic.mockResolvedValue(COMIC);
    addMyComic.mockResolvedValue({});
    deleteMyComic.mockResolvedValue(undefined);
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: /añadir a mi colección/i }));
    await waitFor(() => screen.getByRole('button', { name: /quitar de mi colección/i }));
    fireEvent.click(screen.getByRole('button', { name: /quitar de mi colección/i }));

    expect(deleteMyComic).toHaveBeenCalledWith('comic-1');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /añadir a mi colección/i })).toBeInTheDocument()
    );
  });

  it('when a comic is in my collection, expect tracking details to be editable and saved', async () => {
    getComic.mockResolvedValue(COMIC);
    getMyComic.mockResolvedValue({
      units: 2,
      readingStatus: 'PENDING',
      readDate: null,
      format: 'Tapa blanda',
      condition: 'GOOD',
      notes: 'Primera edición',
    });
    updateMyComic.mockResolvedValue({
      readingStatus: 'READ',
      readDate: '2024-06-15',
      format: 'Tapa dura',
      condition: 'EXCELLENT',
      notes: 'Leído en vacaciones',
    });
    renderPage();

    fireEvent.change(await screen.findByLabelText('Estado de lectura'), { target: { value: 'READ' } });
    fireEvent.change(screen.getByLabelText('Fecha de lectura'), { target: { value: '2024-06-15' } });
    fireEvent.change(screen.getByLabelText('Formato'), { target: { value: 'Tapa dura' } });
    fireEvent.change(screen.getByLabelText('Estado de conservación'), { target: { value: 'EXCELLENT' } });
    fireEvent.change(screen.getByLabelText('Notas personales'), { target: { value: 'Leído en vacaciones' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar seguimiento' }));

    await waitFor(() => expect(updateMyComic).toHaveBeenCalledWith('comic-1', {
      units: 2,
      readingStatus: 'READ',
      readDate: '2024-06-15',
      format: 'Tapa dura',
      condition: 'EXCELLENT',
      notes: 'Leído en vacaciones',
    }));
    expect(await screen.findByRole('status')).toHaveTextContent('Seguimiento guardado');
  });

  it('when changing units, expect the update request to keep its partial payload', async () => {
    getComic.mockResolvedValue(COMIC);
    getMyComic.mockResolvedValue({ units: 2 });
    updateMyComic.mockResolvedValue({});
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: '2 ud. — editar' }));
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar', exact: true }));

    await waitFor(() => expect(updateMyComic).toHaveBeenCalledWith('comic-1', { units: 5 }));
  });

  it('when marking a comic as pending, expect the reading date to be cleared', async () => {
    getComic.mockResolvedValue(COMIC);
    getMyComic.mockResolvedValue({
      units: 1,
      readingStatus: 'READ',
      readDate: '2024-06-15',
    });
    updateMyComic.mockResolvedValue({});
    renderPage();

    fireEvent.change(await screen.findByLabelText('Estado de lectura'), { target: { value: 'PENDING' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar seguimiento' }));

    await waitFor(() => expect(updateMyComic).toHaveBeenCalledWith('comic-1', expect.objectContaining({
      readingStatus: 'PENDING',
      readDate: null,
    })));
  });

  it('when loading fails, expect error message', async () => {
    getComic.mockRejectedValue(new Error('Error 404: Not Found'));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Error 404');
  });
});
