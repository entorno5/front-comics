import { useEffect, useState } from 'react';

export function useDarkMode() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('vcomics-theme');
    if (saved) return saved === 'dark';
    return true; // dark mode by default
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('vcomics-theme', dark ? 'dark' : 'light');
  }, [dark]);

  return [dark, setDark];
}
