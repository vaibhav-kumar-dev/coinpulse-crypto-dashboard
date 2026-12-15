type Mode = 'light' | 'dark';

const KEY = 'coinpulse:theme';

function readSaved(): Mode | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

class ThemeStore {
  #media = window.matchMedia('(prefers-color-scheme: dark)');
  #userSet = readSaved() !== null;
  mode = $state<Mode>(readSaved() ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  constructor() {
    this.#apply();
    this.#media.addEventListener('change', (e) => {
      if (this.#userSet) return;
      this.mode = e.matches ? 'dark' : 'light';
      this.#apply();
    });
  }

  get isDark(): boolean {
    return this.mode === 'dark';
  }

  toggle(): void {
    this.mode = this.mode === 'dark' ? 'light' : 'dark';
    this.#userSet = true;
    try {
      localStorage.setItem(KEY, this.mode);
    } catch {
      /* ignore */
    }
    this.#apply();
  }

  #apply(): void {
    const root = document.documentElement;
    root.classList.toggle('dark', this.mode === 'dark');
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', this.mode === 'dark' ? '#040605' : '#f1efe6'));
  }
}

export const theme = new ThemeStore();
