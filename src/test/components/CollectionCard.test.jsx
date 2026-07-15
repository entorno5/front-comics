import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import CollectionCard from '../../components/CollectionCard/CollectionCard';

const DEFAULT_PROPS = {
  name: 'Batman',
  publisher: 'DC',
  issueCount: 4,
};

describe('CollectionCard', () => {
  it('when rendered, expect collection name visible', () => {
    render(<CollectionCard {...DEFAULT_PROPS} />);
    expect(screen.getByText('Batman')).toBeInTheDocument();
  });

  it('when rendered, expect publisher visible', () => {
    render(<CollectionCard {...DEFAULT_PROPS} />);
    expect(screen.getByText('DC')).toBeInTheDocument();
  });

  it('when rendered, expect issue count visible', () => {
    render(<CollectionCard {...DEFAULT_PROPS} />);
    expect(screen.getByText('4 núms.')).toBeInTheDocument();
  });

  it('when ongoingCollection is true, expect "En curso" badge visible', () => {
    render(<CollectionCard {...DEFAULT_PROPS} ongoingCollection={true} />);
    expect(screen.getByText('● En curso')).toBeInTheDocument();
  });

  it('when wantToComplete is true, expect "Por completar" badge visible', () => {
    render(<CollectionCard {...DEFAULT_PROPS} wantToComplete={true} />);
    expect(screen.getByText('★ Por completar')).toBeInTheDocument();
  });

  it('when both flags are true, expect both badges visible', () => {
    render(<CollectionCard {...DEFAULT_PROPS} ongoingCollection={true} wantToComplete={true} />);
    expect(screen.getByText('● En curso')).toBeInTheDocument();
    expect(screen.getByText('★ Por completar')).toBeInTheDocument();
  });

  it('when both flags are false, expect no badges', () => {
    render(<CollectionCard {...DEFAULT_PROPS} ongoingCollection={false} wantToComplete={false} />);
    expect(screen.queryByText('● En curso')).not.toBeInTheDocument();
    expect(screen.queryByText('★ Por completar')).not.toBeInTheDocument();
  });

  it('when flags are undefined, expect no badges', () => {
    render(<CollectionCard {...DEFAULT_PROPS} />);
    expect(screen.queryByText('● En curso')).not.toBeInTheDocument();
    expect(screen.queryByText('★ Por completar')).not.toBeInTheDocument();
  });
});
