/* Reading the Rings. Every word comes from data.js (generated from the paper and extras.json). */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const X = T.x, L = T.audit.lenses;
  const ps = (arr) => arr.map((p) => `<p>${p}</p>`).join("");
  const plain = (h) => h.replace(/<[^>]+>/g, "");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- the cross-section
  const C = 200, RADII = [30, 62, 90, 118, 146, 174], WEIGHT = { thick: 16, medium: 8, hair: 2 };
  const SCAR_ANGLE = [-35, 0, 0, 205, 0, 120];
  const FUTURE = [208, 226, 244];
  const pol = (r, deg) => { const a = (deg * Math.PI) / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const f1 = (n) => n.toFixed(1);

  function ringMarkup(l, i, uid) {
    const r = RADII[i], w = WEIGHT[l.weight];
    let drawn = "";
    if (l.texture === "half") {
      // top half solid (the board), bottom half broken (below the board)
      drawn += `<path class="ink" d="M ${C - r} ${C} A ${r} ${r} 0 0 1 ${C + r} ${C}" stroke-width="${w}"/>`;
      drawn += `<path class="ink" d="M ${C + r} ${C} A ${r} ${r} 0 0 1 ${C - r} ${C}" stroke-width="${w}" stroke-dasharray="13 9"/>`;
    } else {
      drawn += `<circle class="ink" cx="${C}" cy="${C}" r="${r}" stroke-width="${w}"${l.texture === "broken" ? ' stroke-dasharray="13 9"' : ""}/>`;
    }
    if (l.scar) {
      const half = l.scar === "short" ? 11 : 14, [x1, y1] = pol(r - half, SCAR_ANGLE[i]), [x2, y2] = pol(r + half, SCAR_ANGLE[i]);
      drawn += `<line class="scar" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke-width="${l.scar === "short" ? 4 : 6}"/>`;
    }
    const mid = `${uid}-m${i}`;
    return `<g class="ring" data-i="${i}">
      <circle class="halo" cx="${C}" cy="${C}" r="${r}"/>
      <circle class="neutral" cx="${C}" cy="${C}" r="${r}"/>
      <mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400"><circle class="sweep" cx="${C}" cy="${C}" r="${r}" pathLength="100" transform="rotate(-90 ${C} ${C})"/></mask>
      <g class="drawn" mask="url(#${mid})">${drawn}</g>
    </g>`;
  }
  function discSVG(uid, opts) {
    opts = opts || {};
    const vb = opts.future ? "-52 -52 504 504" : "0 0 400 400";
    let s = `<svg viewBox="${vb}" role="group" aria-label="${opts.label || ""}">`;
    if (opts.future) s += FUTURE.map((r, k) => `<g class="future" data-k="${k}"><circle class="future-line" cx="${C}" cy="${C}" r="${r}"/><circle class="hit future-hit" cx="${C}" cy="${C}" r="${r}" tabindex="0" role="button" aria-label="Scenario ${k + 1}: ${T.horizon.scenarios[k].name}"/></g>`).join("");
    s += `<circle class="wood" cx="${C}" cy="${C}" r="190"/>`;
    s += L.map((l, i) => ringMarkup(l, i, uid)).join("");
    s += `<circle class="pith" cx="${C}" cy="${C}" r="4"/>`;
    if (opts.hits) s += L.map((l, i) => `<circle class="hit ring-hit" data-i="${i}" cx="${C}" cy="${C}" r="${RADII[i]}" tabindex="0" role="button" aria-label="Ring ${i + 1}: ${l.name}"/>`).join("");
    return s + "</svg>";
  }

  // ---------- text sections
  document.title = T.title + ": " + T.subtitle;
  $("#hero-kicker").textContent = T.abstract;
  $("#t-main").textContent = T.title;
  const [thick, thin] = T.subtitle.split(", ");
  $("#t-thick").textContent = thick + ","; $("#t-thin").textContent = thin;
  $("#thesis").innerHTML = T.thesis;
  $("#byline").textContent = T.byline;
  $("#footer-byline").textContent = T.byline + " · " + T.abstract;
  for (const id of ["nav-tree", "foot-tree"]) $("#" + id).href = T.links.tree;
  for (const id of ["nav-svn", "foot-svn"]) $("#" + id).href = T.links.svn;
  $("#hero-disc").innerHTML = discSVG("hero");

  $("#intro-title").textContent = T.intro.title; $("#intro-prose").innerHTML = ps(T.intro.pars);
  $("#method-title").textContent = T.method.title; $("#method-prose").innerHTML = ps(T.method.pars);
  $("#why-title").textContent = T.why.title; $("#why-prose").innerHTML = ps(T.why.pars) + `<p>${T.why.lead}</p>`;
  $("#two-reg").innerHTML = `<p class="reg chapel">${T.why.chapel}</p><p class="reg ledger">${T.why.ledger}</p>`;
  $("#why-tail").innerHTML = `<p>${T.why.tail}</p>`;
  $("#blind-title").textContent = T.blind.title; $("#blind-prose").innerHTML = ps(T.blind.pars);
  $("#conclusion-title").textContent = T.conclusion.title; $("#conclusion-prose").innerHTML = ps(T.conclusion.pars);
  $("#ws-title").textContent = T.worksheetTitle; $("#ws-lead").textContent = X.worksheetLead;
  $("#ws-button").textContent = X.worksheetButton;
  $("#notes-list").innerHTML = T.notes.map((n) => `<li id="n${n.n}" value="${n.n}">${n.html} <a class="back" href="#top" data-back="${n.n}" aria-label="Back to the text">↩</a></li>`).join("");
  $("#bib-list").innerHTML = T.bibliography.map((b) => `<li>${b}</li>`).join("");

  // ---------- the six rings (read straight through; the disc is a map, not a quiz)
  $("#audit-title").textContent = T.audit.title;
  $("#audit-disc").innerHTML = discSVG("audit", { hits: true, label: "Cross-section of the trunk, six rings" });
  $("#fig-caption").textContent = X.figureCaption;
  $("#fig-legend").innerHTML = `<li><span class="key k-thick"></span><span class="key k-med"></span><span class="key k-hair"></span>${X.legend.weight}</li><li><span class="key k-med"></span><span class="key k-broken"></span><span class="key k-scar"></span>${X.legend.texture}</li>`;
  $("#sentence-lead").innerHTML = T.audit.sentenceLead;
  $("#sentence").innerHTML = T.audit.sentence;
  $("#cards").innerHTML = L.map((l, i) => `
    <article class="card" id="lens-${l.id}" data-i="${i}" tabindex="-1">
      <header class="card-head"><span class="num">${i + 1}</span><div><h3>${l.name}</h3><p class="card-verdict"><span class="pill">${l.verdict}</span></p></div></header>
      <p>${l.html}</p>
    </article>`).join("");
  $("#ring-list").innerHTML = L.map((l, i) => `<li><a href="#lens-${l.id}" data-i="${i}"><span class="rl-name">${l.short}</span><span class="rl-verdict">${l.verdict}</span></a></li>`).join("");
  $$("#audit-disc .ring, #hero-disc .ring").forEach((g) => g.classList.add("revealed", "no-anim"));

  function setActive(i) {
    $$("#audit-disc .ring").forEach((g) => g.classList.toggle("active", Number(g.dataset.i) === i));
    $$("#ring-list a").forEach((a) => a.classList.toggle("active", Number(a.dataset.i) === i));
    $$(".card").forEach((c) => c.classList.toggle("active", Number(c.dataset.i) === i));
  }
  function goTo(i) {
    const card = $("#lens-" + L[i].id);
    card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    setActive(i);
    card.focus({ preventScroll: true });
  }
  $("#cards").addEventListener("pointerover", (e) => { const c = e.target.closest(".card"); if (c) setActive(Number(c.dataset.i)); });
  $("#audit-disc").addEventListener("click", (e) => { const h = e.target.closest(".ring-hit"); if (h) goTo(Number(h.dataset.i)); });
  $("#audit-disc").addEventListener("keydown", (e) => { const h = e.target.closest(".ring-hit"); if (h && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); goTo(Number(h.dataset.i)); } });
  $("#ring-list").addEventListener("click", (e) => { const a = e.target.closest("a"); if (a) { e.preventDefault(); goTo(Number(a.dataset.i)); } });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) setActive(Number(en.target.dataset.i)); }), { rootMargin: "-45% 0px -45% 0px" });
    $$(".card").forEach((c) => io.observe(c));
  }

  // ---------- six marks
  $("#rubric-prose").innerHTML = `<p>${T.audit.rubric}</p>`;
  $("#marks-list").innerHTML = T.marks.map((m) => `<div class="mark r-${m.reading}"><div class="mark-line"><span class="stroke"></span><span class="reading">${m.reading}</span></div><div class="mark-text"><p class="mark-name">${m.mark}</p><p class="mark-practice">${m.practice}</p></div></div>`).join("");

  // ---------- SWOT disc
  $("#swot-title").textContent = T.swot.title;
  $("#swot-intro").innerHTML = `<p>${T.swot.intro}</p>`;
  $("#swot-hint").textContent = X.swotHint;
  const Q = T.swot.quads, QA = { S: [180, 270], W: [270, 360], O: [90, 180], T: [0, 90] };
  function swotSVG() {
    const R = 182, gap = 5;
    let s = `<svg viewBox="-30 -30 460 460" role="group" aria-label="SWOT disc in four quadrants">`;
    s += `<text class="axis" x="${C - 91}" y="-10" text-anchor="middle">${X.swotAxes.helpful}</text><text class="axis" x="${C + 91}" y="-10" text-anchor="middle">${X.swotAxes.harmful}</text>`;
    s += `<text class="axis" transform="translate(-12 ${C - 91}) rotate(-90)" text-anchor="middle">${X.swotAxes.internal}</text><text class="axis" transform="translate(-12 ${C + 91}) rotate(-90)" text-anchor="middle">${X.swotAxes.external}</text>`;
    Q.forEach((q) => {
      const [a0, a1] = QA[q.key], mid = (a0 + a1) / 2, rad = (mid * Math.PI) / 180;
      const ox = gap * Math.sign(Math.cos(rad)), oy = gap * Math.sign(Math.sin(rad));
      const [x0, y0] = pol(R, a0), [x1, y1] = pol(R, a1);
      s += `<g class="quad" data-q="${q.key}" transform="translate(${ox} ${oy})">`;
      s += `<path class="wedge" tabindex="0" role="button" aria-pressed="false" aria-label="${q.name}: ${q.side}, ${q.help}, ${q.items.length} items" d="M ${C} ${C} L ${f1(x0)} ${f1(y0)} A ${R} ${R} 0 0 1 ${f1(x1)} ${f1(y1)} Z"/>`;
      const [lx, ly] = pol(62, mid);
      s += `<text class="q-letter" x="${f1(lx)}" y="${f1(ly + 15)}" text-anchor="middle">${q.key}</text>`;
      const n = q.items.length, outer = Math.min(n, 5), inner = n - outer;
      const row = (count, r, start) => { for (let k = 0; k < count; k++) { const a = a0 + ((k + 1) * (a1 - a0)) / (count + 1); const [dx, dy] = pol(r, a); s += `<circle class="dot" data-needs="${q.items[start + k].needs.join(",")}" cx="${f1(dx)}" cy="${f1(dy)}" r="7"/>`; } };
      row(outer, 156, 0); row(inner, 122, outer);
      s += "</g>";
    });
    return s + "</svg>";
  }
  $("#swot-disc").innerHTML = swotSVG();
  $("#need-chips").innerHTML = T.needs.slice().sort((a, b) => a.n - b.n).map((n) => `<button type="button" class="need-chip s-${n.state}" data-n="${n.n}" aria-pressed="false" title="${plain(n.name)}"><span class="visually-hidden">Need </span>${n.n}</button>`).join("");
  const catSeen = {}; T.needs.forEach((n) => { catSeen[n.cat] = n; });
  $("#need-legend").innerHTML = Object.keys(catSeen).sort().map((c) => `<li><span class="need-chip s-${catSeen[c].state} key-chip" aria-hidden="true"></span>${c}. ${catSeen[c].catName}</li>`).join("");
  let curQ = "S", curN = null;
  function paintSwot() {
    $$("#swot-disc .quad").forEach((g) => { const on = g.dataset.q === curQ; g.classList.toggle("active", on); $(".wedge", g).setAttribute("aria-pressed", String(on)); });
    $$("#swot-disc .dot").forEach((d) => { const has = curN != null && d.dataset.needs.split(",").includes(String(curN)); d.classList.toggle("on", has); d.classList.toggle("off", curN != null && !has); });
    $$("#need-chips .need-chip").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.n) === curN)));
    let h = "";
    if (curN != null) {
      const n = T.needs.find((x) => x.n === curN);
      const hits = Q.map((q) => ({ q, items: q.items.filter((it) => it.needs.includes(curN)) })).filter((x) => x.items.length);
      h += `<div class="need-card screen-only"><p class="panel-kicker">Need ${n.n} · ${n.cat}. ${n.catName}</p><h3>${n.name}</h3><p class="need-response"><strong>Applied response today:</strong> ${n.response}</p>`;
      h += hits.length ? hits.map((x) => `<p class="need-hit"><span class="q-tag">${x.q.name}</span> ${x.items.map((it) => it.html).join(" ")}</p>`).join("") : "";
      h += `<p class="need-link"><a href="${n.url}">See need ${n.n} on Something Versus Nothing →</a></p></div>`;
    }
    h += Q.map((q) => `<div class="quad-block${q.key === curQ ? "" : " print-only"}"><p class="panel-kicker">${q.side} · ${q.help}</p><h3>${q.name}</h3><p>${q.prose}</p><ul class="quad-items">${q.items.map((it) => `<li class="${curN != null && it.needs.includes(curN) ? "hit" : ""}">${it.html}${it.needs.map((x) => ` <button type="button" class="need-tag" data-n="${x}" aria-label="Need ${x}">${x}</button>`).join("")}</li>`).join("")}</ul></div>`).join("");
    $("#swot-panel").innerHTML = h;
  }
  const pickQ = (el) => { const g = el.closest(".quad"); if (g) { curQ = g.dataset.q; paintSwot(); } };
  $("#swot-disc").addEventListener("click", (e) => pickQ(e.target));
  $("#swot-disc").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickQ(e.target); } });
  const pickN = (n) => {
    curN = curN === n ? null : n;
    if (curN != null) { const first = Q.find((q) => q.items.some((it) => it.needs.includes(curN))); if (first && !Q.find((q) => q.key === curQ).items.some((it) => it.needs.includes(curN))) curQ = first.key; }
    paintSwot();
  };
  $("#need-chips").addEventListener("click", (e) => { const b = e.target.closest(".need-chip"); if (b) pickN(Number(b.dataset.n)); });
  $("#swot-panel").addEventListener("click", (e) => { const b = e.target.closest(".need-tag"); if (b) pickN(Number(b.dataset.n)); });
  paintSwot();
  $("#swot-callouts").innerHTML = `<div class="callout"><h3>Two crossings</h3><p>${T.swot.crossings}</p></div><div class="callout"><h3>Against the ten needs</h3><p>${T.swot.against}</p></div>`;
  $("#needs-title").innerHTML = T.needsTitle; $("#needs-lead").innerHTML = T.needsLead;
  $("#needs-table").innerHTML = `<thead><tr><th>Category</th><th>Need</th><th>Applied response</th></tr></thead><tbody>` + T.needs.map((n) => `<tr><td>${n.cat}. ${n.catName}</td><td><a class="need-chip s-${n.state} inline" href="${n.url}" aria-label="Need ${n.n} on Something Versus Nothing">${n.n}</a> ${n.name}</td><td>${n.response}</td></tr>`).join("") + "</tbody>";

  // ---------- horizon
  $("#horizon-title").textContent = T.horizon.title;
  $("#horizon-lead").innerHTML = `<p>${T.horizon.lead}</p>`;
  $("#horizon-disc").innerHTML = discSVG("hz", { future: true, label: "The cross-section with three rings not yet grown" });
  $$("#horizon-disc .ring").forEach((g) => g.classList.add("revealed", "no-anim"));
  $("#horizon-hint").textContent = X.horizonHint;
  $("#scenarios").innerHTML = T.horizon.scenarios.map((s, k) => `<div class="scenario" data-k="${k}"><button type="button" class="sc-head" aria-pressed="false"><span class="num dashed">${k + 1}</span>${s.name}</button><p class="sc-body">${s.html}</p></div>`).join("");
  $("#horizon-close").innerHTML = ps(T.horizon.close);
  function pickS(k) {
    $$("#horizon-disc .future").forEach((g) => g.classList.toggle("active", Number(g.dataset.k) === k));
    $$("#scenarios .scenario").forEach((b) => { const on = Number(b.dataset.k) === k; b.classList.toggle("active", on); $(".sc-head", b).setAttribute("aria-pressed", String(on)); });
  }
  $("#scenarios").addEventListener("click", (e) => { if (e.target.closest("a")) return; const b = e.target.closest(".scenario"); if (b) pickS(Number(b.dataset.k)); });
  const hz = (e) => { const g = e.target.closest(".future"); if (g) { const k = Number(g.dataset.k); pickS(k); $$("#scenarios .scenario")[k].scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" }); } };
  $("#horizon-disc").addEventListener("click", hz);
  $("#horizon-disc").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hz(e); } });
  pickS(0);

  // ---------- footnotes: jump to the note, and back to where the reader was
  let lastRef = null;
  document.addEventListener("click", (e) => {
    const fn = e.target.closest("a.fn");
    if (fn) { lastRef = fn; return; }
    const back = e.target.closest("a.back");
    if (back) {
      e.preventDefault();
      const target = lastRef && lastRef.dataset.n === back.dataset.back && lastRef.isConnected ? lastRef : $$(`a.fn[data-n="${back.dataset.back}"]`).find((a) => a.offsetParent !== null);
      if (target) { target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); target.focus({ preventScroll: true }); }
    }
  });

  // ---------- theme (the theme key is shared with the first two sites)
  const root = document.documentElement;
  try { const saved = localStorage.getItem("ft-theme"); if (saved) root.setAttribute("data-theme", saved); } catch (e) {}
  $("#theme-toggle").addEventListener("click", () => {
    const dark = root.getAttribute("data-theme") === "dark" || (!root.getAttribute("data-theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("ft-theme", next); } catch (e) {}
  });
})();
