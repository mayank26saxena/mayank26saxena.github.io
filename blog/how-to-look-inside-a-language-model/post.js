// Figures for "How Do You Look Inside a Language Model?". Plain JS, no libraries, everything client-side.
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const h = (tag, attrs = {}, html = "") => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = html; return e; };
  const NS = "http://www.w3.org/2000/svg";
  const fx = (x, d = 2) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(d);
  const sgn = (x, d = 2) => (x > 0.004 ? "+" : x < -0.004 ? "−" : "") + Math.abs(x).toFixed(d);
  const seg = (labels, on, cb) => {
    const w = h("div", { class: "seg", role: "group" });
    labels.forEach((l, i) => { const b = h("button", { type: "button", "aria-pressed": i === on }, l); b.onclick = () => { [...w.children].forEach((c, j) => { c.classList.toggle("on", j === i); c.setAttribute("aria-pressed", j === i); }); cb(i); }; if (i === on) b.classList.add("on"); w.appendChild(b); });
    return w;
  };
  // diverging cell colour for a value in about [-1, 1]
  const cell = (v) => { const a = Math.min(1, Math.abs(v)); return v >= 0 ? `rgba(37,99,176,${(0.12 + 0.78 * a).toFixed(2)})` : `rgba(201,80,58,${(0.12 + 0.78 * a).toFixed(2)})`; };

  // ---------- Figure 1: residual stream (schematic, toy vectors)
  function stream(el) {
    const toks = ["The", "Eiffel", "Tower"];
    const emb = [[.2, -.1, .1, 0, -.2, .1], [-.3, .5, .2, .1, 0, -.2], [.1, .2, -.4, .3, .1, 0]];
    const attn = [[0, 0, 0, 0, 0, 0], [.1, 0, 0, .1, 0, 0], [-.1, .4, .2, 0, 0, .1]]; // Tower pulls in "Eiffel"
    const mlp = [[.1, 0, 0, 0, .1, 0], [0, .1, 0, 0, 0, 0], [0, 0, .3, 0, .5, .4]]; // Tower's MLP adds landmark-in-Paris facts
    const paris = [0, .3, .3, 0, .6, .6]; // toy readout direction for " Paris"
    let on = { attn: true, mlp: true };
    const ctl = h("div", { class: "rs-ctl" });
    ["attn", "mlp"].forEach((k) => {
      const lab = h("label", {}, `<input type="checkbox" checked> ${k === "attn" ? "Attention layer" : "MLP layer"}`);
      lab.querySelector("input").onchange = (e) => { on[k] = e.target.checked; draw(); };
      ctl.appendChild(lab);
    });
    const grid = h("div", { class: "rs-grid" }), read = h("p", { class: "rs-read" });
    el.append(ctl, grid, read);
    const vec = (v, cls = "") => `<span class="rs-vec ${cls}">${v.map((x) => `<i style="background:${cell(x * 1.4)}"></i>`).join("")}</span>`;
    function draw() {
      grid.innerHTML = toks.map((t, i) => {
        const fin = emb[i].map((x, j) => x + (on.attn ? attn[i][j] : 0) + (on.mlp ? mlp[i][j] : 0));
        const row = (name, v, k) => `<div class="rs-row ${k && !on[k] ? "off" : ""}"><span class="rs-op">${k ? "+" : ""}</span>${vec(v)}<small>${name}</small></div>`;
        return `<div class="rs-col"><p class="rs-tok">“${t}”</p>${row("embedding", emb[i])}${row(i === 2 ? "attention: copies in “Eiffel”" : "attention", attn[i], "attn")}${row(i === 2 ? "MLP: adds facts" : "MLP", mlp[i], "mlp")}<div class="rs-row fin"><span class="rs-op">=</span>${vec(fin, "fin")}<small>stream after the layer</small></div></div>`;
      }).join("");
      const fin = emb[2].map((x, j) => x + (on.attn ? attn[2][j] : 0) + (on.mlp ? mlp[2][j] : 0));
      const s = fin.reduce((a, x, j) => a + x * paris[j], 0);
      read.innerHTML = `How strongly the final “Tower” stream points toward <b>“Paris”</b>: <b class="v">${fx(s)}</b> <span class="bar"><i style="width:${Math.max(0, Math.min(100, s / 0.9 * 100))}%"></i></span>`;
    }
    draw();
  }

  // ---------- Figure 2: QK playground (toy numbers)
  function qk(el) {
    const keys = [["The", [0, 2]], ["cat", [2, 0]], ["sat", [0, 0]]];
    let q = [0, 0];
    const presets = [["blank [0, 0]", [0, 0]], ["[1, 0]", [1, 0]], ["[3, 0]", [3, 0]], ["[3, 3]", [3, 3]]];
    const top = h("div", { class: "qk-top" });
    const sl = (i) => { const w = h("label", { class: "slider" }, `<span>query ${i ? "y" : "x"}</span><input type="range" min="-3" max="3" step="0.5" value="0"><b>0.0</b>`); const inp = w.querySelector("input"); inp.oninput = () => { q[i] = +inp.value; draw(); }; return w; };
    const sx = sl(0), sy = sl(1);
    const pre = h("div", { class: "qk-pre" }, "<small>Presets</small>");
    const segw = seg(presets.map((p) => p[0]), 0, (i) => { q = presets[i][1].slice(); sx.querySelector("input").value = q[0]; sy.querySelector("input").value = q[1]; draw(false); });
    pre.appendChild(segw);
    top.append(sx, sy, pre);
    const rows = h("div", { class: "qk-rows" }), note = h("p", { class: "qk-note" });
    el.append(top, rows, note);
    function draw(fromSlider = true) {
      if (fromSlider) [...segw.children].forEach((c, j) => c.classList.toggle("on", presets[j][1][0] === q[0] && presets[j][1][1] === q[1]));
      sx.querySelector("b").textContent = q[0].toFixed(1); sy.querySelector("b").textContent = q[1].toFixed(1);
      const sc = keys.map(([, k]) => (q[0] * k[0] + q[1] * k[1]) / Math.SQRT2);
      const m = Math.max(...sc), ex = sc.map((s) => Math.exp(s - m)), z = ex.reduce((a, b) => a + b, 0), p = ex.map((e) => e / z);
      rows.innerHTML = `<div class="qk-h"><span>Token</span><span>Key</span><span>Score</span><span>Attention from “sat”</span></div>` + keys.map(([t, k], i) =>
        `<div class="qk-r"><span class="t">“${t}”</span><span class="k">[${k.join(", ")}]</span><span class="s">${fx(sc[i])}</span><span class="b"><i style="width:${(p[i] * 100).toFixed(1)}%"></i><em>${Math.round(p[i] * 100)}%</em></span></div>`).join("");
      note.innerHTML = `Query of “sat” = <b>[${q[0].toFixed(1)}, ${q[1].toFixed(1)}]</b>. The three bars always add up to 100%.`;
    }
    draw();
  }

  // ---------- Figure 3: one neuron (toy numbers)
  const erf = (x) => { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); };
  const gelu = (x) => 0.5 * x * (1 + erf(x / Math.SQRT2));
  function neuron(el) {
    const inputs = [["“sat”", 1.67, "var(--c-explicit)"], ["“cat”", 0.5, "var(--c-soft)"]];
    let b = -1;
    const w = h("label", { class: "slider" }, `<span>bias</span><input type="range" min="-1.5" max="0" step="0.05" value="-1"><b>−1.00</b>`);
    w.querySelector("input").oninput = (e) => { b = +e.target.value; draw(); };
    const body = h("div", { class: "nr-body" });
    const W = 300, H = 170, X = (x) => 30 + (x + 1.6) / 3.6 * (W - 40), Y = (y) => H - 24 - (y + 0.3) / 2.1 * (H - 40);
    let path = ""; for (let x = -1.6; x <= 2.0001; x += 0.05) path += (path ? "L" : "M") + X(x).toFixed(1) + " " + Y(gelu(x)).toFixed(1);
    const svg = `<svg viewBox="0 0 ${W} ${H}" class="nr-svg" role="img" aria-label="GELU curve with the two inputs marked">
      <line x1="30" x2="${W - 10}" y1="${Y(0)}" y2="${Y(0)}" stroke="#d9dcdc"/><line x1="${X(0)}" x2="${X(0)}" y1="10" y2="${H - 24}" stroke="#d9dcdc"/>
      <path d="${path}" fill="none" stroke="var(--ink-2)" stroke-width="2"/>
      <text x="${W - 12}" y="${Y(0) + 14}" text-anchor="end" class="ax">pre-activation</text><text x="${X(0) + 4}" y="20" class="ax">output (GELU)</text>
      ${inputs.map((_, i) => `<circle r="6" class="pt${i}" fill="${inputs[i][2]}" stroke="#fff" stroke-width="2"/>`).join("")}</svg>`;
    const tbl = h("div", { class: "nr-tbl" });
    body.innerHTML = svg; body.appendChild(tbl);
    el.append(h("p", { class: "nr-read" }, "Read direction: <b>[0, 0, 1, 1]</b>"), w, body);
    function draw() {
      w.querySelector("b").textContent = (b < 0 ? "−" : "") + Math.abs(b).toFixed(2);
      tbl.innerHTML = `<div class="nr-h"><span>Input</span><span>Match</span><span>+ bias</span><span>= pre-act.</span><span>Output</span></div>` + inputs.map(([t, raw, c], i) => {
        const pre = raw + b, o = gelu(pre); const pt = body.querySelector(".pt" + i); pt.setAttribute("cx", X(pre)); pt.setAttribute("cy", Y(o));
        return `<div class="nr-r"><span style="color:${c};font-weight:600">${t}</span><span>${raw.toFixed(2)}</span><span>${sgn(b)}</span><span>${sgn(pre)}</span><span class="o ${o > 0.45 ? "on" : ""}">${sgn(o)} ${o > 0.45 ? "fires" : o > 0.05 ? "partly" : "off"}</span></div>`;
      }).join("");
    }
    draw();
  }

  // ---------- Figure 4: five features in two dimensions (toy numbers)
  function pentagon(el) {
    const names = "ABCDE".split(""), ang = names.map((_, i) => Math.PI / 2 - i * 2 * Math.PI / 5), dirs = ang.map((a) => [Math.cos(a), Math.sin(a)]);
    const colors = ["#2563b0", "#d09017", "#c9503a", "#3d8b5f", "#7a5ea8"];
    const on = [true, false, false, false, false];
    const ctl = h("div", { class: "pg-ctl" });
    names.forEach((n, i) => { const l = h("label", {}, `<input type="checkbox" ${on[i] ? "checked" : ""}> <b style="color:${colors[i]}">${n}</b>`); l.querySelector("input").onchange = (e) => { on[i] = e.target.checked; draw(); }; ctl.appendChild(l); });
    const wrap = h("div", { class: "pg-wrap" }), tbl = h("div", { class: "pg-tbl" }), msg = h("p", { class: "pg-msg" });
    el.append(ctl, wrap, msg);
    const S = 220, c = S / 2, R = 80;
    function draw() {
      const x = [0, 1].map((k) => dirs.reduce((a, d, i) => a + (on[i] ? d[k] : 0), 0));
      const raw = dirs.map((d) => d[0] * x[0] + d[1] * x[1]), out = raw.map((r) => Math.max(0, r - 0.4));
      wrap.innerHTML = `<svg viewBox="0 0 ${S} ${S}" class="pg-svg" role="img" aria-label="Five feature directions in a plane"><defs><marker id="pa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>
        <circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="#e3e6e6"/>
        ${dirs.map((d, i) => `<line x1="${c}" y1="${c}" x2="${c + d[0] * R}" y2="${c - d[1] * R}" stroke="${colors[i]}" stroke-width="${on[i] ? 3 : 1.5}" opacity="${on[i] ? 1 : .45}"/><text x="${c + d[0] * (R + 14)}" y="${c - d[1] * (R + 14) + 4}" text-anchor="middle" font-weight="600" fill="${colors[i]}">${names[i]}</text>`).join("")}
        ${Math.hypot(...x) > 0.01 ? `<line x1="${c}" y1="${c}" x2="${c + x[0] * R}" y2="${c - x[1] * R}" stroke="var(--ink)" stroke-width="3" marker-end="url(#pa)"/>` : ""}</svg>`;
      tbl.innerHTML = `<div class="pg-h"><span>Feature</span><span>On?</span><span>Raw reading</span><span>After −0.4, ReLU</span></div>` + names.map((n, i) => {
        const bad = !on[i] && out[i] > 0.005, lost = on[i] && out[i] < 0.005;
        return `<div class="pg-r ${bad ? "bad" : ""} ${lost ? "lost" : ""}"><span style="color:${colors[i]};font-weight:600">${n}</span><span>${on[i] ? "yes" : "no"}</span><span>${sgn(raw[i])}</span><span class="o">${fx(out[i])}${bad ? " interference" : lost ? " lost" : ""}</span></div>`;
      }).join("");
      wrap.appendChild(tbl);
      const n = on.filter(Boolean).length, bad = out.some((o, i) => !on[i] && o > 0.005), lost = out.some((o, i) => on[i] && o < 0.005);
      msg.textContent = n === 0 ? "Nothing is on, so every reading is zero." : bad || lost ? "Two features at once: some readings are wrong. Features that are on can be lost, and features that are off can light up." : n === 1 ? "One feature at a time reads back cleanly: it alone survives the threshold." : "These features happen to sit far enough apart to read back correctly.";
    }
    draw();
  }

  // ---------- Figure 5: real GPT-2 Small neurons (data/figures.js)
  function neurons(el, F) {
    const f = F.f5, rows = f.by_activation.slice();
    const max = Math.max(...rows.map((r) => Math.abs(r.paris)), ...f.by_effect.map((r) => Math.abs(r.paris)));
    const body = h("div", { class: "nb" });
    const s = seg(["Top 10 by firing strength", "Top 5 by push on “Paris”"], 0, (i) => draw(i));
    el.append(s, body);
    function draw(mode) {
      const list = mode ? f.by_effect : rows;
      body.innerHTML = `<div class="nb-h"><span>Neuron</span><span>Firing</span><span>Direct push on the “Paris” logit</span></div>` + list.map((r) => {
        const w = Math.abs(r.paris) / max * 38;
        return `<div class="nb-r"><span class="n">#${r.n}</span><span class="a"><i style="width:${r.act / 3.4 * 100}%"></i><em>${r.act.toFixed(2)}</em></span><span class="d"><i class="${r.paris >= 0 ? "up" : "dn"}" style="${r.paris >= 0 ? "left:50%" : `left:${50 - w}%`};width:${w}%"></i><em style="${w > 24 ? `color:#fff;${r.paris >= 0 ? `right:calc(${50 - w}% + 4px)` : `left:calc(${50 - w}% + 4px)`}` : r.paris >= 0 ? `left:calc(${50 + w}% + 4px)` : `right:calc(${50 + w}% + 4px)`}">${sgn(r.paris)}</em></span></div>`;
      }).join("") + `<div class="nb-axis"><span></span><span></span><span><b>← pushes against</b><b>helps →</b></span></div>`;
    }
    draw(0);
  }

  // ---------- Figure 6: activation patching on the IOI prompt (data/figures.js)
  function patching(el, F) {
    const f = F.f6, n = f.rows.s2.length;
    let sel = { row: "s2", layer: 8 };
    const lab = { s2: "second name (“John”)", end: "last word (“to”)" };
    const prompts = h("div", { class: "pt-prompts" }, `<p><span class="tag c">clean</span> When Mary and John went to the store, <b>John</b> gave a drink to → <b>Mary</b> <small>logit difference ${sgn(f.clean_ld)}</small></p><p><span class="tag x">corrupted</span> When Mary and John went to the store, <b>Mary</b> gave a drink to → <b>John</b> <small>logit difference ${sgn(f.corrupt_ld)}</small></p>`);
    const grid = h("div", { class: "pt-grid", role: "grid" }), out = h("p", { class: "pt-out" });
    el.append(prompts, grid, out);
    const col = (v) => `rgba(37,99,176,${(0.06 + 0.9 * Math.max(0, Math.min(1, v / 100))).toFixed(2)})`;
    function draw() {
      grid.innerHTML = `<span class="pt-l"></span>` + Array.from({ length: n }, (_, i) => `<span class="pt-n">${i}</span>`).join("") +
        ["s2", "end"].map((r) => `<span class="pt-l">${lab[r]}</span>` + f.rows[r].map((v, i) => `<button type="button" class="pt-c ${sel.row === r && sel.layer === i ? "sel" : ""}" data-r="${r}" data-i="${i}" style="background:${col(v)};color:${v > 55 ? "#fff" : "var(--ink-2)"}" aria-label="Patch ${lab[r]} entering layer ${i}: ${Math.round(v)}% restored">${Math.round(v)}</button>`).join("")).join("");
      grid.querySelectorAll(".pt-c").forEach((b) => b.onclick = () => { sel = { row: b.dataset.r, layer: +b.dataset.i }; draw(); });
      const v = f.rows[sel.row][sel.layer];
      out.innerHTML = `Copy the clean stream at the <b>${lab[sel.row]}</b>, as it enters <b>layer ${sel.layer}</b>, into the corrupted run: <b class="v">${Math.round(v)}%</b> of the logit difference comes back.`;
    }
    draw();
  }

  // ---------- Figure 7: induction heads (schematic)
  function induction(el, F) {
    const toks = ["Mr", ".", " D", "urs", "ley", " …", " Mr", ".", " D"];
    let ablate = false;
    const ctl = h("label", { class: "ih-ctl" }, `<input type="checkbox"> Remove the previous-token head`);
    ctl.querySelector("input").onchange = (e) => { ablate = e.target.checked; draw(); };
    const box = h("div", { class: "dg-wrap" }), out = h("p", { class: "ih-out" });
    el.append(ctl, box, out);
    const W = 640, step = 64, x0 = 36, X = (i) => x0 + i * step, base = 150;
    function draw() {
      const tk = toks.map((t, i) => `<rect x="${X(i) - 27}" y="${base}" width="54" height="34" rx="3" fill="${i === 3 ? "#e6eef8" : i === 8 ? "#fbf6ea" : "#fff"}" stroke="${i === 8 ? "#e7cf9c" : "#d9dcdc"}"/><text x="${X(i)}" y="${base + 22}" text-anchor="middle" class="mono">${t === " …" ? "…" : t.replace(" ", "␣")}</text>`).join("");
      const prevArc = `<path d="M${X(3)} ${base} C${X(3)} ${base - 34} ${X(2)} ${base - 34} ${X(2)} ${base - 4}" fill="none" stroke="var(--c-soft)" stroke-width="2.5" marker-end="url(#ia)" opacity="${ablate ? .15 : 1}"/>
        <text x="${(X(2) + X(3)) / 2}" y="${base + 56}" text-anchor="middle" class="sm" opacity="${ablate ? .25 : 1}">1. “urs” notes: my previous token was “D”</text>`;
      const indArc = `<path d="M${X(8)} ${base} C${X(8)} ${base - 120} ${X(3)} ${base - 120} ${X(3)} ${base - 4}" fill="none" stroke="var(--c-explicit)" stroke-width="${ablate ? 1.5 : 2.5}" stroke-dasharray="${ablate ? "5 5" : "0"}" marker-end="url(#ib)" opacity="${ablate ? .35 : 1}"/>
        <text x="${(X(3) + X(8)) / 2}" y="${base - 96}" text-anchor="middle" class="sm" opacity="${ablate ? .4 : 1}">2. second “D” searches for “came after D”, copies “urs”</text>`;
      box.innerHTML = `<svg class="dg" viewBox="0 0 ${W} 230" role="img" aria-label="Induction: a previous-token head, then an induction head that copies the token after the earlier match">
        <defs><marker id="ia" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d09017"/></marker><marker id="ib" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2563b0"/></marker></defs>
        ${prevArc}${indArc}${tk}
        <text x="${X(8) + 36}" y="${base + 22}" class="lab">→</text>
        <text x="${X(8)}" y="${base + 56}" text-anchor="middle" class="lab" style="fill:${ablate ? "var(--muted)" : "var(--t-explicit)"}">${ablate ? "next: ?" : "next: “urs”"}</text></svg>`;
      const g = F.f8;
      out.innerHTML = ablate
        ? `Without step 1, the second “D” has nothing to search for. In GPT-2 Small, replacing the strongest previous-token head (${g.prev_head}) with its average output cut the strongest induction head’s score from ${g.ind_score} to ${g.ind_score_after_ablating_prev}, not to zero: other heads partly fill in.`
        : `Two heads in different layers work together. In GPT-2 Small the clearest pair is ${g.prev_head} (previous token) and ${g.ind_head} (induction).`;
    }
    draw();
  }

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
  }

  window.Post = { stream, qk, neuron, pentagon, neurons, patching, induction, chrome };
})();
