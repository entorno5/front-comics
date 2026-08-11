import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HeroSection from '../../components/HeroSection/HeroSection';

function renderHero(comicLabel = '42 cómics') {
  return render(
    <MemoryRouter>
      <HeroSection comicLabel={comicLabel} />
    </MemoryRouter>
  );
}

describe('HeroSection', () => {
  it('renders the main headline', () => {
    renderHero();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('renders the comicLabel in the visual', () => {
    renderHero('42 cómics');
    expect(screen.getByText('42 cómics')).toBeInTheDocument();
  });

  it('renders loading state label', () => {
    renderHero('… cómics');
    expect(screen.getByText('… cómics')).toBeInTheDocument();
  });

  it('renders error state label', () => {
    renderHero('— cómics');
    expect(screen.getByText('— cómics')).toBeInTheDocument();
  });

  it('renders tag text', () => {
    renderHero();
    expect(screen.getByText(/coleccionistas/i)).toBeInTheDocument();
  });

  it('renders "Ver mis cómics" link', () => {
    renderHero();
    expect(screen.getByRole('link', { name: /Ver mis cómics/i })).toBeInTheDocument();
  });

  it('renders "Cómo funciona" button', () => {
    renderHero();
    expect(screen.getByRole('button', { name: /cómo funciona/i })).toBeInTheDocument();
  });
});
