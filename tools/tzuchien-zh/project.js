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

  const figures = {
  "duality": {
    "pages": [
      37,
      21
    ],
    "title": [
      "对偶图中的两支箭头",
      "Two arrows in the duality diagram"
    ],
    "note": [
      "原图的两支箭头贴着轮廓。重绘时将 Tν 和 M 的标记向两侧移开，便于看清箭头分别指向哪里。",
      "The labels Tν and M sit farther from the outlines in the redrawing. Follow the two arrows to see which part each denotes."
    ],
    "marks": [
      [
        [
          0,
          44,
          16,
          13
        ],
        [
          80,
          44,
          12,
          13
        ]
      ],
      [
        [
          4,
          46,
          12,
          13
        ],
        [
          85,
          46,
          12,
          13
        ]
      ]
    ],
    "size": [
      [
        415,
        465
      ],
      [
        775,
        600
      ]
    ]
  },
  "bundle": {
    "pages": [
      157,
      100
    ],
    "title": [
      "圆盘丛与零截面",
      "The disk bundle and its zero section"
    ],
    "note": [
      "先看圆筒两端的 L × 1 和 L × 0，再沿虚线追踪被遮住的轮廓。译图把两处标记与轮廓分开，保留了原图的左右次序。",
      "Start with L × 1 and L × 0 at the ends of the cylinder. Dashed lines trace the hidden arcs. The labels retain their original left-to-right order."
    ],
    "marks": [
      [
        [
          45,
          4,
          18,
          17
        ],
        [
          74,
          4,
          18,
          17
        ]
      ],
      [
        [
          49,
          3,
          16,
          12
        ],
        [
          77,
          3,
          16,
          12
        ]
      ]
    ],
    "size": [
      [
        515,
        355
      ],
      [
        1155,
        640
      ]
    ]
  },
  "boundary": {
    "pages": [
      158,
      100
    ],
    "title": [
      "边界的三个部分",
      "Three pieces of the boundary"
    ],
    "note": [
      "原书第 158 页第二图中，左侧的 L′ 和右侧的 L 是不同的边界部分。下方的箭头指向第三部分，译图保留了这三处标记。",
      "In the second figure on page 158, the left label is L′ and the right one is L. The arrow below points to the third piece of the boundary."
    ],
    "marks": [
      [
        [
          4,
          46,
          10,
          15
        ],
        [
          80,
          62,
          10,
          15
        ]
      ],
      [
        [
          3,
          46,
          7,
          13
        ],
        [
          83,
          67,
          7,
          13
        ]
      ]
    ],
    "size": [
      [
        690,
        420
      ],
      [
        1150,
        610
      ]
    ]
  },
  "gluing": {
    "pages": [
      269,
      172
    ],
    "title": [
      "边界如何粘合",
      "Gluing the boundary"
    ],
    "note": [
      "沿着圆筒上的接缝看，近端是 a、e，远端是 b、d。重绘时逐一核对四个字母的位置，并用虚线表示远端被遮住的轮廓。",
      "Follow the seam along the cylinder. The near end is marked a and e, the far end b and d. The dashed arc marks the hidden edge."
    ],
    "marks": [
      [
        [
          66,
          74,
          6,
          12
        ],
        [
          91,
          56,
          7,
          14
        ]
      ],
      [
        [
          67,
          69,
          7,
          14
        ],
        [
          92,
          52,
          6,
          14
        ]
      ]
    ],
    "size": [
      [
        1292,
        736
      ],
      [
        1549,
        832
      ]
    ]
  }
};
  const figurePanel = $('#gluing');
  function changeFigure(key) {
    const data = figures[key];
    const update = (node, pair) => {
      [node.dataset.zh, node.dataset.en] = pair;
      node.textContent = pair[zh() ? 0 : 1];
    };
    all('[data-figure]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.figure === key)));
    all('.leaf', figurePanel).forEach((leaf, side) => {
      const n = data.pages[side];
      $('.page-number', leaf).textContent = 'p. ' + n;
      const button = $('.enlarge', leaf);
      button.dataset.labelZh = '放大' + (side ? '中文译本' : '英文原书') + '第 ' + n + ' 页节选';
      button.dataset.labelEn = 'Enlarge ' + (side ? 'translation' : 'original') + ', page ' + n;
      const img = $('img', leaf);
      const [w,h] = data.size[side];
      img.width = w;
      img.height = h;
      img.src = 'excerpts/' + key + (side ? '-zh.png' : '-en.png');
      img.dataset.altZh = data.title[0] + '。' + data.note[0];
      img.dataset.altEn = data.title[1] + '. ' + data.note[1];
      $('.clip', leaf).style.setProperty('--figure-width', Math.min(100, 55 * w / h) + '%');
      all('i', leaf).forEach((mark,i) => {
        const [x,y,width,height] = data.marks[side][i];
        Object.assign(mark.style,{left:x+'%',top:y+'%',width:width+'%',height:height+'%'});
      });
    });
    update($('.comment h3', figurePanel), data.title);
    update($('.comment p', figurePanel), data.note);
    dictionary();
    status.textContent = data.title[zh() ? 0 : 1];
  }
  all('[data-figure]').forEach(btn => btn.addEventListener('click', () => changeFigure(btn.dataset.figure)));

  function selectTab(index) {
    $('.plates').hidden = index !== 0;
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
