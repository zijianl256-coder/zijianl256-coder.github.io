import {
  element, entryUrl, link, loadCatalogue, localize, localized, onLanguageChange,
} from './library.js';

const search = document.querySelector('#note-search');
const status = document.querySelector('#catalogue-status');
const toolbar = document.querySelector('.library-toolbar');
const filters = document.querySelector('#topic-filters');
const catalogue = document.querySelector('#catalogue');
const normalize = (text) => text.normalize('NFKC').toLowerCase().trim();

function showSection(title, entries) {
  if (!entries.length) return;
  const section = element('section', 'library-section');
  section.append(localize(element('h2'), ...title));
  const list = element('ul', 'library-list');
  for (const entry of entries) {
    const item = element('li');
    const anchor = link(entryUrl(entry.id, entry.reader), localized(entry.title));
    const summary = localize(element('p'), entry.description.zh, entry.description.en);
    item.append(anchor, summary);
    list.append(item);
  }
  section.append(list);
  catalogue.append(section);
}

async function start() {
  const { topics, entries } = await loadCatalogue();
  const subjects = new URLSearchParams(location.search);
  let topic = subjects.get('topic') || '';
  if (!topics.some((entry) => entry.id === topic)) topic = '';
  search.value = subjects.get('q') || '';

  const searchable = new Map(entries.map((entry) => [entry.id, normalize([
    ...Object.values(entry.title),
    ...Object.values(entry.description),
    ...(entry.aliases ?? []),
    ...topics.filter((subject) => entry.topics.includes(subject.id)).flatMap(({ zh, en }) => [zh, en]),
  ].join(' '))]));

  const choices = [{ id: '', zh: '全部主题', en: 'All topics' }, ...topics];
  for (const subject of choices) {
    const button = localize(element('button'), subject.zh, subject.en);
    button.type = 'button';
    button.dataset.topic = subject.id;
    button.addEventListener('click', () => {
      topic = subject.id;
      render();
    });
    filters.append(button);
  }

  function render({ updateUrl = true } = {}) {
    const query = normalize(search.value);
    const matching = entries.filter((entry) =>
      (!topic || entry.topics.includes(topic)) &&
      query.split(/\s+/).every((word) => searchable.get(entry.id).includes(word)));

    catalogue.replaceChildren();
    showSection(['讲义与系列', 'Lecture notes and series'], matching.filter(({ kind }) => kind === 'book'));
    showSection(['专题笔记', 'Topic notes'], matching.filter(({ kind }) => kind === 'article'));
    localize(status,
      matching.length ? `${matching.length} 项资料` : '没有匹配的笔记。可清除搜索或切换主题。',
      matching.length ? `${matching.length} ${matching.length === 1 ? 'result' : 'results'}` : 'No notes match. Clear the search or select another topic.');
    search.placeholder = localized({ zh: '例如：联络、Dirac 算子', en: 'For example: connection, Dirac operator' });
    filters.querySelectorAll('button').forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.topic === topic)));

    if (updateUrl) {
      const url = new URL(location.href);
      if (topic) url.searchParams.set('topic', topic);
      else url.searchParams.delete('topic');
      if (search.value.trim()) url.searchParams.set('q', search.value.trim());
      else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }
  }

  toolbar.hidden = false;
  search.addEventListener('input', () => render());
  onLanguageChange(() => render({ updateUrl: false }));
  render({ updateUrl: false });
}

start().catch((error) => {
  console.error(error);
  localize(status, '暂时无法加载笔记索引。可打开下方的讲义。', 'The catalogue could not be loaded. You can still open the lecture notes below.');
});
