import { renderHook, act } from '@testing-library/react';
import { useDarkMode } from '../../hooks/useDarkMode';

describe('useDarkMode', () => {
  it('defaults to light mode when no saved pref and prefers-color-scheme is false', () => {
    const { result } = renderHook(() => useDarkMode());
    const [dark] = result.current;
    expect(dark).toBe(false);
  });

  it('reads saved "dark" from localStorage', () => {
    localStorage.setItem('vcomics-theme', 'dark');
    const { result } = renderHook(() => useDarkMode());
    expect(result.current[0]).toBe(true);
  });

  it('reads saved "light" from localStorage', () => {
    localStorage.setItem('vcomics-theme', 'light');
    const { result } = renderHook(() => useDarkMode());
    expect(result.current[0]).toBe(false);
  });

  it('sets data-theme attribute when toggling', () => {
    const { result } = renderHook(() => useDarkMode());
    act(() => {
      result.current[1](true);
    });
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    act(() => {
      result.current[1](false);
    });
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('persists to localStorage when toggling', () => {
    const { result } = renderHook(() => useDarkMode());
    act(() => {
      result.current[1](true);
    });
    expect(localStorage.getItem('vcomics-theme')).toBe('dark');
    act(() => {
      result.current[1](false);
    });
    expect(localStorage.getItem('vcomics-theme')).toBe('light');
  });
});
