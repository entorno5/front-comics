import { render, screen } from '@testing-library/react';
import Footer from '../../components/Footer/Footer';

describe('Footer', () => {
  it('renders footer element', () => {
    render(<Footer />);
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('renders vcomics DB text', () => {
    render(<Footer />);
    expect(screen.getByText(/vcomics DB/i)).toBeInTheDocument();
  });

  it('renders current year', () => {
    render(<Footer />);
    const year = new Date().getFullYear().toString();
    expect(screen.getByText(new RegExp(year))).toBeInTheDocument();
  });
});
