(() => {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  const readPick = () => {
    try {
      return localStorage.getItem('theme');
    } catch {
      return null;
    }
  };

  const savePick = (theme) => {
    try {
      localStorage.setItem('theme', theme);
    } catch {
      return;
    }
  };

  const showTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('.theme-switch')?.setAttribute('aria-checked', String(theme === 'dark'));
  };

  const showPickOrSystem = () => showTheme(readPick() ?? (systemDark.matches ? 'dark' : 'light'));

  showPickOrSystem();
  systemDark.addEventListener('change', showPickOrSystem);
  document.addEventListener('DOMContentLoaded', () => {
    showPickOrSystem();
    document.querySelector('.theme-switch')?.addEventListener('click', () => {
      const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      savePick(theme);
      showTheme(theme);
    });
  });
})();
