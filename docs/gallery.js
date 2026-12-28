/* The page around the model: tabs, part list, switches, labels, cards, photos and figure export. */
{
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null)); return e; };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), touch = matchMedia("(pointer: coarse)").matches;
  const part = {}; PARTS.forEach((p, i) => { p.i = i + 1; part[p.id] = p; });
  const tabOf = id => TABS.find(t => t.id === id) || TABS[0], amazon = a => "https://www.amazon.com/dp/" + a;
  const stage = $("#stage"), view = $("#gl"), over = $("#ov"), ink = over.getContext("2d"), side = $("#side"), tip = $("#tip");
  const FONT = "Arial, Helvetica, sans-serif", DONE = 128;

  /* ---------- state ---------- */
  const S = { tab: TABS[0].id, sel: null, alone: false, cut: false, labels: innerWidth > 720, real: false, head: true, water: true, bought: true, apart: 0, hide: [] };
  let V = { az: -138, el: 12, c: [0, 0, 200], vh: 900 }, fitted = true, spin = 0;     // spin: how far the parts are apart right now, 0…1
  let studio = null, T = null, W = 1, H = 1, dpr = 1, count = DONE, dirty = false, move = null, busy = false, asleep = true, last = 0, per = 2, spots = new Map(), spotted = false, hits = [], ground = null, colours = {};

  const shown = () => S.alone && S.sel ? [S.sel] : tabOf(S.tab).parts.filter(id => !S.hide.includes(id) && (S.bought || part[id].k === "made") && (S.head || id !== "head") && (S.water || id !== "water"));
  const list = () => { const ids = shown(), one = S.alone && S.sel; return ids.map(id => ({ id, cut: S.cut, real: S.real, solo: !!one && !!part[id].solo, at: one ? [0, 0, 0] : (part[id].ex || [0, 0, 0]).map(x => x * spin), fade: S.sel && !one ? S.sel === id ? -.7 : .8 : 0 })); };

  /* ---------- labels, used on screen and in saved figures ---------- */
  function annotate(g, w, h, o) {
    const fs = o.fs, gap = fs * 1.5, top = fs * 1.4, bottom = h - fs * (o.bar ? 3.4 : 1.4), face = made => `${made ? 700 : 400} ${fs}px ${FONT}`, boxes = [], words = [];
    const least = k => k.splice(k.indexOf(k.reduce((a, b) => (b.lab - a.lab || b.n0 - a.n0) < 0 ? b : a)), 1);   // drops the least important label
    g.save(); g.textBaseline = "middle"; g.lineJoin = "round"; g.lineCap = "round";
    for (const a of o.items) { g.font = face(a.made); a.w = g.measureText(a.n).width; }
    const write = (group, left, ys, reach = () => 0) => { const wide = Math.max(0, ...group.map(a => a.w)), edge = left ? o.pad + wide : w - o.pad - wide;
      group.forEach((a, i) => {
        const y = ys[i], x0 = left ? edge + fs * .45 : edge - fs * .45, run = fs * .9 + reach(i), x1 = left ? x0 + run : x0 - run, faint = o.sel && o.sel !== a.id;
        g.globalAlpha = faint ? .35 : 1; g.strokeStyle = o.halo; g.lineWidth = o.lw * 2.8; g.beginPath(); for (const [px, py] of [[a.x, a.y], ...(a.more || [])]) { g.moveTo(x0, y); g.lineTo(x1, y); g.lineTo(px, py); } g.stroke();
        g.strokeStyle = o.ink; g.lineWidth = o.lw; g.stroke();
        g.fillStyle = o.ink; for (const [px, py] of [[a.x, a.y], ...(a.more || [])]) { g.beginPath(); g.arc(px, py, o.lw * 2.1, 0, 7); g.fill(); }
        words.push(() => { g.globalAlpha = faint ? .35 : 1; g.font = face(a.made); g.textAlign = left ? "right" : "left"; g.strokeStyle = o.halo; g.lineWidth = fs * .35; g.strokeText(a.n, edge, y); g.fillStyle = a.made ? o.ink : o.soft; g.fillText(a.n, edge, y); });
        boxes.push({ id: a.id, x0: left ? edge - a.w : edge, x1: left ? edge : edge + a.w, y0: y - gap / 2, y1: y + gap / 2 });
      }); };
    const sorted = o.band ? [] : [...o.items].sort((a, b) => a.x - b.x), L = sorted.filter(a => a.x <= o.cx), R = sorted.filter(a => a.x > o.cx);   // cx = -1 puts every label on the right
    while (o.cx >= 0 && L.length - R.length > 1) R.unshift(L.pop());
    while (o.cx >= 0 && R.length - L.length > 1) L.push(R.shift());
    const room = Math.max(1, Math.floor((bottom - top) / gap) + 1), cap = o.max ? Math.min(o.max, room) : room;
    for (const [group, left] of [[L, true], [R, false]]) {
      while (group.length > cap) least(group);
      group.sort((a, b) => a.y - b.y);
      // spread the labels evenly while keeping each one close to its part
      const pools = []; group.forEach((a, i) => { let p = { s: clamp(a.y, top, bottom) - i * gap, n: 1 }; while (pools.length && pools.at(-1).s / pools.at(-1).n > p.s / p.n) { const q = pools.pop(); p = { s: p.s + q.s, n: p.n + q.n }; } pools.push(p); });
      const ys = []; for (const p of pools) for (let i = 0; i < p.n; i++) ys.push(p.s / p.n);
      const last = group.length - 1, lift = Math.max(0, (ys[last] || 0) + last * gap - bottom), drop = Math.max(0, top - (ys[0] ?? top));
      write(group, left, ys.map((y, i) => y + i * gap - lift + drop));
    }
    // or in four blocks above and below it: sorted by angle, each row starting a little further in, and two labels swapped where their lines would cross
    const turned = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), cross = (a, b, c, d) => turned(a, b, c) * turned(a, b, d) < 0 && turned(c, d, a) * turned(c, d, b) < 0;
    if (o.band) { const [y0, y1, rows] = o.band, all = [...o.items].sort((a, b) => a.y - b.y), half = k => k.splice(0, Math.ceil(k.length / 2)), widest = k => Math.max(0, ...k.map(a => a.w)); while (all.length > rows * 4) least(all);
      for (const [row, up] of [[half(all), true], [all, false]]) { row.sort((a, b) => a.x - b.x); const L = half(row), R = row, step = clamp((w - 2 * o.pad - widest(L) - widest(R) - fs * 3.5) / 2 / rows, 0, fs * .75);
        for (const [group, left] of [[L, true], [R, false]]) { const n = group.length, first = up ? y0 - n * gap : y1 + gap, ym = first + (n - 1) * gap / 2, x0 = o.pad + widest(group) + fs * 1.35, steep = a => Math.atan2(up ? a.y - ym : ym - a.y, (left ? a.x : w - a.x) - x0);
          const reach = i => step * (up ? n - 1 - i : i), start = i => [left ? x0 + reach(i) : w - x0 - reach(i), first + i * gap], end = i => [group[i].x, group[i].y]; group.sort((a, b) => up ? steep(a) - steep(b) : steep(b) - steep(a));
          for (let again = true, k = 0; again && k < 20; k++) { again = false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (cross(start(i), end(i), start(j), end(j))) { [group[i], group[j]] = [group[j], group[i]]; again = true; } }
          write(group, left, group.map((a, i) => first + i * gap), reach); } } }
    for (const f of words) f();
    g.globalAlpha = 1;
    if (o.bar) { const want = clamp(w * .16, fs * 4, fs * 12) * o.bar, e = 10 ** Math.floor(Math.log10(want)), mm = [5, 2, 1].map(k => k * e).find(k => k <= want) || e, len = mm / o.bar, x = o.pad, y = h - fs * .9;
      g.strokeStyle = o.ink; g.lineWidth = Math.max(o.lw * 2, fs * .16); g.lineCap = "butt"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.stroke();
      g.font = face(false); g.textAlign = "center"; g.strokeStyle = o.halo; g.lineWidth = fs * .35; const t = mm >= 1000 ? mm / 1000 + " m" : mm + " mm", p = o.beside ? [x + len + fs * .4 + g.measureText(t).width / 2, y] : [x + len / 2, y - fs * .85]; g.strokeText(t, ...p); g.fillStyle = o.ink; g.fillText(t, ...p); }
    g.restore(); return boxes;
  }
  const labelled = () => { const only = tabOf(S.tab).lab; return shown().filter(id => !only || only.includes(id) || id === S.sel); };
  const loose = () => S.alone ? [] : tabOf(S.tab).loose;
  function named(view, w, h, where) {
    const out = []; for (const id of labelled()) { const p = part[id]; let s = where.get(id), at = s?.p; if (p.at) { if (!S.cut) continue; at = p.at.map((x, i) => x + (p.ex?.[i] || 0) * spin); if (!studio.open(at)) continue; }
      if (!at) continue; const [x, y] = studio.toScreen(view, w, h, at); if (x < 0 || y < 0 || x > w || y > h) continue; out.push({ id, n: s && !s.main && p.alt || p.n, x, y, made: p.k === "made", lab: p.lab || 1, n0: s?.n || 50 }); }
    return out;
  }
  const middle = (view, w, h) => { const c = studio.ball.c; return studio.toScreen(view, w, h, [c.x, c.y, c.z])[0]; };
  const labelWidth = fs => { ink.save(); let w = 0; for (const id of labelled()) { ink.font = `${part[id].k === "made" ? 700 : 400} ${fs}px ${FONT}`; w = Math.max(w, ink.measureText(part[id].n).width); } ink.restore(); return w; };

  /* ---------- camera ---------- */
  function fit(az, e, w = W, h = H, labels = S.labels && !S.alone, fs = small() ? 12 : 13, pad = 14, most = small() ? 4 : 99) {
    const b = studio.extent(az, e, loose()), col = labels ? labelWidth(fs) + fs * 2.4 + pad : pad * 1.6, A = Studio.axes(az, e), rows = Math.min(most, Math.ceil(labelled().length / 4)), size = (aw, ah) => ah > 0 ? Math.max(b.h / ah, b.w / aw, 6 / h) * h : Infinity;
    // labels stand beside the model, or above and below it where that lets the model be clearly larger or keeps them off it (narrow picture)
    const beside = size(Math.max(w * .34, w - 2 * col), h - fs * 4.6), around = labels ? size(w - pad * 2.4, h - fs * 4.6 - (rows + 1) * fs * 3) : Infinity, over = around < beside * (w - 2 * col < w * .34 ? 1.15 : .8), vh = over ? around : beside;
    const s = -fs * .8 * vh / h, y = h / 2 - fs * .8, half = b.h / vh * h / 2; return { az, el: e, vh, c: b.c.map((x, i) => x + A.u[i] * s), band: over ? [y - half, y + half, rows] : null };   // band: top and bottom of the model on the picture, and rows of labels
  }
  const small = () => W < 560;
  function go(to, apart = S.apart, ms = 620) {
    if (calm.matches || !studio || busy) { V = to; spin = apart; if (studio) studio.compose(list()); move = null; dirty = true; return wake(); }
    let d = ((to.az - V.az) % 360 + 540) % 360 - 180; move = { a: { ...V, c: [...V.c] }, b: { ...to, az: V.az + d }, s0: spin, s1: apart, t0: 0, ms }; wake();
  }
  /* Recompute what is visible, then bring all of it into view */
  function refresh({ az = V.az, elev = V.el, refit = true } = {}) {
    if (!studio) return; const now = spin; spin = S.apart; studio.compose(list()); const to = refit ? fit(az, elev) : { ...V }; spin = now; studio.compose(list()); spotted = false; if (refit) fitted = true; go(to);
  }

  /* ---------- draw loop: quick while moving, then many soft samples once still ---------- */
  function wake() { if (asleep && studio) { asleep = false; requestAnimationFrame(frame); } }
  function touchView() { dirty = true; wake(); }
  function frame(now) {
    asleep = true; if (busy || !T) return; const dt = now - last; last = now; let live = dirty; dirty = false;
    if (move) { move.t0 ||= now; const t = clamp((now - move.t0) / move.ms, 0, 1), k = ease(t), { a, b } = move; V = { az: mix(a.az, b.az, k), el: mix(a.el, b.el, k), vh: Math.exp(mix(Math.log(a.vh), Math.log(b.vh), k)), c: a.c.map((x, i) => mix(x, b.c[i], k)), band: b.band }; if (move.s0 !== move.s1) { spin = mix(move.s0, move.s1, k); studio.compose(list()); } if (t === 1) move = null; live = true; }
    const w = T.w, h = T.h, line = 1.25 * dpr;
    if (live) { studio.U.uBg.value.copy(ground); studio.sample(T, T.a, -1, V, w, h, 0, 0, line); studio.show(null, T, 1, 0, 0, ground, false); count = 0; if (!spotted) { spots = studio.spots(V, w, h); spotted = !move; } }
    else if (count < DONE) {
      if (dt < 21) per = Math.min(6, per + 1); else if (dt > 38) per = Math.max(1, per - 1);
      studio.U.uBg.value.copy(ground); for (let i = 0; i < per && count < DONE; i++) studio.sample(T, T.b, count++, V, w, h, 0, 0, line);
      studio.show(null, T, 1, count, ease(clamp((count - 8) / 24, 0, 1)), ground, false); if (count >= 8 && count - per < 8) spots = studio.spots(V, w, h);
    }
    paint(); if (move || dirty || count < DONE) wake(); else thumbs();
  }
  function paint() {
    ink.setTransform(1, 0, 0, 1, 0, 0); ink.clearRect(0, 0, over.width, over.height); ink.scale(dpr, dpr);
    hits = annotate(ink, W, H, { items: S.labels && !S.alone ? named(V, W, H, spots) : [], fs: small() ? 12 : 13, pad: 14, lw: 1, cx: middle(V, W, H), bar: V.vh / H, ink: colours.ink, soft: colours.soft, halo: colours.stage, sel: S.sel, max: small() ? 6 : 0, band: V.band });
  }
  function resize() {
    const r = stage.getBoundingClientRect(); if (r.width < 10) return; W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1); const w = Math.round(W * dpr), h = Math.round(H * dpr);
    over.width = w; over.height = h; if (!studio) return; studio.R.setSize(w, h, false); if (!T || T.w !== w || T.h !== h) { Studio.drop(T); T = studio.targets(w, h); }
    if (fitted && !move) { studio.compose(list()); V = fit(V.az, V.el); } spotted = false; touchView();
  }
  function theme() { const c = getComputedStyle(stage), rgb = q => { const e = $(q); return getComputedStyle(e).color; }; colours = { stage: c.backgroundColor, ink: c.color, soft: rgb("#hint") }; if (studio) { ground = new THREE.Color(colours.stage).convertSRGBToLinear(); touchView(); } for (const c of $$("canvas[data-draw]")) near.observe(c); }

  /* ---------- choosing ---------- */
  function pick(id, { alone = null, jump = false } = {}) {
    S.sel = id; if (alone != null) S.alone = alone; if (!id) S.alone = false;
    if (id) { const p = part[id]; S.hide = S.hide.filter(x => x !== id);
      if (!S.alone && !tabOf(S.tab).parts.includes(id)) { const t = TABS.find(t => t.parts.includes(id)); if (t) setTab(t.id, false); else S.alone = true; }
      if (p.in && !S.alone) S.cut = true; if (id === "head") S.head = true; if (id === "water") S.water = true; if (p.k === "bought") S.bought = true; }
    panel(); controls(); if (jump) stage.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" });
    if (S.alone) refresh({ az: part[id].v[0], elev: part[id].v[1] }); else refresh({ refit: fitted && !id || jump });
  }
  function setTab(id, draw = true) {
    const t = tabOf(id); S.tab = t.id; S.alone = false; S.cut = !!t.cut; S.hide = []; S.head = !(t.off || []).includes("head"); S.water = true; S.bought = true; S.apart = 0; if (draw) S.sel = null;
    for (const a of $$("#tabs a")) { const on = a.hash.slice(1) === t.id; a.toggleAttribute("aria-current", on); if (on && draw) a.scrollIntoView({ block: "nearest", inline: "center" }); }
    panel(); controls(); if (draw) refresh({ az: t.v[0], elev: t.v[1] });
  }
  function controls() {
    const t = tabOf(S.tab), has = id => t.parts.includes(id); $("#apart").value = S.apart * 100; $("#pull").hidden = !t.apart || S.alone;
    for (const b of $$("#switches button")) { const k = b.dataset.k; b.setAttribute("aria-pressed", String(S[k])); b.hidden = S.alone && k !== "real" && !(k === "cut" && part[S.sel]?.cut) || k === "head" && !has("head") || k === "water" && !has("water") || k === "cut" && !S.alone && !has("chamber"); }
  }
  function panel() {
    const p = part[S.sel], t = tabOf(S.tab), box = $("#detail"), rows = $("#list"); box.replaceChildren(); box.hidden = !p;
    if (p) box.append(...[el("h2", { textContent: p.n }), el("p", { className: "soft", textContent: p.by || (p.k === "made" ? "Made by us" : "Bought") }), el("p", { textContent: p.d }),
      el("dl", {}, ...p.f.flatMap(([a, b]) => [el("dt", { textContent: a }), el("dd", { textContent: b })])), files(p), p.a ? el("p", {}, el("a", { href: amazon(p.a), textContent: p.k === "made" ? "See the material on Amazon" : "See it on Amazon", rel: "noreferrer" })) : null,
      el("div", { className: "row" }, el("button", { type: "button", textContent: S.alone ? "Show with the rest" : "Show it alone", onclick: () => t.parts.includes(p.id) || !S.alone ? pick(p.id, { alone: !S.alone }) : pick(null) }),
        S.alone ? null : el("button", { type: "button", textContent: "Hide it", onclick: () => { S.hide.push(p.id); pick(null); } }), el("button", { type: "button", textContent: "Close", onclick: () => pick(null) }))].filter(Boolean));
    rows.replaceChildren(...["made", "bought"].flatMap(k => { const ids = t.parts.filter(id => part[id].k === k); return ids.length ? [el("h3", { textContent: k === "made" ? "We made" : "Bought and other" }), el("ul", {}, ...ids.map(id => { const q = part[id], off = !shown().includes(id) && !S.alone, dot = el("i"); dot.style.background = q.c[0];
      const b = el("button", { type: "button", className: off ? "off" : "", onclick: () => pick(S.sel === id && !off ? null : id, { alone: false }) }, dot, q.n + (off ? " (hidden)" : "")); b.setAttribute("aria-pressed", String(S.sel === id)); return el("li", {}, b); }))] : []; }));
  }

  /* ---------- turning, moving and zooming ---------- */
  const zoom = (k, x = W / 2, y = H / 2) => { const A = Studio.axes(V.az, V.el), s = V.vh / H, vh = clamp(V.vh * k, 6, 6000), d = 1 - vh / V.vh, a = (x - W / 2) * s * d, b = (H / 2 - y) * s * d; V = { ...V, vh, c: V.c.map((c, i) => c + A.r[i] * a + A.u[i] * b) }; fitted = false; move = null; touchView(); };
  const slide = (dx, dy) => { const A = Studio.axes(V.az, V.el), s = V.vh / H; V = { ...V, c: V.c.map((c, i) => c - A.r[i] * dx * s + A.u[i] * dy * s) }; fitted = false; move = null; touchView(); };
  const turn = (dx, dy) => { V = { ...V, az: V.az - dx, el: clamp(V.el + dy, -89.9, 89.9) }; move = null; touchView(); };
  const fingers = new Map(); let travel = 0;
  stage.addEventListener("pointerdown", e => { if (e.target.closest("button,a") || !studio) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); travel = fingers.size > 1 ? 99 : 0; stage.setPointerCapture(e.pointerId); tip.hidden = true; });
  stage.addEventListener("pointermove", e => {
    const f = fingers.get(e.pointerId), r = stage.getBoundingClientRect();
    if (!f) { if (e.pointerType !== "touch" && studio && !move) hover(e.clientX - r.left, e.clientY - r.top); return; }
    const dx = e.clientX - f[0], dy = e.clientY - f[1]; travel += Math.hypot(dx, dy); if (travel < 4) return;
    if (fingers.size === 2) { const o = [...fingers].find(([i]) => i !== e.pointerId)[1], a = Math.hypot(f[0] - o[0], f[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); slide(dx / 2, dy / 2); if (a > 10) zoom(a / b, (e.clientX + o[0]) / 2 - r.left, (e.clientY + o[1]) / 2 - r.top); }
    else if (e.buttons & 6 || e.shiftKey) slide(dx, dy); else turn(dx * .42, dy * .32);
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const settle = ms => { if (fitted && studio && !fingers.size) go(fit(V.az, V.el), S.apart, ms); };   // after a turn, make room for the labels again
  const up = e => { if (!fingers.delete(e.pointerId)) return; if (e.type !== "pointerup" || travel >= 4) return settle(380); const r = stage.getBoundingClientRect(), id = find(e.clientX - r.left, e.clientY - r.top); if (S.alone) return; if (id !== S.sel) pick(id); else if (id) pick(null); };
  for (const t of ["pointerup", "pointercancel"]) stage.addEventListener(t, up);
  stage.addEventListener("pointerleave", () => { tip.hidden = true; });
  stage.addEventListener("contextmenu", e => e.preventDefault());
  stage.addEventListener("wheel", e => { if (!studio) return; if (e.ctrlKey || e.metaKey) { e.preventDefault(); const r = stage.getBoundingClientRect(); zoom(Math.exp(clamp(e.deltaY, -60, 60) * .006), e.clientX - r.left, e.clientY - r.top); } }, { passive: false });
  stage.addEventListener("keydown", e => { if (e.target !== stage || !studio) return; const k = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]; if (k) { turn(...k.map(x => -x)); settle(160); } else if (e.key === "+" || e.key === "=") zoom(.8); else if (e.key === "-") zoom(1.25); else if (e.key === "0") refresh(); else if (e.key === "Escape") pick(null); else return; e.preventDefault(); });
  const find = (x, y) => hits.find(b => x > b.x0 - 4 && x < b.x1 + 4 && y > b.y0 && y < b.y1)?.id || studio.under(x / W, y / H);
  function hover(x, y) { const id = count > 8 ? find(x, y) : null; stage.style.cursor = id ? "pointer" : "grab"; const onLabel = hits.some(b => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1); tip.hidden = !id || onLabel; if (id) { tip.textContent = part[id].n; tip.style.transform = `translate(${clamp(x + 14, 0, W - 170)}px, ${clamp(y + 16, 0, H - 40)}px)`; } }

  /* ---------- controls ---------- */
  $("#tabs").append(...TABS.map(t => el("a", { href: "#" + t.id, textContent: t.n, onclick: e => { if (location.hash === "#" + t.id) { e.preventDefault(); setTab(t.id); } } })));
  addEventListener("hashchange", () => { const id = location.hash.slice(1); if (TABS.some(t => t.id === id)) setTab(id); });
  $("#apart").addEventListener("input", e => { S.apart = e.target.value / 100; spin = S.apart; move = null; if (!studio) return; studio.compose(list()); if (fitted) V = fit(V.az, V.el); spotted = false; touchView(); });
  $("#switches").addEventListener("click", e => { const k = e.target.closest("button")?.dataset.k; if (!k) return; S[k] = !S[k]; if (!S[k] && S.sel && !shown().includes(S.sel)) S.sel = null; panel(); controls(); refresh({ refit: fitted && k !== "real" }); });
  $("#angles").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.z) return zoom(+b.dataset.z); const [az, e2] = b.dataset.v === "-90,0" && !S.alone && tabOf(S.tab).side ? [tabOf(S.tab).side, 0] : b.dataset.v ? b.dataset.v.split(",").map(Number) : S.alone ? part[S.sel].v : tabOf(S.tab).v; refresh({ az, elev: e2 }); });

  /* ---------- small pictures, drawn by the same engine when they come into view ---------- */
  const queue = [];
  const near = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { near.unobserve(e.target); queue.push(e.target); } if (queue.length && asleep) thumbs(); }, { rootMargin: "500px" });
  /* Fixed drawings. k: ink and ground colours, fs = text size (12 px or more on the screen), line = outline width, lw = leader width, beside = scale text next to its bar, n = samples */
  const drawings = {
    seal: { ratio: 4 / 3, mm: 88, name: "chamber seal", async draw(c, k) {
      const v = { az: 180, el: 0, c: [0, -88, 13.6], vh: 45 }, w = c.width, h = c.height, g = c.getContext("2d"), at = (y, z) => studio.toScreen(v, w, h, [0, y, z]);
      studio.compose(SEAL.map(id => ({ id, cut: true }))); blit(c, await studio.picture(v, w, h, { n: k.n, clear: true, line: k.line }));
      const items = [["Chamber wall", 1, [-78.5, 32.5]], ["Film", 0, [-86.4, 28]], ["V-shaped groove", 1, [-85.3, 23.4]], ["M3 screw", 0, [-94.6, 21.3]], ["Collar", 1, [-90, 17]], ["O-rings", 0, [-80.5, 11.1], [-80.5, 3.6]], ["Gasket", 1, [-79, -1.2]]].map(([n, made, p, q]) => ({ id: n, n, made, x: at(...p)[0], y: at(...p)[1], more: q && [at(...q)], lab: 2, n0: 9 }));
      annotate(g, w, h, { items, fs: k.fs, pad: k.fs * .7, lw: k.lw, cx: -1, bar: v.vh / h, beside: k.beside, ink: k.ink, soft: k.ink, halo: k.ground });
      g.font = `400 ${k.fs}px ${FONT}`; g.textAlign = "center"; g.fillStyle = "#0d1b24"; g.fillText("Water", ...at(-66.5, 20)); } },
    frame: { ratio: 1, mm: 120, name: "frame sizes", async draw(c, k) {
      studio.compose([{ id: "frame", real: true }]); const w = c.width, h = c.height, fs = k.fs, b = studio.extent(158, 20), v = { az: 158, el: 20, vh: Math.max(b.h * 1.13, b.w * 1.1 * h / w), c: b.c }, g = c.getContext("2d"), at = p => studio.toScreen(v, w, h, p);
      blit(c, await studio.picture(v, w, h, { n: k.n, clear: true, line: k.line })); g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
      for (const [t, p, q] of studio.rec.get("frame_al").dims) { const [x0, y0] = at(p), [x1, y1] = at(q), l = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / l, d = (y1 - y0) / l, e = fs * .45, x = (x0 + x1) / 2, y = (y0 + y1) / 2, r = Math.min((g.measureText(t).width / 2 + fs * .35) / Math.max(1e-6, Math.abs(u)), fs * .75 / Math.max(1e-6, Math.abs(d)));   // r: the line stops this far from the middle of the text
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x - u * r, y - d * r); g.moveTo(x + u * r, y + d * r); g.lineTo(x1, y1); for (const [a, b] of [[x0, y0], [x1, y1]]) { g.moveTo(a - d * e, b + u * e); g.lineTo(a + d * e, b - u * e); }
        g.strokeStyle = k.ground; g.lineWidth = k.lw * 4; g.stroke(); g.strokeStyle = k.ink; g.lineWidth = k.lw; g.stroke(); g.strokeStyle = k.ground; g.lineWidth = fs * .7; g.strokeText(t, x, y); g.fillStyle = k.ink; g.fillText(t, x, y); } } }
  };
  const blit = (c, pic) => { const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); g.drawImage(pic, 0, 0); };
  async function thumbs() {
    if (busy || !studio || !queue.length || move || count < DONE) return; busy = true; const c = queue.shift();
    try { if (c.dataset.draw) { const css = getComputedStyle(c), px = c.width / (c.clientWidth || c.width); await drawings[c.dataset.draw].draw(c, { ink: css.color, ground: css.backgroundColor, fs: Math.max(24, c.width / 38, 12 * px), line: 2.4, lw: Math.max(2.2, px), beside: 12 * px > c.width / 38, n: 48 }); } else { const p = part[c.dataset.p], w = c.width, h = c.height; studio.compose([{ id: p.id, solo: !!p.solo }]); const b = studio.extent(...p.v); blit(c, await studio.picture({ az: p.v[0], el: p.v[1], c: b.c, vh: Math.max(b.h / .84, b.w / .84 * h / w) }, w, h, { n: 24, clear: true, line: 2 })); } }
    catch (e) { console.error(e); }
    studio.compose(list()); busy = false; if (dirty || move || count < DONE) return wake(); if (queue.length) setTimeout(thumbs);
  }
  for (const c of $$("canvas[data-draw]")) near.observe(c);
  /* links to the files of a part: GitHub shows an STL file in 3D and a SCAD file as text */
  const files = p => p.file ? el("p", { className: "files" }, ...["stl", "scad"].map(t => el("a", { href: `${REPO}/blob/main/parts/${p.file}.${t}`, rel: "noreferrer", textContent: t.toUpperCase() + " file", ariaLabel: `${p.n}, ${t.toUpperCase()} file` }))) : null;
  const card = p => el("div", { className: "card" }, el("button", { type: "button", onclick: () => pick(p.id, { alone: true, jump: true }) }, (() => { const c = el("canvas", { width: 640, height: 480 }); c.dataset.p = p.id; c.setAttribute("aria-hidden", "true"); near.observe(c); return c; })(), el("b", { textContent: p.n }), el("span", { className: "what", textContent: p.d }), el("small", { textContent: p.f.find(f => f[0] === "Size")?.[1] || p.f.find(f => f[0] === "Height" || f[0] === "Material").join(": ") })), files(p));

  $("#repo").href = REPO;
  $("#made").append(...GROUPS.map(q => { const box = el("div", { className: "group" }, el("h3", { textContent: q.n }), el("p", { textContent: q.d }), el("div", { className: "grid n" + q.ids.length }, ...q.ids.map(id => card(part[id])))); return box; }));
  $("#shop tbody").append(...BOUGHT.map(b => el("tr", {}, el("td", {}, el("button", { type: "button", className: "link", textContent: b.n, onclick: () => pick(b.p, { alone: false, jump: true }) })), el("td", { textContent: b.w }), el("td", {}, b.a ? el("a", { href: amazon(b.a), rel: "noreferrer", textContent: "Amazon " + b.a }) : ""))));
  $("#unnamed").append(...UNNAMED.map(a => el("li", {}, el("a", { href: amazon(a), rel: "noreferrer", textContent: a }))));

  /* ---------- photos ---------- */
  let shot = 0; const big = $("#big");
  const showPhoto = i => { shot = (i + PHOTOS.length) % PHOTOS.length; const p = PHOTOS[shot]; Object.assign($("#big img"), { src: p.src, alt: p.t, width: p.w, height: p.h }); $("#big p").textContent = p.t; $("#bigpart").textContent = "See the " + part[p.p].n.toLowerCase() + " in 3D"; if (!big.open) big.showModal(); };
  $("#shots").append(...PHOTOS.map((p, i) => el("figure", {}, el("button", { type: "button", onclick: () => showPhoto(i) }, el("img", { src: p.src, alt: p.t, width: p.w, height: p.h, loading: "lazy" })), el("figcaption", { textContent: p.t }))));
  $("#prev").onclick = () => showPhoto(shot - 1); $("#next").onclick = () => showPhoto(shot + 1); $("#bigpart").onclick = () => { big.close(); pick(PHOTOS[shot].p, { alone: false, jump: true }); };
  big.addEventListener("keydown", e => { if (e.key === "ArrowLeft") showPhoto(shot - 1); if (e.key === "ArrowRight") showPhoto(shot + 1); }); for (const d of $$("dialog")) d.addEventListener("click", e => { if (e.target === d) d.close(); });
  $("#wipe input").addEventListener("input", e => $("#wipe").style.setProperty("--x", e.target.value + "%"));

  /* ---------- saving a figure ---------- */
  const fig = $("#fig"), say = t => { $("#figmsg").textContent = t; }; let made = null, saver = null, sheet = null;   // sheet: which fixed drawing is being saved, or null for the view on screen
  const crc = b => { let c = -1; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; };
  /* PNG with its resolution written in, so that it opens at the right width */
  async function png(c, dpi) { const b = new Uint8Array(await (await new Promise(r => c.toBlob(r, "image/png"))).arrayBuffer()), q = new Uint8Array(21), d = new DataView(q.buffer), m = Math.round(dpi / .0254); d.setUint32(0, 9); q.set([112, 72, 89, 115], 4); d.setUint32(8, m); d.setUint32(12, m); q[16] = 1; d.setUint32(17, crc(q.subarray(4, 17))); return new Blob([b.subarray(0, 33), q, b.subarray(33)], { type: "image/png" }); }
  async function makeFigure() {
    if (!studio || busy) return say("One moment, the model is still drawing."); const val = id => $("#" + id).value, on = id => $("#" + id).checked; let dpi = +val("figdpi"), mm = +val("figwidth"), shape = sheet ? drawings[sheet].ratio : +val("figshape") || W / H;
    const most = touch ? 16e6 : 40e6, px = d => [Math.round(mm / 25.4 * d), Math.round(mm / 25.4 * d / shape)]; while (px(dpi)[0] * px(dpi)[1] > most) dpi -= 50; const [w, h] = px(dpi), fs = +val("figtext") / 72 * dpi, lw = dpi / 72 * .5, clear = on("figclear");
    busy = true; $("#figgo").disabled = true; $("#figsave").hidden = true; const hold = S.labels; S.labels = on("figlabels");
    try {
      let c; if (sheet) { say("Drawing…"); c = el("canvas", { width: w, height: h }); await drawings[sheet].draw(c, { ink: "#111a20", ground: clear ? "rgba(255,255,255,0)" : "#ffffff", fs, line: Math.max(1.5, dpi / 72 * .55), lw, n: 128 }); if (!clear) { const g = c.getContext("2d"); g.globalCompositeOperation = "destination-over"; g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); } }
      else { studio.compose(list()); const whole = fitted || +val("figshape") > 0, view = whole ? fit(V.az, V.el, w, h, S.labels && !S.alone, fs, fs * .5, 99) : { ...V, band: null, vh: V.vh * Math.max(1, W / H * h / w) };
      c = await studio.picture(view, w, h, { n: 128, clear, line: Math.max(1.5, dpi / 72 * .55), step: p => say(`Drawing… ${Math.round(p * 100)}%`) }), where = studio.spots(view, w, h);
      annotate(c.getContext("2d"), w, h, { items: S.labels && !S.alone ? named(view, w, h, where) : [], fs, pad: fs * .5, lw, cx: middle(view, w, h), bar: on("figbar") ? view.vh / h : 0, ink: "#111a20", soft: "#46545f", halo: clear ? "rgba(255,255,255,0)" : "#ffffff", sel: S.sel, band: view.band }); }
      made = { data: await png(c, dpi), filename: `${(sheet ? drawings[sheet].name : S.alone ? part[S.sel].n : tabOf(S.tab).n + (S.apart ? " apart" : "") + (S.cut ? " cut open" : "")).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${mm}mm-${dpi}dpi.png` }; const pic = $("#figpic"); URL.revokeObjectURL(pic.src); pic.onerror = () => { pic.onerror = null; const r = new FileReader(); r.onload = () => { pic.src = r.result; }; r.readAsDataURL(made.data); }; pic.src = URL.createObjectURL(made.data); pic.hidden = false;
      $("#figsave").hidden = !saver; say(`${mm} mm wide at ${dpi} dpi, ${w} × ${h} pixels.` + (saver ? "" : " To keep it, right-click or hold the picture and choose Save."));
    } catch (e) { console.error(e); say("The picture could not be drawn. Try a smaller width or resolution."); }
    S.labels = hold; $("#figgo").disabled = false; busy = false; studio.compose(list()); studio.R.setRenderTarget(null); spotted = false; touchView();
  }
  const openFigure = name => { sheet = name; fig.classList.toggle("sheet", !!name); $("#figwidth").value = name ? drawings[name].mm : 180; $("#figpic").hidden = true; $("#figsave").hidden = true; $("#figlabels").checked = S.labels && !S.alone; say(""); fig.showModal(); };
  $("#save").onclick = () => openFigure(null); for (const b of $$("[data-fig]")) b.onclick = () => openFigure(b.dataset.fig); $("#figgo").onclick = makeFigure;
  $("#figsave").onclick = async () => { try { await saver.save(made); say("Saved."); } catch (e) { say(e?.code === "declined" ? "Not saved." : "It could not be saved here. Right-click or hold the picture and choose Save."); } };
  window.claude?.use?.("downloads").then(d => { saver = d; }).catch(() => {});

  /* ---------- start ---------- */
  async function load() {
    if (!window.THREE) await new Promise((ok, no) => document.head.append(el("script", { src: "https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js", onload: ok, onerror: () => no(new Error("The 3D library did not load")) })));
    const r = await fetch("parts.json"); if (!r.ok) throw new Error("The model file did not load"); const reader = r.body.getReader(), bits = []; let got = 0;
    for (; ;) { const { done, value } = await reader.read(); if (done) break; bits.push(value); got += value.length; $("#wait b").textContent = (got / 1e6).toFixed(1) + " MB"; }
    return JSON.parse(await new Blob(bits).text());
  }
  async function start(saved) {
    const old = saved && saved.S; if (old) { Object.assign(S, old); } const hash = location.hash.slice(1); panel(); controls(); theme(); resize();
    try { studio = new Studio(view, await load(), PARTS); } catch (e) { console.error(e); $("#wait").textContent = e.message + ". The photos and lists below still work."; stage.classList.add("still"); return; }
    if (TABS.some(t => t.id === hash) && !old) S.tab = hash; const t = tabOf(S.tab), keep = { ...S, hide: [...S.hide] }; setTab(S.tab, false); if (old) Object.assign(S, keep); panel(); controls();
    theme(); spin = S.apart; studio.compose(list()); resize(); V = old && saved.V || fit(...(S.alone ? part[S.sel].v : t.v)); $("#wait").hidden = true; touchView(); const watch = new ResizeObserver(resize); watch.observe(stage);
  }
  new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", theme);
  window.claude?.hot?.snapshot(() => ({ S, V })); if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
}
