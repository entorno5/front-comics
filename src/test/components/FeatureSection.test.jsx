import { render, screen } from '@testing-library/react';
import FeatureSection from '../../components/FeatureSection/FeatureSection';

describe('FeatureSection', () => {
  it('renders the title', () => {
    render(<FeatureSection title="Añade cómics" description="Descripción de ejemplo" />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Añade cómics');
  });

  it('renders the description', () => {
    render(<FeatureSection title="Añade cómics" description="Sin perder tiempo" />);
    expect(screen.getByText('Sin perder tiempo')).toBeInTheDocument();
  });

  it('renders without reverse by default', () => {
    const { container } = render(
      <FeatureSection title="Título" description="Desc" />
    );
    const section = container.querySelector('section');
    expect(section.className).not.toMatch(/reverse/);
  });

  it('adds reverse modifier when prop is true', () => {
    const { container } = render(
      <FeatureSection title="Título" description="Desc" reverse={true} />
    );
    const section = container.querySelector('section');
    expect(section.className).toMatch(/reverse/);
  });
});
