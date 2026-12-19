/* ============================================================================
   NORMEDIA — статическая версия для GitHub Pages
   ----------------------------------------------------------------------------
   Контент берётся из data.js (window.NORMEDIA).
   Лайки, комментарии и настройки субтитров хранятся в браузере (localStorage),
   потому что на GitHub Pages нет сервера и базы данных.
   ============================================================================ */
(function () {
  "use strict";

  const data = window.NORMEDIA;
  const site = data.site;
  const foldersBySlug = new Map(data.folders.map((f) => [f.slug, f]));
  const authorsBySlug = new Map(data.authors.map((a) => [a.slug, a]));
  const videosBySlug = new Map(data.videos.map((v) => [v.slug, v]));

  const state = { query: "", sort: "popular", folder: null };

  const SORTS = [
    { key: "popular", label: "Популярное" },
    { key: "new", label: "Новые" },
    { key: "likes", label: "По лайкам" },
  ];

  const GRADIENTS = [
    ["#8b5cf6", "#6366f1"],
    ["#f43f5e", "#fb923c"],
    ["#10b981", "#14b8a6"],
    ["#0ea5e9", "#2563eb"],
    ["#d946ef", "#9333ea"],
    ["#f59e0b", "#f43f5e"],
  ];

  const ICON_PLAY =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5.3c0-.8.9-1.3 1.6-.9l9.2 6.1c.6.4.6 1.3 0 1.7l-9.2 6.1c-.7.4-1.6-.1-1.6-.9z"/></svg>';
  const ICON_LIKE =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10.5V21"/><path d="M15 5.9 14 10h5.8a2 2 0 0 1 1.9 2.6l-2.3 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-7.5a2 2 0 0 1 2-2h2.8a2 2 0 0 0 1.8-1.1L12 2.1a3.1 3.1 0 0 1 3 3.8Z"/></svg>';
  const ICON_SHARE =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V12"/><path d="m16 6-4-4-4 4M12 2v14"/></svg>';
  const ICON_SLIDERS =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 8h10M18 8h2M4 16h4M12 16h8"/><circle cx="16" cy="8" r="2.1"/><circle cx="10" cy="16" r="2.1"/></svg>';

  /* ---------------- helpers ---------------- */
  const $ = (selector) => document.querySelector(selector);

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => {
      if (char === "&") return "&amp;";
      if (char === "<") return "&lt;";
      if (char === ">") return "&gt;";
      if (char === '"') return "&quot;";
      return "&#39;";
    });
  }

  function formatCount(value) {
    const n = Math.round(value);
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(".", ",") + " млн";
    if (n >= 1000) return (n / 1000).toFixed(1).replace(".", ",") + " тыс.";
    return String(n);
  }

  function formatDuration(total) {
    const seconds = Math.max(0, Math.round(total));
    const minutes = Math.floor(seconds / 60);
    return minutes + ":" + String(seconds % 60).padStart(2, "0");
  }

  function formatDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", year: "numeric" }).format(date);
  }

  function relativeTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    const diff = date.getTime() - Date.now();
    const rtf = new Intl.RelativeTimeFormat("ru-RU", { numeric: "auto" });
    const units = [
      ["year", 31536000000],
      ["month", 2592000000],
      ["week", 604800000],
      ["day", 86400000],
      ["hour", 3600000],
      ["minute", 60000],
    ];
    for (let i = 0; i < units.length; i += 1) {
      if (Math.abs(diff) >= units[i][1]) {
        return rtf.format(Math.round(diff / units[i][1]), units[i][0]);
      }
    }
    return "только что";
  }

  function initials(name) {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "N";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function gradientFor(seed) {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 997;
    }
    const pair = GRADIENTS[hash % GRADIENTS.length];
    return "linear-gradient(135deg," + pair[0] + "," + pair[1] + ")";
  }

  function avatarHtml(person, size) {
    const name = esc(person.name);
    if (person.avatarUrl) {
      return (
        '<img class="avatar" src="' + person.avatarUrl + '" width="' + size + '" height="' + size +
        '" alt="' + name + '" loading="lazy" />'
      );
    }
    return (
      '<span class="avatar-fallback" style="width:' + size + "px;height:" + size +
      "px;font-size:" + Math.round(size * 0.36) + "px;background:" + gradientFor(person.name) + '">' +
      esc(initials(person.name)) + "</span>"
    );
  }

  function videosOf(folderSlug) {
    return data.videos.filter((v) => v.folder === folderSlug);
  }

  function totalViews(list) {
    return list.reduce((sum, v) => sum + v.views, 0);
  }

  /* ---------------- localStorage ---------------- */
  function lsGet(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function lsSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* приватный режим — данные просто не сохранятся */
    }
  }

  function getLiked(slug) {
    return window.localStorage.getItem("normedia:like:" + slug) === "1";
  }

  function getComments(slug) {
    const video = videosBySlug.get(slug);
    const seed = (video && video.comments) || [];
    const own = lsGet("normedia:comments:" + slug, []);
    const base = seed.map((c) => ({ name: c.name, text: c.body, date: video.publishedAt }));
    return base.concat(own);
  }

  /* ---------------- home rendering ---------------- */
  function renderStats() {
    const stats = [
      { label: "видео", value: formatCount(data.videos.length) },
      { label: "папок", value: formatCount(data.folders.length) },
      { label: "каналов", value: formatCount(data.authors.length) },
      { label: "просмотров", value: formatCount(totalViews(data.videos)) },
    ];
    $("#stats").innerHTML = stats
      .map((s) => '<div class="stat"><span>' + s.label + "</span><b>" + s.value + "</b></div>")
      .join("");
  }

  function renderHero() {
    const featured = data.videos.slice().sort((a, b) => b.views - a.views)[0];
    if (!featured) return;
    const author = authorsBySlug.get(featured.author);
    $("#hero-play").href = "#/video/" + featured.slug;
    $("#cta-play").href = "#/video/" + featured.slug;
    $("#hero-feature").innerHTML =
      '<a class="hero-feature" href="#/video/' + featured.slug + '">' +
      '<img src="' + featured.thumbnailUrl + '" alt="' + esc(featured.title) + '" />' +
      '<span class="feature-shade"></span>' +
      '<span class="play-circle"><span>' + ICON_PLAY + "</span></span>" +
      '<div class="feature-meta"><small>Сейчас в тренде</small><b>' + esc(featured.title) + "</b>" +
      "<p>" + esc(author.name) + " · " + formatCount(featured.views) + " просмотров</p></div></a>";
  }

  function renderFolders() {
    $("#folders").innerHTML = data.folders
      .map((folder) => {
        const list = videosOf(folder.slug);
        return (
          '<a class="folder-card" href="#/folder/' + folder.slug + '">' +
          '<img src="' + folder.coverUrl + '" alt="' + esc(folder.name) + '" loading="lazy" />' +
          '<span class="folder-shade"></span>' +
          '<div class="folder-meta"><div class="row">' +
          '<span class="folder-emoji" style="background:' + folder.accent + '33">' + folder.emoji + "</span>" +
          "<b>" + esc(folder.name) + "</b></div>" +
          "<p>" + list.length + " видео · " + formatCount(totalViews(list)) + " просмотров</p>" +
          "</div></a>"
        );
      })
      .join("");
  }

  function renderSorts() {
    $("#sorts").innerHTML = SORTS.map(
      (item) =>
        '<button class="chip ' + (state.sort === item.key ? "active" : "") +
        '" data-sort="' + item.key + '" type="button">' + item.label + "</button>",
    ).join("");
  }

  function renderAuthors() {
    $("#authors").innerHTML = data.authors
      .map((author) => {
        const list = data.videos.filter((v) => v.author === author.slug);
        return (
          '<a class="author-card" href="#/author/' + author.slug + '">' +
          '<div class="author-top">' + avatarHtml(author, 48) +
          "<div><b>" + esc(author.name) + "</b><span>" + esc(author.handle) + "</span></div>" +
          "</div>" +
          '<p class="author-bio">' + esc(author.bio) + "</p>" +
          '<div class="author-stats"><span>' + list.length + " видео</span><span>" +
          formatCount(author.subscribers) + " подписчиков</span><span>" +
          formatCount(totalViews(list)) + " просмотров</span></div></a>"
        );
      })
      .join("");
  }

  function renderFooterFolders() {
    $("#footer-folders").innerHTML = data.folders
      .map((folder) => '<a href="#/folder/' + folder.slug + '">' + folder.emoji + " " + esc(folder.name) + "</a>")
      .join(" · ");
  }

  function videoCard(video) {
    const author = authorsBySlug.get(video.author);
    const folder = foldersBySlug.get(video.folder);
    return (
      '<article class="card">' +
      '<a class="card-thumb" href="#/video/' + video.slug + '">' +
      '<img src="' + video.thumbnailUrl + '" alt="' + esc(video.title) + '" loading="lazy" />' +
      '<span class="card-shade"></span>' +
      '<span class="tag"><i style="background:' + folder.accent + '"></i>' + folder.emoji + " " + esc(folder.name) + "</span>" +
      '<span class="duration">' + formatDuration(video.durationSeconds) + "</span>" +
      '<span class="card-play"><span>' + ICON_PLAY + "</span></span></a>" +
      '<div class="card-body">' +
      '<a href="#/author/' + author.slug + '">' + avatarHtml(author, 36) + "</a>" +
      '<div style="min-width:0">' +
      '<a class="card-title" href="#/video/' + video.slug + '">' + esc(video.title) + "</a>" +
      '<a class="card-author" href="#/author/' + author.slug + '">' + esc(author.name) + "</a>" +
      '<p class="card-meta">' + formatCount(video.views) + " просмотров · " + formatDate(video.publishedAt) + "</p>" +
      "</div></div></article>"
    );
  }

  function visibleVideos() {
    let list = data.videos.slice();
    if (state.folder) list = list.filter((v) => v.folder === state.folder);
    if (state.query) {
      const q = state.query.toLowerCase();
      list = list.filter((v) => {
        const author = authorsBySlug.get(v.author);
        const folder = foldersBySlug.get(v.folder);
        return (
          v.title.toLowerCase().indexOf(q) !== -1 ||
          v.description.toLowerCase().indexOf(q) !== -1 ||
          author.name.toLowerCase().indexOf(q) !== -1 ||
          folder.name.toLowerCase().indexOf(q) !== -1
        );
      });
    }
    if (state.sort === "new") list.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    else if (state.sort === "likes") list.sort((a, b) => b.likes - a.likes);
    else list.sort((a, b) => b.views - a.views);
    return list;
  }

  function renderGrid() {
    const list = visibleVideos();
    const folder = state.folder ? foldersBySlug.get(state.folder) : null;

    if (state.query) {
      $("#grid-eyebrow").textContent = "Поиск";
      $("#grid-title").textContent = "Результаты: «" + state.query + "»";
    } else if (folder) {
      $("#grid-eyebrow").textContent = "Папка каталога";
      $("#grid-title").textContent = folder.emoji + " " + folder.name;
    } else {
      $("#grid-eyebrow").textContent = "Каталог";
      $("#grid-title").textContent = "Рекомендуем прямо сейчас";
    }

    $("#grid-meta").textContent =
      list.length + " видео" +
      (folder ? " · " + folder.description : "") +
      (state.query ? " · «" + state.query + "»" : "");

    $("#grid").innerHTML =
      list.length > 0
        ? list.map(videoCard).join("")
        : '<div class="notice" style="grid-column:1/-1">Ничего не найдено. Попробуйте другое слово — например «природа» или «тишина».</div>';
  }

  /* ---------------- overlay ---------------- */
  function openSheet(html) {
    $("#sheet").innerHTML = html;
    $("#overlay").hidden = false;
    document.body.style.overflow = "hidden";
    $("#overlay").scrollTop = 0;
  }

  function closeSheet() {
    $("#overlay").hidden = true;
    document.body.style.overflow = "";
    $("#sheet").innerHTML = "";
  }

  function commentsHtml(slug) {
    const list = getComments(slug);
    if (!list.length) {
      return '<p class="muted" style="margin-top:12px">Комментариев пока нет — станьте первым.</p>';
    }
    return list
      .map((comment) => {
        const person = { name: comment.name };
        return (
          '<div class="comment">' + avatarHtml(person, 36) +
          "<div><b>" + esc(comment.name) + '</b><span class="when">' + relativeTime(comment.date) + "</span>" +
          "<p>" + esc(comment.text) + "</p></div></div>"
        );
      })
      .join("");
  }

  /* ---------------- плеер со стеклянными субтитрами ---------------- */
  const SUB_STORAGE_KEY = "normedia:subtitles:v1";

  function loadSubtitlePrefs() {
    const defaults = site.subtitles;
    const stored = lsGet(SUB_STORAGE_KEY, {});
    return {
      enabled: typeof stored.enabled === "boolean" ? stored.enabled : defaults.enabledByDefault,
      style: ["glass", "aurora", "cinema"].indexOf(stored.style) !== -1 ? stored.style : defaults.style,
      size: ["sm", "md", "lg"].indexOf(stored.size) !== -1 ? stored.size : defaults.size,
      position: stored.position === "top" ? "top" : defaults.position,
    };
  }

  function saveSubtitlePrefs(prefs) {
    lsSet(SUB_STORAGE_KEY, prefs);
  }

  function renderVideo(slug) {
    const video = videosBySlug.get(slug);
    const author = authorsBySlug.get(video.author);
    const folder = foldersBySlug.get(video.folder);
    const liked = getLiked(slug);
    const count = video.likes + (liked ? 1 : 0);
    const cues = video.subtitles || [];
    const hasSubtitles = cues.length > 0;
    const prefs = loadSubtitlePrefs();

    const surfaceClass =
      prefs.style === "aurora" ? "sub-aurora" : prefs.style === "cinema" ? "sub-cinema" : "";

    openSheet(
      '<div class="sheet-head"><span class="tag" style="position:static"><i style="background:' +
        folder.accent + '"></i>' + folder.emoji + " " + esc(folder.name) + "</span>" +
        '<button class="sheet-close" data-close type="button" aria-label="Закрыть">✕</button></div>' +

        '<div class="player-wrap" id="player-wrap" tabindex="0">' +
        '<video id="player" controls playsinline preload="metadata" poster="' + video.thumbnailUrl + '">' +
        '<source src="' + video.videoUrl + '" type="video/mp4" />' +
        "Ваш браузер не поддерживает видео.</video>" +

        (hasSubtitles
          ? '<div class="cc-bar">' +
            '<span class="cc-lang">' + esc(site.subtitles.language) + " · CC</span>" +
            '<button class="cc-btn ' + (prefs.enabled ? "on" : "") + '" id="cc-toggle" type="button" aria-pressed="' +
            prefs.enabled + '" title="Включить/отключить субтитры (C)">CC</button>' +
            '<button class="cc-settings-btn" id="cc-settings" type="button" aria-expanded="false" title="Настройки субтитров">' +
            ICON_SLIDERS + "</button></div>" +

            '<div class="cc-panel" id="cc-panel" hidden>' +
            '<div class="cc-panel-head"><p>Субтитры</p>' +
            '<button type="button" id="cc-close" aria-label="Закрыть">✕</button></div>' +

            '<button class="cc-toggle ' + (prefs.enabled ? "on" : "") + '" id="cc-switch" type="button" aria-pressed="' +
            prefs.enabled + '"><span>Показывать</span><span class="cc-switch"><i></i></span></button>' +

            '<p class="cc-group-label">Стиль</p><div class="cc-options" id="cc-styles">' +
            [["glass", "Glass", "Морозное стекло"], ["aurora", "Aurora", "Неоновое сияние"], ["cinema", "Cinema", "Сдержанный"]]
              .map(function (opt) {
                return '<button class="cc-option ' + (prefs.style === opt[0] ? "active" : "") +
                  '" data-style="' + opt[0] + '" type="button">' + opt[1] + "<small>" + opt[2] + "</small></button>";
              })
              .join("") +
            "</div>" +

            '<p class="cc-group-label">Размер</p><div class="cc-options" id="cc-sizes">' +
            [["sm", "Мелкий"], ["md", "Средний"], ["lg", "Крупный"]]
              .map(function (opt) {
                return '<button class="cc-option ' + (prefs.size === opt[0] ? "active" : "") +
                  '" data-size="' + opt[0] + '" type="button">' + opt[1] + "</button>";
              })
              .join("") +
            "</div>" +

            '<p class="cc-group-label">Позиция</p><div class="cc-options" id="cc-positions">' +
            [["bottom", "Снизу"], ["top", "Сверху"]]
              .map(function (opt) {
                return '<button class="cc-option ' + (prefs.position === opt[0] ? "active" : "") +
                  '" data-position="' + opt[0] + '" type="button">' + opt[1] + "</button>";
              })
              .join("") +
            "</div>" +

            '<p class="cc-note"><i></i> Выбор сохраняется в этом браузере · клавиша C включает/отключает</p>' +
            "</div>" +

            '<div class="subtitle-layer ' + (prefs.position === "top" ? "top" : "") + '" id="subtitle-layer">' +
            '<div class="subtitle-line sub-surface sub-size-' + prefs.size + " " + surfaceClass +
            '" id="subtitle-box" hidden><p class="subtitle-text" id="subtitle-text"></p></div></div>'
          : "") +
        "</div>" +

        "<h2>" + esc(video.title) + "</h2>" +
        '<div class="author-row">' +
        '<a href="#/author/' + author.slug + '">' + avatarHtml(author, 40) + "</a>" +
        '<div><a class="name" href="#/author/' + author.slug + '">' + esc(author.name) + "</a>" +
        '<div class="sub">' + formatCount(author.subscribers) + " подписчиков</div></div>" +
        '<div class="actions">' +
        '<button class="pill ' + (liked ? "active" : "") + '" data-like type="button">' +
        ICON_LIKE + " " + formatCount(count) + "</button>" +
        '<button class="pill" data-share type="button">' + ICON_SHARE + " Поделиться</button>" +
        "</div></div>" +
        '<div class="desc"><div class="desc-meta"><span>' + formatCount(video.views) +
        " просмотров</span><span>" + formatDuration(video.durationSeconds) + "</span><span>" +
        formatDate(video.publishedAt) + "</span></div>" + esc(video.description) + "</div>" +
        '<div class="comments"><b>Комментарии (<span data-comments-count>' + getComments(slug).length +
        "</span>)</b>" +
        '<form class="comment-form" data-comment-form>' +
        '<input name="name" placeholder="Ваше имя" maxlength="60" required />' +
        '<textarea name="text" rows="3" placeholder="Что думаете о видео?" maxlength="800" required></textarea>' +
        '<button class="btn btn-primary" type="submit" style="align-self:flex-start">Отправить</button>' +
        "</form>" +
        '<div data-comments-list>' + commentsHtml(slug) + "</div></div>",
    );

    /* --- субтитры --- */
    if (hasSubtitles) {
      const wrap = $("#player-wrap");
      const player = $("#player");
      const box = $("#subtitle-box");
      const text = $("#subtitle-text");
      const layer = $("#subtitle-layer");
      const toggleBtn = $("#cc-toggle");
      const switchBtn = $("#cc-switch");
      const settingsBtn = $("#cc-settings");
      const panel = $("#cc-panel");
      const current = Object.assign({}, prefs);
      let activeIndex = -1;

      function applyPrefs() {
        saveSubtitlePrefs(current);
        toggleBtn.classList.toggle("on", current.enabled);
        toggleBtn.setAttribute("aria-pressed", String(current.enabled));
        switchBtn.classList.toggle("on", current.enabled);
        switchBtn.setAttribute("aria-pressed", String(current.enabled));
        box.className =
          "subtitle-line sub-surface sub-size-" + current.size + " " +
          (current.style === "aurora" ? "sub-aurora" : current.style === "cinema" ? "sub-cinema" : "");
        layer.classList.toggle("top", current.position === "top");
        document.querySelectorAll("#cc-styles .cc-option").forEach(function (btn) {
          btn.classList.toggle("active", btn.getAttribute("data-style") === current.style);
        });
        document.querySelectorAll("#cc-sizes .cc-option").forEach(function (btn) {
          btn.classList.toggle("active", btn.getAttribute("data-size") === current.size);
        });
        document.querySelectorAll("#cc-positions .cc-option").forEach(function (btn) {
          btn.classList.toggle("active", btn.getAttribute("data-position") === current.position);
        });
        if (!current.enabled) box.hidden = true;
      }

      function updateSubtitles() {
        const time = player.currentTime;
        let index = -1;
        for (let i = 0; i < cues.length; i += 1) {
          if (time >= cues[i].start && time < cues[i].end) {
            index = i;
            break;
          }
        }
        if (index === activeIndex) return;
        activeIndex = index;
        if (!current.enabled || index === -1) {
          box.hidden = true;
          return;
        }
        const words = cues[index].text.split(/\s+/).filter(Boolean);
        text.innerHTML = words
          .map(function (word, i) {
            return '<span class="sub-word" style="animation-delay:' + Math.min(i * 85, 720) + 'ms">' + esc(word) + "</span>";
          })
          .join(" ");
        box.hidden = false;
        box.classList.remove("subtitle-line");
        void box.offsetWidth;
        box.classList.add("subtitle-line");
      }

      player.addEventListener("timeupdate", updateSubtitles);
      player.addEventListener("seeked", updateSubtitles);

      toggleBtn.addEventListener("click", function () {
        current.enabled = !current.enabled;
        applyPrefs();
        updateSubtitles();
      });

      switchBtn.addEventListener("click", function () {
        current.enabled = !current.enabled;
        applyPrefs();
        updateSubtitles();
      });

      settingsBtn.addEventListener("click", function () {
        const open = panel.hidden;
        panel.hidden = !open;
        settingsBtn.setAttribute("aria-expanded", String(open));
      });

      $("#cc-close").addEventListener("click", function () {
        panel.hidden = true;
        settingsBtn.setAttribute("aria-expanded", "false");
      });

      $("#cc-styles").addEventListener("click", function (event) {
        const btn = event.target.closest("[data-style]");
        if (!btn) return;
        current.style = btn.getAttribute("data-style");
        applyPrefs();
      });

      $("#cc-sizes").addEventListener("click", function (event) {
        const btn = event.target.closest("[data-size]");
        if (!btn) return;
        current.size = btn.getAttribute("data-size");
        applyPrefs();
      });

      $("#cc-positions").addEventListener("click", function (event) {
        const btn = event.target.closest("[data-position]");
        if (!btn) return;
        current.position = btn.getAttribute("data-position");
        applyPrefs();
      });

      wrap.addEventListener("keydown", function (event) {
        if (event.key.toLowerCase() === "c") {
          event.preventDefault();
          current.enabled = !current.enabled;
          applyPrefs();
          updateSubtitles();
        } else if (event.key === "Escape" && !panel.hidden) {
          panel.hidden = true;
          settingsBtn.setAttribute("aria-expanded", "false");
        }
      });

      applyPrefs();
      updateSubtitles();
    }

    /* --- лайк --- */
    const likeButton = $("#sheet [data-like]");
    if (likeButton) {
      likeButton.addEventListener("click", function () {
        const key = "normedia:like:" + slug;
        const next = !getLiked(slug);
        if (next) window.localStorage.setItem(key, "1");
        else window.localStorage.removeItem(key);
        likeButton.classList.toggle("active", next);
        likeButton.innerHTML = ICON_LIKE + " " + formatCount(video.likes + (next ? 1 : 0));
      });
    }

    /* --- поделиться --- */
    const shareButton = $("#sheet [data-share]");
    if (shareButton) {
      shareButton.addEventListener("click", function () {
        const url = window.location.href;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(url).catch(function () {});
        }
        const original = shareButton.innerHTML;
        shareButton.textContent = "Ссылка скопирована";
        window.setTimeout(function () {
          shareButton.innerHTML = original;
        }, 2000);
      });
    }

    /* --- комментарии --- */
    const form = $("#sheet [data-comment-form]");
    if (form) {
      const savedName = window.localStorage.getItem("normedia:name");
      if (savedName && form.elements.name) form.elements.name.value = savedName;

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = String(form.elements.name.value || "").trim();
        const text = String(form.elements.text.value || "").trim();
        if (name.length < 2 || !text) return;

        const key = "normedia:comments:" + slug;
        const own = lsGet(key, []);
        own.push({ name: name, text: text, date: new Date().toISOString() });
        lsSet(key, own);
        window.localStorage.setItem("normedia:name", name);

        $("#sheet [data-comments-list]").innerHTML = commentsHtml(slug);
        const counter = $("#sheet [data-comments-count]");
        if (counter) counter.textContent = String(getComments(slug).length);
        form.reset();
        form.elements.name.value = name;
      });
    }
  }

  function renderAuthor(slug) {
    const author = authorsBySlug.get(slug);
    const list = data.videos
      .filter((v) => v.author === slug)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

    const folderSlugs = [];
    list.forEach(function (v) {
      if (folderSlugs.indexOf(v.folder) === -1) folderSlugs.push(v.folder);
    });

    openSheet(
      '<div class="sheet-head"><span class="eyebrow">Канал Normedia</span>' +
        '<button class="sheet-close" data-close type="button" aria-label="Закрыть">✕</button></div>' +
        '<div class="author-row" style="margin-top:0">' + avatarHtml(author, 72) +
        "<div><b style=\"font-size:20px\">" + esc(author.name) + "</b>" +
        '<div class="sub">' + esc(author.handle) + "</div></div></div>" +
        '<p class="lead" style="margin-top:14px">' + esc(author.bio) + "</p>" +
        '<div class="stats"><div class="stat"><span>видео</span><b>' + list.length + "</b></div>" +
        '<div class="stat"><span>подписчиков</span><b>' + formatCount(author.subscribers) + "</b></div>" +
        '<div class="stat"><span>просмотров</span><b>' + formatCount(totalViews(list)) + "</b></div></div>" +
        '<div class="chips" style="margin-top:18px">' +
        folderSlugs
          .map(function (folderSlug) {
            const folder = foldersBySlug.get(folderSlug);
            return '<a class="chip" href="#/folder/' + folder.slug + '">' + folder.emoji + " " + esc(folder.name) + "</a>";
          })
          .join("") +
        "</div>" +
        '<h2 style="margin-top:26px">Видео канала</h2>' +
        '<div class="grid">' + list.map(videoCard).join("") + "</div>",
    );
  }

  /* ---------------- router ---------------- */
  function route() {
    const raw = window.location.hash.replace(/^#/, "") || "/";
    const parts = raw.split("/").filter(Boolean);

    if (parts[0] === "video" && videosBySlug.has(parts[1])) {
      renderVideo(parts[1]);
      return;
    }
    if (parts[0] === "author" && authorsBySlug.has(parts[1])) {
      renderAuthor(parts[1]);
      return;
    }
    if (parts[0] === "folder" && foldersBySlug.has(parts[1])) {
      state.folder = parts[1];
      closeSheet();
      renderGrid();
      const catalog = $("#catalog");
      if (catalog) catalog.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    state.folder = null;
    closeSheet();
    renderGrid();
  }

  /* ---------------- events ---------------- */
  $("#overlay").addEventListener("click", function (event) {
    if (event.target.id === "overlay" || event.target.closest("[data-close]")) {
      if (window.location.hash === "#/" || window.location.hash === "") {
        closeSheet();
      } else {
        window.location.hash = "#/";
      }
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (window.location.hash && window.location.hash !== "#/") {
        window.location.hash = "#/";
      } else {
        closeSheet();
      }
    }
  });

  $("#sorts").addEventListener("click", function (event) {
    const button = event.target.closest("[data-sort]");
    if (!button) return;
    state.sort = button.getAttribute("data-sort");
    renderSorts();
    renderGrid();
  });

  $("#search").addEventListener("input", function (event) {
    state.query = event.target.value.trim();
    renderGrid();
  });

  window.addEventListener("hashchange", route);

  renderStats();
  renderHero();
  renderSorts();
  renderAuthors();
  renderFooterFolders();
  route();
})();
