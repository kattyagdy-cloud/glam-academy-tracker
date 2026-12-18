/* Glam Academy tracker. Plain JavaScript, no build step. */
(function () {
  "use strict";

  // ---------- themes ----------
  const PEOPLE = {
    olenka: {
      name: "Olenka", face: "img/barbie-face.jpg", theme: "theme-olenka",
      world: "Barbie world", confetti: ["💖", "💎", "✨", "👑", "🩷"], sparkle: ["✨", "💖", "💎"],
      levels: {
        1: { movie: "Barbie in the Nutcracker", emoji: "🩰", sub: "Sugar plum starter pack", bg: "linear-gradient(135deg,rgba(179,18,63,0.55),rgba(232,87,122,0.25) 55%,rgba(247,201,72,0.45)), url(img/lv/o1.jpg) center/cover" },
        2: { movie: "Barbie as the Princess and the Pauper", emoji: "👑", sub: "Two roles, one strategist", bg: "linear-gradient(135deg,rgba(107,63,176,0.55),rgba(155,109,223,0.25) 55%,rgba(63,142,252,0.45)), url(img/lv/o2.jpg) center/cover" },
        3: { movie: "Barbie Mermaidia", emoji: "🧜‍♀️", sub: "Dive into safe automation", bg: "linear-gradient(135deg,rgba(0,140,158,0.55),rgba(0,194,199,0.25) 55%,rgba(126,240,224,0.45)), url(img/lv/o3.jpg) center/cover" },
        4: { movie: "Barbie and the Diamond Castle", emoji: "💎", sub: "Build systems that sparkle every time", bg: "linear-gradient(135deg,rgba(166,74,201,0.55),rgba(214,139,232,0.25) 55%,rgba(243,198,255,0.45)), url(img/lv/o4.jpg) center/cover" },
        5: { movie: "Barbie in the 12 Dancing Princesses", emoji: "💃", sub: "Agents dancing in step", bg: "linear-gradient(135deg,rgba(194,71,125,0.55),rgba(230,164,196,0.25) 55%,rgba(224,184,76,0.45)), url(img/lv/o5.jpg) center/cover" }
      }
    },
    kato: {
      name: "Kato", face: "img/jade-face.jpg", theme: "theme-kato",
      world: "Bratz world", confetti: ["💋", "🖤", "⭐", "💅", "❤️"], sparkle: ["✦", "💋", "🖤"],
      levels: {
        1: { movie: "Starter pack", emoji: "💋", sub: "Bratz glam, level one", bg: "linear-gradient(135deg,rgba(13,13,13,0.55),rgba(43,43,43,0.15) 55%,rgba(200,16,46,0.6)), url(img/lv/k1.jpg) center/cover" },
        2: { movie: "Strategist", emoji: "💋", sub: "Bratz glam, level two", bg: "linear-gradient(135deg,rgba(13,13,13,0.55),rgba(43,43,43,0.15) 55%,rgba(200,16,46,0.6)), url(img/lv/k2.jpg) center/cover" },
        3: { movie: "Rogue, safe foundations", emoji: "💋", sub: "Bratz glam, level three", bg: "linear-gradient(135deg,rgba(13,13,13,0.55),rgba(43,43,43,0.15) 55%,rgba(200,16,46,0.6)), url(img/lv/k3.jpg) center/cover" },
        4: { movie: "Rogue, repeatable systems", emoji: "💋", sub: "Bratz glam, level four", bg: "linear-gradient(135deg,rgba(13,13,13,0.55),rgba(43,43,43,0.15) 55%,rgba(200,16,46,0.6)), url(img/lv/k4.jpg) center/cover" },
        5: { movie: "Alchemist", emoji: "💋", sub: "Bratz glam, level five", bg: "linear-gradient(135deg,rgba(13,13,13,0.55),rgba(43,43,43,0.15) 55%,rgba(200,16,46,0.6)), url(img/lv/k5.jpg) center/cover" }
      }
    }
  };
  const LINK_ONLY = new Set(["F10", "F04", "F06", "F05"]);
  const TYPE_ICON = { "Course": "🎓", "Video": "🎬", "Book summary": "📚", "Reading": "📰", "Practice": "🛠️", "PDF guide": "📄" };
  const STATUS = { not_started: "Not started", in_progress: "In progress", done: "Done", skipped: "Skipped, counts as complete" };
  const PASS = 75;

  // ---------- state ----------
  const S = {
    plan: null, items: [], me: null, viewing: null, tab: "plan", level: 1,
    progress: {}, hours: [], custom: [], filter: "all", open: {}, store: null, email: null
  };

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^https:\/\//.test(u) || /^materials\//.test(u)) ? u : "#";
  const fmt = (n) => (Math.round(Number(n) * 100) / 100).toString();
  const today = () => new Date().toISOString().slice(0, 10);

  // ---------- storage layer ----------
  function localStore() {
    const K = "glam-academy-demo";
    const load = () => JSON.parse(localStorage.getItem(K) || '{"progress":{},"hours":[],"custom":[]}');
    const save = (d) => localStorage.setItem(K, JSON.stringify(d));
    return {
      demo: true,
      async loadAll() { return load(); },
      async saveProgress(person, itemId, row) { const d = load(); d.progress[person + "|" + itemId] = row; save(d); },
      async addHours(entry) { const d = load(); d.hours.push(entry); save(d); },
      async addItem(item) { const d = load(); d.custom.push(item); save(d); },
      async deleteItem(id) { const d = load(); d.custom = d.custom.filter((x) => x.id !== id); save(d); },
      async loadMessages() { return JSON.parse(localStorage.getItem(K + "-chat") || "[]"); },
      async sendMessage(person, body) { const m = JSON.parse(localStorage.getItem(K + "-chat") || "[]"); m.push({ id: m.length + 1, person, body, created_at: new Date().toISOString() }); localStorage.setItem(K + "-chat", JSON.stringify(m)); }
    };
  }

  function remoteStore(client) {
    return {
      demo: false,
      async loadAll() {
        const [p, h, c] = await Promise.all([
          client.from("progress").select("*"),
          client.from("hours_log").select("*"),
          client.from("custom_items").select("*")
        ]);
        if (p.error || h.error || c.error) throw (p.error || h.error || c.error);
        const progress = {};
        p.data.forEach((r) => { progress[r.person + "|" + r.item_id] = r; });
        return { progress, hours: h.data, custom: c.data.map((r) => Object.assign({}, r.data, { id: r.id, addedBy: r.added_by })) };
      },
      async saveProgress(person, itemId, row) {
        const payload = Object.assign({}, row, { person, item_id: itemId, updated_at: new Date().toISOString() });
        const { error } = await client.from("progress").upsert(payload);
        if (error) throw error;
      },
      async addHours(entry) {
        const { error } = await client.from("hours_log").insert(entry);
        if (error) throw error;
      },
      async addItem(item) {
        const { error } = await client.from("custom_items").insert({ id: item.id, data: item, added_by: item.addedBy });
        if (error) throw error;
      },
      async deleteItem(id) {
        const { error } = await client.from("custom_items").delete().eq("id", id);
        if (error) throw error;
      },
      async loadMessages() {
        const { data, error } = await client.from("messages").select("*").order("id", { ascending: false }).limit(200);
        if (error) throw error;
        return data.reverse();
      },
      async sendMessage(person, body) {
        const { error } = await client.from("messages").insert({ person, body });
        if (error) throw error;
      }
    };
  }

  // ---------- derived data ----------
  function allItems() { return S.plan.items.concat(S.custom); }
  function itemsFor(person) { return allItems().filter((i) => i.forWho === "both" || i.forWho === person); }
  function prog(person, item) {
    const row = S.progress[person + "|" + item.id];
    if (row) return row;
    const pre = (item.doneBy || []).indexOf(person) >= 0;
    return { status: pre ? "done" : "not_started", hours_spent: 0, quiz_score: null, quiz_attempts: 0, note: pre ? "Completed before the tracker started" : "", rating: null };
  }
  function counts(person, level) {
    const its = itemsFor(person).filter((i) => level == null || i.level === level);
    const finished = its.filter((i) => { const s = prog(person, i).status; return s === "done" || s === "skipped"; });
    const hoursTotal = its.reduce((a, i) => a + Number(i.hours || 0), 0);
    const hoursLeft = its.filter((i) => finished.indexOf(i) < 0).reduce((a, i) => a + Math.max(0, Number(i.hours || 0) - Number(prog(person, i).hours_spent || 0)), 0);
    return { n: its.length, done: finished.length, pct: its.length ? Math.round(100 * finished.length / its.length) : 0, hoursTotal, hoursLeft };
  }
  function unlocked(person, level) {
    for (let l = 1; l < level; l++) if (counts(person, l).pct < 100) return false;
    return true;
  }
  function weeklyTarget(person) { return Number(localStorage.getItem("glam-target-" + person) || 10); }
  function pace(person) {
    const since = new Date(Date.now() - 28 * 864e5).toISOString().slice(0, 10);
    const logged = S.hours.filter((h) => h.person === person && h.logged_on >= since).reduce((a, h) => a + Number(h.hours), 0);
    const perWeek = logged / 4;
    return perWeek >= 1 ? { perWeek, source: "your last four weeks" } : { perWeek: weeklyTarget(person), source: "your weekly target" };
  }
  function forecast(person, uptoLevel) {
    let left = 0;
    for (let l = 1; l <= uptoLevel; l++) left += counts(person, l).hoursLeft;
    const p = pace(person);
    const weeks = left / p.perWeek;
    const d = new Date(Date.now() + weeks * 7 * 864e5);
    return { left, weeks, date: d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), source: p.source, perWeek: p.perWeek };
  }
  function streak(person) {
    const days = new Set(S.hours.filter((h) => h.person === person).map((h) => h.logged_on));
    let n = 0; const d = new Date();
    while (days.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // ---------- rendering ----------
  function applyTheme(person) {
    document.body.className = PEOPLE[person].theme;
    const box = $("#sparkles"); box.innerHTML = "";
    for (let k = 0; k < 26; k++) {
      const s = document.createElement("span");
      s.textContent = PEOPLE[person].sparkle[k % PEOPLE[person].sparkle.length];
      s.style.left = Math.random() * 100 + "%"; s.style.top = Math.random() * 100 + "%";
      s.style.animationDelay = (Math.random() * 4) + "s"; s.style.fontSize = (10 + Math.random() * 14) + "px";
      box.appendChild(s);
    }
  }

  function avatarScene(person) {
    if (person === "olenka") {
      return `<div class="scene barbie-scene"><span class="lips" style="top:18px;left:22px">💖</span>
        <span class="lips" style="bottom:50px;left:30px">👑</span><span class="lips" style="bottom:60px;right:30px">💎</span>
        <div class="frame"><img src="img/barbie-face.jpg" alt="Olenka's Barbie avatar"></div><div class="label">Olenka</div><img class="sticker sticker-barbie" src="img/sticker-barbie.webp" alt=""></div>`;
    }
    return `<div class="scene jade-scene"><span class="lips" style="top:18px;left:22px">💋</span>
      <span class="lips" style="bottom:50px;left:30px">💎</span><span class="lips" style="bottom:60px;right:30px">💅</span>
      <div class="frame"><img src="img/jade-face.jpg" alt="Jade avatar"></div><div class="label">KATO AS JADE</div><img class="sticker sticker-bratz" src="img/logo-bratz.jpg" alt=""></div>`;
  }

  function topbar() {
    const me = S.me, v = S.viewing;
    const other = me === "kato" ? "olenka" : "kato";
    const tabs = [["plan", v === me ? "My plan" : PEOPLE[v].name + "'s plan"], ["together", "Together"], ["add", "Add an item"]];
    return `<div class="topbar">
      <div class="brand">${v === "olenka" ? "Glam Academy" : "GLAM ACADEMY"}</div>
      <div class="tabs">${tabs.map(([k, t]) => `<button class="tab ${S.tab === k ? "active" : ""}" data-tab="${k}">${esc(t)}</button>`).join("")}
        <button class="tab" data-view="${v === me ? other : me}">${v === me ? "Peek at " + PEOPLE[other].name : "Back to mine"}</button></div>
      <div class="who"><img src="${PEOPLE[me].face}" alt="">${esc(PEOPLE[me].name)}
        ${S.store.demo ? `<button class="linkbtn" data-act="switch-demo">switch person</button>` : `<button class="linkbtn" data-act="signout">sign out</button>`}</div>
    </div>
    ${S.store.demo ? `<div class="banner">Live demo with sample progress. Use “Peek at” to see the other partner's plan or “switch person” to study as her. Changes stay in your browser only.</div>` : ""}`;
  }

  function heroHTML(person) {
    const P = PEOPLE[person], all = counts(person, null);
    const f3 = forecast(person, 3), f5 = forecast(person, 5), st = streak(person);
    const mine = person === S.me;
    const loggedTotal = S.hours.filter((h) => h.person === person).reduce((a, h) => a + Number(h.hours), 0);
    return `<div class="hero">${avatarScene(person)}
      <div><h1>${person === "olenka" ? "Hello, " + P.name + " 💖" : "HEY " + P.name.toUpperCase() + " 💋"}</h1>
      <p class="tag">${esc(P.world)}. ${all.done} of ${all.n} items finished. ${person === "olenka" ? "Every level is a different Barbie film, and each one unlocks when the one before is complete." : "Same Bratz glam on every level. Each one unlocks when the one before is complete."}</p>
      <div class="bar" style="height:16px;background:rgba(0,0,0,0.08)"><i style="width:${all.pct}%;background:linear-gradient(90deg,var(--accent),var(--accent2))"></i></div>
      <div class="stats">
        <div class="stat"><b>${all.pct}%</b><span>of the whole plan</span></div>
        <div class="stat"><b>${f3.date}</b><span>estimated ready for a first client (end of Level 3)</span></div>
        <div class="stat"><b>${f5.date}</b><span>estimated finish of all five levels</span></div>
        <div class="stat"><b>${fmt(loggedTotal)} h</b><span>logged so far, ${st} day streak</span></div>
      </div>
      <div class="pace-row">Forecast uses ${esc(f3.source)}, ${fmt(f3.perWeek)} h a week.
        ${mine ? `Weekly target <input type="number" min="1" max="60" step="1" value="${weeklyTarget(person)}" data-act="target"> h` : ""}</div>
      </div></div>`;
  }

  function levelsHTML(person) {
    const P = PEOPLE[person];
    return `<h2 class="section-title">${person === "olenka" ? "Your movie marathon" : "YOUR LEVELS"}</h2><div class="levels">` +
      S.plan.levels.map((L) => {
        const t = P.levels[L.id], c = counts(person, L.id), open = unlocked(person, L.id);
        return `<button class="level-card ${S.level === L.id ? "active" : ""} ${open ? "" : "locked"}" style="background:${t.bg}" data-level="${L.id}">
          <div class="emoji">${open ? t.emoji : "🔒"}</div><div class="lv">Level ${L.id}, ${esc(L.cls)}</div>
          <div class="movie">${esc(t.movie)}</div><div class="sub">${esc(t.sub)}</div>
          <div class="bar"><i style="width:${c.pct}%"></i></div><div class="pct">${c.done} of ${c.n} done, ${fmt(c.hoursLeft)} h left${open ? "" : ". Locked until Level " + (L.id - 1) + " is complete"}</div></button>`;
      }).join("") + `</div>`;
  }

  function itemHTML(person, item) {
    const p = prog(person, item), open = S.open[item.id], isUnlocked = unlocked(person, item.level), mine = person === S.me && isUnlocked;
    const finished = p.status === "done" || p.status === "skipped";
    const quizInfo = item.quiz && item.quiz.length ? (p.quiz_score != null ? `quiz best ${p.quiz_score}%` : "quiz waiting") : "";
    const meta = [item.type, fmt(item.hours) + " h", item.cost, item.category, quizInfo].filter(Boolean).map(esc).join(" · ");
    const main = (item.resources || [])[0];
    const link = main ? `<p><a class="btn ghost" href="${esc(safeUrl(main.url))}" target="_blank" rel="noopener">${item.summary && !/Book/.test(item.type) ? "Open the original document" : "Open " + esc((item.type || "link").toLowerCase())} ↗</a></p>` : "";
    let body;
    if (LINK_ONLY.has(item.id)) body = link;
    else {
      const first = (String(item.description || "").match(/^.*?[.!?](\s|$)/) || [item.description || ""])[0].trim();
      body = `<p>${esc(first)}</p>` + link;
      if (item.summary) body += `<h4>Summary</h4><p>${esc(item.summary)}</p><h4>Main points for your business</h4><ol class="points">${item.takeaways.map((t) => typeof t === "string" ? `<li>${esc(t)}</li>` :
        `<li><span class="pt">${esc(t.point)}</span><span class="why">💡 ${esc(t.why)}</span><a class="cite" href="${esc(safeUrl(t.url))}" target="_blank" rel="noopener">📎 ${esc(t.cite)}</a></li>`).join("")}</ol>`;
      if (item.exercise) body += `<h4>Exercise</h4><p>${esc(item.exercise)}</p>`;
    }
    if (mine) {
      body += `<div class="controls" data-item="${esc(item.id)}">
        <select data-act="status">${Object.keys(STATUS).map((k) => `<option value="${k}" ${p.status === k ? "selected" : ""}>${STATUS[k]}</option>`).join("")}</select>
        <input type="number" min="0.25" step="0.25" placeholder="hours" style="width:90px" data-act="hours-input">
        <button class="btn ghost" data-act="log">Log hours</button>
        ${item.quiz && item.quiz.length ? `<button class="btn" data-act="quiz">${p.quiz_score != null ? "Retake quiz" : "Take the quiz"}</button>` : ""}
        <span class="stars" title="Rate this resource">${[1, 2, 3, 4, 5].map((n) => `<button data-act="rate" data-n="${n}">${(p.rating || 0) >= n ? (person === "olenka" ? "💖" : "⭐") : "🤍"}</button>`).join("")}</span>
        <textarea data-act="note" placeholder="Notes or a link to your exercise evidence">${esc(p.note || "")}</textarea>
        <button class="btn ghost" data-act="save-note">Save note</button>
        ${finished ? "" : `<button class="btn ghost" data-act="skip">Skip and mark complete</button>`}
        ${item.addedBy ? `<button class="linkbtn" data-act="delete-item">remove this added item</button>` : ""}
        </div><div class="readonly-note">${fmt(p.hours_spent || 0)} h logged${p.completed_on ? ", finished " + esc(p.completed_on) : ""}${p.quiz_attempts ? ", " + p.quiz_attempts + " quiz attempts" : ""}</div>`;
    } else if (person === S.me) {
      body += `<div class="readonly-note">🔒 This level unlocks when Level ${item.level - 1} is complete.</div>`;
    } else {
      body += `<div class="readonly-note">${esc(PEOPLE[person].name)}'s notes. ${esc(p.note || "None yet")}. ${fmt(p.hours_spent || 0)} h logged.</div>`;
    }
    return `<div class="item ${open ? "open" : ""} ${finished ? "done" : ""}" data-id="${esc(item.id)}">
      <div class="item-top" data-act="toggle">${mine ? `<button class="tick ${finished ? "on" : ""}" data-act="tick" title="${finished ? "Untick" : "Tick off"}" aria-label="Tick off">${finished ? "✓" : ""}</button>` : `<div class="item-icon">${TYPE_ICON[item.type] || "✨"}</div>`}
      <div><div class="item-title">${esc(item.title)}</div><div class="item-meta">${meta}</div></div>
      <span class="status-pill st-${esc(p.status)}">${STATUS[p.status] || esc(p.status)}</span></div>
      <div class="item-body">${body}</div></div>`;
  }

  function levelDetailHTML(person) {
    const L = S.plan.levels.find((l) => l.id === S.level), t = PEOPLE[person].levels[S.level];
    let its = itemsFor(person).filter((i) => i.level === S.level);
    const cats = Array.from(new Set(its.map((i) => i.category)));
    if (S.filter === "todo") its = its.filter((i) => ["not_started", "in_progress"].indexOf(prog(person, i).status) >= 0);
    else if (S.filter !== "all") its = its.filter((i) => i.category === S.filter);
    return `<div class="level-head" style="background:${t.bg}"><h2>${t.emoji} ${esc(t.movie)}</h2>
      <p><b>${esc(L.name)}.</b> ${esc(L.goal)}</p><p><b>Milestone.</b> ${esc(L.milestone)}</p>
      ${unlocked(person, S.level) ? "" : `<p>🔒 Locked. Finish every item in Level ${S.level - 1} (done or skipped) to unlock it. You can still look around.</p>`}</div>
      <div class="filters">${[["all", "Everything"], ["todo", "Still to do"]].concat(cats.map((c) => [c, c])).map(([k, n]) =>
        `<button class="chip ${S.filter === k ? "on" : ""}" data-filter="${esc(k)}">${esc(n)}</button>`).join("")}</div>
      <div class="items">${its.map((i) => itemHTML(person, i)).join("") || "<p>Nothing here with this filter.</p>"}</div>`;
  }

  function togetherHTML() {
    const card = (person) => {
      const c = counts(person, null), f3 = forecast(person, 3);
      const lv = S.plan.levels.map((L) => `<div class="row">Level ${L.id}, ${esc(PEOPLE[person].levels[L.id].movie)}<div class="bar"><i style="width:${counts(person, L.id).pct}%"></i></div></div>`).join("");
      return `<div class="duo-card ${person}"><img src="${PEOPLE[person].face}" alt="">
        <h3 class="${person}-h">${esc(PEOPLE[person].name)}</h3><div>${c.done} of ${c.n} items, ${c.pct}%</div>
        <div class="row">First client ready around <b>${esc(f3.date)}</b></div>${lv}</div>`;
    };
    const recent = S.hours.slice().sort((a, b) => (a.logged_on < b.logged_on ? 1 : -1)).slice(0, 8)
      .map((h) => { const it = allItems().find((i) => i.id === h.item_id); return `<li>${esc(h.logged_on)}, ${esc(PEOPLE[h.person].name)} logged ${fmt(h.hours)} h${it ? " on " + esc(it.title) : ""}</li>`; }).join("");
    return `<h2 class="section-title">Barbie meets Bratz</h2><div class="duo">${card("olenka")}${card("kato")}</div>
      <h2 class="section-title">Latest study sessions</h2><div class="form"><ul style="margin:0">${recent || "<li>No hours logged yet.</li>"}</ul></div>`;
  }

  function addHTML() {
    const cats = S.plan.categories.map((c) => `<option>${esc(c)}</option>`).join("");
    const types = Object.keys(TYPE_ICON).map((c) => `<option>${esc(c)}</option>`).join("");
    return `<h2 class="section-title">Add something to the plan</h2>
      <form class="form" id="add-form">
        <label>Title<input name="title" required maxlength="140"></label>
        <div class="two"><label>Level<select name="level">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}">${n}</option>`).join("")}</select></label>
        <label>Category<select name="category">${cats}</select></label></div>
        <div class="two"><label>Type<select name="type">${types}</select></label>
        <label>For<select name="forWho"><option value="both">Both of us</option><option value="kato">Kato</option><option value="olenka">Olenka</option></select></label></div>
        <div class="two"><label>Estimated hours<input name="hours" type="number" min="0.25" step="0.25" value="1"></label>
        <label>Cost<input name="cost" value="Free"></label></div>
        <label>Short description<textarea name="description" rows="2"></textarea></label>
        <label>Practical exercise<textarea name="exercise" rows="2"></textarea></label>
        <label>Completion check<input name="check" placeholder="What counts as done"></label>
        <label>Resource name<input name="rname" placeholder="For example, course page"></label>
        <div class="two"><label>Resource link (https only)<input name="rurl" type="url" placeholder="https://"></label>
        <label>Source<input name="rsource" placeholder="Who publishes it"></label></div>
        <div><button class="btn" type="submit">Add to the plan ✨</button></div>
        <p class="readonly-note">New items are marked unverified until you are happy with the source.</p>
      </form>`;
  }

  function render() {
    const app = $("#app");
    applyTheme(S.viewing);
    let html = topbar();
    if (S.tab === "plan") html += heroHTML(S.viewing) + levelsHTML(S.viewing) + levelDetailHTML(S.viewing);
    else if (S.tab === "together") html += togetherHTML();
    else html += addHTML();
    app.innerHTML = html;
  }

  // ---------- actions ----------
  async function saveRow(item, changes) {
    const person = S.me, cur = prog(person, item);
    const row = {
      status: cur.status, hours_spent: Number(cur.hours_spent || 0), quiz_score: cur.quiz_score, quiz_attempts: cur.quiz_attempts || 0,
      note: cur.note || "", rating: cur.rating, started_on: cur.started_on || null, completed_on: cur.completed_on || null
    };
    Object.assign(row, changes);
    if (row.status === "in_progress" && !row.started_on) row.started_on = today();
    if (row.status === "done" && !row.completed_on) row.completed_on = today();
    if (row.status !== "done") row.completed_on = null;
    try {
      await S.store.saveProgress(person, item.id, row);
      S.progress[person + "|" + item.id] = Object.assign({ person, item_id: item.id }, row);
    } catch (e) { toast("Could not save. " + (e.message || e)); }
  }

  function findItem(id) { return allItems().find((i) => i.id === id); }

  async function onClick(e) {
    const t = e.target.closest("[data-tab],[data-view],[data-level],[data-filter],[data-act]");
    if (!t) return;
    if (t.dataset.tab) { S.tab = t.dataset.tab; return render(); }
    if (t.dataset.view) { S.viewing = t.dataset.view; S.tab = "plan"; return render(); }
    if (t.dataset.level) { S.level = Number(t.dataset.level); S.filter = "all"; render(); const h = document.querySelector(".level-head"); if (h) h.scrollIntoView({ behavior: "smooth" }); return; }
    if (t.dataset.filter) { S.filter = t.dataset.filter; return render(); }
    const act = t.dataset.act;
    if (act === "switch-demo") { localStorage.removeItem("glam-demo-person"); return start(); }
    if (act === "signout") { await S.client.auth.signOut(); S.me = null; return start(); }
    const itemEl = t.closest(".item"); const item = itemEl && findItem(itemEl.dataset.id);
    if (act === "toggle" && item) { S.open[item.id] = !S.open[item.id]; itemEl.classList.toggle("open"); return; }
    if (!item) return;
    if (act === "log") {
      const inp = itemEl.querySelector('[data-act="hours-input"]'); const h = Number(inp.value);
      if (!(h > 0)) return toast("Enter the hours first");
      const entry = { person: S.me, item_id: item.id, hours: h, logged_on: today() };
      try { await S.store.addHours(entry); S.hours.push(entry); } catch (err) { return toast("Could not log hours. " + (err.message || err)); }
      const cur = prog(S.me, item);
      await saveRow(item, { hours_spent: Number(cur.hours_spent || 0) + h, status: cur.status === "not_started" ? "in_progress" : cur.status });
      toast(fmt(h) + " h logged, keep going"); return render();
    }
    if (act === "quiz") return openQuiz(item);
    if (act === "tick") {
      e.stopPropagation();
      const st = prog(S.me, item).status, was = st === "done" || st === "skipped";
      await saveRow(item, { status: was ? "in_progress" : "done" });
      if (!was) celebrate(levelCelebration(item.level));
      return render();
    }
    if (act === "skip") { await saveRow(item, { status: "skipped" }); celebrate(levelCelebration(item.level, "Skipped and marked complete")); return render(); }
    if (act === "rate") { await saveRow(item, { rating: Number(t.dataset.n) }); return render(); }
    if (act === "save-note") { const v = itemEl.querySelector('[data-act="note"]').value.slice(0, 2000); await saveRow(item, { note: v }); return toast("Note saved"); }
    if (act === "delete-item") {
      try { await S.store.deleteItem(item.id); S.custom = S.custom.filter((x) => x.id !== item.id); toast("Item removed"); render(); } catch (err) { toast("Could not remove. " + (err.message || err)); }
    }
  }

  async function onChange(e) {
    const t = e.target;
    if (t.dataset.act === "status") {
      const item = findItem(t.closest(".item").dataset.id);
      await saveRow(item, { status: t.value });
      if (t.value === "done" || t.value === "skipped") celebrate(levelCelebration(item.level));
      render();
    }
    if (t.dataset.act === "target") { localStorage.setItem("glam-target-" + S.me, String(Math.max(1, Number(t.value) || 10))); render(); }
  }

  async function onSubmit(e) {
    if (e.target.id !== "add-form") return;
    e.preventDefault();
    const f = new FormData(e.target), g = (k) => String(f.get(k) || "").trim();
    const url = g("rurl");
    const item = {
      id: "C" + Date.now().toString(36), level: Number(g("level")), category: g("category"), type: g("type"), title: g("title"),
      description: g("description"), exercise: g("exercise"), check: g("check") || "Marked done by you", hours: Number(g("hours")) || 1,
      cost: g("cost") || "Free", forWho: g("forWho"), doneBy: [], quiz: [], summary: null, takeaways: [], verified: false, lang: "en",
      resources: url && /^https:\/\//.test(url) ? [{ name: g("rname") || "Link", url, source: g("rsource") || "Added by " + PEOPLE[S.me].name }] : [],
      addedBy: S.me, addedOn: today()
    };
    if (!item.title) return toast("Add a title first");
    try { await S.store.addItem(item); S.custom.push(item); } catch (err) { return toast("Could not add. " + (err.message || err)); }
    S.tab = "plan"; S.level = item.level; S.filter = "all"; celebrate("Added to Level " + item.level); render();
  }

  // ---------- quiz ----------
  function openQuiz(item) {
    const qs = item.quiz; let i = 0, right = 0, answered = false;
    const card = $("#modal-card"), modal = $("#modal");
    const draw = () => {
      if (i >= qs.length) {
        const score = Math.round(100 * right / qs.length), passed = score >= PASS;
        card.innerHTML = `<h3>${passed ? (S.me === "olenka" ? "You sparkled 💖" : "SLAYED IT 💋") : "Nearly there"}</h3>
          <div class="big-score">${score}%</div><p style="text-align:center">${right} of ${qs.length} right. ${passed ? "Quiz passed." : "You need " + PASS + "% to pass. Have another go when ready."}</p>
          <div class="modal-actions"><button class="btn ghost" data-q="retry">Try again</button><button class="btn" data-q="close">Close</button></div>`;
        const cur = prog(S.me, item);
        saveRow(item, { quiz_score: Math.max(score, cur.quiz_score || 0), quiz_attempts: (cur.quiz_attempts || 0) + 1, status: cur.status === "not_started" ? "in_progress" : cur.status }).then(render);
        if (passed) celebrate("Quiz passed");
        return;
      }
      const [q, opts] = qs[i];
      answered = false;
      card.innerHTML = `<h3>${esc(item.title)}</h3><div class="quiz-progress">Question ${i + 1} of ${qs.length}</div>
        <div class="quiz-q">${esc(q)}</div>${opts.map((o, k) => `<button class="quiz-opt" data-k="${k}">${"ABCD"[k]}. ${esc(o)}</button>`).join("")}
        <div class="modal-actions"><button class="btn ghost" data-q="close">Leave quiz</button><button class="btn" data-q="next" disabled>Next</button></div>`;
    };
    card.onclick = (e) => {
      const opt = e.target.closest(".quiz-opt"), q = e.target.closest("[data-q]");
      if (opt && !answered) {
        answered = true; const k = Number(opt.dataset.k), ans = qs[i][2];
        if (k === ans) right++;
        card.querySelectorAll(".quiz-opt").forEach((b) => { const kk = Number(b.dataset.k); if (kk === ans) b.classList.add("right"); else if (kk === k) b.classList.add("wrong"); });
        card.querySelector('[data-q="next"]').disabled = false;
      }
      if (q) {
        if (q.dataset.q === "close") { modal.classList.add("hidden"); card.onclick = null; return; }
        if (q.dataset.q === "next") { i++; draw(); }
        if (q.dataset.q === "retry") { i = 0; right = 0; draw(); }
      }
    };
    modal.classList.remove("hidden"); draw();
  }

  // ---------- fun ----------
  function levelCelebration(level, base) {
    const msg = base || "Item finished";
    if (counts(S.me, level).pct === 100 && level < 5) return "Level " + level + " complete. Level " + (level + 1) + " unlocked";
    if (counts(S.me, level).pct === 100) return "Every level complete";
    return msg;
  }
  function toast(msg) {
    const d = document.createElement("div"); d.className = "toast"; d.textContent = msg; document.body.appendChild(d);
    setTimeout(() => d.remove(), 2600);
  }
  function celebrate(msg) {
    toast(msg + (S.me === "olenka" ? " 💖" : " 💋"));
    const cv = $("#confetti"), ctx = cv.getContext("2d");
    cv.width = innerWidth; cv.height = innerHeight;
    const set = PEOPLE[S.me].confetti;
    const parts = Array.from({ length: 70 }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5, v: 2 + Math.random() * 4, r: Math.random() * 6, s: 16 + Math.random() * 16, e: set[Math.floor(Math.random() * set.length)] }));
    let f = 0;
    (function tick() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts.forEach((p) => { p.y += p.v; p.x += Math.sin((f + p.r) / 12) * 1.5; ctx.font = p.s + "px serif"; ctx.fillText(p.e, p.x, p.y); });
      if (++f < 160) requestAnimationFrame(tick); else ctx.clearRect(0, 0, cv.width, cv.height);
    })();
  }

  // ---------- start-up ----------
  function loginScreen(onPick, mode) {
    applyTheme("olenka");
    const app = $("#app");
    if (mode === "demo") {
      app.innerHTML = `<div class="login"><h1>Glam Academy</h1><p>Who is studying today?</p>
        <div class="faces"><button data-p="olenka"><img src="img/barbie-face.jpg" alt="">Olenka</button><button class="kato" data-p="kato"><img src="img/jade-face.jpg" alt="">Kato</button></div>
        <p style="font-size:0.85rem">Demo mode. Progress stays in this browser until Supabase is connected.</p></div>`;
      app.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => onPick(b.dataset.p)));
      return;
    }
    app.innerHTML = `<div class="login"><h1>Glam Academy</h1>
      <div class="faces"><div><img src="img/barbie-face.jpg" alt="">Olenka</div><div class="kato"><img src="img/jade-face.jpg" alt="">Kato</div></div>
      <p>Sign in with your email and your password.</p>
      <form id="login-form"><input type="email" name="email" required autocomplete="username" placeholder="you@example.com"><br>
      <input type="password" name="password" required autocomplete="current-password" placeholder="Your password" style="margin-top:10px"><br>
      <button class="btn" type="submit">Let me in ✨</button></form>
      <p style="font-size:0.85rem"><a href="#" id="magic-link">Forgot it? Email me a sign-in link instead</a></p>
      <p id="login-msg" style="font-size:0.9rem"></p></div>`;
    $("#login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      $("#login-msg").textContent = "Checking…";
      const { error } = await S.client.auth.signInWithPassword({ email: String(f.get("email")).trim(), password: String(f.get("password")) });
      $("#login-msg").textContent = error ? "That did not work. Check the email and password and try again." : "";
    });
    $("#magic-link").addEventListener("click", async (e) => {
      e.preventDefault();
      const email = String(new FormData($("#login-form")).get("email") || "").trim();
      if (!email) { $("#login-msg").textContent = "Type your email first, then click the link again."; return; }
      const { error } = await S.client.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: false } });
      $("#login-msg").textContent = error ? "That did not work. " + error.message : "Check your inbox for the link.";
    });
  }

  async function boot(person) {
    S.me = person; S.viewing = person; S.tab = "plan"; S.level = 1;
    const d = await S.store.loadAll();
    S.progress = d.progress || {}; S.hours = d.hours || []; S.custom = d.custom || [];
    const first = S.plan.levels.find((L) => counts(person, L.id).pct < 100);
    S.level = first ? first.id : 1;
    const lp = Number(new URLSearchParams(location.search).get("level"));
    if (lp >= 1 && lp <= 5) S.level = lp;
    render();
    initChat();
  }

  // ---------- chat in the corner ----------
  const chat = { open: false, msgs: [], timer: null, broken: false };
  function lastSeen() { return Number(localStorage.getItem("glam-chat-seen-" + S.me) || 0); }
  function initChat() {
    if ($("#chat")) return;
    const box = document.createElement("div");
    box.id = "chat";
    box.innerHTML = `<div class="chat-panel phone" hidden>
        <img class="phone-img" src="img/phone.webp" alt="">
        <div class="phone-screen">
          <div class="lcd-head"><span>✉ Just us two</span><span class="lcd-clock"></span></div>
          <div class="chat-list"></div>
          <form class="chat-form"><input name="m" maxlength="1000" autocomplete="off" placeholder="Type a txt…"><button class="lcd-send" type="submit">OK</button></form>
        </div>
        <button class="key key-send" data-k="send" aria-label="Send"></button>
        <button class="key key-text" data-k="send" aria-label="Send"></button>
        <button class="key key-back" data-k="close" aria-label="Close"></button>
        <button class="key key-end" data-k="close" aria-label="Close"></button>
      </div>
      <button class="chat-bubble" aria-label="Open chat"><img src="img/phone-small.webp" alt=""><span class="chat-badge" hidden></span></button>`;
    document.body.appendChild(box);
    box.querySelector(".chat-bubble").addEventListener("click", () => toggleChat(!chat.open));
    box.querySelectorAll(".key").forEach((k) => k.addEventListener("click", () => {
      if (k.dataset.k === "close") toggleChat(false); else box.querySelector(".chat-form").requestSubmit();
    }));
    box.querySelector(".chat-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = e.target.m, body = input.value.trim();
      if (!body) return;
      input.value = "";
      try { await S.store.sendMessage(S.me, body); } catch (err) { input.value = body; toast("Message not sent. " + (err.message || err)); return; }
      pollChat();
    });
    setInterval(() => { const c = box.querySelector(".lcd-clock"); if (c) c.textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); }, 1000);
    pollChat();
  }
  function toggleChat(open) {
    chat.open = open;
    $("#chat .chat-panel").hidden = !open;
    if (open) { drawChat(); $("#chat input").focus(); }
    pollChat();
  }
  async function pollChat() {
    clearTimeout(chat.timer);
    try { chat.msgs = await S.store.loadMessages(); chat.broken = false; } catch (e) { chat.broken = true; }
    drawChat();
    chat.timer = setTimeout(pollChat, chat.open ? 4000 : 20000);
  }
  function drawChat() {
    const box = $("#chat"); if (!box) return;
    const newest = chat.msgs.length ? chat.msgs[chat.msgs.length - 1].id : 0;
    const unread = chat.msgs.filter((m) => m.id > lastSeen() && m.person !== S.me).length;
    const badge = box.querySelector(".chat-badge");
    badge.hidden = chat.open || !unread; badge.textContent = unread;
    box.querySelector(".chat-bubble").classList.toggle("ring", !chat.open && unread > 0);
    if (!chat.open) return;
    localStorage.setItem("glam-chat-seen-" + S.me, newest);
    const list = box.querySelector(".chat-list");
    if (chat.broken) { list.innerHTML = `<p class="chat-empty">The chat needs one setup step in Supabase (run chat.sql).</p>`; return; }
    list.innerHTML = chat.msgs.length ? chat.msgs.map((m) => {
      const t = new Date(m.created_at);
      const when = t.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + " " + t.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      return `<div class="msg ${m.person === S.me ? "mine" : ""} ${esc(m.person)}"><span class="who">${esc(PEOPLE[m.person] ? PEOPLE[m.person].name : m.person)} · ${when}</span>${esc(m.body)}</div>`;
    }).join("") : `<p class="chat-empty">No messages yet. Say hi 💕</p>`;
    list.scrollTop = list.scrollHeight;
  }

  async function start() {
    if (!S.plan) S.plan = await (await fetch("data/plan-data.json")).json();
    const cfg = window.TRACKER_CONFIG || {};
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.supabase) {
      S.store = localStore();
      const asParam = new URLSearchParams(location.search).get("as");
      if (asParam === "kato" || asParam === "olenka") localStorage.setItem("glam-demo-person", asParam);
      const saved = localStorage.getItem("glam-demo-person");
      if (saved) return boot(saved);
      return loginScreen((p) => { localStorage.setItem("glam-demo-person", p); boot(p); }, "demo");
    }
    if (!S.client) {
      S.client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      S.client.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_IN" && !S.me) setTimeout(start, 0); });
    }
    S.store = remoteStore(S.client);
    const { data } = await S.client.auth.getSession();
    if (!data.session) return loginScreen(null, "email");
    const email = data.session.user.email;
    const { data: rows, error } = await S.client.from("allowed_users").select("email,person");
    const mine = (rows || []).find((r) => r.email.toLowerCase() === String(email).toLowerCase());
    if (error || !mine) {
      $("#app").innerHTML = `<div class="login"><h1>Glam Academy</h1><p>This address is not on the guest list.</p><button class="btn" id="so">Sign out</button></div>`;
      $("#so").onclick = async () => { await S.client.auth.signOut(); start(); };
      return;
    }
    try { await boot(mine.person); } catch (e) { $("#app").innerHTML = `<div class="login"><p>Could not load your progress. ${esc(e.message || e)}</p></div>`; }
  }

  document.addEventListener("click", onClick);
  document.addEventListener("change", onChange);
  document.addEventListener("submit", onSubmit);
  start();
})();
