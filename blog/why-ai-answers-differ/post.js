// Figures for "Ask an AI the Same Question Twice and You Can Get Two Answers". Plain JS, no libraries.
(function () {
  const h = (tag, attrs = {}, html = "") => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = html; return e; };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pct = (p) => (p >= 0.995 ? "100%" : p >= 0.1 ? Math.round(p * 100) + "%" : p >= 0.001 ? (p * 100).toFixed(1) + "%" : p > 0 ? "<0.1%" : "0%");
  const seg = (labels, on, cb) => {
    const w = h("div", { class: "seg", role: "group" });
    labels.forEach((l, i) => { const b = h("button", { type: "button", "aria-pressed": i === on }, l); if (i === on) b.classList.add("on");
      b.onclick = () => { [...w.children].forEach((c, j) => { c.classList.toggle("on", j === i); c.setAttribute("aria-pressed", j === i); }); cb(i); }; w.appendChild(b); });
    return w;
  };
  // small seeded random generator, so a figure shows the same draws each time it is drawn
  const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const draw = (p, r) => { let x = r(), i = 0; for (; i < p.length; i++) { x -= p[i]; if (x < 0) return i; } return p.length; }; // p.length = "something else"

  function bars(root, words) {
    const rows = words.concat(["Something else"]).map((w, i) => {
      const r = h("div", { class: "dz-r" + (i === words.length ? " other" : "") }, `<span class="w">${esc(w)}</span><span class="b"><i></i><u></u></span><span class="p"></span><span class="c"></span>`);
      root.appendChild(r); return r;
    });
    // tally (optional): how many times each row has been drawn so far, shown as a thin ochre bar and a count
    return (p, other, hit = -1, tally = null) => rows.forEach((r, i) => {
      const v = i < p.length ? p[i] : other, n = tally ? tally.reduce((a, b) => a + b, 0) : 0;
      r.querySelector("i").style.width = (v * 100).toFixed(2) + "%"; r.querySelector(".p").textContent = pct(v); r.classList.toggle("hit", i === hit);
      r.querySelector("u").style.width = n ? (tally[i] / n * 100).toFixed(2) + "%" : "0";
      r.querySelector(".c").textContent = n ? "×" + tally[i] : "";
    });
  }

  // ---------- Figure 1: weighted dice for the first word
  function dice(el, F) {
    const e = F.e1, t1 = e.temps.find((x) => x.t === 1);
    el.innerHTML = `<p class="dz-q">You ask: <b>“${esc(e.question)}”</b></p><p class="dz-key"><span><i class="k-o"></i>The model’s odds</span><span><i class="k-d"></i>Your draws so far</span></p><div class="dz"></div>
      <div class="dz-ctl"><button type="button" class="btn one">Ask once</button><button type="button" class="btn many">Ask 100 times</button><button type="button" class="btn ghost reset">Reset</button></div>
      <p class="dz-out" aria-live="polite">The bars are the model’s odds for the first word of its reply. Press <b>Ask once</b>.</p>`;
    const set = bars(el.querySelector(".dz"), e.words), out = el.querySelector(".dz-out");
    let tally = new Array(e.words.length + 1).fill(0), n = 0;
    const r = Math.random;
    const report = (last) => {
      const parts = tally.map((c, i) => [c, i < e.words.length ? e.words[i] : "something else"]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).map((x) => `${x[1]} ${x[0]}`);
      out.innerHTML = (last != null ? `The model answered <b>${esc(last)}</b>. ` : "") + `Asked ${n} time${n === 1 ? "" : "s"}: ${parts.join(", ")}.`;
    };
    el.querySelector(".one").onclick = () => { const i = draw(t1.p, r); tally[i]++; n++; set(t1.p, t1.other, i, tally); report(i < e.words.length ? e.words[i] : "something else"); };
    el.querySelector(".many").onclick = () => { for (let k = 0; k < 100; k++) tally[draw(t1.p, r)]++; n += 100; set(t1.p, t1.other, -1, tally); report(null); };
    el.querySelector(".reset").onclick = () => { tally.fill(0); n = 0; set(t1.p, t1.other); out.innerHTML = "Reset. Press <b>Ask once</b>."; };
    set(t1.p, t1.other);
  }

  // ---------- Figure 2: temperature reshapes the same odds
  function temperature(el, F) {
    const e = F.e1, T = e.temps;
    el.innerHTML = `<div class="tp-ctl"><label class="slider">Temperature <input type="range" min="0" max="${T.length - 1}" step="1" value="20" aria-label="Temperature"> <b></b></label></div>
      <div class="dz"></div><p class="tp-lab">Twenty answers at this temperature</p><div class="tp-draws"></div>`;
    const set = bars(el.querySelector(".dz"), e.words), inp = el.querySelector("input"), out = el.querySelector(".slider b"), dr = el.querySelector(".tp-draws");
    const upd = () => {
      const g = T[+inp.value]; out.textContent = g.t.toFixed(2); set(g.p, g.other);
      const r = rng(7), w = Array.from({ length: 20 }, () => draw(g.p, r));
      dr.innerHTML = w.map((i) => `<span class="chip${i === 0 ? "" : " alt"}">${i < e.words.length ? esc(e.words[i]) : "other"}</span>`).join("");
    };
    inp.oninput = upd; upd();
  }

  // ---------- Figure 3: twenty replies, temperature 1 vs 0
  function replies(el, F) {
    const e = F.e2;
    const name = (t) => { const m = t.replace(/^["“]/, "").match(/^[^—–.:"”(\n]+/); return (m ? m[0] : t).trim(); };
    el.innerHTML = `<p class="dz-q">You ask: <b>“${esc(e.question)}”</b></p><div class="rp-ctl"></div><p class="rp-sum"></p><div class="rp-grid"></div><p class="rp-full">Click a reply to read it in full.</p>`;
    const grid = el.querySelector(".rp-grid"), sum = el.querySelector(".rp-sum"), full = el.querySelector(".rp-full");
    const show = (mode) => {
      const set = mode === 0 ? e.hot : e.cold, u = mode === 0 ? e.unique_hot : e.unique_cold;
      const names = new Set(set.map((r) => name(r.text))).size;
      sum.innerHTML = mode === 0 ? `Randomness on (the model’s default settings): <b>${u} of ${e.n} replies worded differently</b>, using ${names} different names.`
        : `Randomness off (temperature 0): <b>${u === 1 ? "the same reply" : u + " different replies"}</b> all ${e.n} times.`;
      grid.innerHTML = set.map((r, i) => `<button type="button" class="rp" data-i="${i}"><b>${esc(name(r.text))}</b><span>${esc(r.text.slice(name(r.text).length).replace(/^["”]?\s*[—–.:-]?\s*/, ""))}${r.tokens.length >= e.max_new ? " …" : ""}</span></button>`).join("");
      full.textContent = "Click a reply to read it in full.";
      grid.querySelectorAll(".rp").forEach((b) => b.onclick = () => { grid.querySelectorAll(".rp").forEach((x) => x.classList.toggle("on", x === b)); full.innerHTML = `<b>Reply ${+b.dataset.i + 1}:</b> ${esc(set[+b.dataset.i].text)}${set[+b.dataset.i].tokens.length >= e.max_new ? " …" : ""}`; });
    };
    el.querySelector(".rp-ctl").appendChild(seg(["Randomness on", "Randomness off"], 0, show));
    show(0);
  }

  // ---------- Figure 4: order of adding, and a near-tie that batching tips over
  function batching(el, F) {
    const row = F.e4.rows.find((r) => r.first_diff_token != null && /chef|superhero/.test(r.alone + r.batched));
    const a = (0.1 + 1e20) - 1e20, b = 0.1 + (1e20 - 1e20); // computed by your browser, live
    const pair = (t) => { const [w1, p1] = t[0], [w2, p2] = t[1]; return [[w1.trim(), p1], [w2.trim(), p2]]; };
    const al = pair(row.top2_alone), bt = pair(row.top2_batched);
    const order = (x) => x.slice().sort((u, v) => u[0].localeCompare(v[0]));
    const col = (title, sub, t, said) => `<div class="bt-col"><p class="bt-h">${title}<small>${sub}</small></p>${order(t).map(([w, p]) => `<div class="dz-r${w === said ? " hit" : ""}"><span class="w">${esc(w)}</span><span class="b"><i style="width:${(p * 100 / 0.4).toFixed(1)}%"></i></span><span class="p">${(p * 100).toFixed(1)}%</span></div>`).join("")}<p class="bt-said">Says <b>${esc(said)}</b></p></div>`;
    el.innerHTML = `<div class="fp"><p class="bt-k">A. Adding the same three numbers in a different order</p>
        <div class="fp-r"><span class="m">(0.1 + 10<sup>20</sup>) − 10<sup>20</sup></span><span class="eq">=</span><span class="v">${a}</span></div>
        <div class="fp-r"><span class="m">0.1 + (10<sup>20</sup> − 10<sup>20</sup>)</span><span class="eq">=</span><span class="v">${b}</span></div>
        <p class="fp-n">Worked out just now by your own browser. In the first order, 0.1 is lost when it is added to a huge number, because the computer keeps only so many digits.</p></div>
      <div class="bt"><p class="bt-k">B. One word, randomness off, run alone and in a batch</p>
        <p class="bt-ctx">“Explain photosynthesis to a child.” → “…${esc(row.prefix.trim().split(" ").slice(-8).join(" "))} ___”</p>
        <div class="bt-cols">${col("Alone", "1 request", al, row.alone.trim().split(" ")[0])}${col("In a batch", "with 7 other requests", bt, row.batched.trim().split(" ")[0])}</div></div>`;
  }

  function table(el, F) {
    const rows = F.e4.rows;
    el.innerHTML = `<thead><tr><th>Question</th><th>Same reply?</th><th>First different word</th><th>Alone → in a batch</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(r.question)}</td><td>${r.same ? "Yes" : "<b>No</b>"}</td><td class="num">${r.first_diff_token == null ? "–" : r.first_diff_token + 1}</td><td>${r.same ? "" : `“${esc(r.alone.trim().split(/\s+/)[0])}” → “${esc(r.batched.trim().split(/\s+/)[0])}”`}</td></tr>`).join("")}</tbody>`;
  }

  /* ---------- contents rail (same as the other explainers) ---------- */
  function chrome() {
    const hs = [...document.querySelectorAll("main h2[id]")]; if (!hs.length) return;
    const nav = document.createElement("nav"); nav.className = "rail"; nav.innerHTML = "<p>Contents</p>";
    const links = hs.map((hd) => { const a = document.createElement("a"); a.href = "#" + hd.id;
      const no = hd.querySelector(".no"); a.innerHTML = (no ? `<span>${no.textContent}</span>` : "") + hd.textContent.replace(no ? no.textContent : "", "").trim();
      nav.appendChild(a); return a; });
    document.body.appendChild(nav);
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "rail-toggle"; btn.textContent = "Contents";
    btn.onclick = () => nav.classList.toggle("open"); document.body.appendChild(btn);
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) nav.classList.remove("open"); });
    const update = () => { document.body.classList.toggle("scrolled", scrollY > 160); const ft = document.querySelector("footer"); document.body.classList.toggle("at-end", !!ft && ft.getBoundingClientRect().top < innerHeight - 40); let cur = -1; hs.forEach((hd, i) => { if (hd.getBoundingClientRect().top < innerHeight * 0.35) cur = i; });
      links.forEach((a, i) => a.classList.toggle("on", i === cur)); };
    addEventListener("scroll", update, { passive: true }); addEventListener("resize", update); update();
  }

  window.Post = { dice, temperature, replies, batching, table, chrome };
})();
