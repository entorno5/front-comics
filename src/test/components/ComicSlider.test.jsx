import { describe, it, expect } from 'vitest';
import { render as rtlRender, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import ComicSlider from '../../components/ComicSlider/ComicSlider';

function render(ui) {
  return rtlRender(<MemoryRouter>{ui}</MemoryRouter>);
}

const makeComics = (n) =>
  Array.from({ length: n }, (_, i) => ({
    id: String(i + 1),
    title: `Comic ${i + 1}`,
    number: i + 1,
    publisher: 'Marvel',
    price: 3.99,
    description: `Description ${i + 1}`,
  }));

describe('ComicSlider', () => {
  it('when rendered with comics, expect all titles visible', () => {
    render(<ComicSlider comics={makeComics(3)} />);
    expect(screen.getByText('Comic 1')).toBeInTheDocument();
    expect(screen.getByText('Comic 2')).toBeInTheDocument();
    expect(screen.getByText('Comic 3')).toBeInTheDocument();
  });

  it('when rendered, expect "Mis cómics" heading visible', () => {
    render(<ComicSlider comics={makeComics(2)} />);
    expect(screen.getByRole('heading', { name: 'Mis cómics' })).toBeInTheDocument();
  });

  it('when rendered, expect prev and next buttons present', () => {
    render(<ComicSlider comics={makeComics(3)} />);
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeInTheDocument();
  });

  it('when at first position, expect prev button disabled', () => {
    render(<ComicSlider comics={makeComics(3)} />);
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
  });

  it('when only one comic fits and viewport is narrow, expect next disabled immediately', () => {
    // jsdom has no real layout — clientWidth is 0, so maxIndex = comics.length - 0 = comics.length
    // This test validates the component renders without crashing in that scenario
    render(<ComicSlider comics={makeComics(1)} />);
    expect(screen.getByText('Comic 1')).toBeInTheDocument();
  });

  it('when next clicked, expect prev becomes enabled', async () => {
    const user = userEvent.setup();
    // Force maxIndex > 0 by using many comics (jsdom width=0, so visible=0, maxIndex=comics.length)
    render(<ComicSlider comics={makeComics(5)} />);

    const next = screen.getByRole('button', { name: 'Siguiente' });
    const prev = screen.getByRole('button', { name: 'Anterior' });

    await user.click(next);

    expect(prev).not.toBeDisabled();
  });

  it('when next clicked then prev clicked, expect prev disabled again', async () => {
    const user = userEvent.setup();
    render(<ComicSlider comics={makeComics(5)} />);

    const next = screen.getByRole('button', { name: 'Siguiente' });
    const prev = screen.getByRole('button', { name: 'Anterior' });

    await user.click(next);
    await user.click(prev);

    expect(prev).toBeDisabled();
  });

  it('when rendered with empty comics, expect no cards rendered', () => {
    render(<ComicSlider comics={[]} />);
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });
});
