(() => {
  const card = document.createElement('aside');
  card.id = 'ref-card';
  card.className = 'note-prose';
  card.hidden = true;
  card.innerHTML = '<header><strong></strong><a>跳转原文 ↗</a></header><div class="ref-text"></div>';
  document.body.append(card);
  const label = card.querySelector('strong');
  const jump = card.querySelector('a');
  const body = card.lastElementChild;
  let active, timer, leaving, version = 0;

  function close() {
    version++;
    clearTimeout(timer);
    clearTimeout(leaving);
    active?.classList.remove('ref-active');
    active = null;
    card.hidden = true;
    body.replaceChildren();
    label.replaceChildren();
  }

  function place() {
    const r = active.getBoundingClientRect();
    const above = r.top, below = innerHeight - r.bottom;
    card.style.maxHeight = Math.max(0, Math.max(above, below) - 20) + 'px';
    const up = below < card.offsetHeight + 22 && above > below;
    const left = r.left + (r.width - card.offsetWidth) / 2;
    card.style.left = Math.max(12, Math.min(innerWidth - card.offsetWidth - 12, left)) + 'px';
    card.style.top = (up ? r.top - card.offsetHeight - 9 : r.bottom + 9) + 'px';
  }

  function render(target, text) {
    // Some section labels are empty siblings immediately after a heading.
    if (target.matches('.note-anchor') && !target.parentElement?.closest('p,.math-statement,figure,.numbered-equation')) {
      let previous = target.previousElementSibling;
      while (previous?.matches('.note-anchor')) previous = previous.previousElementSibling;
      if (previous?.matches('h2,h3,h4,h5,h6')) target = previous;
    }
    const block = target.closest('.numbered-equation,figure,.math-statement') ||
      (target.matches('.note-anchor') && target.closest('p')) || target;
    const copy = block.cloneNode(true);
    let title = text, heading;
    if (block.matches('li')) {
      title = '参考文献 [' + text + ']';
      const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        walker.currentNode.data = walker.currentNode.data.replaceAll('<>', '\u00a0');
      }
    } else if (block.matches('h2,h3,h4,h5,h6,.note-anchor')) {
      copy.querySelector('.section-permalink')?.remove();
      title = copy.textContent.trim() || text;
      copy.replaceChildren();
      let next = block.nextElementSibling;
      while (next?.matches('.note-anchor')) next = next.nextElementSibling;
      if (next) {
        copy.append(next.cloneNode(true));
        if (next.nextElementSibling?.matches('.katex-block')) copy.append(next.nextElementSibling.cloneNode(true));
      }
    } else if (block.matches('.math-statement,[id^="statement-"]')) {
      heading = copy.querySelector('.math-statement-title') || copy.querySelector(':scope > strong');
      heading?.remove();
      // The Markdown reader separates definition titles and display equations.
      if (block.matches('p')) {
        let next = block.nextElementSibling;
        if (block.matches('.math-statement-title') && next) {
          copy.append(...next.cloneNode(true).childNodes);
          next = next.nextElementSibling;
        }
        while (next?.matches('.katex-block,ul,ol,table')) {
          copy.append(next.cloneNode(true));
          next = next.nextElementSibling;
        }
      }
    } else if (block.matches('.numbered-equation')) {
      title = '公式 ' + text;
    } else if (block.matches('figure')) {
      title = (block.querySelector('table') ? '表 ' : '图 ') + text;
    }
    if (!copy.textContent.trim() && !copy.querySelector('img')) return false;
    body.replaceChildren(...copy.childNodes);
    body.querySelectorAll('.note-anchor,.section-permalink').forEach(el => el.remove());
    label.classList.toggle('math-statement-title', !!heading);
    if (heading) label.replaceChildren(...heading.childNodes);
    else label.textContent = title;
    card.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    return true;
  }

  async function show(link, request) {
    const hash = decodeURIComponent(link.hash.slice(1));
    const id = hash.slice(hash.indexOf('/') + 1);
    const target = document.getElementById(id) || await window.gaugeBook?.lookup(hash);
    if (!target || request !== version || !link.isConnected) return;
    if (!render(target, link.textContent.trim())) return;
    jump.href = link.hash;
    card.hidden = false;
    card.scrollTop = body.scrollTop = 0;
    link.classList.add('ref-active');
    place();
  }

  function enter(event) {
    if (event.pointerType === 'touch') return;
    if (card.contains(event.target)) {
      clearTimeout(leaving);
      return;
    }
    const link = event.target.closest('article.note-prose a[href^="#"]:not(.section-permalink)');
    if (!link) return;
    clearTimeout(leaving);
    if (active === link) return;
    close();
    active = link;
    const request = version;
    timer = setTimeout(() => show(link, request).catch(() => {
      if (request === version) close();
    }), 180);
  }

  function leave(event) {
    if (!active || !(active.contains(event.target) || card.contains(event.target))) return;
    const next = event.relatedTarget;
    if (next instanceof Node && (active.contains(next) || card.contains(next))) return;
    clearTimeout(leaving);
    if (card.hidden) close();
    else leaving = setTimeout(close, 180);
  }

  document.addEventListener('pointerover', enter);
  document.addEventListener('pointerout', leave);
  document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) enter(e); });
  document.addEventListener('focusout', leave);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => {
    if (!card.contains(e.target) || e.target.closest('a')) close();
  });
  for (const type of ['scroll', 'resize', 'hashchange', 'blur']) window.addEventListener(type, close);
})();
