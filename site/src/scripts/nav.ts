// Her sayfada çalışır: ders listesinde ve haritada ilerlemeyi işaretler, mobil menüyü ve tema düğmesini yönetir.
import { solvedIds } from './progress';

export interface LessonState {
  el: HTMLElement | SVGElement;
  total: number;
  solved: number;
  done: boolean;
}

/** data-ex-ids taşıyan her öğeye durum sınıfı (is-done / is-started) ve yüzde (--p) verir. */
export function markNav(solved: Set<string> = new Set(solvedIds())): LessonState[] {
  const states: LessonState[] = [];
  for (const a of document.querySelectorAll<HTMLElement | SVGElement>('[data-ex-ids]')) {
    const ids = a.dataset.exIds!.split(',').filter(Boolean);
    const n = ids.filter((i) => solved.has(i)).length;
    const done = ids.length > 0 && n === ids.length;
    const pct = ids.length ? Math.round((n / ids.length) * 100) : 0;
    a.classList.toggle('is-done', done);
    a.classList.toggle('is-started', n > 0 && !done);
    a.querySelector<HTMLElement>('.nav-num')?.style.setProperty('--p', String(pct));
    const ring = a.querySelector<SVGCircleElement>('.ring');
    if (ring) {
      const c = 2 * Math.PI * Number(ring.getAttribute('r'));
      ring.style.strokeDasharray = `${(c * pct) / 100} ${c}`;
    }
    states.push({ el: a, total: ids.length, solved: n, done });
  }

  // Kurs geneli: aynı ders hem menüde hem haritada olabilir, o yüzden href'e göre say.
  const box = document.querySelector<HTMLElement>('[data-course-progress]');
  if (box) {
    const seen = new Map<string, boolean>();
    for (const s of states) {
      const href = s.el.getAttribute('href') ?? '';
      if (!seen.has(href)) seen.set(href, s.done);
    }
    const doneCount = [...seen.values()].filter(Boolean).length;
    const total = Number(box.dataset.total) || seen.size;
    box.querySelector('[data-course-text]')!.textContent = box.dataset
      .template!.replace('{done}', String(doneCount))
      .replace('{total}', String(total));
    box.querySelector<HTMLElement>('[data-course-meter]')!.style.width = `${total ? (doneCount / total) * 100 : 0}%`;
  }
  return states;
}

markNav();

// ---- Mobil menü ------------------------------------------------------------
const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
const nav = document.getElementById('lesson-nav');
if (toggle && nav) {
  const set = (open: boolean) => {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => set(!document.body.classList.contains('nav-open')));
  document.querySelector('[data-nav-close]')?.addEventListener('click', () => set(false));
  document.querySelector('.nav-scrim')?.addEventListener('click', () => set(false));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
}

// ---- Tema ------------------------------------------------------------------
// İlk ayar Base.astro'daki satır içi betikte yapılır; burada yalnızca düğme ve sistem değişikliği.
const THEME_KEY = 'slsql:theme';
const themeBtn = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const root = document.documentElement;

function applyTheme(theme: 'light' | 'dark') {
  root.dataset.theme = theme;
  if (themeBtn) {
    const label = theme === 'dark' ? themeBtn.dataset.labelLight! : themeBtn.dataset.labelDark!;
    themeBtn.setAttribute('aria-label', label);
    themeBtn.title = label;
  }
}
applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');

themeBtn?.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* gizli sekme: tercih yalnızca bu sayfada geçerli */
  }
});

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    /* yok say */
  }
  if (!saved) applyTheme(e.matches ? 'dark' : 'light');
});
