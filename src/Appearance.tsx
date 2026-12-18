import { useState } from 'react';

type Theme = 'forest' | 'navy';
type Mode = 'light' | 'dark';

function applyPreference(name: 'theme' | 'mode', value: Theme | Mode) {
  document.documentElement.dataset[name] = value;
  try {
    localStorage.setItem(`java-systems-${name}`, value);
  } catch {
    // The preference still applies to the current page.
  }
}

export function Appearance() {
  const [theme, setTheme] = useState<Theme>(document.documentElement.dataset.theme === 'forest' ? 'forest' : 'navy');
  const [mode, setMode] = useState<Mode>(document.documentElement.dataset.mode === 'dark' ? 'dark' : 'light');
  function toggleTheme() {
    const nextTheme = theme === 'navy' ? 'forest' : 'navy';
    setTheme(nextTheme);
    applyPreference('theme', nextTheme);
  }

  function toggleMode() {
    const nextMode = mode === 'light' ? 'dark' : 'light';
    setMode(nextMode);
    applyPreference('mode', nextMode);
  }

  return (
    <div className="appearance">
      <button
        type="button"
        aria-label="Forest theme"
        aria-pressed={theme === 'forest'}
        title={theme === 'navy' ? 'Switch to Forest theme' : 'Switch to Navy theme'}
        onClick={toggleTheme}
      >
        <span className="theme-swatch" data-color={theme} aria-hidden="true" />
      </button>
      <button
        className="mode-switch"
        type="button"
        aria-label="Dark mode"
        aria-pressed={mode === 'dark'}
        title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={toggleMode}
      >
        <span className="mode-emoji mode-sun" aria-hidden="true">☀️</span>
        <span className="mode-emoji mode-moon" aria-hidden="true">🌙</span>
      </button>
    </div>
  );
}
