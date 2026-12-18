import { useEffect, useRef, useState } from 'react';

const themes = [
  { value: 'forest', label: 'Forest' },
  { value: 'navy', label: 'Navy' },
] as const;

type Theme = typeof themes[number]['value'];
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
  const picker = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const themeLabel = theme === 'navy' ? 'Navy' : 'Forest';

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      const details = picker.current;
      if (details?.open && !event.composedPath().includes(details)) details.open = false;
    }

    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  function closePicker() {
    if (picker.current) picker.current.open = false;
    trigger.current?.focus();
  }

  function changeMode(value: Mode) {
    setMode(value);
    applyPreference('mode', value);
  }

  return (
    <div className="appearance">
      <details
        className="theme-picker"
        ref={picker}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
            event.currentTarget.open = false;
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && event.currentTarget.open) {
            event.preventDefault();
            closePicker();
          }
        }}
      >
        <summary ref={trigger} aria-label={`Theme, ${themeLabel}`} title={`Theme · ${themeLabel}`}>
          <span className="theme-swatch" data-color={theme} aria-hidden="true" />
          <span className="theme-chevron" aria-hidden="true" />
        </summary>
        <div className="theme-options" role="group" aria-label="Themes">
          {themes.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={theme === value}
              onClick={() => {
                setTheme(value);
                applyPreference('theme', value);
                closePicker();
              }}
            >
              <span className="theme-swatch" data-color={value} aria-hidden="true" />
            </button>
          ))}
        </div>
      </details>
      <div className="mode-switch" role="group" aria-label="Color mode">
        <button type="button" aria-label="Light mode" title="Light mode" aria-pressed={mode === 'light'} onClick={() => changeMode('light')}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" />
          </svg>
        </button>
        <button type="button" aria-label="Dark mode" title="Dark mode" aria-pressed={mode === 'dark'} onClick={() => changeMode('dark')}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
