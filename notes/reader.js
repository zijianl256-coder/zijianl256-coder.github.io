import {
  element, entryUrl, link, loadCatalogue, localize, localized,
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

function chapterList(chapters, makeUrl) {
  const list = element('ul');
  for (const chapter of chapters) {
    const row = element('li');
    if (chapter.target !== null) row.append(link(makeUrl(chapter.target), chapter.title));
    else row.textContent = chapter.title;
    if (chapter.children?.length) row.append(chapterList(chapter.children, makeUrl));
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
    row.append(localize(link(entryUrl(note.id), ''), note.title.zh, note.title.en));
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
    if (token.tag === 'h2') headings.push({ title: label, target });
  }

  const layout = element('div', 'reader-layout');
  if (headings.length) {
    const aside = element('aside', 'note-outline');
    const details = element('details');
    const wideScreen = matchMedia('(min-width: 761px)');
    const fitOutline = () => { details.open = wideScreen.matches; };
    fitOutline();
    wideScreen.addEventListener('change', fitOutline);
    const summary = localize(element('summary'), '本页目录', 'On this page');
    details.append(summary, chapterList(headings, (id) => '#' + encodeURIComponent(id)));
    aside.append(details);
    layout.append(aside);
  }
  const article = element('article', 'note-prose');
  article.lang = entry.lang ?? 'zh-CN';
  article.innerHTML = parser.renderer.render(tokens, parser.options, env);
  layout.append(article);
  content.append(layout);

  const actions = element('p', 'note-actions');
  actions.append(localize(link(repository + '/edit/main/notes/' + entry.file, ''), '在 GitHub 编辑源码', 'Edit source on GitHub'));
  content.append(actions);
  if (location.hash) {
    await stylesheetReady;
    await document.fonts.ready;
  }
}

async function outlineItems(document, items) {
  return Promise.all(items.map(async (item) => {
    let target = null;
    if (item.dest) {
      try {
        const destination = typeof item.dest === 'string' ? await document.getDestination(item.dest) : item.dest;
        const reference = destination?.[0];
        if (Number.isInteger(reference)) target = reference + 1;
        else if (reference) target = (await document.getPageIndex(reference)) + 1;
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
      section.append(chapterList(bookmarks, (page) => entry.file + '#page=' + page));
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
  const id = new URLSearchParams(location.search).get('note');
  const entry = entries.find((candidate) => candidate.id === id);
  if (!entry) {
    localize(status, '找不到这篇笔记。可返回笔记目录继续浏览。', 'Note not found. Return to the catalogue to keep browsing.');
    return;
  }

  noteTitle(entry);
  status.textContent = '';
  delete status.dataset.zh;
  delete status.dataset.en;
  if (entry.kind === 'book') await showBook(entry);
  else await showArticle(entry);
  addRelated(entry, entries);
  revealFragment();
}

start().catch((error) => {
  console.error(error);
  localize(status, '暂时无法加载笔记。请刷新页面或返回目录。', 'The note could not be loaded. Refresh the page or return to the catalogue.');
});
