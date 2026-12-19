import {
  element, entryUrl, link, loadCatalogue, localize, localized, onLanguageChange,
} from './library.js';

const status = document.querySelector('#reader-status');
const content = document.querySelector('#reader-content');
const repository = 'https://github.com/zijianl256-coder/zijianl256-coder.github.io';

function noteTitle(entry) {
  document.body.dataset.titleZh = entry.title.zh + ' | Tzuchien';
  document.body.dataset.titleEn = entry.title.en + ' | Tzuchien';
  document.title = localized(entry.title) + ' | Tzuchien';

  const header = element('header', 'intro reader-intro');
  header.append(
    localize(element('h1'), entry.title.zh, entry.title.en),
    localize(element('p', 'lead'), entry.description.zh, entry.description.en),
  );
  content.append(header);
}

function chapterList(chapters, makeUrl, branchId = '') {
  const list = element('ul');
  for (const [index, chapter] of chapters.entries()) {
    const row = element('li');
    const title = chapter.target !== null ? link(makeUrl(chapter.target), chapter.title) : element('span');
    if (chapter.target === null) title.textContent = chapter.title;
    row.append(title);
    if (chapter.children?.length) {
      const childId = branchId && `${branchId}-${index}`;
      const children = chapterList(chapter.children, makeUrl, childId);
      if (childId) {
        const header = element('div', 'book-outline-row');
        const toggle = element('button', 'book-outline-toggle');
        title.id = `${childId}-title`;
        children.id = childId;
        children.hidden = true;
        toggle.type = 'button';
        toggle.setAttribute('aria-labelledby', title.id);
        toggle.setAttribute('aria-controls', childId);
        toggle.setAttribute('aria-expanded', 'false');
        toggle.addEventListener('click', () => {
          children.hidden = !children.hidden;
          toggle.setAttribute('aria-expanded', String(!children.hidden));
        });
        header.append(title, toggle);
        row.append(header);
      }
      row.append(children);
    }
    list.append(row);
  }
  return list;
}

function addRelated(entry, entries) {
  const related = (entry.related ?? []).map((id) => entries.find((item) => item.id === id)).filter(Boolean);
  if (!related.length) return;

  const section = element('section', 'library-section related-notes');
  section.append(localize(element('h2'), '相关笔记', 'Related notes'));
  const list = element('ul');
  for (const note of related) {
    const row = element('li');
    row.append(localize(link(entryUrl(note.id, note.reader), ''), note.title.zh, note.title.en));
    list.append(row);
  }
  section.append(list);
  content.append(section);
}

function revealFragment() {
  if (!location.hash) return;
  try {
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  } catch {
    // An invalid URL escape has no corresponding section.
  }
}

async function rememberReadingPosition(id, article, stylesheetReady) {
  const key = `notes-reading-position:${id}`;
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(key));
  } catch {
    // Reading still works if storage is disabled or the previous value is invalid.
  }

  const headings = [...article.querySelectorAll('h2[id], h3[id]')];
  const limit = (fraction) => Math.min(1, Math.max(0, fraction));
  function measure() {
    const y = Math.max(0, window.scrollY);
    const inset = headings.length ? parseFloat(getComputedStyle(headings[0]).scrollMarginTop) || 0 : 0;
    const stops = [{ id: '', top: 0 }, ...headings.map((heading) => ({
      id: heading.id,
      top: Math.max(0, heading.getBoundingClientRect().top + y - inset),
    }))];
    const end = Math.max(stops.at(-1).top + 1, article.getBoundingClientRect().bottom + y - inset);
    return { stops, end, y };
  }

  const canResume = !location.hash && Number.isFinite(saved?.progress) && saved.progress > 0;
  if (location.hash || canResume) {
    await stylesheetReady;
    await document.fonts.ready;
  }
  if (canResume && !location.hash && window.scrollY === 0) {
    const { stops, end } = measure();
    const index = stops.findIndex((stop) => stop.id === saved.section);
    if (index >= 0 && Number.isFinite(saved.fraction)) {
      const from = stops[index].top;
      const to = stops[index + 1]?.top ?? end;
      window.scrollTo(0, from + (to - from) * limit(saved.fraction));
    } else {
      window.scrollTo(0, end * limit(saved.progress));
    }
  }

  let timer = 0;
  let lastSavedY = window.scrollY;
  function save() {
    clearTimeout(timer);
    timer = 0;
    if (window.scrollY === lastSavedY) return;
    const { stops, end, y } = measure();
    const index = stops.findLastIndex((stop) => stop.top <= y);
    const from = stops[index].top;
    const to = stops[index + 1]?.top ?? end;
    try {
      localStorage.setItem(key, JSON.stringify({
        section: stops[index].id,
        fraction: limit((y - from) / Math.max(1, to - from)),
        progress: limit(y / end),
      }));
    } catch {
      // Storage availability does not affect the document.
    }
    lastSavedY = y;
  }

  addEventListener('scroll', () => { if (!timer) timer = setTimeout(save, 350); }, { passive: true });
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
}

function mountOutline(headings, article) {
  const aside = element('aside', 'note-outline');
  const details = element('details');
  const wideScreen = matchMedia('(min-width: 761px)');
  const fitOutline = () => { details.open = wideScreen.matches; };
  fitOutline();
  wideScreen.addEventListener('change', fitOutline);

  const summary = element('summary');
  const currentTitle = element('span', 'outline-current');
  currentTitle.setAttribute('aria-hidden', 'true');
  summary.append(localize(element('span'), '本页目录', 'On this page'), currentTitle);

  const outline = element('nav', 'outline-links');
  const byTarget = new Map();
  const groups = [];
  for (const heading of headings) {
    const parent = groups.at(-1);
    if (heading.level === 3 && parent?.level === 2) parent.children.push(heading);
    else groups.push({ ...heading, children: [] });
    byTarget.set(heading.target, article.querySelector('#' + CSS.escape(heading.target)));
  }
  const chapterNav = element('nav', 'article-chapters');
  const chapterTitle = localize(element('p', 'chapter-title'), '笔记章节', 'Chapters');
  const fragmentUrl = (id) => '#' + encodeURIComponent(id);
  const chapterListElement = chapterList(groups.map(({ title, target }) => ({ title, target })), fragmentUrl);
  chapterNav.append(chapterTitle, chapterListElement);

  const setLabels = () => {
    outline.setAttribute('aria-label', localized({ zh: '本页章节', en: 'Sections on this page' }));
    chapterNav.setAttribute('aria-label', localized({ zh: '笔记章节', en: 'Chapters' }));
  };
  setLabels();
  onLanguageChange(setLabels);
  const outlineList = chapterList(groups, fragmentUrl);
  outline.append(outlineList);
  details.append(summary, outline);
  aside.append(details);

  const chapterLinks = chapterListElement.querySelectorAll('a');
  const outlineRows = [...outlineList.children];
  const sections = outlineRows.flatMap((row, groupIndex) => [...row.querySelectorAll('a')].map((anchor) => ({
    anchor,
    groupIndex,
    heading: byTarget.get(decodeURIComponent(anchor.hash.slice(1))),
  })));
  let active = null;
  let activeGroup = -1;
  let frame = 0;
  function updateCurrent() {
    frame = 0;
    const threshold = wideScreen.matches ? 74 : 96;
    const selected = sections.findLast(({ heading }) => heading.getBoundingClientRect().top <= threshold);
    if (active === selected) return;
    active?.anchor.removeAttribute('aria-current');
    selected?.anchor.setAttribute('aria-current', 'location');
    const groupIndex = selected?.groupIndex ?? 0;
    if (activeGroup !== groupIndex) {
      outlineRows[activeGroup]?.classList.remove('outline-current-group');
      chapterLinks[activeGroup]?.removeAttribute('aria-current');
      outlineRows[groupIndex].classList.add('outline-current-group');
      chapterLinks[groupIndex].setAttribute('aria-current', 'location');
      activeGroup = groupIndex;
    }
    currentTitle.textContent = selected?.anchor.textContent ?? '';
    if (selected && wideScreen.matches && details.open) {
      const item = selected.anchor.getBoundingClientRect();
      const viewport = details.getBoundingClientRect();
      if (item.bottom > viewport.bottom) details.scrollTop += item.bottom - viewport.bottom;
      else if (item.top < viewport.top) details.scrollTop += item.top - viewport.top;
    }
    active = selected;
  }
  const refresh = () => { if (!frame) frame = requestAnimationFrame(updateCurrent); };
  addEventListener('scroll', refresh, { passive: true });
  addEventListener('resize', refresh);
  refresh();

  const jumpToHeading = (event) => {
    const anchor = event.target.closest('a');
    if (!anchor || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!wideScreen.matches) details.open = false;
    byTarget.get(decodeURIComponent(anchor.hash.slice(1)))?.focus({ preventScroll: true });
  };
  outline.addEventListener('click', jumpToHeading);
  chapterNav.addEventListener('click', jumpToHeading);
  details.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !wideScreen.matches && details.open) {
      details.open = false;
      summary.focus();
    }
  });

  return [chapterNav, aside];
}

function enhanceArticle(article, headings, stylesheetReady) {
  const permalinks = headings.map(({ title, target }) => {
    const heading = article.querySelector('#' + CSS.escape(target));
    heading.tabIndex = -1;
    const permalink = link('#' + encodeURIComponent(target), '§');
    permalink.className = 'section-permalink';
    heading.append(permalink);
    return { permalink, title };
  });
  const labelPermalinks = () => {
    for (const { permalink, title } of permalinks) {
      const description = localized({ zh: `${title}的直达链接`, en: `Link to ${title}` });
      permalink.setAttribute('aria-label', description);
      permalink.title = description;
    }
  };
  labelPermalinks();
  onLanguageChange(labelPermalinks);

  const formulas = [...article.querySelectorAll('.katex-display')];
  const refreshOverflow = () => {
    for (const formula of formulas) {
      const scrollable = formula.scrollWidth > formula.clientWidth + 1;
      if (scrollable) {
        formula.tabIndex = 0;
        formula.setAttribute('role', 'region');
        formula.setAttribute('aria-label', localized({ zh: '可横向滚动的公式', en: 'Horizontally scrollable equation' }));
      } else {
        formula.removeAttribute('tabindex');
        formula.removeAttribute('role');
        formula.removeAttribute('aria-label');
      }
    }
  };
  const observer = new ResizeObserver(refreshOverflow);
  observer.observe(article);
  stylesheetReady.then(() => document.fonts.ready).then(refreshOverflow);
  onLanguageChange(refreshOverflow);
}


function formatLectureStatements(article) {
  const numbered = /^(定义|命题|定理|引理|推论|例|约定|注)\s+(\d+(?:\.\d+)+)\b/u;
  const targets = new Map();
  for (const paragraph of article.querySelectorAll(':scope > p')) {
    const first = paragraph.firstChild;
    const statement = first?.nodeName === 'STRONG' && first.textContent.trim().match(numbered);
    if (statement) {
      const [, kind, number] = statement;
      const id = 'statement-' + number;
      let destination = paragraph;
      if (kind === '定义') {
        destination = element('p', 'math-statement-title');
        paragraph.before(destination);
        destination.append(first);
      }
      destination.id = id;
      targets.set(`${kind} ${number}`, id);
    }

    const marker = first?.nodeType === Node.TEXT_NODE && first.data.match(/^证明[.．。:：](?=\s|$)/u);
    if (marker) {
      const title = element('p', 'math-proof-title');
      const strong = element('strong');
      first.splitText(marker[0].length);
      strong.append(first);
      title.append(strong);
      paragraph.before(title);
      if (!paragraph.firstElementChild && !paragraph.textContent.trim()) {
        paragraph.remove();
      }
    }
  }

  for (const anchor of article.querySelectorAll('a[href^="#"]')) {
    const text = anchor.textContent.trim();
    const match = text.match(numbered);
    if (match?.[0] !== text) continue;
    const id = targets.get(`${match[1]} ${match[2]}`);
    if (id) anchor.setAttribute('href', '#' + id);
  }
}

async function showArticle(entry) {
  const [response, { createMathMarkdown }] = await Promise.all([
    fetch(entry.file),
    import('./vendor/markdown.mjs'),
  ]);
  if (!response.ok) throw new Error('Could not load the Markdown file');

  const css = element('link');
  css.rel = 'stylesheet';
  css.href = 'vendor/katex.min.css';
  const stylesheetReady = new Promise((resolve) => {
    css.addEventListener('load', resolve, { once: true });
    css.addEventListener('error', resolve, { once: true });
  });
  document.head.append(css);

  const parser = createMathMarkdown();
  const env = {};
  const tokens = parser.parse(await response.text(), env);
  if (tokens[0]?.type === 'heading_open' && tokens[0].tag === 'h1') tokens.splice(0, 3);

  const headings = [];
  const usedIds = new Set();
  for (const [index, token] of tokens.entries()) {
    if (token.type !== 'heading_open') continue;
    const label = tokens[index + 1].content.replace(/\$[^$]+\$/g, '').trim().replace(/[:：]$/, '');
    const baseId = 'section-' + (label.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'heading');
    let target = baseId;
    for (let suffix = 2; usedIds.has(target); suffix++) target = baseId + '-' + suffix;
    usedIds.add(target);
    token.attrSet('id', target);
    if (token.tag === 'h2' || token.tag === 'h3') headings.push({ title: label, target, level: Number(token.tag[1]) });
  }

  if (entry.bibliography === 'numbered') {
    const { markBibliography } = await import('./bibliography.mjs');
    markBibliography(tokens, parser, env);
  }

  const layout = element('div', 'reader-layout');
  const article = element('article', 'note-prose');
  article.lang = entry.lang ?? 'zh-CN';
  article.innerHTML = parser.renderer.render(tokens, parser.options, env);
  document.body.classList.add('article-reader');
  if (entry.typography === 'lecture') {
    document.body.classList.add('lecture-typography');
    formatLectureStatements(article);
  }
  if (headings.length) layout.append(...mountOutline(headings, article));
  else layout.classList.add('reader-without-outline');
  layout.append(article);
  content.append(layout);
  enhanceArticle(article, headings, stylesheetReady);

  const actions = element('p', 'note-actions');
  actions.append(localize(link(repository + '/edit/main/notes/' + entry.file, ''), '在 GitHub 编辑源码', 'Edit source on GitHub'));
  content.append(actions);
  await rememberReadingPosition(entry.id, article, stylesheetReady);
}

async function outlineItems(document, items) {
  return Promise.all(items.map(async (item) => {
    let target = null;
    if (item.dest) {
      try {
        const name = typeof item.dest === 'string' ? item.dest : null;
        const destination = name ? await document.getDestination(name) : item.dest;
        const reference = destination?.[0];
        const pageIndex = Number.isInteger(reference) ? reference : reference ? await document.getPageIndex(reference) : -1;
        if (pageIndex >= 0 && pageIndex < document.numPages) {
          target = name ? 'nameddest=' + encodeURIComponent(name) : 'page=' + (pageIndex + 1);
        }
      } catch (error) {
        console.warn('Could not resolve a PDF bookmark', item.title, error);
      }
    }
    return { title: item.title, target, children: await outlineItems(document, item.items ?? []) };
  }));
}

async function showBook(entry) {
  const actions = element('div', 'note-actions');
  const open = localize(link(entry.file, ''), '阅读完整 PDF', 'Read full PDF');
  const download = localize(link(entry.file, ''), '下载 PDF', 'Download PDF');
  download.download = '';
  actions.append(open, download);
  if (entry.reader) {
    actions.append(localize(link(entryUrl(entry.id, entry.reader), ''), '返回分章网页版', 'Back to chapter reader'));
  }
  content.append(actions);

  const section = element('section', 'library-section book-outline');
  section.append(localize(element('h2'), '讲义目录', 'Contents'));
  const state = localize(element('p', 'library-status'), '正在读取 PDF 目录…', 'Reading the PDF contents…');
  state.setAttribute('role', 'status');
  section.append(state);
  content.append(section);

  let loadingTask;
  try {
    const pdf = await import('./vendor/pdf.min.mjs');
    pdf.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.mjs', import.meta.url).href;
    loadingTask = pdf.getDocument({ url: new URL(entry.file, location.href).href });
    const pdfDocument = await loadingTask.promise;
    const bookmarks = await outlineItems(pdfDocument, (await pdfDocument.getOutline()) ?? []);
    if (bookmarks.length) {
      state.remove();
      section.append(chapterList(bookmarks, (fragment) => entry.file + '#' + fragment, 'bookmark-children'));
    } else {
      localize(state, '这版 PDF 没有章节书签，可直接打开全文。', 'This PDF has no chapter bookmarks. You can open the full document above.');
    }
  } catch (error) {
    console.warn(error);
    localize(state, '暂时无法读取章节目录，可直接打开 PDF。', 'The chapter list is unavailable. You can still open the PDF.');
  } finally {
    await loadingTask?.destroy();
  }
}

async function start() {
  localize(status, '正在加载笔记…', 'Loading note…');
  const { entries } = await loadCatalogue();
  const params = new URLSearchParams(location.search);
  const id = params.get('note');
  const entry = entries.find((candidate) => candidate.id === id);
  if (!entry) {
    localize(status, '找不到这篇笔记。可返回笔记目录继续浏览。', 'Note not found. Return to the catalogue to keep browsing.');
    return;
  }
  const usePdf = entry.id === 'gauge-theory' && entry.kind === 'book' && params.get('format') === 'pdf';
  if (entry.reader && !usePdf) {
    location.replace(entryUrl(entry.id, entry.reader) + location.hash);
    return;
  }

  noteTitle(entry);
  status.textContent = '';
  delete status.dataset.zh;
  delete status.dataset.en;
  const version = usePdf && params.get('v');
  const pdfEntry = /^[a-f0-9]{12}$/.test(version ?? '')
    ? { ...entry, file: entry.file + '?v=' + version }
    : entry;
  if (entry.kind === 'book') await showBook(pdfEntry);
  else await showArticle(entry);
  addRelated(entry, entries);
  revealFragment();
}

start().catch((error) => {
  console.error(error);
  localize(status, '暂时无法加载笔记。请刷新页面或返回目录。', 'The note could not be loaded. Refresh the page or return to the catalogue.');
});
