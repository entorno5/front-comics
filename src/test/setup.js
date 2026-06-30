import '@testing-library/jest-dom';

// Mock matchMedia (not implemented in happy-dom)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }),
});

afterEach(() => {
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
});
