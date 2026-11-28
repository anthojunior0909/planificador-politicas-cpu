import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'color-scheme';
const listeners = new Set();

function getSystemScheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredScheme() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : null;
  } catch {
    return null;
  }
}

function getResolvedTheme() {
  const stored = getStoredScheme();
  return stored ?? getSystemScheme();
}

function syncDocument(storedScheme) {
  if (typeof document === 'undefined') return;
  const metaContent = storedScheme ?? 'light dark';
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', metaContent);
  }
  const effective = storedScheme ?? getSystemScheme();
  document.documentElement.classList.toggle('dark', effective === 'dark');
}

function emitChange() {
  syncDocument(getStoredScheme());
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);

  if (typeof window === 'undefined') {
    return () => listeners.delete(listener);
  }

  const mql = window.matchMedia?.('(prefers-color-scheme: dark)');
  const onMediaChange = () => emitChange();
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      emitChange();
    }
  };

  mql?.addEventListener?.('change', onMediaChange);
  window.addEventListener('storage', onStorage);

  return () => {
    listeners.delete(listener);
    mql?.removeEventListener?.('change', onMediaChange);
    window.removeEventListener('storage', onStorage);
  };
}

export function toggleTheme() {
  const currentRendered = getResolvedTheme();
  const target = currentRendered === 'dark' ? 'light' : 'dark';
  const systemScheme = getSystemScheme();

  try {
    if (target === systemScheme) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, target);
    }
  } catch {
    // Even if storage is unavailable, still apply to the document
  }

  syncDocument(target === systemScheme ? null : target);
  listeners.forEach((listener) => listener());
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getResolvedTheme, () => 'light');
  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
  };
}
