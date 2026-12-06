export const language = () => document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
export const localized = (value) => value[language()];

export function localize(element, zh, en) {
  element.dataset.zh = zh;
  element.dataset.en = en;
  element.textContent = localized({ zh, en });
  return element;
}

export function element(tag, className = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

export function link(href, label) {
  const node = element('a');
  node.href = href;
  node.textContent = label;
  return node;
}

export function entryUrl(id, reader) {
  return reader ?? `reader.html?note=${encodeURIComponent(id)}`;
}

export function onLanguageChange(callback) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributeFilter: ['lang'] });
}

export async function loadCatalogue() {
  const response = await fetch('catalogue.json');
  if (!response.ok) throw new Error('Could not load the note catalogue');
  return response.json();
}
