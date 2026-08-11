import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CollectionCard from '../../components/CollectionCard/CollectionCard';

const DEFAULT_PROPS = {
  id: 'col-1',
  name: 'Batman',
  publisher: 'DC',
  issueCount: 4,
};

function renderCard(props = {}) {
  return render(
    <MemoryRouter>
      <CollectionCard {...DEFAULT_PROPS} {...props} />
    </MemoryRouter>
  );
}

describe('CollectionCard', () => {
  it('when rendered, expect collection name visible', () => {
    renderCard();
    expect(screen.getByText('Batman')).toBeInTheDocument();
  });

  it('when rendered, expect publisher visible', () => {
    renderCard();
    expect(screen.getByText('DC')).toBeInTheDocument();
  });

  it('when rendered, expect issue count visible', () => {
    renderCard();
    expect(screen.getByText('4 núms.')).toBeInTheDocument();
  });

  it('when rendered, expect name links to collection detail', () => {
    renderCard();
    expect(screen.getByRole('link', { name: 'Batman' })).toHaveAttribute('href', '/collections/col-1');
  });

  it('when ongoingCollection is true, expect "En curso" badge visible', () => {
    renderCard({ ongoingCollection: true });
    expect(screen.getByText('● En curso')).toBeInTheDocument();
  });

  it('when ongoingCollection is false, expect no "En curso" badge', () => {
    renderCard({ ongoingCollection: false });
    expect(screen.queryByText('● En curso')).not.toBeInTheDocument();
  });
});
