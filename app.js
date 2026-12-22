/* Шаблоны сайта: шапка, главная, раздел, карточка разработки. Данные берутся из data.js. */
(function () {
  var S = window.SITE, body = document.body, page = body.dataset.page;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var sec = function (id) { return S.sections.filter(function (s) { return s.id === id; })[0]; };
  var inSec = function (it, id) { return it.section === id || (it.also || []).indexOf(id) >= 0; };
  var byDate = function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; };
  var date = function (d) { var p = d.split("-"); return p[2] + "." + p[1] + "." + p[0]; };
  var norm = function (s) { return String(s).toLowerCase().replace(/ё/g, "е"); };
  var stem = function (q) { q = norm(q).trim(); return q.length > 5 ? q.slice(0, -2) : q.length > 3 ? q.slice(0, -1) : q; };
  var cur = page === "section" ? body.dataset.section : page === "item" ? ((S.items.filter(function (i) { return i.id === new URLSearchParams(location.search).get("id"); })[0] || {}).section) : "";

  /* ---------- шапка и подвал ---------- */
  var nav = S.sections.map(function (s) { return '<a' + (s.id === cur ? ' class="on"' : "") + ' href="' + s.page + '">' + esc(s.title) + "</a>"; }).join("") + '<a href="' + S.me.telegram + '">Telegram</a>';
  body.insertAdjacentHTML("afterbegin", '<header><div class="wrap"><a class="logo" href="index.html">' + esc(S.me.name).replace(" ", " <b>/</b> ") + "</a><nav>" + nav + '</nav></div></header><main id="main"></main>');
  body.insertAdjacentHTML("beforeend", '<footer><div class="wrap"><span>© ' + new Date().getFullYear() + " " + esc(S.me.name) + '</span><a href="' + S.me.telegram + '">Telegram</a></div></footer>');
  var main = document.getElementById("main");

  /* ---------- карточка в сетке ---------- */
  function card(it) {
    var s = sec(it.section), dev = it.status === "dev" || it.status === "soon";
    var pic = it.cover ? '<img loading="lazy" src="' + esc(it.cover) + '" alt="">' : '<span class="ph">' + esc(it.title.charAt(0)) + "</span>";
    return '<a class="item' + (dev ? " dev" : "") + '" href="p.html?id=' + esc(it.id) + '"><div class="pic">' + pic + '<span class="st ' + it.status + '">' + esc(S.statuses[it.status]) + "</span></div>" +
      '<div class="meta"><span>' + esc(s ? s.title : "") + " · " + esc(S.types[it.type] || "") + "</span><h3>" + esc(it.title) + "</h3><p>" + esc(it.short) + "</p>" +
      '<div class="foot"><span>' + esc(it.price || (dev ? "Скоро" : "")) + "</span><span>" + date(it.date) + "</span></div></div></a>";
  }

  /* ---------- каталог с фильтрами и поиском ---------- */
  function catalog(list, chips, key) {
    var id = "c" + Math.random().toString(36).slice(2, 7), state = { f: "", q: "" };
    var html = '<div class="cat" id="' + id + '"><div class="bar"><div class="chips">' +
      [['', "Все", list.length]].concat(chips).map(function (c) { return '<button data-f="' + esc(c[0]) + '"' + (c[0] === "" ? ' class="on"' : "") + (c[2] ? "" : " disabled") + ">" + esc(c[1]) + " <i>" + c[2] + "</i></button>"; }).join("") +
      '</div><input type="search" placeholder="Поиск" aria-label="Поиск по разработкам"></div><div class="grid2"></div><p class="none" hidden>Ничего не нашлось. Напишите, что ищете, в Telegram.</p></div>';
    setTimeout(function () {
      var root = document.getElementById(id), grid = root.querySelector(".grid2");
      function draw() {
        var q = stem(state.q), out = list.filter(function (it) { return (!state.f || key(it, state.f)) && (!q || norm([it.title, it.short, (it.tags || []).join(" "), it.stage || ""].join(" ")).indexOf(q) >= 0); });
        grid.innerHTML = out.map(card).join(""); root.querySelector(".none").hidden = out.length > 0;
      }
      root.querySelectorAll(".chips button").forEach(function (b) { b.onclick = function () { state.f = b.dataset.f; root.querySelectorAll(".chips button").forEach(function (x) { x.classList.toggle("on", x === b); }); draw(); }; });
      root.querySelector("input").oninput = function () { state.q = this.value; draw(); };
      draw();
    });
    return html;
  }

  var contact = function (title, text) { return '<div class="contact"><div class="wrap"><h2 class="disp">' + esc(title) + '</h2><a class="big" href="' + S.me.telegram + '">Написать в Telegram →</a><p>' + esc(text) + "</p></div></div>"; };
  var all = S.items.slice().sort(byDate);

  /* ---------- главная ---------- */
  if (page === "home") {
    var fresh = all.filter(function (i) { return i.status !== "dev" && i.status !== "soon"; }).slice(0, 4);
    main.innerHTML = '<div class="wrap hero2"><h1 class="disp">' + esc(S.me.name).replace(" ", '<br><span class="l2">') + "</span></h1>" +
      '<p class="line">' + esc(S.me.line) + "</p>" + S.me.about.map(function (p) { return '<p class="lead">' + esc(p) + "</p>"; }).join("") +
      '<div class="secs">' + S.sections.map(function (s) { var n = S.items.filter(function (i) { return inSec(i, s.id); }).length; return '<a href="' + s.page + '"><b>' + esc(s.title) + "</b><i>" + n + "</i></a>"; }).join("") + "</div></div>" +
      '<section><div class="wrap"><div class="tag">// все разработки, новые сверху</div>' + catalog(all, S.sections.map(function (s) { return [s.id, s.title, S.items.filter(function (i) { return inSec(i, s.id); }).length]; }), inSec) + "</div></section>" +
      '<section><div class="wrap"><div class="tag">// мысли</div><div class="log">' + S.posts.map(function (p) { return '<div class="entry"><div class="d">' + date(p.date) + "</div><div><p>" + esc(p.text) + "</p>" + (p.href ? '<a class="more" href="' + esc(p.href) + '">' + esc(p.link || "Открыть") + " →</a>" : "") + "</div></div>"; }).join("") + "</div></div></section>" +
      contact("Есть задача?", "Опишите её. Подскажу готовое или скажу, можно ли такое сделать.");
  }

  /* ---------- раздел ---------- */
  if (page === "section") {
    var s = sec(body.dataset.section), list = all.filter(function (i) { return inSec(i, s.id); });
    document.title = s.title + " — " + S.me.name;
    var chips = s.stages ? s.stages.map(function (st) { return [st, st, list.filter(function (i) { return i.stage === st; }).length]; })
      : Object.keys(S.types).map(function (t) { return [t, S.types[t], list.filter(function (i) { return i.type === t; }).length]; }).filter(function (c) { return c[2]; });
    main.innerHTML = '<div class="wrap page"><div class="crumb"><a href="index.html">Главная</a> / ' + esc(s.title) + '</div><h1 class="disp">' + esc(s.title) + '</h1><p class="lead">' + esc(s.about) + "</p></div>" +
      '<section><div class="wrap">' + (list.length ? catalog(list, chips, s.stages ? function (i, f) { return i.stage === f; } : function (i, f) { return i.type === f; }) : '<p class="lead">Здесь пока пусто. Первые разработки появятся скоро.</p>') + "</div></section>" +
      contact("Чего не хватает?", "Напишите, какую задачу приходится делать вручную. Частые задачи становятся следующими разработками.");
  }

  /* ---------- карточка разработки ---------- */
  if (page === "item") {
    var it = S.items.filter(function (i) { return i.id === new URLSearchParams(location.search).get("id"); })[0];
    if (!it) { main.innerHTML = '<div class="wrap page"><h1 class="disp">Не найдено</h1><p class="lead">Такой разработки нет. <a href="index.html">На главную</a></p></div>'; return; }
    var s2 = sec(it.section), media = it.media || [], dev = it.status === "dev" || it.status === "soon";
    document.title = it.title + " — " + S.me.name;
    var thumbs = media.length > 1 ? '<div class="ths">' + media.map(function (m, i) { var src = m.img || m.poster; return '<button class="th' + (i ? "" : " on") + '" data-i="' + i + '" aria-label="' + esc(m.title || "") + '">' + (src ? '<img loading="lazy" src="' + esc(src) + '" alt="">' : '<span class="ph">' + esc((m.title || "•").charAt(0)) + "</span>") + (m.video ? "<i>▶</i>" : "") + "</button>"; }).join("") + "</div>" : "";
    var facts = [["Раздел", '<a href="' + s2.page + '">' + esc(s2.title) + "</a>"], ["Тип", esc(S.types[it.type])], ["Состояние", esc(S.statuses[it.status])]];
    if (it.stage) facts.push(["Этап", esc(it.stage)]);
    if (it.price) facts.push(["Цена", esc(it.price)]);
    facts.push(["Обновлено", date(it.date)]);
    (it.facts || []).forEach(function (f) { facts.push([esc(f[0]), esc(f[1])]); });
    var acts = (it.actions || []).map(function (a, i) { return a.file ? '<button class="btn' + (a.main ? " main" : "") + '" data-file="' + i + '">' + esc(a.label) + "</button>" : '<a class="btn' + (a.main ? " main" : "") + '" href="' + esc(a.href) + '">' + esc(a.label) + "</a>"; }).join("");
    if (!acts) acts = '<a class="btn main" href="' + S.me.telegram + '">' + (dev ? "Узнать о выходе" : "Спросить в Telegram") + "</a>";
    var related = all.filter(function (i) { return i !== it && inSec(i, it.section); }).slice(0, 4);
    main.innerHTML = '<div class="wrap store"><div class="crumb"><a href="index.html">Главная</a> / <a href="' + s2.page + '">' + esc(s2.title) + "</a> / " + esc(it.title) + "</div>" +
      '<div class="gtitle">' + (it.icon ? '<img src="' + esc(it.icon) + '" alt="" width="84" height="84">' : "") + '<h1 class="disp">' + esc(it.title) + "</h1></div>" +
      '<div class="gmain">' + (media.length ? '<div class="gallery"><div class="view" id="view"></div><div class="cpt" id="cpt"></div>' + thumbs + "</div>" : '<div class="gallery"><div class="view empty"><span class="ph">' + esc(it.title.charAt(0)) + "</span></div></div>") +
      '<aside class="cap">' + (it.cover ? '<img class="cover" src="' + esc(it.cover) + '" alt="">' : "") + "<p>" + esc(it.short) + "</p><dl>" + facts.map(function (f) { return "<dt>" + f[0] + "</dt><dd>" + f[1] + "</dd>"; }).join("") + "</dl>" +
      (it.tags ? '<div class="chips2">' + it.tags.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" : "") + "</aside></div>" +
      '<div class="buy"><div><b class="disp">' + esc(it.title) + "</b><span>" + esc(dev ? "Сейчас в разработке. О выходе напишу в канале." : (it.price || "")) + '</span></div><div class="act">' + acts + "</div></div></div>" +
      '<section><div class="wrap two"><div>' + (it.about ? '<div class="tag">// подробнее</div><div class="txt">' + it.about.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" : "") +
      (it.features ? '<div class="list">' + it.features.map(function (f) { return '<div class="row"><b>' + esc(f) + "</b></div>"; }).join("") + "</div>" : "") + "</div>" +
      "<div>" + (related.length ? '<div class="tag">// ещё в разделе «' + esc(s2.title) + '»</div><div class="mini">' + related.map(card).join("") + "</div>" : "") + "</div></div></section>" +
      contact("Есть вопрос?", "Напишите, что получилось, что нет и чего не хватает. Это попадёт в следующую версию.");

    // галерея: картинка, видео из частей, встроенный инструмент
    var urls = {};
    function b64(parts) { return Promise.all(parts.map(function (p) { return fetch(p).then(function (r) { if (!r.ok) throw 0; return r.text(); }); })).then(function (t) { var s = atob(t.join("").replace(/\s+/g, "")), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }); }
    function show(i, play) {
      var m = media[i], v = document.getElementById("view"); if (!v) return;
      document.getElementById("cpt").textContent = m.title || "";
      document.querySelectorAll(".th").forEach(function (b) { b.classList.toggle("on", +b.dataset.i === i); });
      if (m.img) v.innerHTML = '<img src="' + esc(m.img) + '" alt="' + esc(m.title || "") + '">';
      else if (m.embed) v.innerHTML = '<iframe src="' + esc(m.embed) + '" title="' + esc(m.title || it.title) + '" loading="lazy"></iframe>';
      else if (m.video) {
        if (urls[i]) { v.innerHTML = '<video src="' + urls[i] + '" controls autoplay playsinline></video>'; return; }
        if (!play) { v.innerHTML = '<button class="play"><img src="' + esc(m.poster || "") + '" alt=""><i>▶</i><span>' + esc(m.title || "Видео") + "</span></button>"; v.firstChild.onclick = function () { show(i, true); }; return; }
        v.innerHTML = '<div class="wait">Загружаю видео…</div>';
        b64(m.video).then(function (a) { urls[i] = URL.createObjectURL(new Blob([a], { type: "video/mp4" })); if (document.querySelector(".th.on") === null || +document.querySelector(".th.on").dataset.i === i) show(i, true); })
          .catch(function () { v.innerHTML = '<div class="wait">Видео не загрузилось. Обновите страницу.</div>'; });
      }
      v.classList.toggle("tall", !!m.embed);
    }
    if (media.length) { show(0); document.querySelectorAll(".th").forEach(function (b) { b.onclick = function () { show(+b.dataset.i, true); }; }); }
    document.querySelectorAll("[data-file]").forEach(function (b) {
      b.onclick = function () {
        var a = it.actions[+b.dataset.file], t = b.textContent; b.textContent = "Готовлю…"; b.disabled = true;
        b64([a.file]).then(function (bytes) { var l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([bytes], { type: a.mime || "application/octet-stream" })); l.download = a.name; document.body.appendChild(l); l.click(); l.remove(); b.textContent = t; b.disabled = false; })
          .catch(function () { b.textContent = "Не скачалось, попробуйте ещё раз"; b.disabled = false; });
      };
    });
  }
})();
