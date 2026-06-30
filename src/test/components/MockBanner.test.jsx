import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MockBanner from '../../components/MockBanner/MockBanner';

describe('MockBanner', () => {
  it('when rendered, expect DEMO label visible', () => {
    render(<MockBanner />);
    expect(screen.getByText(/DEMO/i)).toBeInTheDocument();
  });

  it('when rendered, expect datos de prueba text visible', () => {
    render(<MockBanner />);
    expect(screen.getByText(/datos de prueba/i)).toBeInTheDocument();
  });

  it('when rendered, expect role="status" for accessibility', () => {
    render(<MockBanner />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
