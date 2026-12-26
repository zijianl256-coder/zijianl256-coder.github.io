"use strict";

(() => {
  const pages = window.gaugeBookManifest.pages;
  const pageById = new Map(pages.map(page => [page.id, page]));
  const firstChapter = pageById.get("chapter-1") ?? pages[0];
  const storageKey = "gauge-theory-book-reading-position-v1";
  const chapterTitle = document.getElementById("chapter-title");
  const chapterBody = document.getElementById("chapter-body");
  const status = document.getElementById("chapter-status");
  const order = document.querySelector(".chapter-order");
  const bookOutline = document.getElementById("book-outline");
  const sectionOutline = document.getElementById("section-outline");
  const bookNav = bookOutline.querySelector("nav");
  const sectionNav = sectionOutline.querySelector("nav");
  const outlineCurrent = document.querySelector(".outline-current");
  const desktop = matchMedia("(min-width: 1080px)");
  const smallScreen = matchMedia("(max-width: 760px)");
  const chapterChunks = new Map();
  const pendingChunks = new Map();
  const variants = new WeakMap();
  let mathTools;
  let pendingLayout;
  let layoutVersion = 0;
  let lastWidth = -1;
  let resizeFrame = 0;

  let currentPage;
  let currentHeadings = [];
  let currentLink;
  let routeVersion = 0;
  let ready = false;
  let outlineFrame = 0;
  let saveTimer;
  let explicitClick = false;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  window.gaugeBook = {
    register(id, html) {
      if (pageById.has(id) && typeof html === "string") chapterChunks.set(id, html);
    },
  };

  const path = (page, id) => "#" + page.id + (id ? "/" + encodeURIComponent(id) : "");
  const headingLabel = item => [item.number, item.title].filter(Boolean).join(" ");

  // Reuse the reader's chapter loader without changing the route or reading position.
  let previewChapter, previewFragment;
  window.gaugeBook.lookup = async hash => {
    const [chapter, id] = hash.split("/");
    const page = pageById.get(chapter);
    if (!page || !id) return;
    if (previewChapter !== chapter) {
      const html = await loadChapter(page);
      const template = document.createElement("template");
      template.innerHTML = html;
      previewFragment = template.content;
      previewChapter = chapter;
    }
    return previewFragment.getElementById(id);
  };

  function loadChapter(page) {
    if (chapterChunks.has(page.id)) return Promise.resolve(chapterChunks.get(page.id));
    if (pendingChunks.has(page.id)) return pendingChunks.get(page.id);
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "./chapters/" + encodeURIComponent(page.id) + ".js?v=ed7f0e015a5a3b";
      script.onload = () => {
        script.remove();
        if (chapterChunks.has(page.id)) resolve(chapterChunks.get(page.id));
        else reject(new Error("Missing chapter data"));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error("Could not open chapter"));
      };
      document.head.append(script);
    }).finally(() => pendingChunks.delete(page.id));
    pendingChunks.set(page.id, promise);
    return promise;
  }

  function groupHeadings(page) {
    const roots = [];
    let parent;
    for (const heading of page.headings) {
      const item = { ...heading, href: path(page, heading.id), children: [] };
      if (heading.level === 3 && parent) parent.children.push(item);
      else {
        roots.push(item);
        parent = heading.level === 2 ? item : undefined;
      }
    }
    return roots;
  }

  let branchId = 0;
  function makeContents(items) {
    const list = document.createElement("ul");
    for (const item of items) {
      const row = document.createElement("li");
      const line = document.createElement("div");
      line.className = "toc-line";
      const link = document.createElement("a");
      link.href = item.href;
      const title = document.createElement("span");
      title.textContent = item.title;
      if (item.number) {
        const number = document.createElement("span");
        number.className = "toc-number";
        number.textContent = item.number;
        link.append(number, " ");
      }
      link.append(title);
      line.append(link);
      row.append(line);
      if (item.children.length > 0) {
        const branch = makeContents(item.children);
        branch.id = "outline-branch-" + ++branchId;
        branch.hidden = true;
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "toc-toggle";
        toggle.setAttribute("aria-label", "展开或收起 " + headingLabel(item));
        toggle.setAttribute("aria-controls", branch.id);
        toggle.setAttribute("aria-expanded", "false");
        toggle.addEventListener("click", () => {
          branch.hidden = !branch.hidden;
          toggle.setAttribute("aria-expanded", String(!branch.hidden));
        });
        line.append(toggle);
        row.append(branch);
      }
      list.append(row);
    }
    return list;
  }

  function layoutOutlineControls() {
    bookOutline.open = desktop.matches;
    sectionOutline.open = !smallScreen.matches;
  }
  desktop.addEventListener("change", layoutOutlineControls);
  smallScreen.addEventListener("change", layoutOutlineControls);
  layoutOutlineControls();
  bookNav.append(makeContents(pages.map(page => ({
    title: page.title, number: page.number, href: path(page), children: groupHeadings(page),
  }))));
  const bookLinks = Array.from(bookNav.querySelectorAll(":scope > ul > li > .toc-line > a"));

  for (const [details, other] of [[bookOutline, sectionOutline], [sectionOutline, bookOutline]]) {
    details.addEventListener("toggle", () => {
      if (smallScreen.matches && details.open) other.open = false;
    });
    details.addEventListener("keydown", event => {
      if (event.key === "Escape" && details.open) {
        details.open = false;
        details.querySelector("summary").focus();
      }
    });
  }

  function openSavedPosition() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && pageById.has(saved.page) && typeof saved.anchor === "string"
          && Number.isFinite(saved.fraction) && Number.isFinite(saved.progress)) return saved;
    } catch {
      // Storage is optional for file URLs and private sessions.
    }
    return undefined;
  }

  function readRoute() {
    const value = location.hash.slice(1);
    const separator = value.indexOf("/");
    const pageId = separator === -1 ? value : value.slice(0, separator);
    let anchor = "";
    if (separator !== -1) {
      try { anchor = decodeURIComponent(value.slice(separator + 1)); } catch { /* Ignore invalid anchor. */ }
    }
    return { page: pageById.get(pageId), anchor };
  }

  function chapterStops() {
    const y = Math.max(0, window.scrollY);
    const end = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const inset = smallScreen.matches ? 60 : 18;
    const stops = [{ id: "", y: 0 }, ...currentHeadings.map(({ id, node }) => ({
      id,
      y: Math.max(0, Math.min(end, node.getBoundingClientRect().top + y - inset)),
    }))];
    return { y, end, stops };
  }

  const clamp = value => Math.min(1, Math.max(0, value));
  function savePosition() {
    clearTimeout(saveTimer);
    if (!ready || !currentPage) return;
    const { y, end, stops } = chapterStops();
    const index = stops.findLastIndex(stop => stop.y <= y);
    const stop = stops[index];
    const next = stops[index + 1]?.y ?? end;
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        page: currentPage.id,
        anchor: stop.id,
        fraction: clamp((y - stop.y) / Math.max(1, next - stop.y)),
        progress: clamp(y / end),
      }));
    } catch {
      // Reading and navigation still work when localStorage is disabled.
    }
  }

  function restorePosition(saved) {
    const { end, stops } = chapterStops();
    const index = stops.findIndex(stop => stop.id === saved.anchor);
    if (index < 0) window.scrollTo(0, end * clamp(saved.progress));
    else {
      const start = stops[index].y;
      const stop = stops[index + 1]?.y ?? end;
      window.scrollTo(0, start + (stop - start) * clamp(saved.fraction));
    }
  }

  function bindShortMath() {
    // Treat a short expression and its punctuation as one typographic unit.
    for (const math of chapterBody.querySelectorAll("p > .katex, li > .katex")) {
      const source = math.querySelector("annotation")?.textContent;
      if (!source || source.length > 32) continue;
      const next = math.nextSibling;
      const group = document.createElement("span");
      group.className = "short-math";
      math.before(group);
      group.append(math);
      if (next?.nodeType === Node.TEXT_NODE && /^[,.;:!?，。；：、！？]/.test(next.data)) {
        group.append(next.data[0]);
        next.deleteData(0, 1);
      }
    }
  }

  const tooWide = el => el.scrollWidth > el.clientWidth;
  const sourceOf = el => el.querySelector("annotation")?.textContent.trim().replace(/\s+/g, " ");

  async function ensureLayout() {
    // A jump can arrive while a chapter is loading fonts or while the phone rotates.
    while (lastWidth !== chapterBody.clientWidth || pendingLayout) {
      if (!pendingLayout) {
        pendingLayout = reflowMath().finally(() => { pendingLayout = undefined; });
      }
      await pendingLayout;
    }
  }

  async function reflowMath() {
    const version = layoutVersion;
    const displays = Array.from(chapterBody.querySelectorAll(".katex-display"));
    document.documentElement.setAttribute("data-typesetting", "");
    try {
      for (const el of chapterBody.querySelectorAll(".stack-number")) el.classList.remove("stack-number");
      for (const el of displays) {
        const pair = variants.get(el);
        if (pair?.compact.isConnected) pair.compact.replaceWith(pair.full);
        el.classList.remove("narrow-math", "dense-array");
      }
      lastWidth = chapterBody.clientWidth;
      await document.fonts.ready;
      if (version !== layoutVersion) return;
      const withNumber = displays.filter(el => el.closest(".numbered-equation") && tooWide(el));
      for (const el of withNumber) el.closest(".numbered-equation").classList.add("stack-number");
      const wide = displays.filter(tooWide);
      if (wide.length) {
        mathTools ??= Promise.all([import("./linebreaks.js?v=26c56de55dd7d5"), import("../vendor/markdown.mjs")])
          .then(([rules, lib]) => ({ breaks: rules.breaks, md: lib.createMathMarkdown() }));
        const { breaks, md } = await mathTools;
        if (version !== layoutVersion) return;
        for (const el of wide) {
          const source = sourceOf(el);
          if (source?.includes("\\begin{array}") || source?.includes("\\begin{pmatrix}")) {
            el.classList.add("dense-array");
          }
          const tex = breaks.get(source);
          if (!tex) continue;
          // Retain the original MathML, TeX annotation and reference target.
          let pair = variants.get(el);
          if (!pair) {
            const template = document.createElement("template");
            template.innerHTML = md.renderer.rules.math_block([{ content: tex }], 0, md.options, {});
            const compact = template.content.querySelector(".katex-html");
            const full = el.querySelector(".katex-html");
            if (!compact || !full) continue;
            pair = { compact, full };
            variants.set(el, pair);
          }
          pair.full.replaceWith(pair.compact);
          el.classList.add("narrow-math");
        }
        void chapterBody.offsetHeight;
        await document.fonts.ready;
      }
    } catch (err) {
      // Horizontal scrolling remains usable even if the optional layouts are unavailable.
      console.warn("Could not load narrow equation layouts", err);
    } finally {
      if (version === layoutVersion) markOverflow();
      document.documentElement.removeAttribute("data-typesetting");
    }
  }

  function markOverflow() {
    for (const item of chapterBody.querySelectorAll(".katex-display, .book-table-wrap")) {
      if (tooWide(item)) {
        item.tabIndex = 0;
        item.setAttribute("role", "region");
        item.setAttribute("aria-label", item.classList.contains("katex-display") ? "可横向滚动的公式" : "可横向滚动的表格");
      } else {
        item.removeAttribute("tabindex");
        item.removeAttribute("role");
        item.removeAttribute("aria-label");
      }
    }
  }

  function highlightCurrent() {
    outlineFrame = 0;
    const threshold = smallScreen.matches ? 92 : 70;
    const selected = currentHeadings.findLast(({ node }) => node.getBoundingClientRect().top <= threshold);
    const visible = selected?.link.closest("ul[hidden]")?.parentElement.querySelector(".toc-line > a") ?? selected?.link;
    if (visible !== currentLink) {
      currentLink?.removeAttribute("aria-current");
      currentLink = visible;
      currentLink?.setAttribute("aria-current", "location");
    }
    outlineCurrent.textContent = selected ? headingLabel(selected) : "";
    if (currentLink && !smallScreen.matches && sectionOutline.open) {
      const item = currentLink.getBoundingClientRect();
      const rail = sectionOutline.getBoundingClientRect();
      if (item.bottom > rail.bottom) sectionOutline.scrollTop += item.bottom - rail.bottom;
      else if (item.top < rail.top) sectionOutline.scrollTop += item.top - rail.top;
    }
  }

  function queueHighlight() {
    if (!outlineFrame) outlineFrame = requestAnimationFrame(highlightCurrent);
  }
  sectionOutline.addEventListener("click", queueHighlight);

  function updateChapterNavigation(page) {
    const index = pages.indexOf(page);
    const nav = order.querySelector("nav");
    nav.replaceChildren();
    for (const [other, rel, caption] of [[pages[index - 1], "prev", "上一章"], [pages[index + 1], "next", "下一章"]]) {
      if (!other) continue;
      const link = document.createElement("a");
      link.href = path(other);
      link.rel = rel;
      const kind = document.createElement("span");
      kind.textContent = caption;
      const label = document.createElement("span");
      label.textContent = headingLabel(other);
      link.append(kind, label);
      nav.append(link);
    }
    document.getElementById("chapter-pdf").href = "../gauge-theory.pdf?v=90032953f121" +
      (page.pdfDestination ? "#nameddest=" + encodeURIComponent(page.pdfDestination) : "");
    document.getElementById("back-to-chapter-top").href = path(page);
  }

  function mountChapter(page, html) {
    layoutVersion++;
    lastWidth = -1;
    chapterBody.innerHTML = html;

    // Some LaTeX labels follow the statement title. Scroll to the title itself.
    for (const anchor of chapterBody.querySelectorAll(".math-statement-title + .note-anchor[id]")) {
      const title = anchor.previousElementSibling;
      if (title.id) continue;
      title.id = anchor.id;
      anchor.removeAttribute("id");
    }
    bindShortMath();
    document.title = headingLabel(page) + " | 四维流形上的规范理论";
    chapterTitle.replaceChildren();
    if (page.number) {
      const number = document.createElement("span");
      number.className = "preview-number";
      number.textContent = page.number;
      chapterTitle.append(number, " ");
    }
    if (page.titleHtml) chapterTitle.insertAdjacentHTML("beforeend", page.titleHtml);
    else chapterTitle.append(page.title);
    bookLinks.forEach(link => {
      if (link.getAttribute("href") === path(page)) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    sectionNav.replaceChildren();
    if (page.headings.length > 0) sectionNav.append(makeContents(groupHeadings(page)));
    else {
      const message = document.createElement("p");
      message.textContent = "本章没有下级标题。";
      sectionNav.append(message);
    }
    const sectionLinks = new Map(Array.from(sectionNav.querySelectorAll("a"), link => [link.getAttribute("href"), link]));
    currentHeadings = page.headings.flatMap(heading => {
      const node = document.getElementById(heading.id);
      if (!node || !chapterBody.contains(node)) return [];
      const href = path(page, heading.id);
      if (!node.querySelector(".section-permalink")) {
        const permalink = document.createElement("a");
        permalink.className = "section-permalink";
        permalink.href = href;
        permalink.textContent = "§";
        permalink.setAttribute("aria-label", headingLabel(heading) + "的直达链接");
        node.append(permalink);
      }
      node.tabIndex = -1;
      return [{ ...heading, node, link: sectionLinks.get(href) }];
    });
    currentLink = undefined;
    outlineCurrent.textContent = "";
    updateChapterNavigation(page);
    order.hidden = false;
  }

  async function navigate(initial = false, fromLink = false) {
    const version = ++routeVersion;
    const route = readRoute();
    const saved = initial && !location.hash ? openSavedPosition() : undefined;
    const page = route.page ?? pageById.get(saved?.page) ?? (initial ? firstChapter : currentPage) ?? firstChapter;
    if (ready) savePosition();
    ready = false;
    if (page !== currentPage) {
      status.hidden = false;
      status.textContent = "正在打开 " + headingLabel(page) + "…";
      try {
        const html = await loadChapter(page);
        if (version !== routeVersion) return;
        mountChapter(page, html);
        currentPage = page;
        status.hidden = true;
      } catch {
        if (version !== routeVersion) return;
        status.textContent = "暂时打不开这一章，可重新加载页面或打开完整 PDF。";
        status.hidden = false;
        return;
      }
    } else status.hidden = true;

    await ensureLayout();
    if (version !== routeVersion) return;
    const target = route.anchor && document.getElementById(route.anchor);
    if (target && chapterBody.contains(target)) {
      if (fromLink) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
      target.scrollIntoView();
    } else if (saved) restorePosition(saved);
    else {
      if (fromLink) chapterTitle.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    ready = true;
    savePosition();
    queueHighlight();
  }

  document.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");
    if (!link || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!desktop.matches && (bookNav.contains(link) || sectionNav.contains(link))) {
      bookOutline.open = false;
      if (smallScreen.matches) sectionOutline.open = false;
    }
    const hash = link.getAttribute("href");
    if (hash === location.hash) {
      event.preventDefault();
      navigate(false, true);
    } else explicitClick = true;
  });
  addEventListener("hashchange", () => {
    const fromLink = explicitClick;
    explicitClick = false;
    navigate(false, fromLink);
  });
  addEventListener("scroll", () => {
    queueHighlight();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(savePosition, 280);
  }, { passive: true });
  addEventListener("resize", () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(async () => {
      if (ready) await ensureLayout();
      queueHighlight();
    });
  });
  addEventListener("pagehide", savePosition);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) savePosition();
  });
  navigate(true);
})();
