import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import IssueRow from '../../components/IssueRow/IssueRow';
import { DEFAULT_COMIC_IMAGE } from '../../utils/comicImage';

const DEFAULT_PROPS = {
  id: 'comic-1',
  number: 1,
  title: 'Batman',
  publishedDate: '2019-01-01',
  price: 3.99,
};

function renderRow(props = {}) {
  return render(
    <MemoryRouter>
      <IssueRow {...DEFAULT_PROPS} {...props} />
    </MemoryRouter>
  );
}

describe('IssueRow', () => {
  it('when imageUrl is missing, expect default placeholder image', () => {
    renderRow();
    expect(screen.getByRole('img')).toHaveAttribute('src', DEFAULT_COMIC_IMAGE);
  });

  it('when imageUrl is present, expect that image rendered', () => {
    renderRow({ imageUrl: 'https://example.com/cover.jpg' });
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/cover.jpg');
  });

  it('when rendered, expect number, title, date and price visible', () => {
    renderRow();
    expect(screen.getByText(/#001/)).toBeInTheDocument();
    expect(screen.getByText(/Batman/)).toBeInTheDocument();
    expect(screen.getByText(/2019/)).toBeInTheDocument();
    expect(screen.getByText(/3,99/)).toBeInTheDocument();
  });

  it('when rendered, expect link to comic detail page', () => {
    renderRow();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/comics/comic-1');
  });

  it('when owned is true, expect checkbox checked', () => {
    renderRow({ owned: true });
    expect(screen.getByRole('checkbox', { name: 'Lo tengo' })).toBeChecked();
  });

  it('when owned is false or missing, expect checkbox unchecked', () => {
    renderRow({ owned: false });
    expect(screen.getByRole('checkbox', { name: 'Lo tengo' })).not.toBeChecked();
  });

  it('when checkbox is clicked, expect onToggleOwned called', () => {
    const onToggle = vi.fn();
    renderRow({ owned: false, onToggleOwned: onToggle });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Lo tengo' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('when checkbox is clicked without handler, expect no crash', () => {
    renderRow();
    expect(() => fireEvent.click(screen.getByRole('checkbox', { name: 'Lo tengo' }))).not.toThrow();
  });
});
