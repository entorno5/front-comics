import { render, screen } from '@testing-library/react';
import HeroSection from '../../components/HeroSection/HeroSection';

describe('HeroSection', () => {
  it('renders the main headline', () => {
    render(<HeroSection comicLabel="42 cómics" />);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('renders the comicLabel in the visual', () => {
    render(<HeroSection comicLabel="42 cómics" />);
    expect(screen.getByText('42 cómics')).toBeInTheDocument();
  });

  it('renders loading state label', () => {
    render(<HeroSection comicLabel="… cómics" />);
    expect(screen.getByText('… cómics')).toBeInTheDocument();
  });

  it('renders error state label', () => {
    render(<HeroSection comicLabel="— cómics" />);
    expect(screen.getByText('— cómics')).toBeInTheDocument();
  });

  it('renders tag text', () => {
    render(<HeroSection comicLabel="0 cómics" />);
    expect(screen.getByText(/coleccionistas/i)).toBeInTheDocument();
  });

  it('renders CTA buttons', () => {
    render(<HeroSection comicLabel="0 cómics" />);
    expect(screen.getByRole('button', { name: /Ver catálogo/i })).toBeInTheDocument();
  });
});
