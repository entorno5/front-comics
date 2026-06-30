import { render, screen } from '@testing-library/react';
import StatsBar from '../../components/StatsBar/StatsBar';

const STATS = [
  { value: '12', label: 'cómics en catálogo' },
  { value: '3+', label: 'editoriales' },
  { value: '1', label: 'coleccionista' },
];

describe('StatsBar', () => {
  it('renders all stat values', () => {
    render(<StatsBar stats={STATS} />);
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('3+')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('renders all stat labels', () => {
    render(<StatsBar stats={STATS} />);
    expect(screen.getByText('cómics en catálogo')).toBeInTheDocument();
    expect(screen.getByText('editoriales')).toBeInTheDocument();
    expect(screen.getByText('coleccionista')).toBeInTheDocument();
  });

  it('renders loading placeholder', () => {
    render(<StatsBar stats={[{ value: '…', label: 'cómics en catálogo' }]} />);
    expect(screen.getByText('…')).toBeInTheDocument();
  });

  it('renders error placeholder', () => {
    render(<StatsBar stats={[{ value: '—', label: 'cómics en catálogo' }]} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
