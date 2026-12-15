// Ders sayfasının tarayıcı tarafı: editörler, sorgu çalıştırma, cevap kontrolü, şema paneli.
import { EditorView, basicSetup } from 'codemirror';
import { keymap, placeholder } from '@codemirror/view';
import { Compartment, Prec } from '@codemirror/state';
import { sql, SQLite } from '@codemirror/lang-sql';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import type { Database } from 'sql.js';
import { loadDatabase, readSchema, runQuery, sampleNote, type ResultSet, type TableInfo } from './engine';
import { compareResults, type CheckOutcome } from './check';
import { explainError } from './errors';
import { getDraft, hintIds, isSolved, markHint, markSolved, saveDraft, solvedIds } from './progress';
import { fill, type UIKey } from '../i18n/ui';
import { markNav } from './nav';

const MAX_ROWS = 200;

// Editör renkleri CSS değişkenlerinden gelir; böylece açık/koyu tema geçişinde editör de kendiliğinden değişir.
const editorTheme = EditorView.theme({
  '&': { color: 'var(--ink)', backgroundColor: 'var(--card)' },
  '.cm-content': { caretColor: 'var(--ink)' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--ink)' },
  '.cm-gutters': { backgroundColor: 'var(--code)', color: 'var(--faint)', borderRight: '1px solid var(--line)' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--active-line)' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
    { backgroundColor: 'var(--sel) !important' },
  '.cm-placeholder': { color: 'var(--faint)' },
  '&.cm-focused .cm-matchingBracket': { backgroundColor: 'var(--acc-bg)', outline: '1px solid var(--acc-line)' },
  '.cm-tooltip': { backgroundColor: 'var(--card)', color: 'var(--ink)', border: '1px solid var(--line-strong)', borderRadius: '8px' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'var(--acc)', color: 'var(--acc-ink)' },
  '.cm-completionDetail': { color: 'var(--faint)' },
});
const editorHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.operatorKeyword], color: 'var(--kw)', fontWeight: '700' },
    { tag: [tags.string, tags.special(tags.string)], color: 'var(--str)' },
    { tag: [tags.number, tags.bool, tags.null], color: 'var(--num)' },
    { tag: tags.comment, color: 'var(--faint)', fontStyle: 'italic' },
    { tag: [tags.typeName, tags.standard(tags.name)], color: 'var(--num)' },
  ]),
);

const root = document.querySelector<HTMLElement>('[data-lesson]');
if (root) init(root);

function init(root: HTMLElement) {
  const lang = root.dataset.lang!;
  const strings = JSON.parse(document.getElementById('ui-strings')!.textContent!) as Record<UIKey, string>;
  const t = (k: UIKey, vars: Record<string, string | number> = {}) => fill(strings[k], vars);

  const dbReady = loadDatabase(root.dataset.db!);
  const sqlLang = new Compartment();
  const editors: EditorView[] = [];

  function makeEditor(host: HTMLElement, doc: string, onRun: () => void, onChange?: (s: string) => void) {
    host.replaceChildren(); // sunucuda basılan düz metin yedeğini kaldır
    const view = new EditorView({
      parent: host,
      doc,
      extensions: [
        Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => (onRun(), true) }])),
        basicSetup,
        editorTheme,
        editorHighlight,
        sqlLang.of(sql({ dialect: SQLite, upperCaseKeywords: true })),
        placeholder(t('exercise.placeholder')),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ 'aria-label': 'SQL', spellcheck: 'false', autocapitalize: 'off' }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged && onChange) onChange(u.state.doc.toString());
        }),
      ],
    });
    editors.push(view);
    return view;
  }

  // ---- Sonuç tablosu ve hata kutusu -------------------------------------
  function renderResult(out: HTMLElement, res: ResultSet | null) {
    out.replaceChildren();
    out.classList.remove('is-error');
    if (!res) {
      out.append(el('p', 'out-note', t('result.noresult')));
      return;
    }
    const meta = el('p', 'out-meta', t('result.rows', { n: res.rows.length }));
    out.append(meta);
    if (res.rows.length === 0) {
      out.append(el('p', 'out-note', t('result.empty')));
    }
    const wrap = el('div', 'table-wrap');
    wrap.tabIndex = 0;
    const table = el('table', 'result');
    const thead = table.createTHead().insertRow();
    for (const c of res.columns) thead.append(el('th', '', c));
    const tbody = table.createTBody();
    for (const r of res.rows.slice(0, MAX_ROWS)) {
      const tr = tbody.insertRow();
      for (const v of r) {
        const td = tr.insertCell();
        if (v === null) {
          td.textContent = 'NULL';
          td.className = 'null';
        } else {
          td.textContent = String(v);
          if (typeof v === 'number') td.className = 'num';
        }
      }
    }
    wrap.append(table);
    out.append(wrap);
    if (res.rows.length > MAX_ROWS) out.append(el('p', 'out-note', t('result.truncated', { shown: MAX_ROWS, n: res.rows.length })));
  }

  function renderError(out: HTMLElement, err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const fe = explainError(msg);
    out.replaceChildren();
    out.classList.add('is-error');
    out.append(el('p', 'err-title', t('err.title')));
    out.append(el('p', 'err-text', t(fe.key, { x: fe.x ?? '' })));
    const raw = el('p', 'err-raw');
    raw.append(el('span', '', `${t('err.raw')}: `), el('code', '', msg));
    out.append(raw);
  }

  async function execInto(out: HTMLElement, query: string): Promise<ResultSet | null | undefined> {
    let db: Database;
    try {
      db = await dbReady;
    } catch {
      out.replaceChildren(el('p', 'err-text', t('db.loadError')));
      out.classList.add('is-error');
      return undefined;
    }
    try {
      const res = runQuery(db, query);
      renderResult(out, res);
      return res;
    } catch (e) {
      renderError(out, e);
      return undefined;
    }
  }

  // ---- Örnek sorgular ----------------------------------------------------
  for (const box of root.querySelectorAll<HTMLElement>('[data-runner]')) {
    const initial = box.dataset.sql!.trim();
    const out = box.querySelector<HTMLElement>('[data-output]')!;
    const run = () => execInto(out, view.state.doc.toString());
    const view = makeEditor(box.querySelector<HTMLElement>('[data-editor]')!, initial, run);
    box.querySelector('[data-run]')!.addEventListener('click', run);
    box.querySelector('[data-reset]')?.addEventListener('click', () => {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: initial } });
      view.focus();
    });
  }

  // ---- Alıştırmalar -------------------------------------------------------
  for (const ex of root.querySelectorAll<HTMLElement>('[data-exercise]')) {
    const id = ex.dataset.id!;
    const ordered = ex.dataset.ordered === 'true';
    const solution = ex.dataset.solution!;
    const out = ex.querySelector<HTMLElement>('[data-output]')!;
    const feedback = ex.querySelector<HTMLElement>('[data-feedback]')!;

    const setSolved = () => {
      ex.classList.add('is-solved');
      updateProgress();
    };
    if (isSolved(id)) setSolved();

    const check = async () => {
      const query = view.state.doc.toString();
      feedback.className = 'feedback';
      feedback.textContent = '';
      if (!query.trim()) {
        out.replaceChildren();
        showFeedback('bad', t('check.empty'));
        return;
      }
      const got = await execInto(out, query);
      if (got === undefined) return; // hata kutusu zaten gösterildi
      const db = await dbReady;
      const want = runQuery(db, solution)!;
      const outcome = compareResults(got, want, ordered);
      if (outcome.ok) {
        markSolved(id);
        setSolved();
        showFeedback('good', t('check.correct'));
      } else {
        showFeedback('bad', outcomeText(outcome));
      }
    };

    const showFeedback = (kind: 'good' | 'bad', text: string) => {
      feedback.className = `feedback is-${kind}`;
      feedback.textContent = text;
    };

    const view = makeEditor(
      ex.querySelector<HTMLElement>('[data-editor]')!,
      getDraft(lang, id) ?? ex.dataset.starter ?? '',
      check,
      (s) => saveDraft(lang, id, s),
    );
    ex.querySelector('[data-check]')!.addEventListener('click', check);

    // İpucunun açıldığını kaydet: ders sonu özetinde dürüstçe gösterilir.
    const hint = ex.querySelector<HTMLDetailsElement>('details.hint');
    hint?.addEventListener('toggle', () => {
      if (hint.open) {
        markHint(id);
        updateProgress();
      }
    });

    const solBtn = ex.querySelector<HTMLButtonElement>('[data-show-solution]')!;
    const solBox = ex.querySelector<HTMLElement>('[data-solution-box]')!;
    solBtn.addEventListener('click', () => {
      const open = solBox.hidden;
      solBox.hidden = !open;
      solBtn.setAttribute('aria-expanded', String(open));
      solBtn.textContent = open ? t('exercise.hideSolution') : t('exercise.showSolution');
    });
  }

  function outcomeText(o: Exclude<CheckOutcome, { ok: true }>): string {
    switch (o.reason) {
      case 'noTable':
        return t('check.noTable');
      case 'colCount':
        return t('check.colCount', { got: o.got, want: o.want });
      case 'rowCount':
        return t('check.rowCount', { got: o.got, want: o.want });
      case 'values':
        return t('check.values');
      case 'order':
        return t('check.order');
    }
  }

  // ---- İlerleme (sayfa ve ders listesi) ------------------------------------
  function updateProgress() {
    const solved = new Set(solvedIds());
    const exIds = [...root.querySelectorAll<HTMLElement>('[data-exercise]')].map((e) => e.dataset.id!);
    const counter = document.querySelector<HTMLElement>('[data-progress]');
    if (counter && exIds.length)
      counter.textContent = t('progress.done', { done: exIds.filter((i) => solved.has(i)).length, total: exIds.length });
    markNav(solved);

    // Başlık altındaki alıştırma adımları
    for (const a of document.querySelectorAll<HTMLElement>('[data-step]')) a.classList.toggle('is-solved', solved.has(a.dataset.step!));

    // Ders sonu özeti: yalnızca olgular (çözülen sayısı, ipucu açılan sayısı)
    const recap = document.querySelector<HTMLElement>('[data-recap]');
    if (recap && exIds.length) {
      const nSolved = exIds.filter((i) => solved.has(i)).length;
      const hints = new Set(hintIds());
      const done = nSolved === exIds.length;
      recap.classList.toggle('is-done', done);
      recap.querySelector('[data-recap-title]')!.textContent = done ? recap.dataset.titleDone! : recap.dataset.title!;
      recap.querySelector('[data-recap-solved]')!.textContent = `${nSolved}/${exIds.length}`;
      recap.querySelector('[data-recap-hints]')!.textContent = String(exIds.filter((i) => hints.has(i)).length);
    }
  }
  updateProgress();

  // ---- Şema paneli ve örnek veri uyarısı -----------------------------------
  dbReady.then(
    (db) => {
      const tables = readSchema(db);
      renderSchema(tables);
      const schemaMap = Object.fromEntries(tables.map((tb) => [tb.name, tb.columns.map((c) => c.name)]));
      for (const v of editors)
        v.dispatch({ effects: sqlLang.reconfigure(sql({ dialect: SQLite, upperCaseKeywords: true, schema: schemaMap })) });
      const note = sampleNote(db);
      const banner = document.querySelector<HTMLElement>('[data-sample-banner]');
      if (note && banner) {
        banner.querySelector('[data-sample-text]')!.textContent = note;
        banner.hidden = false;
      }
    },
    () => {
      const s = document.querySelector<HTMLElement>('[data-schema-body]');
      if (s) s.textContent = t('db.loadError');
    },
  );

  function renderSchema(tables: TableInfo[]) {
    const body = document.querySelector<HTMLElement>('[data-schema-body]');
    if (!body) return;
    body.replaceChildren();
    for (const tb of tables) {
      const block = el('div', 'schema-table');
      const head = el('p', 'schema-name');
      head.append(el('code', '', tb.name), el('span', 'schema-count', `${tb.rowCount} ${t('schema.rows')}`));
      block.append(head);
      const ul = el('ul', 'schema-cols');
      for (const c of tb.columns) {
        const li = el('li');
        li.append(el('code', '', c.name), el('span', 'schema-type', c.type.toLowerCase()));
        ul.append(li);
      }
      block.append(ul);
      body.append(block);
    }
  }
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
