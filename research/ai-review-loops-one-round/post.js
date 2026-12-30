/* Figures, tables and in-text numbers of the post. All values come from data/figures.js (scripts/export_one_round_data.py). */
(() => {
const D = window.FIGURES, M = D.models, $ = (i) => document.getElementById(i), OLD = "#2563b0", NEW = "#c9503a", GREY = "#8a9194";
const f1 = (x) => x.toFixed(1).replace("-0.0", "0.0").replace("-", "−"), f2 = (x) => x.toFixed(2).replace("-0.00", "0.00").replace("-", "−"), pc = (x) => x.toFixed(0) + "%", ci = (c) => `${f2(c.d)} [${f2(c.lo)}, ${f2(c.hi)}]`, up = (c) => (c.d > 0 ? "+" : "") + ci(c);
const GET = { total: (m, k) => f1(m.rounds[k].total.d), clean: (m, k) => f1(m.rounds[k].clean.d), rule: (m, k) => f1(m.rules[k].d), share: (m) => pc(m.share), never: (m) => `${m.never} of ${m.passes}`, hurt: (m, k) => m.hurt[k], worse: (m, k) => m.worse[k], recorded: (m) => f1(m.recorded[1].d) };
document.querySelectorAll("[data-k]").forEach((n) => { const [a, b, c] = n.dataset.k.split("."), v = GET[a] ? GET[a](M[+b], c) : b ? D[a][b] : D[a]; n.textContent = typeof v === "number" ? v.toLocaleString("en-US") : v; });
const el = (n, a, p) => { const e = document.createElementNS("http://www.w3.org/2000/svg", n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const tx = (p, x, y, t, a) => { const e = el("text", { x, y, ...a }, p); e.textContent = t; return e; };
const tip = document.createElement("div"); tip.className = "tip"; document.body.appendChild(tip);
const hover = (n, h) => { n.addEventListener("mousemove", (e) => { tip.innerHTML = h; tip.style.opacity = 1; tip.style.left = Math.max(8, Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8)) + "px"; tip.style.top = e.clientY + 16 + "px"; }); n.addEventListener("mouseleave", () => (tip.style.opacity = 0)); };
const table = (node, head, rows, cls) => { const t = node.tagName === "TABLE" ? node : node.appendChild(document.createElement("table")); if (cls) t.className = cls; t.innerHTML = `<thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody>`; };
const whisker = (s, x, a, b, c) => { el("line", { x1: x, x2: x, y1: a, y2: b, stroke: c, "stroke-width": 1.5, opacity: .7 }, s); for (const y of [a, b]) el("line", { x1: x - 4, x2: x + 4, y1: y, y2: y, stroke: c, "stroke-width": 1.5, opacity: .7 }, s); };

/* two panels of columns, side by side or stacked on a phone; draw(s, m, x, y, bw) fills one panel */
function columns(id, max, step, cats, H, draw) {
  const n = $(id); n.innerHTML = ""; const w = n.clientWidth, small = w < 520, g = 36, L = 22, pw = small ? w - L : (w - 2 * L - g) / 2, ph = H + 58, h = small ? ph * 2 - 8 : ph, s = el("svg", { viewBox: `0 0 ${w} ${h}`, height: h, role: "img" }, n);
  M.forEach((m, i) => {
    const x0 = L + (small ? 0 : i * (pw + g + L)), y0 = (small ? i * ph : 0) + 28, y = (v) => y0 + H - H * v / max, cw = pw / cats.length; tx(s, x0 - L, y0 - 14, m.name, { class: "grp" });
    for (let t = 0; t <= max; t += step) { el("line", { x1: x0, x2: x0 + pw, y1: y(t), y2: y(t), stroke: t ? "#e6e8eb" : "#c4c9ce" }, s); tx(s, x0 - 7, y(t) + 4, t, { class: "tk", "text-anchor": "end" }); }
    cats.forEach((c, k) => { tx(s, x0 + cw * (k + .5), y(0) + 17, c, { class: "lab2", "text-anchor": "middle" }); hover(el("rect", { x: x0 + cw * k, y: y(max), width: cw, height: H, class: "hit" }, s), draw(s, m, k, x0 + cw * (k + .5), y, cw)); });
  });
  s.querySelectorAll(".hit").forEach((r) => s.appendChild(r));
}
const bar = (s, x, y, w, a, b, c) => el("rect", { x: x - w / 2, y: y(b), width: w, height: Math.max(0, y(a) - y(b)), fill: c }, s);
const total = () => columns("total", 6, 2, ["Start", "1", "2", "3", "4"], 210, (s, m, k, x, y, cw) => {
  const w = Math.min(38, cw * .62); if (!k) { bar(s, x, y, w, 0, 4, OLD); tx(s, x, y(4) - 7, "4", { class: "val", "text-anchor": "middle" }); return `<b>${m.name} · start</b><br>4 planted errors`; }
  const r = m.rounds[k - 1], sum = r.left + r.new; bar(s, x, y, w, 0, r.left, OLD); bar(s, x, y, w, r.left, sum, NEW); whisker(s, x, y(r.total.lo), y(r.total.hi), "#15181b"); tx(s, x, y(r.total.hi) - 7, f1(r.total.d), { class: "val", "text-anchor": "middle" });
  return `<b>${m.name} · after round ${k}</b><br>Planted errors left: ${f2(r.left)}<br>New errors: ${f2(r.new)}<br>Total: ${ci(r.total)}`;
});
const flow = () => columns("flow", 3, 1, ["Round 1", "2", "3", "4"], 190, (s, m, k, x, y, cw) => {
  const r = m.rounds[k], w = Math.min(20, cw * .3); [[r.removed, OLD, -1], [r.added, NEW, 1]].forEach(([v, c, d]) => { const cx = x + d * (w / 2 + 2); bar(s, cx, y, w, 0, Math.max(0, v.d), c); whisker(s, cx, y(Math.max(0, v.lo)), y(Math.max(0, v.hi)), "#15181b"); tx(s, cx + d * 3, y(Math.max(0, v.hi)) - 7, f1(v.d), { class: "val", "text-anchor": "middle", style: "font-size:11px" }); });
  return `<b>${m.name} · round ${k + 1}</b><br>Planted errors removed: ${ci(r.removed)}<br>New errors added: ${ci(r.added)}`;
});
const clean = () => columns("clean", 4, 1, ["Start", "1", "2", "3", "4"], 170, (s, m, k, x, y, cw) => {
  if (!k) { tx(s, x, y(0) - 7, "0", { class: "val", "text-anchor": "middle" }); return `<b>${m.name} · start</b><br>Nothing planted`; }
  const v = m.rounds[k - 1].clean; bar(s, x, y, Math.min(38, cw * .62), 0, v.d, NEW); whisker(s, x, y(v.lo), y(v.hi), "#15181b"); tx(s, x, y(v.hi) - 7, f1(v.d), { class: "val", "text-anchor": "middle" }); return `<b>${m.name} · after round ${k}</b><br>New errors: ${ci(v)}`;
});
function sets() {
  const n = $("sets"); n.innerHTML = ""; const w = n.clientWidth, small = w < 520, L = small ? 84 : 130, g = 26, pw = small ? w - L - 10 : (w - L - g - 10) / 2, rh = 44, ph = 3 * rh + 56, h = small ? 2 * ph : ph, s = el("svg", { viewBox: `0 0 ${w} ${h}`, height: h, role: "img" }, n);
  M.forEach((m, i) => {
    const x0 = L + (small ? 0 : i * (pw + g)), y0 = small ? i * ph : 0, x = (v) => x0 + pw * v / 3; tx(s, x0, y0 + 13, m.name, { class: "grp" });
    [0, 1, 2, 3].forEach((t) => { el("line", { x1: x(t), x2: x(t), y1: y0 + 24, y2: y0 + 28 + 3 * rh, stroke: t ? "#e6e8eb" : "#c4c9ce" }, s); tx(s, x(t), y0 + 44 + 3 * rh, t ? "+" + t : "0", { class: "tk", "text-anchor": "middle" }); });
    m.sets.forEach((v, k) => {
      const y = y0 + 54 + k * rh, now = k === 2, c = now ? NEW : GREY; if (small || !i) tx(s, 0, y + 4, v.name, { class: "lab" }); el("line", { x1: x(v.lo), x2: x(v.hi), y1: y, y2: y, stroke: c, "stroke-width": 1.5, opacity: .6 }, s);
      for (const e of [v.lo, v.hi]) el("line", { x1: x(e), x2: x(e), y1: y - 4, y2: y + 4, stroke: c, "stroke-width": 1.5, opacity: .6 }, s); el("circle", { cx: x(v.d), cy: y, r: 6, fill: now ? c : "#fff", stroke: c, "stroke-width": 2.5 }, s); tx(s, x(v.d), y - 11, "+" + f1(v.d), { class: "val", "text-anchor": "middle" });
      hover(el("rect", { x: x0 - 6, y: y - rh / 2, width: pw + 12, height: rh, class: "hit" }, s), `<b>${m.name} · ${v.name}</b><br>${v.docs} notices<br>${up(v)} errors`);
    });
  });
}
const per = (f) => M.flatMap((m) => m.rounds.map((r, k) => [`${m.name} · round ${k + 1}`, ...f(r)]));
const setup = (id, t, head, rows) => { $(id + "-setup").innerHTML = `<p>${t}</p>`; table($(id + "-setup"), head, rows, "data"); };
setup("total", `Average of two runs per notice, ${M[0].docs} notices for Gemma and ${M[1].docs} for Qwen. New errors were counted after a blind reading. An error that a later round repairs is taken off again.`, ["After", "Planted left", "New", "Total, 95% interval"], per((r) => [f2(r.left), f2(r.new), ci(r.total)]));
setup("flow", "Change against the round before, same notices as in Figure 1. Both numbers are net, so a planted error that comes back or a new error that is repaired is subtracted.", ["Round", "Removed", "Added"], per((r) => [ci(r.removed), ci(r.added)]));
setup("clean", "The same notices without planted errors. Repairs of slips in the official text don't count as errors.", ["After", "New errors, 95% interval"], per((r) => [ci(r.clean)]));
setup("sets", "The same loop, instructions and models in all three sets. The answer limit was 4,000 tokens in the first two and 8,000 in the last.", ["Set", "Notices", "Added by rounds 2 to 4"], M.flatMap((m) => m.sets.map((v) => [`${m.name} · ${v.name}`, v.docs, up(v)])));
const by = (f) => M.map(f);
table($("loops"), ["Errors left per notice, from four", ...by((m) => m.name)], [["One review, one correction", "one"], ["Four separate reviews, one correction", "C"], ["The same, only points two reviews agree on", "V"], ["Four separate reviews, each change checked", "K"], ["Four rounds of review and correction", "D"]].map(([t, k]) => [t, ...by((m) => ci(m.loops[k]))]));
table($("rules"), ["Errors per notice", ...by((m) => m.name)], [["1. Fewer errors after round 1 than at the start", ...by((m) => ci(m.rules[1]))], ["2. More errors after round 4 than after round 1", ...by((m) => ci(m.rules[2]))], ["3. The same, nothing planted", ...by((m) => ci(m.rules[3]))], ["Rule 2 without any reading", ...by((m) => ci(m.unread[1]))]]);

/* one sentence through the loop */
(() => {
  const n = $("try"), E = [D.example.first, D.example.second], start = E[0][0].text;
  n.innerHTML = `<div class="btns" role="group" aria-label="Round"></div><div class="runs" aria-live="polite"></div>`; const b = n.querySelector(".btns"), r = n.querySelector(".runs");
  const show = (k) => { b.querySelectorAll("button").forEach((q) => q.setAttribute("aria-pressed", +q.dataset.k === k));
    r.innerHTML = E.map((x, i) => { const t = k ? x[k - 1].text : start, c = t.match(/in (\w+) County/)[1], says = k && x[k - 1].says; return `<div><p class="cap">Run ${i + 1}</p><blockquote>${t.replace(c + " County", `<mark class="${c === "Matagorda" ? "" : "bad"}">${c} County</mark>`)}</blockquote><p class="says">${!k ? "The sentence as published. It is correct." : says ? `Reviewer in round ${k}: “${says}”` : `Round ${k} left this sentence alone.`}</p></div>`; }).join(""); };
  ["Original", "Round 1", "Round 2", "Round 3", "Round 4"].forEach((t, k) => { const q = document.createElement("button"); q.type = "button"; q.dataset.k = k; q.textContent = t; q.onclick = () => show(k); b.appendChild(q); }); show(0);
})();
const draw = () => { total(); flow(); clean(); sets(); }; draw(); let z; addEventListener("resize", () => { clearTimeout(z); z = setTimeout(draw, 120); });

/* contents list */
(() => {
  const hs = [...document.querySelectorAll("main h2[id]")], nav = document.createElement("nav"); nav.className = "rail"; nav.innerHTML = "<p>Contents</p>";
  const links = hs.map((h) => { const a = document.createElement("a"), no = h.querySelector(".no"); a.href = "#" + h.id; a.innerHTML = (no ? `<span>${no.textContent}</span>` : "") + (no ? h.querySelector(".nl") : h).textContent; nav.appendChild(a); return a; });
  document.body.appendChild(nav); const btn = document.createElement("button"); btn.type = "button"; btn.className = "rail-toggle"; btn.textContent = "Contents"; btn.onclick = () => nav.classList.toggle("open"); document.body.appendChild(btn);
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) nav.classList.remove("open"); });
  const update = () => { document.body.classList.toggle("scrolled", scrollY > 160); let cur = -1; hs.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) cur = i; }); links.forEach((a, i) => a.classList.toggle("on", i === cur)); };
  addEventListener("scroll", update, { passive: true }); addEventListener("resize", update); update();
})();
})();
