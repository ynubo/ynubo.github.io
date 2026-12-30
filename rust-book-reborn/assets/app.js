/* ==========================================================================
   Rust понятно — логика сайта (без зависимостей и сборки)
   Работает и по http(s), и при открытии файлов через file://.
   ========================================================================== */
(function () {
  "use strict";

  var TOC = (window.BOOK_TOC && window.BOOK_TOC.chapters) || [];
  var body = document.body;
  var root = body.getAttribute("data-root") || "./";
  var currentChapter = body.getAttribute("data-chapter") || "";
  var isChapterPage = !!currentChapter;

  var LS = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem("rb-ru:" + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem("rb-ru:" + key, JSON.stringify(value)); } catch (e) {}
    }
  };

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function chapterHref(ch, section) {
    return root + ch.href + (section ? "#" + section : "");
  }
  function findChapter(id) {
    for (var i = 0; i < TOC.length; i++) if (TOC[i].id === id) return { ch: TOC[i], index: i };
    return null;
  }

  /* ----------------------------------------------------------------------
     Прочитанные главы
     ---------------------------------------------------------------------- */
  var readSet = {};
  var READ_NAME_PREFIX = "rb-ru-read:";
  var READ_SCHEMA = 2;

  function readIds() {
    return Object.keys(readSet).filter(function (id) { return readSet[id]; });
  }
  function mergeRead(ids) {
    if (!Array.isArray(ids)) return;
    ids.forEach(function (id) { if (typeof id === "string" && id) readSet[id] = true; });
  }

  // Одноразовая миграция: в версии с автоотметкой при открытии главы
  // сохранялись как прочитанные. Сбрасываем эти отметки, чтобы главы не
  // выглядели прочитанными без ведома читателя.
  (function migrateReadSchema() {
    if (LS.get("read-schema", 0) === READ_SCHEMA) return;
    try { localStorage.removeItem("rb-ru:read"); } catch (e) {}
    try { if (window.name && window.name.indexOf(READ_NAME_PREFIX) === 0) window.name = ""; } catch (e) {}
    try {
      var u = new URL(location.href);
      if (u.searchParams.has("r")) {
        u.searchParams.delete("r");
        history.replaceState(null, "", u.href);
      }
    } catch (e) {}
    LS.set("read-schema", READ_SCHEMA);
  })();

  // Откуда берём отметки «прочитано»: window.name (самый свежий канал в этой
  // вкладке), затем ?r= в адресе (перенос между вкладками), затем localStorage
  // (сохранение между заходами). Итоговый набор записываем во все каналы,
  // чтобы главная и главы видели одинаковое состояние.
  function loadRead(preferStorage) {
    readSet = {};
    var source = null;
    if (preferStorage) source = LS.get("read", null);
    if (source === null) {
      try {
        if (window.name && window.name.indexOf(READ_NAME_PREFIX) === 0) {
          var parsed = JSON.parse(window.name.slice(READ_NAME_PREFIX.length));
          if (Array.isArray(parsed)) source = parsed;
        }
      } catch (e) {}
    }
    if (source === null) {
      try {
        var params = new URLSearchParams(location.search);
        if (params.has("r")) source = (params.get("r") || "").split(",").filter(Boolean);
      } catch (e) {}
    }
    if (source === null) source = LS.get("read", []);
    mergeRead(source);
    var ids = readIds();
    LS.set("read", ids);
    try { window.name = READ_NAME_PREFIX + JSON.stringify(ids); } catch (e) {}
  }
  loadRead(false);

  function syncReadUrl(ids) {
    try {
      var u = new URL(location.href);
      if (ids.length) u.searchParams.set("r", ids.join(",")); else u.searchParams.delete("r");
      history.replaceState(null, "", u.href);
    } catch (e) {}
  }

  function readyChapters() { return TOC.filter(function (c) { return c.status === "ready"; }); }
  function readReadyCount() { return readyChapters().filter(function (c) { return readSet[c.id]; }).length; }
  function saveRead() {
    var ids = readIds();
    LS.set("read", ids);
    try { window.name = READ_NAME_PREFIX + JSON.stringify(ids); } catch (e) {}
    syncReadUrl(ids);
  }

  // Передаём отметки дальше по внутренним ссылкам (и убираем ?r=, если прочитанных нет)
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target;
    while (a && a !== document && !(a.tagName === "A" && a.hasAttribute("href"))) a = a.parentNode;
    if (!a || a === document) return;
    var raw = a.getAttribute("href");
    if (!raw || raw.charAt(0) === "#" || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) return;
    if (a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
    try {
      var u = new URL(raw, location.href);
      if (u.protocol !== location.protocol || u.pathname === location.pathname) return;
      var ids = readIds();
      if (ids.length) u.searchParams.set("r", ids.join(",")); else u.searchParams.delete("r");
      a.setAttribute("href", u.href);
    } catch (err) {}
  }, true);

  /* ----------------------------------------------------------------------
     Боковое меню
     ---------------------------------------------------------------------- */
  function renderSidebar() {
    var sidebar = $("#sidebar");
    if (!sidebar) return;
    var ready = readyChapters();
    var readCount = readReadyCount();

    var html = "";
    html += '<div class="sidebar-head">' +
      '<a class="brand" href="' + root + 'index.html">' +
      '<span class="brand-mark" aria-hidden="true">R</span>' +
      '<span>Rust понятно<small>Книга по-русски · коротко и по делу</small></span>' +
      '</a></div>';

    html += '<div class="sidebar-scroll">';
    html += '<a class="toc-home' + (!isChapterPage ? " is-current" : "") + '" href="' + root + 'index.html">' +
      '<span aria-hidden="true">🏠</span> Оглавление книги</a>';
    html += '<nav class="toc" aria-label="Главы книги">';

    TOC.forEach(function (ch) {
      var isCurrent = ch.id === currentChapter;
      html += '<div class="toc-group' + (isCurrent ? " is-current" : "") + '" data-chapter-id="' + esc(ch.id) + '">';
      if (ch.status === "ready") {
        html += '<a class="toc-chapter" href="' + chapterHref(ch) + '"' + (isCurrent ? ' aria-current="page"' : "") + '>' +
          '<span class="toc-num">' + esc(ch.num) + '</span>' +
          '<span class="toc-title">' + esc(ch.short || ch.title) + '</span>' +
          (readSet[ch.id] ? '<span class="toc-read" aria-label="Прочитано" title="Прочитано">✓</span>' : '') +
          '</a>';
        if (ch.sections && ch.sections.length) {
          html += '<ul class="toc-sections">';
          ch.sections.forEach(function (sec) {
            if (!sec.id) return;
            html += '<li><a href="' + chapterHref(ch, sec.id) + '" data-section="' + esc(sec.id) + '"' +
              (isCurrent ? "" : ' data-external="1"') + '>' + esc(sec.title) + '</a></li>';
          });
          html += '</ul>';
        }
      } else {
        html += '<div class="toc-chapter is-planned" aria-disabled="true">' +
          '<span class="toc-num">' + esc(ch.num) + '</span>' +
          '<span class="toc-title">' + esc(ch.short || ch.title) + '</span>' +
          '<span class="toc-badge">скоро</span>' +
          '</div>';
      }
      html += '</div>';
    });

    html += '</nav></div>';
    html += '<div class="sidebar-foot">' +
      '<div>Прочитано <b id="read-count">' + readCount + '</b> из ' + ready.length + ' готовых глав</div>' +
      '<div class="mini-progress" aria-hidden="true"><span id="read-bar" style="width:' +
      (ready.length ? Math.round(readCount / ready.length * 100) : 0) + '%"></span></div>' +
      '<div>Оригинал: <a href="https://doc.rust-lang.org/book/" target="_blank" rel="noopener">doc.rust-lang.org/book</a><br>Лицензия MIT / Apache-2.0</div>' +
      '</div>';

    sidebar.innerHTML = html;

    // закрываем мобильное меню при переходе по внешней ссылке
    $all('a[data-external="1"]', sidebar).forEach(function (a) {
      a.addEventListener("click", closeSidebar);
    });
  }

  /* ----------------------------------------------------------------------
     Мобильное меню
     ---------------------------------------------------------------------- */
  var scrim = null;
  function openSidebar() {
    body.classList.add("sidebar-open");
    var btn = $("#nav-toggle");
    if (btn) btn.setAttribute("aria-expanded", "true");
    if (!scrim) {
      scrim = document.createElement("div");
      scrim.className = "scrim";
      scrim.addEventListener("click", closeSidebar);
      body.appendChild(scrim);
    }
    scrim.hidden = false;
  }
  function closeSidebar() {
    body.classList.remove("sidebar-open");
    var btn = $("#nav-toggle");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (scrim) scrim.hidden = true;
  }
  function initSidebarToggle() {
    var btn = $("#nav-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (body.classList.contains("sidebar-open")) closeSidebar(); else openSidebar();
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("sidebar-open")) closeSidebar();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1020 && body.classList.contains("sidebar-open")) closeSidebar();
    });
  }

  /* ----------------------------------------------------------------------
     Тема и размер шрифта
     ---------------------------------------------------------------------- */
  var FONT_MIN = 0.9, FONT_MAX = 1.25, FONT_STEP = 0.05;
  function currentFont() {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--font-scale"));
    return isNaN(v) ? 1 : v;
  }
  function setFont(v) {
    v = Math.round(Math.max(FONT_MIN, Math.min(FONT_MAX, v)) * 100) / 100;
    document.documentElement.style.setProperty("--font-scale", String(v));
    LS.set("font", v);
  }
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    $all("[data-theme-toggle]").forEach(function (b) {
      b.textContent = theme === "dark" ? "☀️" : "🌙";
      b.setAttribute("aria-label", theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему");
      b.title = theme === "dark" ? "Светлая тема" : "Тёмная тема";
    });
  }
  function initThemeAndFont() {
    var saved = LS.get("theme", null);
    if (saved !== "dark" && saved !== "light") {
      saved = (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
    }
    applyTheme(saved);
    $all("[data-theme-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        LS.set("theme", next);
        applyTheme(next);
      });
    });
    $all("[data-font]").forEach(function (b) {
      b.addEventListener("click", function () {
        setFont(currentFont() + (b.getAttribute("data-font") === "inc" ? FONT_STEP : -FONT_STEP));
      });
    });
  }

  /* ----------------------------------------------------------------------
     Подсветка кода
     ---------------------------------------------------------------------- */
  var RUST_KEYWORDS = {};
  ("as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while union macro_rules yield").split(" ")
    .forEach(function (k) { RUST_KEYWORDS[k] = true; });

  function highlightRust(src) {
    var out = "", i = 0, n = src.length, afterFn = false;
    function emit(cls, txt) {
      out += cls ? '<span class="' + cls + '">' + esc(txt) + "</span>" : esc(txt);
    }
    while (i < n) {
      var rest = src.slice(i), m;

      // пробелы
      if (/\s/.test(src[i])) {
        var j = i; while (j < n && /\s/.test(src[j])) j++;
        emit(null, src.slice(i, j)); i = j; continue;
      }
      // комментарии
      if (src.startsWith("//", i)) {
        var e = src.indexOf("\n", i); if (e < 0) e = n;
        emit("tok-com", src.slice(i, e)); i = e; continue;
      }
      if (src.startsWith("/*", i)) {
        var e2 = src.indexOf("*/", i + 2); e2 = e2 < 0 ? n : e2 + 2;
        emit("tok-com", src.slice(i, e2)); i = e2; continue;
      }
      // сырые строки r#"..."#
      m = /^(?:br|rb|r)(#*)"/.exec(rest);
      if (m) {
        var close = '"' + m[1];
        var e3 = src.indexOf(close, i + m[0].length);
        e3 = e3 < 0 ? n : e3 + close.length;
        emit("tok-str", src.slice(i, e3)); i = e3; continue;
      }
      // обычные строки
      if (src[i] === '"') {
        var j2 = i + 1;
        while (j2 < n) {
          if (src[j2] === "\\") { j2 += 2; continue; }
          if (src[j2] === '"') { j2++; break; }
          j2++;
        }
        emit("tok-str", src.slice(i, j2)); i = j2; continue;
      }
      // символы и времена жизни
      if (src[i] === "'") {
        m = /^'(?:\\u\{[0-9a-fA-F]+\}|\\x[0-9a-fA-F]{2}|\\.|[^'\\])'/.exec(rest);
        if (m) { emit("tok-str", m[0]); i += m[0].length; continue; }
        m = /^'[A-Za-z_][A-Za-z0-9_]*/.exec(rest);
        if (m) { emit("tok-str", m[0]); i += m[0].length; continue; }
        emit(null, src[i]); i++; continue;
      }
      // атрибуты #[...] и #![...]
      if (src[i] === "#" && /^#!?\[/.test(rest)) {
        var depth = 0, j3 = i;
        while (j3 < n) {
          if (src[j3] === "[") depth++;
          else if (src[j3] === "]") { depth--; if (depth === 0) { j3++; break; } }
          j3++;
        }
        emit("tok-attr", src.slice(i, j3)); i = j3; continue;
      }
      // числа
      if (/[0-9]/.test(src[i]) && !/[A-Za-z0-9_]/.test(src[i - 1] || "")) {
        m = /^(?:0x[0-9a-fA-F_]+|0o[0-7_]+|0b[01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)(?:[iu](?:8|16|32|64|128|size)|f(?:32|64))?/.exec(rest);
        if (m) { emit("tok-num", m[0]); i += m[0].length; continue; }
      }
      // идентификаторы
      if (/[A-Za-z_]/.test(src[i])) {
        m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest);
        var word = m[0], j4 = i + word.length;
        if (RUST_KEYWORDS[word]) {
          emit("tok-key", word); i = j4;
          if (/^(fn|struct|enum|trait|mod|type|const|static|union)$/.test(word)) afterFn = true;
          continue;
        }
        if (src[j4] === "!") { emit("tok-mac", word + "!"); i = j4 + 1; continue; }
        if (afterFn) { emit("tok-fn", word); i = j4; afterFn = false; continue; }
        if (/^[A-Z]/.test(word)) { emit("tok-typ", word); i = j4; continue; }
        var k = j4; while (k < n && (src[k] === " " || src[k] === "\t")) k++;
        if (src[k] === "(") { emit("tok-fn", word); i = j4; continue; }
        emit(null, word); afterFn = false; i = j4; continue;
      }
      emit(null, src[i]); afterFn = false; i++;
    }
    return out;
  }

  function highlightToml(src) {
    return src.split("\n").map(function (line) {
      if (/^\s*#/.test(line)) return '<span class="tok-com">' + esc(line) + "</span>";
      if (/^\s*\[.*\]\s*$/.test(line)) return '<span class="tok-typ">' + esc(line) + "</span>";
      var m = /^(\s*)([A-Za-z0-9_.\-]+)(\s*=\s*)(.*)$/.exec(line);
      if (m) {
        return esc(m[1]) + '<span class="tok-key">' + esc(m[2]) + "</span>" + esc(m[3]) +
          '<span class="tok-str">' + esc(m[4]) + "</span>";
      }
      return esc(line);
    }).join("\n");
  }

  function highlightConsole(src) {
    return src.split("\n").map(function (line) {
      var m = /^(\s*)([$>])(\s+)([\s\S]*)$/.exec(line);
      if (m) {
        return esc(m[1]) + '<span class="tok-prompt">' + esc(m[2]) + "</span>" + esc(m[3]) +
          '<span class="tok-cmd">' + esc(m[4]) + "</span>";
      }
      if (/^error(\[|:)/.test(line)) return '<span class="tok-err">' + esc(line) + "</span>";
      if (/^warning(\[|:)/.test(line)) return '<span class="tok-warn">' + esc(line) + "</span>";
      return esc(line);
    }).join("\n");
  }

  var LANG_LABEL = { rust: "Rust", toml: "TOML", console: "Терминал", text: "Вывод", bash: "Терминал", sh: "Терминал" };
  var LANG_TITLE = { rust: "пример на Rust", toml: "Cargo.toml", console: "терминал", text: "вывод программы", bash: "терминал", sh: "терминал" };

  function copyText(text, btn) {
    function done() {
      var old = btn.getAttribute("data-label") || btn.textContent;
      btn.setAttribute("data-label", old);
      btn.textContent = "✓ Скопировано";
      btn.classList.add("is-copied");
      setTimeout(function () {
        btn.textContent = btn.getAttribute("data-label") || "Копировать";
        btn.classList.remove("is-copied");
      }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    done();
  }

  function initCodeBlocks() {
    $all("pre").forEach(function (pre) {
      if (pre.parentNode && pre.parentNode.classList && pre.parentNode.classList.contains("code")) return;
      var lang = (pre.getAttribute("data-lang") || "text").toLowerCase();
      var codeEl = pre.querySelector("code") || pre;
      var source = codeEl.textContent.replace(/^\n+|\s+$/g, "");

      if (lang === "rust") codeEl.innerHTML = highlightRust(source);
      else if (lang === "toml") codeEl.innerHTML = highlightToml(source);
      else if (lang === "console" || lang === "bash" || lang === "sh") codeEl.innerHTML = highlightConsole(source);
      else codeEl.textContent = source;

      var fig = document.createElement("figure");
      fig.className = "code";
      var head = document.createElement("div");
      head.className = "code-head";

      var titleText = pre.getAttribute("data-title") || LANG_TITLE[lang] || "код";
      var title = document.createElement("span");
      title.className = "code-title";
      title.innerHTML = '<span class="code-dot" aria-hidden="true"></span>' + esc(titleText);

      var right = document.createElement("span");
      right.className = "code-head-right";
      var pill = document.createElement("span");
      pill.className = "code-lang";
      pill.textContent = LANG_LABEL[lang] || lang.toUpperCase();
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "Копировать";
      btn.setAttribute("aria-label", "Скопировать код");
      btn.addEventListener("click", function () { copyText(source, btn); });

      if (pill.textContent.toLowerCase() !== titleText.trim().toLowerCase()) right.appendChild(pill);
      right.appendChild(btn);
      head.appendChild(title);
      head.appendChild(right);

      pre.parentNode.insertBefore(fig, pre);
      fig.appendChild(head);
      fig.appendChild(pre);
    });
  }

  /* ----------------------------------------------------------------------
     Якоря у заголовков
     ---------------------------------------------------------------------- */
  function initHeadingAnchors() {
    $all(".prose h2[id], .prose h3[id]").forEach(function (h) {
      var a = document.createElement("a");
      a.className = "anchor";
      a.href = "#" + h.id;
      a.setAttribute("aria-label", "Ссылка на этот раздел");
      a.textContent = "#";
      h.appendChild(a);
    });
  }

  /* ----------------------------------------------------------------------
     Прогресс чтения и активный раздел в меню
     ---------------------------------------------------------------------- */
  function initReadingProgress() {
    if (!isChapterPage) return;
    var track = document.createElement("div");
    track.className = "progress-track";
    track.setAttribute("aria-hidden", "true");
    track.innerHTML = '<div class="progress-bar" id="progress-bar"></div>';
    body.insertBefore(track, body.firstChild);
    var bar = $(".progress-bar", track);

    var links = $all('.toc-sections a[data-section]');
    var headings = links.map(function (a) {
      return document.getElementById(a.getAttribute("data-section"));
    });

    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.scrollY || doc.scrollTop || 0;
      var p = max > 0 ? Math.max(0, Math.min(1, y / max)) : 1;
      bar.style.transform = "scaleX(" + p + ")";

      var activeIdx = -1;
      for (var i = 0; i < headings.length; i++) {
        var h = headings[i];
        if (h && h.getBoundingClientRect().top <= 140) activeIdx = i;
      }
      if (activeIdx === -1 && headings.length) activeIdx = 0;
      links.forEach(function (a, i) { a.classList.toggle("is-active", i === activeIdx); });
    }
    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ----------------------------------------------------------------------
     Кнопка «Прочитано»
     ---------------------------------------------------------------------- */
  function updateReadUi() {
    var btn = $("#mark-read");
    if (btn) {
      var done = !!readSet[currentChapter];
      btn.classList.toggle("is-done", done);
      btn.textContent = done ? "✓ Прочитано" : "Отметить прочитанной";
      btn.setAttribute("aria-pressed", done ? "true" : "false");
    }
    var cnt = $("#read-count");
    if (cnt) cnt.textContent = String(readReadyCount());
    var bar = $("#read-bar");
    if (bar) {
      var ready = readyChapters().length;
      bar.style.width = (ready ? Math.round(readReadyCount() / ready * 100) : 0) + "%";
    }
    var tocLink = $('.toc-group.is-current a.toc-chapter');
    if (tocLink) {
      var mark = $(".toc-read", tocLink);
      if (readSet[currentChapter] && !mark) {
        var s = document.createElement("span");
        s.className = "toc-read"; s.title = "Прочитано"; s.setAttribute("aria-label", "Прочитано"); s.textContent = "✓";
        tocLink.appendChild(s);
      } else if (!readSet[currentChapter] && mark) {
        mark.parentNode.removeChild(mark);
      }
    }
  }
  function syncSidebarReadMarks() {
    $all("#sidebar .toc-group").forEach(function (group) {
      var id = group.getAttribute("data-chapter-id");
      if (!id) return;
      var link = $("a.toc-chapter", group);
      if (!link) return;
      var mark = $(".toc-read", link);
      if (readSet[id] && !mark) {
        var s = document.createElement("span");
        s.className = "toc-read"; s.title = "Прочитано"; s.setAttribute("aria-label", "Прочитано"); s.textContent = "✓";
        link.appendChild(s);
      } else if (!readSet[id] && mark) {
        mark.parentNode.removeChild(mark);
      }
    });
  }

  function refreshReadState(preferStorage) {
    loadRead(preferStorage);
    syncSidebarReadMarks();
    if (isChapterPage) updateReadUi();
    else renderHome();
  }

  function initReadButton() {
    var btn = $("#mark-read");
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (readSet[currentChapter]) delete readSet[currentChapter]; else readSet[currentChapter] = true;
      saveRead();
      updateReadUi();
    });
    updateReadUi();
  }

  /* ----------------------------------------------------------------------
     Навигация «назад / вперёд» внизу главы
     ---------------------------------------------------------------------- */
  function renderChapterNav() {
    var nav = $("#chapter-nav");
    if (!nav) return;
    var found = findChapter(currentChapter);
    if (!found) return;
    var prev = found.index > 0 ? TOC[found.index - 1] : null;
    var next = found.index < TOC.length - 1 ? TOC[found.index + 1] : null;

    function card(ch, dir) {
      if (!ch) return '<span class="nav-card is-spacer" aria-hidden="true"></span>';
      var label = dir === "prev" ? "← Предыдущая" : "Следующая →";
      var inner = '<span class="nav-dir">' + label + '</span><span class="nav-title">' +
        esc(ch.num + ". " + ch.title) + "</span>";
      if (ch.status === "ready") {
        return '<a class="nav-card ' + dir + '" href="' + chapterHref(ch) + '">' + inner + "</a>";
      }
      return '<div class="nav-card ' + dir + ' is-disabled" aria-disabled="true">' + inner +
        '<span class="nav-dir">глава скоро появится</span></div>';
    }
    nav.innerHTML = card(prev, "prev") + card(next, "next");
  }

  /* ----------------------------------------------------------------------
     Главная: список глав и статистика
     ---------------------------------------------------------------------- */
  function renderHome() {
    var list = $("#chapter-list");
    if (!list) return;
    var html = "";
    TOC.forEach(function (ch) {
      var ready = ch.status === "ready";
      if (ready) {
        html += '<a class="chapter-card" href="' + chapterHref(ch) + '">' +
          '<span class="cc-num">' + esc(ch.num) + "</span>" +
          '<span class="cc-body"><span class="cc-title">' + esc(ch.title) + "</span>" +
          '<span class="cc-desc">' + esc(ch.desc) + "</span></span>" +
          '<span class="cc-side">' + (readSet[ch.id] ? '<span class="cc-status is-ready">✓ прочитано</span>' : '<span class="cc-status is-ready">читать</span>') +
          '<span class="cc-arrow" aria-hidden="true">→</span></span></a>';
      } else {
        html += '<div class="chapter-card is-planned">' +
          '<span class="cc-num">' + esc(ch.num) + "</span>" +
          '<span class="cc-body"><span class="cc-title">' + esc(ch.title) + "</span>" +
          '<span class="cc-desc">' + esc(ch.desc) + "</span></span>" +
          '<span class="cc-side"><span class="cc-status">скоро</span></span></div>';
      }
    });
    list.innerHTML = html;

    var ready = readyChapters();
    $all("[data-stat='ready']").forEach(function (el) { el.textContent = String(ready.length); });
    $all("[data-stat='total']").forEach(function (el) { el.textContent = String(TOC.length); });
    $all("[data-stat='read']").forEach(function (el) { el.textContent = String(readReadyCount()); });
    $all("[data-stat='read-total']").forEach(function (el) { el.textContent = String(ready.length); });
    var readStat = $("[data-stat-row='read']");
    if (readStat) readStat.hidden = readReadyCount() === 0;

    // Плашка «Что уже готово» под оглавлением — обновляется сама при добавлении глав
    var progress = $("#home-progress");
    if (progress) {
      var planned = TOC.filter(function (ch) { return ch.status !== "ready"; });
      var note = "<strong>Что уже готово:</strong> ";
      if (planned.length === 0) {
        note += "все " + TOC.length + " глав переведены и переработаны.";
      } else {
        var contiguous = ready.length > 0 && ready.every(function (ch, i) { return ch.num === String(i + 1); });
        if (contiguous && ready.length > 1) {
          note += "главы 1–" + esc(ready.length);
        } else if (ready.length > 0) {
          note += "главы " + ready.map(function (ch) { return esc(ch.num); }).join(", ");
        } else {
          note += "пока ни одной главы";
        }
        note += " переведены и переработаны. Следующая на очереди — глава " +
          esc(planned[0].num) + " «" + esc(planned[0].title) + "».";
      }
      note += " Если нашли опечатку или неточность — просто скажите, поправим.";
      progress.innerHTML = note;
    }

    var firstReady = ready[0];
    $all("[data-first-chapter]").forEach(function (a) {
      if (firstReady) {
        a.setAttribute("href", chapterHref(firstReady));
        a.hidden = false;
      } else {
        a.hidden = true;
      }
    });
  }

  /* ----------------------------------------------------------------------
     Поиск
     ---------------------------------------------------------------------- */
  var searchIndex = (window.SEARCH_INDEX && window.SEARCH_INDEX.entries) || [];
  var searchUi = null;

  function normalize(s) {
    return String(s).toLowerCase().replace(/ё/g, "е");
  }
  function tokenize(q) {
    return normalize(q).split(/[^0-9a-zа-я_]+/i).filter(function (t) { return t.length >= 2 || /^[0-9a-zа-я]$/i.test(t) && t.length === 1 && /[0-9]/.test(t); });
  }

  function buildSearchUi() {
    var overlay = document.createElement("div");
    overlay.className = "search-overlay";
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="search-panel" role="dialog" aria-modal="true" aria-label="Поиск по книге">' +
        '<div class="search-field">' +
          '<span class="search-ico" aria-hidden="true">🔍</span>' +
          '<input id="search-input" type="search" placeholder="Что ищем? Например: заимствование, match, Cargo…" autocomplete="off" spellcheck="false" aria-label="Поисковый запрос">' +
          '<button class="search-close" type="button">Esc</button>' +
        '</div>' +
        '<div class="search-hint">' +
          '<span><kbd>↑</kbd><kbd>↓</kbd> выбрать</span><span><kbd>Enter</kbd> открыть</span><span><kbd>Esc</kbd> закрыть</span>' +
        '</div>' +
        '<div class="search-results" id="search-results" role="listbox"></div>' +
        '<div class="search-foot"><span>Поиск идёт по готовым главам.</span><span>Буквы «е» и «ё» не различаются.</span></div>' +
      '</div>';
    document.body.appendChild(overlay);
    searchUi = {
      overlay: overlay,
      input: $("#search-input", overlay),
      results: $("#search-results", overlay),
      selected: -1,
      items: []
    };

    overlay.addEventListener("mousedown", function (e) { if (e.target === overlay) closeSearch(); });
    $(".search-close", overlay).addEventListener("click", closeSearch);
    searchUi.input.addEventListener("input", function () { runSearch(searchUi.input.value); });
    searchUi.input.addEventListener("keydown", onSearchKey);
    searchUi.results.addEventListener("mousemove", function (e) {
      var a = e.target.closest ? e.target.closest(".search-result") : null;
      if (a) selectResult(Number(a.getAttribute("data-idx")));
    });
  }

  function openSearch() {
    if (!searchUi) buildSearchUi();
    searchUi.overlay.hidden = false;
    document.body.style.overflow = "hidden";
    searchUi.input.focus();
    searchUi.input.select();
    if (!searchUi.input.value) runSearch("");
    else runSearch(searchUi.input.value);
  }
  function closeSearch() {
    if (!searchUi || searchUi.overlay.hidden) return;
    searchUi.overlay.hidden = true;
    document.body.style.overflow = "";
  }
  function selectResult(idx) {
    if (!searchUi) return;
    searchUi.selected = idx;
    $all(".search-result", searchUi.results).forEach(function (a, i) {
      a.classList.toggle("is-selected", i === idx);
      if (i === idx && a.scrollIntoView) a.scrollIntoView({ block: "nearest" });
    });
  }
  function onSearchKey(e) {
    var count = searchUi.items.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (count) selectResult((searchUi.selected + 1 + count) % count);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (count) selectResult((searchUi.selected - 1 + count) % count);
    } else if (e.key === "Enter") {
      if (searchUi.selected >= 0 && searchUi.items[searchUi.selected]) {
        e.preventDefault();
        window.location.href = searchUi.items[searchUi.selected].href;
      } else if (count) {
        e.preventDefault();
        window.location.href = searchUi.items[0].href;
      }
    }
  }

  function makeSnippet(text, tokens) {
    var norm = normalize(text);
    var pos = -1;
    for (var i = 0; i < tokens.length; i++) {
      var p = norm.indexOf(tokens[i]);
      if (p !== -1 && (pos === -1 || p < pos)) pos = p;
    }
    if (pos === -1) pos = 0;
    var start = Math.max(0, pos - 55);
    var end = Math.min(text.length, pos + 135);
    var snippet = (start > 0 ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
    return highlightTokens(esc(snippet), tokens);
  }
  function highlightTokens(html, tokens) {
    tokens.forEach(function (t) {
      if (!t) return;
      try {
        var re = new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[а-яёa-z0-9_]*)", "gi");
        html = html.replace(re, function (m) {
          if (m.indexOf("<") !== -1 || m.indexOf("&") !== -1) return m;
          return "\u0001" + m + "\u0002";
        });
      } catch (e) {}
    });
    return html.replace(/\u0001/g, "<mark>").replace(/\u0002/g, "</mark>");
  }

  function runSearch(query) {
    if (!searchUi) return;
    var tokens = tokenize(query);
    var out = [];
    var q = normalize(query).trim();

    if (!tokens.length) {
      // пустой запрос: показываем быстрые ссылки на готовые главы
      readyChapters().forEach(function (ch) {
        out.push({
          path: "Глава " + ch.num,
          title: ch.title,
          snippet: esc(ch.desc),
          href: chapterHref(ch)
        });
      });
    } else {
      searchIndex.forEach(function (entry) {
        var title = normalize(entry.sectionTitle || "");
        var chapterTitle = normalize(entry.chapterTitle || "");
        var keys = normalize(entry.keywords || "");
        var text = normalize(entry.text || "");
        var score = 0, all = true;
        var body = title + " " + chapterTitle + " " + keys + " " + text;
        for (var i = 0; i < tokens.length; i++) {
          var t = tokens[i];
          if (body.indexOf(t) === -1) { all = false; break; }
          if (title.indexOf(t) !== -1) score += 12;
          if (chapterTitle.indexOf(t) !== -1) score += 6;
          if (keys.indexOf(t) !== -1) score += 8;
          var from = 0, hits = 0, at;
          while ((at = text.indexOf(t, from)) !== -1 && hits < 6) { hits++; from = at + t.length; }
          score += hits;
        }
        if (!all) return;
        // если вся фраза встречается в тексте — бонус
        if (tokens.length > 1 && text.indexOf(tokens.join(" ")) !== -1) score += 10;
        out.push({ score: score, path: "Глава " + entry.chapterNum + " · " + entry.chapterTitle,
          title: entry.sectionTitle, snippet: makeSnippet(entry.text, tokens), href: root + entry.page + "#" + entry.section, scoreN: score });
      });
      out.sort(function (a, b) { return b.scoreN - a.scoreN; });
      out = out.slice(0, 14);
    }

    searchUi.items = out;
    searchUi.selected = out.length ? 0 : -1;
    renderSearchResults(out, tokens, tokens.length > 0, query);
  }

  function renderSearchResults(items, tokens, hasTokens, query) {
    var box = searchUi.results;
    if (!items.length) {
      box.innerHTML = '<div class="search-empty">По запросу «' + esc(query) + '» ничего не нашлось.<br>' +
        'Попробуйте другое слово или проверьте раскладку клавиатуры.</div>';
      return;
    }
    var html = '<ul style="list-style:none;margin:0;padding:0">';
    items.forEach(function (it, i) {
      html += '<li><a class="search-result' + (i === 0 ? " is-selected" : "") + '" data-idx="' + i + '" href="' + it.href + '">' +
        '<span class="sr-path">' + esc(it.path) + "</span>" +
        '<span class="sr-title">' + highlightTokens(esc(it.title), hasTokens ? tokens : []) + "</span>" +
        '<span class="sr-snippet">' + (it.snippet || "") + "</span></a></li>";
    });
    html += "</ul>";
    box.innerHTML = html;
    box.scrollTop = 0;
  }

  function initSearch() {
    var trigger = $("#search-trigger");
    if (trigger) trigger.addEventListener("click", openSearch);

    window.addEventListener("keydown", function (e) {
      var t = e.target || {};
      var typing = t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K" || e.key === "л" || e.key === "Л")) {
        e.preventDefault(); openSearch(); return;
      }
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault(); openSearch(); return;
      }
      if (e.key === "Escape") {
        if (searchUi && !searchUi.overlay.hidden) { e.preventDefault(); closeSearch(); }
      }
    });
    // если на странице есть поле поиска в шапке — открываем по клику
  }

  /* ----------------------------------------------------------------------
     Мелочи
     ---------------------------------------------------------------------- */
  function initMisc() {
    // внешние ссылки в тексте — в новой вкладке
    $all(".prose a[href^='http'], .home a[href^='http']").forEach(function (a) {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
    });
    // текущий год в подвале
    $all("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
    // если ссылка ведёт на якорь этой же страницы — плавно прокручиваем
    $all('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href").slice(1);
        var el = id && document.getElementById(id);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          if (history.replaceState) history.replaceState(null, "", "#" + id);
        }
      });
    });
  }

  /* ----------------------------------------------------------------------
     Запуск
     ---------------------------------------------------------------------- */
  function init() {
    renderSidebar();
    initSidebarToggle();
    initThemeAndFont();
    initCodeBlocks();
    initHeadingAnchors();
    initReadingProgress();
    initReadButton();
    renderChapterNav();
    renderHome();
    initSearch();
    initMisc();
    // При возврате на страницу из кэша браузера (кнопка «Назад») и при
    // изменении отметок в другой вкладке обновляем статусы без перезагрузки.
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) refreshReadState(false);
    });
    window.addEventListener("storage", function (e) {
      if (e.key === "rb-ru:read") refreshReadState(true);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
