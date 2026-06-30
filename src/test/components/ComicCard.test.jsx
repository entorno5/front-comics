import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ComicCard from '../../components/ComicCard/ComicCard';

const DEFAULT_PROPS = {
  title: 'The Amazing Spider-Man',
  number: 1,
  publisher: 'Marvel',
  price: 3.99,
  description: 'Peter Parker swings into action.',
};

describe('ComicCard', () => {
  it('when rendered with all props, expect title visible', () => {
    render(<ComicCard {...DEFAULT_PROPS} />);
    expect(screen.getByText('The Amazing Spider-Man')).toBeInTheDocument();
  });

  it('when rendered, expect number badge visible', () => {
    render(<ComicCard {...DEFAULT_PROPS} />);
    expect(screen.getByText('#1')).toBeInTheDocument();
  });

  it('when rendered, expect publisher visible', () => {
    render(<ComicCard {...DEFAULT_PROPS} />);
    expect(screen.getByText('Marvel')).toBeInTheDocument();
  });

  it('when rendered, expect description visible', () => {
    render(<ComicCard {...DEFAULT_PROPS} />);
    expect(screen.getByText('Peter Parker swings into action.')).toBeInTheDocument();
  });

  it('when rendered, expect price formatted in euros', () => {
    render(<ComicCard {...DEFAULT_PROPS} />);
    expect(screen.getByText(/3,99\s*€|€\s*3,99/)).toBeInTheDocument();
  });

  it('when description is undefined, expect no description element rendered', () => {
    render(<ComicCard {...DEFAULT_PROPS} description={undefined} />);
    expect(screen.queryByRole('paragraph')).not.toBeInTheDocument();
  });

  it('when number is high, expect badge shows correct number', () => {
    render(<ComicCard {...DEFAULT_PROPS} number={42} />);
    expect(screen.getByText('#42')).toBeInTheDocument();
  });
});
