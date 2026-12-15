// Her sayfada çalışır: ders listesinde tamamlanan dersleri işaretler, mobil menüyü açıp kapatır.
import { solvedIds } from './progress';

export function markNav(solved: Set<string> = new Set(solvedIds())) {
  for (const a of document.querySelectorAll<HTMLElement>('[data-ex-ids]')) {
    const ids = a.dataset.exIds!.split(',').filter(Boolean);
    a.classList.toggle('is-done', ids.length > 0 && ids.every((i) => solved.has(i)));
  }
}

markNav();

const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
const nav = document.getElementById('lesson-nav');
if (toggle && nav) {
  const set = (open: boolean) => {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => set(!document.body.classList.contains('nav-open')));
  document.querySelector('[data-nav-close]')?.addEventListener('click', () => set(false));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
}
