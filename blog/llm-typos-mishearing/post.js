/* Figures for "How Language Models Handle Typos and Misheard Speech". Plain DOM + inline SVG, no libraries. Data: window.FIGURES (data/figures.js). */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, html) => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; };
  const sv = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pct = (v) => (v >= 0.995 ? ">99%" : v < 0.001 ? "<0.1%" : v < 0.01 ? (v * 100).toFixed(1) + "%" : Math.round(v * 100) + "%");
  const shortName = (m) => m.replace("Qwen/Qwen2.5-", "");

  /* ---------- Figure 1: what the model receives ---------- */
  function tokens(root, data, vocab) {
    const labels = ["Spelled correctly", "Three typos", "Letters scrambled"];
    let which = 1, tk = "o200k";
    root.innerHTML = `
      <div class="seg" role="tablist">${labels.map((l, i) => `<button data-i="${i}">${l}</button>`).join("")}</div>
      <div class="tk-row"><span class="tk-lab">Tokenizer</span>
        <label><input type="radio" name="tk" value="o200k" checked> GPT-4o (o200k)</label>
        <label><input type="radio" name="tk" value="qwen"> Qwen2.5</label></div>
      <div class="tk-text"></div><div class="tk-chips"></div><div class="tk-count"></div>
      <div class="tk-vocab"><p class="tk-lab">Misspellings that are already a single token in GPT-4o’s vocabulary</p><div></div></div>`;
    const draw = () => {
      root.querySelectorAll(".seg button").forEach((b, i) => b.classList.toggle("on", i === which));
      const d = data[which], clean = data[0][tk];
      root.querySelector(".tk-text").textContent = d.text;
      root.querySelector(".tk-chips").innerHTML = d[tk].map((t, i) => {
        const odd = !clean.includes(t);
        return `<span class="chip-t ${odd ? "odd" : ""}" style="--i:${i}">${esc(t).replace(/^ /, "<i>␣</i>")}</span>`;
      }).join("");
      const n = d[tk].length, n0 = clean.length;
      root.querySelector(".tk-count").innerHTML = `<b>${n}</b> tokens` + (which ? ` <span>(${n0} when spelled correctly; ochre = pieces that do not appear in the clean version)</span>` : "");
    };
    root.querySelector(".tk-vocab div").innerHTML = vocab.map((w) => `<span class="chip-t vocab"><i>␣</i>${esc(w)}</span>`).join("");
    root.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => { which = +b.dataset.i; draw(); }));
    root.querySelectorAll("input[name=tk]").forEach((r) => (r.onchange = () => { tk = r.value; draw(); }));
    draw();
  }

  /* ---------- Bayes widget (figures 3, 6, 8) ---------- */
  function bayes(root, c, opts = {}) {
    let ci = 0;
    const cols = [
      { key: "channel", title: c.kind === "typo" ? "Fits the letters typed" : "Fits the sound", sub: c.kind === "typo" ? "assumed typing-error model" : "assumed acoustic score", cls: "ch" },
      { key: "prior", title: "Fits the sentence", sub: "language model, measured", cls: "pr" },
      { key: "post", title: "Best reading", sub: "the two multiplied, rescaled to 100%", cls: "po" },
    ];
    root.classList.add("bz");
    root.innerHTML = `
      <div class="bz-top"><div class="bz-heard"><small>${esc(c.heard_label)}</small><b>${esc(c.heard)}</b></div>
        <div class="bz-ctx"><small>Context</small><div class="seg">${c.contexts.map((x, i) => `<button data-i="${i}">${esc(x.label)}</button>`).join("")}</div></div></div>
      <div class="bz-sent"></div>
      <div class="bz-grid">${cols.map((k, i) => (i ? `<div class="bz-op">${i === 1 ? "×" : "="}</div>` : "") + `<div class="bz-col ${k.cls}"><p><b>${k.title}</b><small>${k.sub}</small></p><div class="bz-bars"></div></div>`).join("")}</div>`;
    const draw = () => {
      root.querySelectorAll(".bz-ctx button").forEach((b, i) => b.classList.toggle("on", i === ci));
      const ctx = c.contexts[ci];
      const raw = c.cands.map((w) => c.channel[w] * ctx.prior[w]);
      const z = raw.reduce((a, b) => a + b, 0) || 1;
      const post = Object.fromEntries(c.cands.map((w, i) => [w, raw[i] / z]));
      const best = c.cands.reduce((a, w) => (post[w] > post[a] ? w : a), c.cands[0]);
      const vals = { channel: c.channel, prior: ctx.prior, post };
      root.querySelectorAll(".bz-col").forEach((col, k) => {
        const key = cols[k].key, v = vals[key];
        const mx = key === "channel" ? Math.max(...Object.values(v)) : 1;
        col.querySelector(".bz-bars").innerHTML = c.cands.map((w) => `
          <div class="bz-bar ${w === best && key === "post" ? "win" : ""}"><span class="w">${esc(w)}</span>
            <span class="t"><i style="width:${Math.max(0.6, (v[w] / mx) * 100)}%"></i></span><span class="v">${pct(v[w])}</span></div>`).join("");
      });
      const [pre, post_] = (ctx.shown || ctx.tmpl).split("{}");
      root.querySelector(".bz-sent").innerHTML = `${esc(pre)}<mark>${esc(best)}</mark>${esc(post_)}`;
    };
    root.querySelectorAll(".bz-ctx button").forEach((b) => (b.onclick = () => { ci = +b.dataset.i; draw(); }));
    if (opts.cases) {
      const pick = el("div", { class: "seg bz-cases" }, opts.cases.map((x, i) => `<button data-i="${i}" class="${x.id === c.id ? "on" : ""}">${esc(x.short)}</button>`).join(""));
      root.prepend(pick);
      pick.querySelectorAll("button").forEach((b) => (b.onclick = () => bayes(root, opts.cases[+b.dataset.i].c, opts)));
    }
    draw();
  }

  /* ---------- Figure 4: typo level vs model size ---------- */
  function scale(root, F) {
    const lv = F.levels, names = { clean: "Spelled correctly", one: "One typo", every: "A typo in every word", scramble: "Letters scrambled" };
    const colors = ["#9aa3a0", "var(--ink-2)", "var(--c-explicit)"];
    // narrow screens: draw at the real width so the text keeps its set size; category labels wrap onto two lines
    const narrow = root.clientWidth < 560;
    const W = narrow ? Math.max(300, root.clientWidth) : 640, H = narrow ? 280 : 300, m = { l: 44, r: narrow ? 8 : 16, t: 14, b: narrow ? 56 : 48 };
    const x = (i) => m.l + (i + 0.5) * ((W - m.l - m.r) / lv.length), y = (v) => m.t + (1 - v) * (H - m.t - m.b);
    root.innerHTML = `<div class="legend">${F.models.map((n, i) => `<span><i style="background:${colors[i]}"></i>Qwen2.5-${shortName(n)}</span>`).join("")}</div>`;
    const s = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Share of prompts answered correctly at each typo level, by model size" }, root);
    const g = sv("g", { class: "grid" }, s);
    [0, 0.25, 0.5, 0.75, 1].forEach((v) => { sv("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, g); const t = sv("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end", class: "num" }, s); t.textContent = v * 100 + "%"; });
    lv.forEach((l, i) => {
      const t = sv("text", { x: x(i), y: H - m.b + 20, "text-anchor": "middle", "font-size": narrow ? 11.5 : 12.5 }, s);
      if (!narrow) { t.textContent = names[l]; return; }
      const w = names[l].split(" "), k = Math.ceil(w.length / 2);
      [w.slice(0, k).join(" "), w.slice(k).join(" ")].filter(Boolean).forEach((line, j) => { const ts = sv("tspan", { x: x(i), dy: j ? 14 : 0 }, t); ts.textContent = line; });
    });
    F.models.forEach((n, mi) => {
      const S = F.e1[n].summary, pts = lv.map((l, i) => [x(i) + (mi - 1) * 10, y(S[l].top1 / S[l].n)]);
      sv("polyline", { points: pts.map((p) => p.join(",")).join(" "), fill: "none", stroke: colors[mi], "stroke-width": 2, opacity: 0.8 }, s);
      pts.forEach((p, i) => {
        sv("circle", { cx: p[0], cy: p[1], r: 5.5, fill: colors[mi], stroke: "#fff", "stroke-width": 1.5 }, s);
      });
      const last = pts[pts.length - 1], v = S[lv[lv.length - 1]];
      const ttl = sv("title", {}, s.lastChild); ttl.textContent = `Qwen2.5-${shortName(n)}, ${names[lv[lv.length - 1]]}: ${v.top1} of ${v.n}`;
    });
    // value labels for the largest model
    const big = F.models[F.models.length - 1], S = F.e1[big].summary;
    lv.forEach((l, i) => { const t = sv("text", { x: x(i) + (F.models.length - 2) * 10, y: y(S[l].top1 / S[l].n) - 11, "text-anchor": "middle", class: "num", style: "fill:var(--t-explicit);font-weight:600" }, s); t.textContent = Math.round((S[l].top1 / S[l].n) * 100) + "%"; });
    const yl = sv("text", { x: 12, y: m.t + (H - m.t - m.b) / 2, transform: `rotate(-90 12 ${m.t + (H - m.t - m.b) / 2})`, "text-anchor": "middle", "font-size": 11.5, fill: "var(--muted)", style: "fill:var(--muted)" }, s);
    yl.textContent = "right answer is the top guess";
  }

  /* ---------- Figure 5: browse the prompts ---------- */
  function explorer(root, F) {
    const big = F.models[F.models.length - 1], small = F.models[0];
    const rows = F.e1[big].rows.filter((r) => r.seed === 0), rowsS = F.e1[small].rows.filter((r) => r.seed === 0);
    const names = { clean: "Spelled correctly", one: "One typo", every: "Every word", scramble: "Scrambled" };
    let k = 0;
    root.innerHTML = `<div class="xp-pick"><label>Prompt <select>${rows.map((r, i) => `<option value="${i}">${esc(r.levels.clean.text)} …</option>`).join("")}</select></label></div><div class="xp-rows"></div>`;
    const draw = () => {
      const r = rows[k], rs = rowsS[k];
      root.querySelector(".xp-rows").innerHTML = F.levels.map((l) => {
        const d = r.levels[l], ds = rs.levels[l];
        const ok = d.rank === 1, oks = ds.rank === 1;
        return `<div class="xr"><div class="xr-l">${names[l]}</div><div class="xr-t">${esc(d.text)} <span class="ans">▢</span></div>
          <div class="xr-g"><span class="mdl">${shortName(big)}</span>${d.top.slice(0, 3).map(([t, p]) => `<span class="g ${t.trim().toLowerCase() === r.answer.toLowerCase().slice(0, t.trim().length).toLowerCase() && t.trim() ? "hit" : ""}">${esc(t.trim() || "␣")}<small>${pct(p)}</small></span>`).join("")}
          <span class="verdict ${ok ? "y" : "n"}">${ok ? "✓" : "✗"}</span></div>
          <div class="xr-g sm"><span class="mdl">${shortName(small)}</span>${ds.top.slice(0, 3).map(([t, p]) => `<span class="g ${t.trim() && r.answer.toLowerCase().startsWith(t.trim().toLowerCase()) ? "hit" : ""}">${esc(t.trim() || "␣")}<small>${pct(p)}</small></span>`).join("")}
          <span class="verdict ${oks ? "y" : "n"}">${oks ? "✓" : "✗"}</span></div></div>`;
      }).join("") + `<p class="xr-note">Expected answer: <b>${esc(r.answer)}</b>. Each row shows the model’s three most likely next tokens; ✓ when the answer’s first token is the top one.</p>`;
    };
    root.querySelector("select").onchange = (e) => { k = +e.target.value; draw(); };
    draw();
  }

  /* ---------- rail + appendices (shared with the other posts) ---------- */
  function chrome() {
    const hs = [...document.querySelectorAll("main h2[id]")]; if (!hs.length) return;
    const nav = document.createElement("nav"); nav.className = "rail"; nav.innerHTML = "<p>Contents</p>";
    const links = hs.map((h) => { const a = document.createElement("a"); a.href = "#" + h.id;
      const no = h.querySelector(".no"); a.innerHTML = (no ? `<span>${no.textContent}</span>` : "") + h.textContent.replace(no ? no.textContent : "", "").trim();
      nav.appendChild(a); return a; });
    document.body.appendChild(nav);
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "rail-toggle"; btn.textContent = "Contents";
    btn.onclick = () => nav.classList.toggle("open"); document.body.appendChild(btn);
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) nav.classList.remove("open"); });
    const update = () => { document.body.classList.toggle("scrolled", scrollY > 160); const ft = document.querySelector("footer"); document.body.classList.toggle("at-end", !!ft && ft.getBoundingClientRect().top < innerHeight - 40); let cur = -1; hs.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * 0.35) cur = i; });
      links.forEach((a, i) => a.classList.toggle("on", i === cur)); };
    addEventListener("scroll", update, { passive: true }); addEventListener("resize", update); update();
    const open = (hash) => { const d = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null; if (d && d.matches("details.appx") && !d.open) d.open = true; };
    document.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#appendix"]'); if (a) open(a.getAttribute("href")); });
    addEventListener("hashchange", () => open(location.hash)); open(location.hash);
  }

  window.Post = { tokens, bayes, scale, explorer, chrome };
})();
