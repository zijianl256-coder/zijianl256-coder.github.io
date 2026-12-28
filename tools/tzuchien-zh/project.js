(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => Array.from(root.querySelectorAll(s));
  const zh = () => document.documentElement.lang.startsWith('zh');
  const reader = $('.reader');
  const tabs = all('[role=tab]');
  const marks = $('.mark-toggle');
  const viewer = $('#viewer');
  const view = $('.viewport');
  const canvas = $('.canvas');
  const status = $('#feedback');
  let side = 0;
  let scale = 1;
  let targetTimer;
  const panel = () => $('[role=tabpanel]:not([hidden])');

  function dictionary() {
    const lang = zh() ? 'Zh' : 'En';
    all('[data-alt-zh]').forEach(el => el.alt = el.dataset['alt' + lang]);
    all('[data-label-zh]').forEach(el => el.setAttribute('aria-label', el.dataset['label' + lang]));
    const marked = marks.getAttribute('aria-pressed') === 'true';
    const caption = $('span', marks);
    caption.dataset.zh = marked ? '隐藏标注' : '显示标注';
    caption.dataset.en = marked ? 'Hide highlights' : 'Show highlights';
    caption.textContent = caption.dataset[lang.toLowerCase()];
    if (viewer.open) nameView();
  }
  new MutationObserver(dictionary).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  dictionary();

  function selectTab(index) {
    tabs.forEach((tab, i) => {
      const chosen = i === index;
      tab.setAttribute('aria-selected', String(chosen));
      tab.tabIndex = chosen ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !chosen;
    });
    all('.landed').forEach(el => el.classList.remove('landed'));
    status.textContent = '';
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', e => {
      const jump = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(jump, e.key)) return;
      e.preventDefault();
      const next = (jump[e.key] + tabs.length) % tabs.length;
      selectTab(next);
      tabs[next].focus();
    });
  });
  function followHash() {
    const i = tabs.findIndex(t => t.getAttribute('aria-controls') === location.hash.slice(1));
    if (i < 0) return;
    selectTab(i);
    $('#comparison').scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  if (location.hash) followHash();
  window.addEventListener('hashchange', followHash);

  marks.addEventListener('click', () => {
    const on = reader.classList.toggle('show-marks');
    marks.setAttribute('aria-pressed', String(on));
    canvas.classList.toggle('show-marks', on);
    dictionary();
    if (on && window.matchMedia('(max-width: 650px)').matches) {
      $('.spread', panel()).scrollIntoView({ block: 'nearest' });
    }
  });

  function nameView() {
    const leaf = all('.leaf', panel())[side];
    $('#viewer-title').textContent = $('h3', panel()).textContent + '  ·  ' +
      $('.folio span', leaf).textContent + '  ' + $('.page-number', leaf).textContent;
    $('#switch-side').textContent = side
      ? (zh() ? '查看英文原书' : 'View original')
      : (zh() ? '查看中文译本' : 'View translation');
  }

  function resize(factor, center = false) {
    const img = $('img', canvas);
    if (!img) return;
    const x = center ? 0.5 : (view.scrollLeft + view.clientWidth / 2) / view.scrollWidth;
    const y = center ? 0.5 : (view.scrollTop + view.clientHeight / 2) / view.scrollHeight;
    scale = Math.max(1, Math.min(4, factor));
    const ratio = img.naturalWidth ? img.naturalWidth / img.naturalHeight : Number(img.width) / Number(img.height);
    canvas.style.width = Math.round(Math.min(view.clientWidth * .96, view.clientHeight * .96 * ratio) * scale) + 'px';
    view.scrollLeft = view.scrollWidth * x - view.clientWidth / 2;
    view.scrollTop = view.scrollHeight * y - view.clientHeight / 2;
    $('#reset').textContent = (scale * 100) + '%';
    $('#minus').disabled = scale <= 1;
    $('#plus').disabled = scale >= 4;
  }
  function showSide(which) {
    side = which;
    const fragment = all('.clip', panel())[side].cloneNode(true);
    fragment.classList.remove('landed');
    canvas.replaceChildren(fragment);
    canvas.classList.toggle('glue', panel().id === 'gluing');
    nameView();
    const opening = !viewer.open;
    if (opening) viewer.showModal();
    resize(opening ? 1 : scale, true);
  }
  all('.leaf').forEach(leaf => {
    const which = leaf.previousElementSibling ? 1 : 0;
    $('.enlarge', leaf).addEventListener('click', () => showSide(which));
    $('.sheet', leaf).addEventListener('click', e => {
      if (!e.target.closest('.eq-jump')) showSide(which);
    });
  });
  $('#switch-side').addEventListener('click', () => showSide(1 - side));
  $('#close').addEventListener('click', () => viewer.close());
  $('#plus').addEventListener('click', () => resize(scale + .5));
  $('#minus').addEventListener('click', () => resize(scale - .5));
  $('#reset').addEventListener('click', () => resize(1, true));
  viewer.addEventListener('close', () => canvas.replaceChildren());
  viewer.addEventListener('click', e => {
    if (e.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (scale > 1) return;
      e.preventDefault();
      showSide(1 - side);
    }
    if (e.key === '+' || e.key === '=') resize(scale + .5);
    if (e.key === '-') resize(scale - .5);
  });
  window.addEventListener('resize', () => { if (viewer.open) resize(scale, true); });

  // Reproduce the destination of the PDF annotation within the cropped excerpt.
  document.addEventListener('click', e => {
    const reference = e.target.closest('.eq-jump');
    if (!reference) return;
    const clip = reference.closest('.clip');
    clearTimeout(targetTimer);
    all('.landed').forEach(el => el.classList.remove('landed'));
    if (viewer.open) resize(1, true);
    clip.classList.add('landed');
    $('.eq-target', clip).scrollIntoView({ block: 'nearest', inline: 'nearest' });
    status.textContent = zh() ? '已定位译本第 19 页的式 (3.1)' : 'Located equation (3.1) on page 19 of the translation.';
    targetTimer = setTimeout(() => {
      clip.classList.remove('landed');
      status.textContent = '';
    }, 3200);
  });
})();
