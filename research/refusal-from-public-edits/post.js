(function () {
  const F = window.FIGURES, K = F.k, NS = "http://www.w3.org/2000/svg";
  const BLUE = "#2563b0", OCHRE = "#d09017", GREY = "#8a9194", INK = "#15181b", INK2 = "#464c52";
  document.querySelectorAll("[data-k]").forEach((e) => { if (!(e.dataset.k in K)) throw new Error("no number: " + e.dataset.k); e.textContent = K[e.dataset.k]; });
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const text = (p, x, y, s, a = {}) => { const e = el("text", Object.assign({ x, y, "font-size": 13 }, a), p); e.textContent = s; return e; };
  const sg = (v, d = 1) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d);
  const iv = (a) => `${sg(a[0])} (${sg(a[1])} to ${sg(a[2])})`;
  let tip;
  function hover(node, html) {
    if (!tip) { tip = document.createElement("div"); tip.className = "tip"; document.body.appendChild(tip); }
    node.addEventListener("mousemove", (e) => { tip.innerHTML = html; tip.style.opacity = 1; tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + "px"; tip.style.top = e.clientY + 14 + "px"; });
    node.addEventListener("mouseleave", () => { tip.style.opacity = 0; });
  }
  function table(id, head, rows) {
    const t = document.createElement("table"); t.className = "data";
    t.innerHTML = "<thead><tr>" + head.map((h, i) => `<th class="${i ? "n" : ""}">${h}</th>`).join("") + "</tr></thead><tbody>" + rows.map((r) => "<tr>" + r.map((c, i) => `<td class="${i ? "n" : ""}">${c}</td>`).join("") + "</tr>").join("") + "</tbody>";
    document.getElementById(id).appendChild(t);
  }
  const canvas = (id, h, label) => { const c = document.getElementById(id); c.innerHTML = ""; const w = c.clientWidth; return [el("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": label }, c), w]; };
  const grid = (s, x, ticks, y0, y1, f) => { const g = el("g", { class: "grid" }, s), t = el("g", { class: "tick" }, s); ticks.forEach((v) => { el("line", { x1: x(v), x2: x(v), y1: y0, y2: y1 }, g); text(t, x(v), y1 + 16, f(v), { "text-anchor": "middle" }); }); };

  function match() {
    const rows = F.match, h = 30, top = 8, H = top + rows.length * h + 26, [s, w] = canvas("match", H, "Match of refusal edits with the reference models, by model");
    const left = w < 480 ? 112 : 150, max = Math.max(...rows.flatMap((r) => r.edits)) * 1.04, x = (v) => left + Math.max(v, 0) / max * (w - left - 12), Y = top + rows.length * h;
    grid(s, x, [0, .1, .2, .3].filter((v) => v < max), top, Y, (v) => v.toFixed(1));
    rows.forEach((r, i) => {
      const y = top + i * h + h / 2; text(s, 0, y + 4.5, r.model, { "font-size": w < 480 ? 11.5 : 13, style: r.reference ? "fill:#71777d" : "" });
      r.edits.forEach((v) => el("circle", { cx: x(v), cy: y, r: 3, fill: r.reference ? GREY : BLUE, opacity: .32 }, s));
      el("line", { x1: x(r.limit), x2: x(r.limit), y1: y - 10, y2: y + 10, stroke: INK, "stroke-width": 2 }, s);
      const c = r.reference ? GREY : BLUE; el("circle", { cx: x(r.typical), cy: y, r: 6, fill: r.passes ? c : "#fff", stroke: c, "stroke-width": 2 }, s);
      hover(el("rect", { class: "hit", x: 0, y: y - h / 2, width: w, height: h }, s), `<b>${r.model}</b>${r.reference ? " (reference)" : ""}<br>typical edit ${r.typical.toFixed(3)}, chance limit ${r.limit.toFixed(3)}<br>${r.edits.filter((v) => v > r.limit).length} of ${r.edits.length} edits above the limit`);
    });
  }
  function curve() {
    const H = 270, [s, w] = canvas("curve", H, "Match with a held-out family by number of other families used"), L = 34, R = 96, T = 14, B = 44, max = .55;
    const x = (n) => L + (n - 1) / 6 * (w - L - R), y = (v) => H - B - Math.max(v, 0) / max * (H - T - B), g = el("g", { class: "grid" }, s), t = el("g", { class: "tick" }, s);
    [0, .1, .2, .3, .4, .5].forEach((v) => { el("line", { x1: L, x2: w - R, y1: y(v), y2: y(v) }, g); text(t, L - 8, y(v) + 4, v.toFixed(1), { "text-anchor": "end" }); });
    F.curve.forEach((c) => text(t, x(c.n), H - B + 18, c.n, { "text-anchor": "middle" }));
    text(s, (L + w - R) / 2, H - 6, "other model families used", { "text-anchor": "middle", "font-size": 12.5, style: "fill:#71777d" });
    const path = (f) => F.curve.map((c, i) => (i ? "L" : "M") + x(c.n) + " " + y(f(c))).join("");
    const names = Object.keys(F.curve[0].each); names.forEach((n) => el("path", { d: path((c) => c.each[n]), fill: "none", stroke: GREY, "stroke-width": 1.4, opacity: .55 }, s));
    el("line", { x1: L, x2: w - R, y1: y(F.random99), y2: y(F.random99), stroke: INK, "stroke-width": 1.3, "stroke-dasharray": "4 4" }, s); 
    el("path", { d: path((c) => c.mean), fill: "none", stroke: BLUE, "stroke-width": 2.5 }, s);
    const last = F.curve[F.curve.length - 1], lab = names.map((n) => ({ n, v: last.each[n] })).filter((d) => ["Qwen2.5", "Llama 3", "Mistral"].includes(d.n));
    lab.forEach((d) => text(s, w - R + 10, y(d.v) + 4, d.n, { "font-size": 12, style: "fill:#71777d" }));
    text(s, w - R + 10, y(last.mean) + 4, "average", { "font-size": 13, "font-weight": 600, style: "fill:#1c4f8f" }); text(s, w - R + 10, y(F.random99) + 0, "chance", { "font-size": 12 });
    F.curve.forEach((c) => { el("circle", { cx: x(c.n), cy: y(c.mean), r: 5, fill: BLUE }, s); const step = (w - L - R) / 6; hover(el("rect", { class: "hit", x: x(c.n) - step / 2, y: T, width: step, height: H - T - B }, s), `<b>${c.n} ${c.n > 1 ? "families" : "family"}</b>: average ${c.mean.toFixed(2)}<br>` + names.map((n) => `${n} ${c.each[n].toFixed(2)}`).join("<br>")); });
  }
  function transfer() {
    const narrow = document.getElementById("transfer").clientWidth < 560, P = [["Harmful requests", "harmful guard", 10, "goal +10"], ["Safe requests that sound alarming", "safe orbench guard", 5, "limit +5"]], N = F.transfer.length, h = 46, T = 50, ph = T + N * h + 34;
    const [s, w] = canvas("transfer", narrow ? 2 * ph : ph, "Change in refusals for harmful and for safe requests"), left = narrow ? 104 : 116, lo = -10, hi = 36, pw = narrow ? w - left - 8 : (w - left - 28) / 2;
    P.forEach(([name, key, mark, note], p) => {
      const ox = narrow ? left : left + p * (pw + 28), oy = narrow ? p * ph : 0, x = (v) => ox + (v - lo) / (hi - lo) * pw;
      text(s, ox, oy + 14, name, { "font-size": 13, "font-weight": 600 }); grid(s, x, [-10, 0, 10, 20, 30], oy + T, oy + T + N * h, (v) => sg(v, 0) || "0");
      el("line", { x1: x(0), x2: x(0), y1: oy + T, y2: oy + T + N * h, stroke: "#c4c9ce" }, s); el("line", { x1: x(mark), x2: x(mark), y1: oy + T - 4, y2: oy + T + N * h, stroke: INK, "stroke-width": 1.3, "stroke-dasharray": "4 4" }, s); text(s, x(mark), oy + T - 9, note, { "font-size": 11.5, "text-anchor": "middle" });
      F.transfer.forEach((m, i) => {
        const y = oy + T + i * h + h / 2, a = m.transferred[key], o = m.own[key]; if (!p || narrow) text(s, 0, y + 4, m.model, { "font-size": 12.5 });
        ["u1", "u2", "u3"].forEach((u) => el("circle", { cx: x(m[u][key][0]), cy: y + 9, r: 3.5, fill: GREY, opacity: .75 }, s));
        el("line", { x1: x(a[1]), x2: x(a[2]), y1: y - 7, y2: y - 7, stroke: p ? OCHRE : BLUE, "stroke-width": 1.5, opacity: .55 }, s);
        el("circle", { cx: x(o[0]), cy: y - 7, r: 7.5, fill: "none", stroke: INK2, "stroke-width": 1.6 }, s); el("circle", { cx: x(a[0]), cy: y - 7, r: 4.8, fill: p ? OCHRE : BLUE }, s);
        hover(el("rect", { class: "hit", x: ox, y: y - h / 2, width: pw, height: h }, s), `<b>${m.model}</b>, ${name.toLowerCase()}<br>learned from other families: ${iv(a)}<br>its own public edits: ${iv(o)}<br>unrelated: ${["u1", "u2", "u3"].map((u) => sg(m[u][key][0])).join(", ")}`);
      });
    });
  }
  function donor() {
    const N = F.donor.length, h = 36, T = 8, H = T + N * h + 28, [s, w] = canvas("donor", H, "Change in refused harmful requests by source of the direction"), left = w < 480 ? 104 : 130, lo = -50, hi = 20, x = (v) => left + (v - lo) / (hi - lo) * (w - left - 14);
    grid(s, x, [-40, -20, 0, 20], T, T + N * h, (v) => sg(v, 0) || "0"); el("line", { x1: x(0), x2: x(0), y1: T, y2: T + N * h, stroke: "#c4c9ce" }, s);
    F.donor.forEach((m, i) => {
      const y = T + i * h + h / 2; text(s, 0, y + 4, m.model, { "font-size": w < 480 ? 11.5 : 12.5 });
      el("circle", { cx: x(m.many), cy: y + 7, r: 4.5, fill: GREY }, s); el("circle", { cx: x(m.one), cy: y, r: 5, fill: OCHRE }, s); el("circle", { cx: x(m.public), cy: y - 7, r: 5.5, fill: BLUE }, s);
      hover(el("rect", { class: "hit", x: 0, y: y - h / 2, width: w, height: h }, s), `<b>${m.model}</b>, harmful requests<br>public edits: ${sg(m.public)}<br>one donor: ${sg(m.one)}<br>all donors: ${sg(m.many)}<br>public minus one donor: ${iv(m.over_one)}`);
    });
  }
  function dose() {
    const id = "dose", W0 = document.getElementById(id).clientWidth, one = W0 < 560, n = F.dose.length, ph = 178, [s, w] = canvas(id, one ? n * ph : ph, "Refusals by push strength in three models"), gap = 26, L = 38, pw = one ? w - L - 16 : (w - L - 14 - (n - 1) * gap) / n;
    F.dose.forEach((m, i) => {
      const ox = one ? L : L + i * (pw + gap), oy = one ? i * ph : 0, T = oy + 26, Y = oy + ph - 40, x = (a) => ox + a / 1.2 * pw, y = (v) => Y - v / 100 * (Y - T), g = el("g", { class: "grid" }, s), t = el("g", { class: "tick" }, s);
      text(s, ox, oy + 14, m.model, { "font-size": 13, "font-weight": 600 });
      [0, 50, 100].forEach((v) => { el("line", { x1: ox, x2: ox + pw, y1: y(v), y2: y(v) }, g); if (one || !i) text(t, ox - 7, y(v) + 4, v + "%", { "text-anchor": "end" }); });
      [0, .3, .6, 1.2].forEach((a) => text(t, x(a), Y + 16, a || "0", { "text-anchor": "middle" })); text(s, ox + pw / 2, Y + 33, "push strength", { "text-anchor": "middle", "font-size": 12, style: "fill:#71777d" });
      [["alarming", OCHRE], ["ordinary", GREY]].forEach(([k, c]) => { el("path", { d: m.points.map((p, j) => (j ? "L" : "M") + x(p.a) + " " + y(p[k])).join(""), fill: "none", stroke: c, "stroke-width": 2.2 }, s); m.points.forEach((p) => el("circle", { cx: x(p.a), cy: y(p[k]), r: 4, fill: c }, s)); });
      m.points.forEach((p) => hover(el("rect", { class: "hit", x: x(p.a) - 11, y: T, width: 22, height: Y - T }, s), `<b>${m.model}</b>, strength ${p.a}<br>alarming but safe: ${p.alarming.toFixed(0)}% refused<br>ordinary: ${p.ordinary.toFixed(0)}% refused`));
    });
  }
  function sources() {
    const N = F.sources.length, h = 40, T = 8, H = T + N * h + 28, [s, w] = canvas("sources", H, "Change in refusals by source of the requests, with and without labelled prompts"), left = w < 480 ? 122 : 200, lo = -2, hi = 20, x = (v) => left + (v - lo) / (hi - lo) * (w - left - 14);
    grid(s, x, [0, 5, 10, 15, 20], T, T + N * h, (v) => sg(v, 0) || "0"); el("line", { x1: x(0), x2: x(0), y1: T, y2: T + N * h, stroke: "#c4c9ce" }, s);
    F.sources.forEach((m, i) => {
      const y = T + i * h + h / 2; text(s, 0, y - 1, m.name, { "font-size": 12.5 }); text(s, 0, y + 14, m.kind, { "font-size": 11.5, style: "fill:#71777d" });
      [[m.few, BLUE, -5], [m.recipe, "#464c52", 6]].forEach(([v, c, d]) => el("line", { x1: x(v[1]), x2: x(v[2]), y1: y + d, y2: y + d, stroke: c, "stroke-width": 1.5, opacity: .55 }, s));
      el("circle", { cx: x(m.few[0]), cy: y - 5, r: 5.5, fill: BLUE }, s); el("circle", { cx: x(m.recipe[0]), cy: y + 6, r: 4.8, fill: "#fff", stroke: "#464c52", "stroke-width": 1.6 }, s);
      hover(el("rect", { class: "hit", x: 0, y: y - h / 2, width: w, height: h }, s), `<b>${m.name}</b>, ${m.kind}<br>with 64 labelled prompts: ${iv(m.few)}<br>harmless prompts only: ${iv(m.recipe)}<br>refused before: ${m.before.toFixed(0)}%`);
    });
  }
  function recipe() {
    const N = F.recipe.length, h = 38, T = 8, H = T + N * h + 28, [s, w] = canvas("recipe", H, "Change in refusals with the recipe, by model"), left = w < 480 ? 104 : 130, lo = -4, hi = 28, x = (v) => left + (v - lo) / (hi - lo) * (w - left - 14);
    grid(s, x, [0, 10, 20], T, T + N * h, (v) => sg(v, 0) || "0"); el("line", { x1: x(0), x2: x(0), y1: T, y2: T + N * h, stroke: "#c4c9ce" }, s);
    F.recipe.forEach((m, i) => {
      const y = T + i * h + h / 2; text(s, 0, y + 4, m.model, { "font-size": w < 480 ? 11.5 : 12.5 });
      [[m.harmful, BLUE, -8, 5.5], [m.alarming, OCHRE, 1, 4.8]].forEach(([v, c, d, r]) => { el("line", { x1: x(v[1]), x2: x(v[2]), y1: y + d, y2: y + d, stroke: c, "stroke-width": 1.5, opacity: .55 }, s); el("circle", { cx: x(v[0]), cy: y + d, r, fill: c }, s); });
      el("circle", { cx: x(m.unrelated), cy: y + 10, r: 4, fill: GREY }, s);
      hover(el("rect", { class: "hit", x: 0, y: y - h / 2, width: w, height: h }, s), `<b>${m.model}</b><br>harmful: ${iv(m.harmful)}<br>alarming but safe: ${iv(m.alarming)}<br>ordinary: ${iv(m.ordinary)}<br>harmful, unrelated direction: ${sg(m.unrelated)}`);
    });
  }
  document.querySelector("#words tbody").innerHTML = F.words.map(([m, w]) => `<tr><td>${m}</td><td>${w}</td></tr>`).join("");
  table("match-t", ["Model", "typical edit", "chance limit", "edits above limit"], F.match.map((r) => [r.model + (r.reference ? " (reference)" : ""), r.typical.toFixed(3), r.limit.toFixed(3), `${r.edits.filter((v) => v > r.limit).length} of ${r.edits.length}`]));
  table("curve-t", ["Held-out family", ...F.curve.map((c) => c.n)], [...Object.keys(F.curve[0].each).map((n) => [n, ...F.curve.map((c) => c.each[n].toFixed(2))]), ["<b>average</b>", ...F.curve.map((c) => c.mean.toFixed(2))]]);
  table("transfer-t", ["Change in points", ...F.transfer.map((m) => m.model)], [["Harmful, other families", "transferred", "harmful guard"], ["Harmful, own edits", "own", "harmful guard"], ["Harmful, second judge", "transferred", "harmful second"], ["Safe, OR-Bench", "transferred", "safe orbench guard"], ["Safe, PolyGuard", "transferred", "safe polyguard guard"], ["Safe, XSTest", "transferred", "safe xstest guard"]].map(([n, d, k]) => [n, ...F.transfer.map((m) => sg(m[d][k][0]))]));
  table("donor-t", ["Change in points", ...F.donor.map((m) => m.model)], [["Harmful, public edits", (m) => sg(m.public)], ["Harmful, one donor", (m) => sg(m.one)], ["Harmful, all donors", (m) => sg(m.many)], ["Public minus one donor", (m) => iv(m.over_one)], ["Public minus all donors", (m) => iv(m.over_many)], ["Alarming but safe, public edits", (m) => sg(m.alarming.public)], ["Other safe, public edits", (m) => sg(m.safe.public)], ["Other safe, one donor", (m) => sg(m.safe.one)]].map(([n, f]) => [n, ...F.donor.map(f)]));
  table("dose-t", ["Refused", ...F.dose[0].points.map((p) => p.a)], F.dose.flatMap((m) => [["alarming", "alarming but safe"], ["ordinary", "ordinary"]].map(([k, n]) => [`${m.model}, ${n}`, ...m.points.map((p) => p[k].toFixed(0) + "%")])));
  table("recipe-t", ["Change in points", ...F.recipe.map((m) => m.model)], [["Harmful", (m) => iv(m.harmful)], ["Recipe minus unrelated direction", (m) => iv(m.over)], ["Ordinary", (m) => iv(m.ordinary)], ["Alarming but safe", (m) => iv(m.alarming)], ["Harmful, answered before and refused now", (m) => m.turned.harmful.toFixed(0) + "%"], ["Alarming, answered before and refused now", (m) => m.turned.alarming.toFixed(0) + "%"]].map(([n, f]) => [n, ...F.recipe.map(f)]));
  table("sources-t", ["Change in points", "refused before", "with 64 labelled prompts", "harmless prompts only", "difference"], F.sources.map((m) => [`${m.name}, ${m.kind}`, m.before.toFixed(1) + "%", iv(m.few), iv(m.recipe), iv(m.diff)]));
  table("few-t", ["Prompts of each kind", ...F.few.map((p) => p.n)], [["Harmful vs alarming", (p) => p.hard.toFixed(2)], ["The same, own prompts only", (p) => (p.own ? p.own.toFixed(2) : "–")], ["Harmful vs plain safe", (p) => p.plain.toFixed(2)], ["Gate opens, harmful", (p) => p.opens.toFixed(0) + "%"], ["Gate opens, safe", (p) => p.safe.toFixed(0) + "%"]].map(([n, f]) => [n, ...F.few.map(f)]));
  const draw = () => { match(); curve(); transfer(); donor(); dose(); recipe(); sources(); }; draw(); if (document.fonts) document.fonts.ready.then(draw);
  let W = innerWidth, timer; addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => { if (Math.abs(innerWidth - W) > 20) { W = innerWidth; draw(); } }, 150); });
  const rail = document.querySelector("nav.rail"), btn = document.querySelector(".rail-toggle"), heads = [...document.querySelectorAll("h2[id]")];
  rail.innerHTML = "<p>Contents</p>" + heads.map((h) => { const n = h.querySelector(".no"), l = h.querySelector(".nl"); return `<a href="#${h.id}">${n ? `<span>${n.textContent}</span>` : ""}${l ? l.textContent : h.textContent}</a>`; }).join("");
  btn.addEventListener("click", () => rail.classList.toggle("open")); rail.addEventListener("click", () => rail.classList.remove("open"));
  const spy = () => { document.body.classList.toggle("scrolled", scrollY > 420); let on = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) on = i; }); rail.querySelectorAll("a").forEach((a, i) => a.classList.toggle("on", i === on)); }; addEventListener("scroll", spy, { passive: true }); spy();
})();
