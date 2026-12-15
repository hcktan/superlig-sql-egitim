// Ana sayfa: haritada biten pas çizgilerini, sıradaki dersi ve "Devam et" düğmesini ayarlar.
import { markNav } from './nav';

const home = document.querySelector<HTMLElement>('[data-home]');
if (home) {
  const states = markNav();
  const nodes = states.filter((s) => s.el.classList.contains('map-node'));
  const doneNums = new Set(nodes.filter((s) => s.done).map((s) => s.el.dataset.num));

  for (const seg of home.querySelectorAll<SVGLineElement>('[data-seg-from]')) {
    seg.classList.toggle('is-done', doneNums.has(seg.dataset.segFrom));
  }

  // Sıradaki ders: bitmemiş ilk ders. Hiç ilerleme yoksa düğme "Derse başla" olarak kalır.
  const anyProgress = nodes.some((s) => s.solved > 0);
  const next = nodes.find((s) => !s.done);
  if (next) {
    next.el.classList.add('is-next');
    const num = next.el.dataset.num!;
    const href = next.el.getAttribute('href')!;
    const btn = home.querySelector<HTMLAnchorElement>('[data-continue-btn]');
    if (btn && anyProgress) {
      btn.href = href;
      btn.textContent = `${home.dataset.continue!.replace('{n}', num)} →`;
    }
    const text = home.querySelector<HTMLElement>('[data-next-text]');
    if (text) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = next.el.dataset.title!;
      const count = next.total ? ` · ${next.solved}/${next.total}` : '';
      text.replaceChildren(`${home.dataset.nextLabel}: `, a, count);
    }
  }
}
