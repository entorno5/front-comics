import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Home from '../../pages/Home';

// Backend shape: UserComicResponseDTO
const RAW_COMICS = [
  { comic: { id: '1', title: 'Spider-Man', number: 1, publisher: 'Marvel', price: 3.99, description: 'Desc' }, units: 1 },
  { comic: { id: '2', title: 'Batman',     number: 1, publisher: 'DC',     price: 3.99, description: 'Desc' }, units: 2 },
  { comic: { id: '3', title: 'X-Men',      number: 1, publisher: 'Marvel', price: 3.99, description: 'Desc' }, units: 1 },
];

// Backend shape: UserCollectionResponseDTO[]
const RAW_COLLECTIONS = [
  { id: 'uc-1', collection: { id: 'col-1', name: 'Batman', publisher: 'DC', issueCount: 4 }, wantToComplete: true, addedAt: '2024-01-01' },
];

function mockFetchOk(rawComics = RAW_COMICS, isMock = false, collections = RAW_COLLECTIONS) {
  globalThis.fetch = vi.fn().mockImplementation((url) => {
    if (url.includes('/my/collections')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(collections),
      });
    }
    // /my/comics
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({
        content: rawComics,
        totalElements: rawComics.length,
        mock: isMock,
      }),
    });
  });
}

function mockFetchError() {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: false,
    status: 500,
    statusText: 'Internal Server Error',
  });
}

const withRouter = (ui) => <MemoryRouter initialEntries={['/']}>{ui}</MemoryRouter>;

describe('Home', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('when loading, expect loading indicator visible', () => {
    globalThis.fetch = vi.fn(() => new Promise(() => {})); // never resolves
    render(withRouter(<Home />));
    expect(screen.getByText(/…\scómics|… cómics/)).toBeInTheDocument();
  });

  it('when API returns comics, expect count displayed', async () => {
    mockFetchOk(RAW_COMICS);
    render(withRouter(<Home />));
    await waitFor(() => expect(screen.getByText('3 cómics')).toBeInTheDocument());
  });

  it('when API returns comics, expect slider rendered with comic titles', async () => {
    mockFetchOk(RAW_COMICS);
    render(withRouter(<Home />));
    await waitFor(() => expect(screen.getByText('Spider-Man')).toBeInTheDocument());
    expect(screen.getByText('Batman')).toBeInTheDocument();
    expect(screen.getByText('X-Men')).toBeInTheDocument();
  });

  it('when API fails, expect error label displayed', async () => {
    mockFetchError();
    render(withRouter(<Home />));
    await waitFor(() => expect(screen.getByText('— cómics')).toBeInTheDocument());
  });

  it('when API returns empty array, expect slider not rendered', async () => {
    mockFetchOk([]);
    render(withRouter(<Home />));
    await waitFor(() => expect(screen.getByText('0 cómics')).toBeInTheDocument());
    expect(screen.queryByRole('heading', { name: 'Mis cómics' })).not.toBeInTheDocument();
  });

  it('when API returns empty array, expect message linking to published comics', async () => {
    mockFetchOk([]);
    render(withRouter(<Home />));
    const message = await screen.findByText(/Aún no tienes cómics/);
    expect(within(message).getByRole('link', { name: 'Cómics publicados' }))
      .toHaveAttribute('href', '/published/comics');
  });

  it('when rendered, expect comics, collections and users fetched', async () => {
    mockFetchOk(RAW_COMICS);
    render(withRouter(<Home />));
    await waitFor(() => screen.getByText('3 cómics'));
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(fetch.mock.calls.some(([url]) => url.includes('/my/comics'))).toBe(true);
    expect(fetch.mock.calls.some(([url]) => url.includes('/my/collections'))).toBe(true);
    expect(fetch.mock.calls.some(([url]) => url.includes('/api/v1/users/count'))).toBe(true);
  });

  it('when rendered, expect nav wordmark visible', () => {
    globalThis.fetch = vi.fn(() => new Promise(() => {}));
    render(withRouter(<Home />));
    expect(screen.getByRole('link', { name: 'v Comics DB' })).toBeInTheDocument();
  });

  it('when mode is mock, expect MockBanner visible', async () => {
    mockFetchOk(RAW_COMICS, true);
    render(withRouter(<Home />));
    await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument());
    expect(screen.getByText(/datos de prueba/)).toBeInTheDocument();
  });

  it('when mode is default, expect MockBanner not rendered', async () => {
    mockFetchOk(RAW_COMICS, false);
    render(withRouter(<Home />));
    await waitFor(() => screen.getByText('3 cómics'));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
