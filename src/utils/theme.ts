export function enableDarkMode(): void {
  const root = document.documentElement;
  root.classList.add('dark');
  try {
    localStorage.setItem('theme', 'dark');
  } catch {}
}

export function disableDarkMode(): void {
  const root = document.documentElement;
  root.classList.remove('dark');
  try {
    localStorage.setItem('theme', 'light');
  } catch {}
}

export function toggleDarkMode(): void {
  const root = document.documentElement;
  const isDark = root.classList.contains('dark');
  if (isDark) {
    disableDarkMode();
  } else {
    enableDarkMode();
  }
}

export function initTheme(): void {
  const root = document.documentElement;
  let pref = 'light';
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') pref = saved;
  } catch {}
  if (pref === 'dark') {
    root.classList.add('dark');
    return;
  }
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.matches) root.classList.add('dark');
}