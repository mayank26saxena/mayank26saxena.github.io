/* Figures for "How One Model Reads, Sees and Hears". Plain DOM, canvas and inline SVG; no libraries.
   Colours: text = slate, image = blue, audio = ochre, video = red. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const sv = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const COL = { text: "#4a524e", image: "#2563b0", audio: "#d09017", video: "#c9503a" };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const b64 = (s, T) => { const bin = atob(s), a = new T(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i) << (T === Int8Array ? 24 : 0) >> (T === Int8Array ? 24 : 0); return a; };
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  /* A small drawn scene (sky, sun, hills, house, tree, red car) used by several figures. */
  function scene(ctx, S) {
    const k = S / 224; ctx.save(); ctx.scale(k, k);
    const g = ctx.createLinearGradient(0, 0, 0, 140); g.addColorStop(0, "#8fb8e6"); g.addColorStop(1, "#dbe9f7");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 224, 224);
    ctx.fillStyle = "#f3c548"; ctx.beginPath(); ctx.arc(176, 42, 20, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; [[40, 40, 14], [56, 36, 18], [74, 42, 13]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
    ctx.fillStyle = "#7fb069"; ctx.beginPath(); ctx.moveTo(0, 140); ctx.quadraticCurveTo(70, 100, 140, 135); ctx.quadraticCurveTo(190, 120, 224, 130); ctx.lineTo(224, 224); ctx.lineTo(0, 224); ctx.fill();
    ctx.fillStyle = "#5c8f4b"; ctx.fillRect(0, 170, 224, 54);
    ctx.fillStyle = "#9aa0a6"; ctx.fillRect(0, 186, 224, 22); ctx.fillStyle = "#e9ecef"; for (let x = 6; x < 224; x += 28) ctx.fillRect(x, 196, 14, 2);
    ctx.fillStyle = "#e8d8bc"; ctx.fillRect(30, 118, 52, 42); ctx.fillStyle = "#a4483a"; ctx.beginPath(); ctx.moveTo(24, 120); ctx.lineTo(56, 94); ctx.lineTo(88, 120); ctx.fill();
    ctx.fillStyle = "#6b4f3a"; ctx.fillRect(50, 138, 12, 22); ctx.fillStyle = "#8fb8e6"; ctx.fillRect(36, 128, 10, 9); ctx.fillRect(66, 128, 10, 9);
    ctx.fillStyle = "#6b4f3a"; ctx.fillRect(170, 128, 8, 40); ctx.fillStyle = "#3f7a3a"; ctx.beginPath(); ctx.arc(174, 120, 20, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(162, 132, 13, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(186, 132, 13, 0, 7); ctx.fill();
    ctx.fillStyle = "#c62f2f"; ctx.beginPath(); ctx.moveTo(96, 196); ctx.lineTo(100, 182); ctx.lineTo(114, 180); ctx.lineTo(122, 170); ctx.lineTo(144, 170); ctx.lineTo(152, 180); ctx.lineTo(160, 182); ctx.lineTo(162, 196); ctx.fill();
    ctx.fillStyle = "#cfe3f5"; ctx.fillRect(124, 173, 10, 8); ctx.fillRect(137, 173, 11, 8);
    ctx.fillStyle = "#222"; [[110, 197], [148, 197]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); });
    ctx.fillStyle = "#bbb"; [[110, 197], [148, 197]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill(); });
    ctx.restore();
  }

  /* ---------- Figure 1: everything becomes one sequence ---------- */
  function hero(root) {
    const W = 660, H = 380;
    const lanes = [
      { k: "text", t: "Text", enc: "tokenizer → lookup", n: 7 },
      { k: "image", t: "Image", enc: "vision encoder", n: 9 },
      { k: "audio", t: "Audio", enc: "audio encoder", n: 6 },
      { k: "video", t: "Video", enc: "frames → vision encoder", n: 8 },
    ];
    root.innerHTML = `<div class="hero-legend">${lanes.map((l) => `<button data-k="${l.k}"><i style="background:${COL[l.k]}"></i>${l.t}</button>`).join("")}<span>Hover or tap to trace one input</span></div>`;
    const s = sv("svg", { viewBox: `0 0 ${W} ${H}`, class: "dg hero", role: "img", "aria-label": "Text, image, audio and video each pass through their own encoder and become vectors in one sequence, which a single transformer reads." }, root);
    const defs = sv("defs", {}, s); const mk = sv("marker", { id: "harr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" }, defs); sv("path", { d: "M0 0L10 5L0 10z", fill: "#b3b9b8" }, mk);
    const lw = 150, gap = 20, x0 = 10;
    const seq = []; // order the sequence: text first part, image, text, audio, video
    lanes.forEach((l, i) => {
      const x = x0 + i * (lw + gap), g = sv("g", { class: "lane", "data-k": l.k }, s);
      sv("rect", { x, y: 8, width: lw, height: 78, rx: 4, fill: "#fff", stroke: "#d9dcdc", class: "lane-box" }, g);
      const tt = sv("text", { x: x + 10, y: 26, class: "lab" }, g); tt.textContent = l.t;
      // pictograms
      if (l.k === "text") { const t2 = sv("text", { x: x + 10, y: 52, class: "mono", "font-size": 12 }, g); t2.textContent = "“What’s happening"; const t3 = sv("text", { x: x + 10, y: 70, class: "mono", "font-size": 12 }, g); t3.textContent = " in this clip?”"; }
      if (l.k === "image") { for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) sv("rect", { x: x + 12 + c * 16, y: 36 + r * 14, width: 15, height: 13, fill: ["#8fb8e6", "#dbe9f7", "#7fb069", "#c62f2f"][(r * 4 + c * 3) % 4], opacity: 0.85 }, g); sv("rect", { x: x + 12, y: 36, width: 64, height: 42, fill: "none", stroke: "#fff", "stroke-width": 1 }, g); }
      if (l.k === "audio") { let d = `M${x + 10} 58`; for (let j = 0; j < 130; j++) d += ` L${x + 10 + j} ${58 + 16 * Math.sin(j * 0.5) * Math.sin(j * 0.05) * Math.cos(j * 0.13)}`; sv("path", { d, fill: "none", stroke: COL.audio, "stroke-width": 1.3 }, g); }
      if (l.k === "video") { for (let j = 0; j < 4; j++) { sv("rect", { x: x + 10 + j * 33, y: 38, width: 30, height: 36, rx: 2, fill: "#dbe9f7", stroke: "#b3b9b8" }, g); sv("circle", { cx: x + 18 + j * 33 + j * 3, cy: 66 - [0, 18, 10, 2][j], r: 4, fill: COL.video }, g); } }
      sv("path", { d: `M${x + lw / 2} 88 V112`, stroke: "#b3b9b8", "stroke-width": 2, "marker-end": "url(#harr)" }, g);
      sv("rect", { x: x + 10, y: 114, width: lw - 20, height: 30, rx: 15, fill: COL[l.k], opacity: 0.12, class: "enc" }, g);
      const et = sv("text", { x: x + lw / 2, y: 133, "text-anchor": "middle", class: "sm", style: `fill:${COL[l.k]};font-weight:600` }, g); et.textContent = l.enc;
      sv("path", { d: `M${x + lw / 2} 146 V170`, stroke: COL[l.k], "stroke-width": 2, opacity: 0.6, class: "flow", "marker-end": "url(#harr)" }, g);
    });
    // the sequence
    const order = [["text", 3], ["image", 9], ["text", 2], ["audio", 6], ["video", 8], ["text", 2]];
    const cells = []; order.forEach(([k, n]) => { for (let i = 0; i < n; i++) cells.push(k); });
    const cw = (W - 20) / cells.length;
    const lab = sv("text", { x: 10, y: 186, class: "sm" }, s); lab.textContent = "One sequence of vectors";
    const sg = sv("g", {}, s);
    cells.forEach((k, i) => { const r = sv("rect", { x: 10 + i * cw + 1, y: 194, width: cw - 2, height: 34, rx: 2, fill: COL[k], class: "cell", "data-k": k, style: `animation-delay:${i * 45}ms` }, sg); });
    sv("path", { d: `M${W / 2} 232 V254`, stroke: "#b3b9b8", "stroke-width": 2, "marker-end": "url(#harr)" }, s);
    sv("rect", { x: 10, y: 258, width: W - 20, height: 54, rx: 4, fill: "#fff", stroke: "var(--ink)" }, s);
    const tl = sv("text", { x: W / 2, y: 282, "text-anchor": "middle", class: "lab" }, s); tl.textContent = "One transformer";
    const tl2 = sv("text", { x: W / 2, y: 301, "text-anchor": "middle", class: "sm" }, s); tl2.textContent = "attention lets every vector look at every other, whatever it came from";
    sv("path", { d: `M${W / 2} 314 V334`, stroke: "#b3b9b8", "stroke-width": 2, "marker-end": "url(#harr)" }, s);
    const out = sv("text", { x: W / 2, y: 360, "text-anchor": "middle", class: "mono", "font-size": 13 }, s); out.textContent = "“A red ball bounces twice, then hits a can; you can hear it clang.”";
    const set = (k) => { s.classList.toggle("focus", !!k); s.querySelectorAll("[data-k]").forEach((e) => e.classList.toggle("on", e.dataset.k === k)); root.querySelectorAll(".hero-legend button").forEach((b) => b.classList.toggle("on", b.dataset.k === k)); };
    root.querySelectorAll(".hero-legend button").forEach((b) => { b.onmouseenter = () => set(b.dataset.k); b.onmouseleave = () => set(null); b.onclick = () => set(b.classList.contains("on") ? null : b.dataset.k); });
    s.querySelectorAll(".lane").forEach((g) => { g.onmouseenter = () => set(g.dataset.k); g.onmouseleave = () => set(null); });
  }

  /* ---------- Figure 2: cutting an image into patches ---------- */
  function patches(root) {
    const S = 224, sizes = [56, 32, 16, 14];
    let P = 32, pick = [3, 5];
    root.innerHTML = `
      <div class="pt-ctrl"><span class="pt-lab">Patch size</span><div class="seg">${sizes.map((p) => `<button data-p="${p}">${p} px</button>`).join("")}</div></div>
      <div class="pt-grid">
        <div class="pt-left"><canvas width="${S}" height="${S}"></canvas><canvas class="ov" width="${S * 2}" height="${S * 2}"></canvas><p class="pt-count"></p></div>
        <div class="pt-right">
          <p class="pt-step"><b>1</b> One patch, enlarged <small>click any square on the left</small></p><canvas class="zoom" width="112" height="112"></canvas>
          <p class="pt-step"><b>2</b> Flattened into a list of numbers <small class="nnum"></small></p><div class="flat"></div>
          <p class="pt-step"><b>3</b> Multiplied by a learned matrix: one vector, one token <small>here a random matrix stands in for the learned one</small></p><div class="vec"></div>
        </div></div>`;
    const base = root.querySelector("canvas"), ov = root.querySelector(".ov"), z = root.querySelector(".zoom");
    const bc = base.getContext("2d"); scene(bc, S);
    const px = bc.getImageData(0, 0, S, S).data;
    const draw = () => {
      root.querySelectorAll(".seg button").forEach((b) => b.classList.toggle("on", +b.dataset.p === P));
      const n = S / P, c = ov.getContext("2d"); c.clearRect(0, 0, ov.width, ov.height); c.save(); c.scale(2, 2);
      c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = P <= 16 ? 0.5 : 1;
      for (let i = 1; i < n; i++) { c.beginPath(); c.moveTo(i * P, 0); c.lineTo(i * P, S); c.moveTo(0, i * P); c.lineTo(S, i * P); c.stroke(); }
      pick = [Math.min(pick[0], n - 1), Math.min(pick[1], n - 1)];
      c.strokeStyle = "#1b1f1d"; c.lineWidth = 2.5; c.strokeRect(pick[0] * P + 1, pick[1] * P + 1, P - 2, P - 2);
      c.restore();
      root.querySelector(".pt-count").innerHTML = `(${S} ÷ ${P})² = <b>${n * n}</b> patches → <b>${n * n}</b> tokens`;
      // zoom
      const zc = z.getContext("2d"); zc.imageSmoothingEnabled = false; zc.clearRect(0, 0, 112, 112);
      zc.drawImage(base, pick[0] * P, pick[1] * P, P, P, 0, 0, 112, 112);
      if (P <= 32) { zc.strokeStyle = "rgba(255,255,255,.35)"; zc.lineWidth = 0.5; const st = 112 / P; for (let i = 1; i < P; i++) { zc.beginPath(); zc.moveTo(i * st, 0); zc.lineTo(i * st, 112); zc.moveTo(0, i * st); zc.lineTo(112, i * st); zc.stroke(); } }
      // flatten: pixels → numbers
      const vals = [];
      for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const o = ((pick[1] * P + y) * S + pick[0] * P + x) * 4; vals.push(px[o], px[o + 1], px[o + 2]); }
      root.querySelector(".nnum").textContent = `${P} × ${P} pixels × 3 colours = ${vals.length.toLocaleString("en-US")} numbers`;
      root.querySelector(".flat").innerHTML = vals.slice(0, 36).map((v, i) => `<span style="background:${["#e45b5b", "#4caf6a", "#4a7fd6"][i % 3]}${Math.round(40 + (v / 255) * 215).toString(16).padStart(2, "0")}">${v}</span>`).join("") + `<em>… ${(vals.length - 36).toLocaleString("en-US")} more</em>`;
      // random projection to 24 dims
      const r = rng(7), D = 24, out = new Array(D).fill(0), m = vals.length;
      for (let d = 0; d < D; d++) { let acc = 0; const rr = rng(1000 + d); for (let i = 0; i < m; i += 1) acc += (vals[i] / 255 - 0.5) * (rr() - 0.5); out[d] = acc / Math.sqrt(m) * 4; }
      root.querySelector(".vec").innerHTML = out.map((v) => { const a = Math.max(-1, Math.min(1, v)); return `<i style="background:${a > 0 ? `rgba(37,99,176,${Math.abs(a)})` : `rgba(201,80,58,${Math.abs(a)})`}" title="${a.toFixed(2)}"></i>`; }).join("") + `<em>${D} of ~1,000–4,000 numbers in a real model</em>`;
    };
    root.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => { P = +b.dataset.p; draw(); }));
    ov.onclick = (e) => { const r = ov.getBoundingClientRect(); pick = [Math.floor(((e.clientX - r.left) / r.width) * S / P), Math.floor(((e.clientY - r.top) / r.height) * S / P)]; draw(); };
    draw();
  }

  /* ---------- Figure 3: a shared space ---------- */
  function align(root) {
    const concepts = [
      { c: "dog", items: ["a photo of a dog", "“a dog chasing a ball”", "a bark"], at: [150, 90] },
      { c: "car", items: ["a photo of a car", "“a red car on a road”", "an engine starting"], at: [480, 80] },
      { c: "rain", items: ["a photo of rain", "“rain on a window”", "the sound of rain"], at: [170, 250] },
      { c: "guitar", items: ["a photo of a guitar", "“someone strumming a guitar”", "a guitar chord"], at: [470, 245] },
    ];
    const shape = ["image", "text", "audio"];
    let after = false;
    root.innerHTML = `<div class="al-ctrl"><div class="seg"><button data-a="0">Before training</button><button data-a="1">After contrastive training</button></div><span class="al-key"><i class="sq"></i>image <i class="ci"></i>text <i class="tr"></i>sound</span></div>`;
    const W = 640, H = 330, s = sv("svg", { viewBox: `0 0 ${W} ${H}`, class: "dg al", role: "img", "aria-label": "Points for images, captions and sounds of four concepts, scattered before training and grouped by meaning after it." }, root);
    sv("rect", { x: 0, y: 0, width: W, height: H, fill: "#fff", stroke: "#d9dcdc", rx: 4 }, s);
    const halo = sv("g", {}, s), pts = sv("g", {}, s), tip = sv("text", { x: 14, y: H - 12, class: "sm" }, s); tip.textContent = "Hover a point to see what it is.";
    const r = rng(3), nodes = [];
    tip.textContent = matchMedia("(hover: none)").matches ? "Tap a point to see what it is." : "Hover a point to see what it is.";
    concepts.forEach((cc, ci) => {
      const hc = sv("g", { class: "halo" }, halo); sv("circle", { cx: cc.at[0], cy: cc.at[1], r: 62, fill: "#e6eef8", opacity: 0 }, hc); const ht = sv("text", { x: cc.at[0], y: cc.at[1] - 68, "text-anchor": "middle", class: "lab", opacity: 0 }, hc); ht.textContent = cc.c;
      cc.items.forEach((label, mi) => {
        const before = [40 + r() * (W - 80), 30 + r() * (H - 70)];
        const ang = (mi / 3) * Math.PI * 2 + ci, aft = [cc.at[0] + Math.cos(ang) * 28, cc.at[1] + Math.sin(ang) * 22];
        const g = sv("g", { class: "pt" }, pts); const k = shape[mi];
        if (k === "image") sv("rect", { x: -7, y: -7, width: 14, height: 14, rx: 2, fill: COL.image }, g);
        if (k === "text") sv("circle", { r: 7.5, fill: COL.text }, g);
        if (k === "audio") sv("path", { d: "M0 -9 L8 6 L-8 6 Z", fill: COL.audio }, g);
        const lt = sv("text", { x: 11, y: 4, class: "sm pt-l" }, g); lt.textContent = cc.c;
        g.onmouseenter = g.onclick = () => (tip.textContent = `${k === "text" ? "Caption" : k === "image" ? "Image" : "Sound"}: ${label}`);
        nodes.push({ g, before, aft });
      });
    });
    const draw = () => {
      root.querySelectorAll(".seg button").forEach((b) => b.classList.toggle("on", +b.dataset.a === +after));
      nodes.forEach((n) => { const p = after ? n.aft : n.before; n.g.setAttribute("transform", `translate(${p[0]},${p[1]})`); n.g.style.transform = `translate(${p[0]}px,${p[1]}px)`; });
      halo.querySelectorAll("circle,text").forEach((e) => e.setAttribute("opacity", after ? (e.tagName === "text" ? 1 : 0.9) : 0));
      s.classList.toggle("after", after);
    };
    root.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => { after = b.dataset.a === "1"; draw(); }));
    // on narrow screens the 640-wide drawing is scaled down; enlarge its text so it stays readable
    const k = Math.min(1, root.clientWidth / W);
    if (k < 0.85) s.querySelectorAll("text").forEach((t) => (t.style.fontSize = `${(t.classList.contains("lab") ? 13 : 12) / k}px`));
    draw();
    if (!reduce) { const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { setTimeout(() => { after = true; draw(); }, 900); io.disconnect(); } }, { threshold: 0.5 }); io.observe(root); }
  }

  /* ---------- Figure 4: audio → spectrogram → frames → vectors ---------- */
  function audio(root, A) {
    const q = b64(A.spec.b64, Uint8Array), NB = A.spec.bands, NF = A.spec.frames, wave = b64(A.wave.b64, Int8Array);
    root.innerHTML = `
      <div class="au-panel"><p class="au-lab">1 · The sound wave <small>3 seconds; air pressure over time</small></p><canvas class="wv" width="1280" height="120"></canvas>
      <p class="au-lab">2 · Spectrogram <small>${NB} frequency bands (low at the bottom) × one column every ${A.spec.hop_ms} ms</small></p><canvas class="sp" width="1280" height="260"></canvas>
      <p class="au-lab">3 · Encoder output <small>neighbouring columns merged; each block is one vector the language model reads</small></p><div class="au-tok"></div></div>
      <div class="au-ctrl"><input type="range" min="0" max="${NF - 1}" value="40" aria-label="Position in the sound"><span class="au-read"></span></div>
      <div class="au-sum"></div>`;
    const wv = root.querySelector(".wv"), sp = root.querySelector(".sp"), sl = root.querySelector("input"), tokEl = root.querySelector(".au-tok");
    const ramp = (v) => { const t = v / 255; const a = [250, 251, 251], b = [208, 144, 23], c = [60, 40, 10]; const m = t < 0.6 ? t / 0.6 : (t - 0.6) / 0.4; const [p, n] = t < 0.6 ? [a, b] : [b, c]; return p.map((x, i) => Math.round(x + (n[i] - x) * m)); };
    const spImg = (() => { const off = document.createElement("canvas"); off.width = NF; off.height = NB; const c = off.getContext("2d"), im = c.createImageData(NF, NB);
      for (let f = 0; f < NF; f++) for (let b = 0; b < NB; b++) { const [r, g, bb] = ramp(q[f * NB + b]); const o = ((NB - 1 - b) * NF + f) * 4; im.data[o] = r; im.data[o + 1] = g; im.data[o + 2] = bb; im.data[o + 3] = 255; }
      c.putImageData(im, 0, 0); return off; })();
    const NT = Math.floor(NF / 2);
    tokEl.style.gridTemplateColumns = `repeat(${NT}, 1fr)`;
    tokEl.innerHTML = Array.from({ length: NT }, (_, i) => `<i data-i="${i}"></i>`).join("");
    const draw = () => {
      const f = +sl.value, wc = wv.getContext("2d"), W = wv.width, Hh = wv.height;
      wc.clearRect(0, 0, W, Hh); wc.strokeStyle = COL.audio; wc.lineWidth = 1.5; wc.beginPath();
      for (let i = 0; i < wave.length; i++) { const x = (i / wave.length) * W, y = Hh / 2 - (wave[i] / 128) * (Hh / 2 - 6); i ? wc.lineTo(x, y) : wc.moveTo(x, y); } wc.stroke();
      const x0 = (f / NF) * W, ww = Math.max(4, (2.5 / NF) * W);
      wc.fillStyle = "rgba(27,31,29,.15)"; wc.fillRect(x0, 0, ww, Hh);
      const sc = sp.getContext("2d"); sc.imageSmoothingEnabled = false; sc.drawImage(spImg, 0, 0, sp.width, sp.height);
      sc.strokeStyle = "#1b1f1d"; sc.lineWidth = 3; sc.strokeRect((f / NF) * sp.width, 1, Math.max(6, (2 / NF) * sp.width), sp.height - 2);
      tokEl.querySelectorAll("i").forEach((e, i) => { const v = (q.slice(i * 2 * NB, i * 2 * NB + NB).reduce((a, b) => a + b, 0) / NB) / 255; e.style.background = `rgba(208,144,23,${(0.15 + v * 0.85).toFixed(2)})`; e.classList.toggle("on", i === Math.floor(f / 2)); });
      const ms = f * A.spec.hop_ms;
      root.querySelector(".au-read").innerHTML = `${(ms / 1000).toFixed(2)} s · spectrogram column ${f + 1} of ${NF} · encoder vector ${Math.floor(f / 2) + 1} of ${NT}`;
    };
    sl.oninput = draw;
    root.querySelector(".au-sum").innerHTML = `<div><b>${NF}</b><small>spectrogram columns for 3 s (one per 10 ms)</small></div><div><b>${NT}</b><small>vectors after Whisper-style merging of pairs (50 per second)</small></div><div><b>${3 * 32}</b><small>tokens Gemini’s API counts for 3 s of audio (32 per second)</small></div>`;
    draw();
    let playing = !reduce, raf;
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting && playing) { let last = 0; const tick = (t) => { if (t - last > 40) { sl.value = (+sl.value + 1) % NF; draw(); last = t; } if (playing) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf); }, { threshold: 0.3 });
    io.observe(root); sl.addEventListener("pointerdown", () => { playing = false; cancelAnimationFrame(raf); });
  }

  /* ---------- Figure 5: video = frames over time ---------- */
  function video(root) {
    const DUR = 10, opts = [0.5, 1, 2, 4, 8];
    let fps = 1;
    // ball path: bounces; at t in [6.35, 6.6] it hits a can that flies off
    const ball = (t) => { const tb = t % 2.5, x = 20 + (t / DUR) * 180, y = 150 - Math.abs(Math.sin((tb / 2.5) * Math.PI)) * 90; return [x, y]; };
    const hit = [6.35, 6.6];
    const frame = (c, t, w, h) => { c.save(); c.scale(w / 224, h / 168); c.fillStyle = "#dbe9f7"; c.fillRect(0, 0, 224, 168); c.fillStyle = "#7fb069"; c.fillRect(0, 150, 224, 18);
      const canDown = t >= hit[0]; c.fillStyle = "#8a9194"; if (!canDown) c.fillRect(150, 126, 14, 24); else { c.save(); c.translate(178 + (t - hit[0]) * 30, 140 - Math.min(30, (t - hit[0]) * 80)); c.rotate(1.2); c.fillRect(-7, -12, 14, 24); c.restore(); }
      if (t >= hit[0] && t <= hit[1]) { c.fillStyle = "#f3c548"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, rr = i % 2 ? 8 : 20; c.lineTo(157 + Math.cos(a) * rr, 132 + Math.sin(a) * rr); } c.fill(); }
      const [x, y] = ball(t); c.fillStyle = COL.video; c.beginPath(); c.arc(x, y - 8, 8, 0, 7); c.fill(); c.restore(); };
    root.innerHTML = `
      <div class="vd-ctrl"><span class="pt-lab">Frames sampled per second</span><div class="seg">${opts.map((f) => `<button data-f="${f}">${f}</button>`).join("")}</div></div>
      <div class="vd-time"><canvas class="strip" width="1280" height="70"></canvas><div class="vd-ticks"></div></div>
      <div class="vd-frames"></div>
      <div class="vd-sum"></div>`;
    const strip = root.querySelector(".strip");
    const draw = () => {
      root.querySelectorAll(".seg button").forEach((b) => b.classList.toggle("on", +b.dataset.f === fps));
      const c = strip.getContext("2d"), W = strip.width, H = strip.height; c.clearRect(0, 0, W, H);
      // continuous strip of 40 tiny frames
      for (let i = 0; i < 40; i++) { const t = (i + 0.5) * DUR / 40; const off = document.createElement("canvas"); off.width = 64; off.height = 48; frame(off.getContext("2d"), t, 64, 48); c.globalAlpha = 0.75; c.drawImage(off, i * (W / 40), 10, W / 40 - 2, H - 20); }
      c.globalAlpha = 1;
      const hx = (hit[0] / DUR) * W, hw = ((hit[1] - hit[0]) / DUR) * W; c.fillStyle = "rgba(243,197,72,.55)"; c.fillRect(hx, 0, hw, H);
      const times = Array.from({ length: Math.round(DUR * fps) }, (_, i) => i / fps);
      c.strokeStyle = "#1b1f1d"; c.lineWidth = 3; times.forEach((t) => { const x = (t / DUR) * W; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); });
      root.querySelector(".vd-ticks").innerHTML = Array.from({ length: DUR + 1 }, (_, i) => `<span style="left:${i * 10}%">${i}s</span>`).join("");
      const fr = root.querySelector(".vd-frames"); fr.innerHTML = "";
      const isHit = (t) => t >= hit[0] && t <= hit[1], step = Math.ceil(times.length / 16);
      const show = times.length > 16 ? times.filter((t, i) => i % step === 0 || isHit(t)) : times;  // always show the frames that catch the hit
      show.forEach((t) => { const cv = document.createElement("canvas"); cv.width = 112; cv.height = 84; frame(cv.getContext("2d"), t, 112, 84); const d = document.createElement("div"); d.className = "vf" + (t >= hit[0] && t <= hit[1] ? " hit" : ""); d.appendChild(cv); d.insertAdjacentHTML("beforeend", `<small>${t.toFixed(t % 1 ? 2 : 0)} s</small>`); fr.appendChild(d); });
      if (show.length < times.length) fr.insertAdjacentHTML("beforeend", `<p class="vf-more">showing ${show.length} of ${times.length} frames</p>`);
      const caught = times.some((t) => t >= hit[0] && t <= hit[1]);
      const perMin = Math.round(fps * 60 * 258);
      root.querySelector(".vd-sum").innerHTML = `<div><b>${times.length}</b><small>frames from 10 seconds</small></div><div><b>${perMin.toLocaleString("en-US")}</b><small>tokens per minute of video at 258 per frame</small></div><div class="${caught ? "y" : "n"}"><b>${caught ? "Seen" : "Missed"}</b><small>the moment the ball hits the can (yellow band, ¼ second)</small></div>`;
    };
    root.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => { fps = +b.dataset.f; draw(); }));
    draw();
  }

  /* ---------- Figure 6: three ways to wire it ---------- */
  function wiring(root) {
    const tabs = [
      { t: "Adapter", sub: "LLaVA and many open models", d: "A pretrained vision encoder turns the image into vectors; a small projection layer reshapes them to look like word vectors; they are placed in the sequence next to the text. Cheap to build: the language model and encoder already exist, and only the projector (and later the whole model, lightly) is trained." },
      { t: "Cross-attention", sub: "Flamingo", d: "Image vectors are kept out of the text sequence. Instead, new layers inserted between the language model’s layers let the text look at the image. The original language model can stay frozen, so its text skills are protected." },
      { t: "Native (early fusion)", sub: "Chameleon; GPT-4o and Gemini describe themselves this way", d: "Images (and sometimes audio) are turned into discrete tokens from a learned codebook, just like words, and one model is trained from the start on mixed sequences. The same model can then also output image or audio tokens." },
    ];
    let k = 0;
    root.innerHTML = `<div class="seg">${tabs.map((x, i) => `<button data-i="${i}">${x.t}</button>`).join("")}</div><div class="wr-body"><div class="wr-svg"></div><p class="wr-d"></p></div>`;
    const box = (s, x, y, w, h, fill, stroke, label, sub) => { sv("rect", { x, y, width: w, height: h, rx: 4, fill, stroke }, s); const t = sv("text", { x: x + w / 2, y: y + h / 2 + (sub ? -3 : 5), "text-anchor": "middle", class: "lab" }, s); t.textContent = label; if (sub) { const t2 = sv("text", { x: x + w / 2, y: y + h / 2 + 14, "text-anchor": "middle", class: "sm" }, s); t2.textContent = sub; } };
    const arrow = (s, d, c = "#b3b9b8") => sv("path", { d, stroke: c, "stroke-width": 2, fill: "none", "marker-end": "url(#war)" }, s);
    const cellsRow = (s, x, y, list) => list.forEach((c, i) => sv("rect", { x: x + i * 17, y, width: 15, height: 22, rx: 2, fill: COL[c] }, s));
    const draw = () => {
      root.querySelectorAll(".seg button").forEach((b, i) => b.classList.toggle("on", i === k));
      const W = 640, H = 256, s = sv("svg", { viewBox: `0 0 ${W} ${H}`, class: "dg" });
      const defs = sv("defs", {}, s), m = sv("marker", { id: "war", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" }, defs); sv("path", { d: "M0 0L10 5L0 10z", fill: "#b3b9b8" }, m);
      if (k === 0) {
        box(s, 10, 20, 150, 54, "#e6eef8", "#a9c1e2", "Image", null);
        box(s, 10, 100, 150, 54, "#fff", "#a9c1e2", "Vision encoder", "pretrained, e.g. CLIP");
        box(s, 10, 180, 150, 54, "#fff", COL.image, "Projector", "small, trained");
        arrow(s, "M85 76 V96"); arrow(s, "M85 156 V176"); arrow(s, "M162 207 H180");
        cellsRow(s, 186, 196, ["text", "text", "image", "image", "image", "image", "image", "image", "text", "text", "text", "text"]);
        const t = sv("text", { x: 186, y: 186, class: "sm" }, s); t.textContent = "image vectors sit in the sequence like words";
        arrow(s, "M286 194 V160"); box(s, 186, 40, 440, 116, "#fff", "var(--ink)", "Language model", "reads text and image vectors the same way");
      } else if (k === 1) {
        box(s, 10, 20, 150, 54, "#e6eef8", "#a9c1e2", "Image", null);
        box(s, 10, 100, 150, 54, "#fff", "#a9c1e2", "Vision encoder", "+ resampler");
        arrow(s, "M85 76 V96");
        for (let i = 0; i < 4; i++) { const y = 26 + i * 52; box(s, 220, y, 290, 22, "#fff", "var(--ink)", i % 2 ? "language-model layer (frozen)" : "language-model layer (frozen)", null); if (i < 3) { sv("rect", { x: 220, y: y + 26, width: 290, height: 20, rx: 3, fill: "#e6eef8", stroke: COL.image }, s); const tt = sv("text", { x: 365, y: y + 40, "text-anchor": "middle", class: "sm", style: `fill:${COL.image};font-weight:600` }, s); tt.textContent = "new cross-attention layer → looks at image"; sv("path", { d: `M162 127 C200 127 200 ${y + 36} 248 ${y + 36}`, stroke: COL.image, "stroke-width": 1.4, fill: "none", opacity: 0.7, "marker-end": "url(#war)" }, s).setAttribute("d", `M162 127 C190 127 195 ${y + 36} 218 ${y + 36}`); } }
        cellsRow(s, 530, 214, ["text", "text", "text", "text", "text", "text"]);
        const t = sv("text", { x: 530, y: 248, class: "sm" }, s); t.textContent = "text-only sequence"; arrow(s, "M580 212 V193 H514");
      } else {
        box(s, 10, 20, 100, 44, "#e6eef8", "#a9c1e2", "Image", null); box(s, 10, 76, 100, 44, "#fbf6ea", "#e7cf9c", "Audio", null); box(s, 10, 132, 100, 44, "#eef0ef", "#b3b9b8", "Text", null);
        box(s, 140, 20, 120, 44, "#fff", "#a9c1e2", "Image tokenizer", null); box(s, 140, 76, 120, 44, "#fff", "#e7cf9c", "Audio tokenizer", null); box(s, 140, 132, 120, 44, "#fff", "#b3b9b8", "Text tokenizer", null);
        arrow(s, "M112 42 H136"); arrow(s, "M112 98 H136"); arrow(s, "M112 154 H136");
        const t = sv("text", { x: 290, y: 30, class: "sm" }, s); t.textContent = "every input becomes tokens from one shared vocabulary";
        cellsRow(s, 290, 40, ["text", "image", "image", "image", "image", "text", "audio", "audio", "audio", "text", "text", "image", "image", "text", "text", "audio", "audio"]);
        arrow(s, "M262 42 C276 42 276 52 288 52"); arrow(s, "M262 98 C278 98 278 56 288 56"); arrow(s, "M262 154 C280 154 280 60 288 60");
        box(s, 290, 90, 340, 84, "#fff", "var(--ink)", "One model, trained on mixed data from the start", "can also output image and audio tokens");
        cellsRow(s, 290, 200, ["text", "text", "audio", "audio", "audio", "audio", "image", "image", "image"]); const t2 = sv("text", { x: 450, y: 216, class: "sm" }, s); t2.textContent = "→ decoded back to sound or pixels"; arrow(s, "M370 176 V196");
      }
      const holder = root.querySelector(".wr-svg"); holder.innerHTML = ""; holder.appendChild(s);
      root.querySelector(".wr-d").innerHTML = `<b>${tabs[k].t}</b> <span>· ${tabs[k].sub}</span><br>${tabs[k].d}`;
    };
    root.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => { k = +b.dataset.i; draw(); }));
    draw();
  }

  /* ---------- Figure 7: text looks at image patches (illustrative) ---------- */
  function attention(root) {
    const N = 8, S = 224, P = S / N;
    const words = ["What", "colour", "is", "the", "car", "?"];
    // hand-set weights per word: which patches it attends to (illustrative)
    const car = []; for (let y = 6; y <= 7; y++) for (let x = 3; x <= 5; x++) car.push([x, y]);
    const W = {
      What: (x, y) => 0.15 + 0.1 * Math.random(),
      colour: (x, y) => (car.some(([a, b]) => a === x && b === y) ? 0.75 : 0.05) + ((x === 1 && y === 4) || (x === 6 && y === 1) ? 0.3 : 0),
      is: () => 0.06, the: () => 0.06,
      car: (x, y) => (car.some(([a, b]) => a === x && b === y) ? 1 : (y >= 6 ? 0.12 : 0.02)),
      "?": (x, y) => 0.1 + (car.some(([a, b]) => a === x && b === y) ? 0.4 : 0),
    };
    let w = "car";
    root.innerHTML = `<div class="at-wrap"><div class="at-img"><canvas width="${S}" height="${S}"></canvas><canvas class="ov" width="${S}" height="${S}"></canvas></div>
      <div class="at-txt"><p class="pt-lab">Text tokens <small>(hover or tap one)</small></p><div class="at-words">${words.map((x) => `<button data-w="${esc(x)}">${esc(x)}</button>`).join("")}</div>
      <p class="at-note"></p></div></div>`;
    scene(root.querySelector("canvas").getContext("2d"), S);
    const ov = root.querySelector(".ov"); const r = rng(11); const cache = {};
    const draw = () => {
      root.querySelectorAll(".at-words button").forEach((b) => b.classList.toggle("on", b.dataset.w === w));
      const c = ov.getContext("2d"); c.clearRect(0, 0, S, S);
      if (!cache[w]) { cache[w] = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) cache[w].push(Math.min(1, W[w](x, y) + (w === "What" ? r() * 0.1 : 0))); }
      cache[w].forEach((v, i) => { const x = i % N, y = Math.floor(i / N); c.fillStyle = `rgba(250,251,251,${(0.82 * (1 - v)).toFixed(2)})`; c.fillRect(x * P, y * P, P, P); if (v > 0.5) { c.strokeStyle = COL.image; c.lineWidth = 2; c.strokeRect(x * P + 1, y * P + 1, P - 2, P - 2); } });
      c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 0.6; for (let i = 1; i < N; i++) { c.beginPath(); c.moveTo(i * P, 0); c.lineTo(i * P, S); c.moveTo(0, i * P); c.lineTo(S, i * P); c.stroke(); }
      const notes = { car: "“car” pulls most of its information from the patches that contain the car.", colour: "“colour” also leans on the car patches: the question is about the car’s colour.", What: "Question words spread their attention thinly across the image.", "?": "The last token gathers what is needed to answer: mostly the car.", is: "Small function words barely use the image.", the: "Small function words barely use the image." };
      root.querySelector(".at-note").textContent = notes[w];
    };
    root.querySelectorAll(".at-words button").forEach((b) => { b.onmouseenter = b.onclick = () => { w = b.dataset.w; draw(); }; });
    draw();
  }

  /* ---------- Figure 8: token budget ---------- */
  function budget(root, rows) {
    // narrow screens: draw at the real width with each label above its bar, so text stays at its set size
    const narrow = root.clientWidth < 560;
    const W = narrow ? Math.max(300, root.clientWidth) : 640, rowH = narrow ? 58 : 46, m = narrow ? { l: 0, r: 52, t: 6 } : { l: 210, r: 70, t: 10 }, H = m.t + rows.length * rowH + 30;
    const s = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Bar chart of how many tokens different inputs cost, on a log scale." }, root);
    const lo = 10, hi = 30000, x = (v) => m.l + (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) * (W - m.l - m.r);
    const g = sv("g", { class: "grid" }, s);
    [10, 100, 1000, 10000].forEach((v) => { sv("line", { x1: x(v), x2: x(v), y1: m.t, y2: H - 24 }, g); const t = sv("text", { x: x(v), y: H - 8, "text-anchor": v === 10 && narrow ? "start" : "middle", class: "num" }, s); t.textContent = v.toLocaleString("en-US"); });
    rows.forEach((r, i) => {
      const y = m.t + i * rowH, by = narrow ? y + 24 : y + 10;
      if (narrow) {
        const t = sv("text", { x: 0, y: y + 15, "font-size": 13, "font-weight": 600 }, s); t.textContent = r.label;
        const t2 = sv("tspan", { "font-size": 11, "font-weight": 400, style: "fill:var(--muted)" }, t); t2.textContent = "  " + r.src;
      } else {
        const t = sv("text", { x: m.l - 10, y: y + 20, "text-anchor": "end", "font-size": 13, "font-weight": 600 }, s); t.textContent = r.label;
        const t2 = sv("text", { x: m.l - 10, y: y + 36, "text-anchor": "end", "font-size": 11, style: "fill:var(--muted)" }, s); t2.textContent = r.src;
      }
      sv("rect", { x: m.l, y: by, width: Math.max(2, x(r.v) - m.l), height: 22, rx: 2, fill: COL[r.k], class: "bar", style: `animation-delay:${i * 80}ms` }, s);
      const tv = sv("text", { x: x(r.v) + 6, y: by + 16, class: "num", style: "font-size:12px;fill:var(--ink)" }, s); tv.textContent = r.v.toLocaleString("en-US");
    });
  }

  /* ---------- rail + appendices ---------- */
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

  window.Post = { hero, patches, align, audio, video, wiring, attention, budget, chrome };
})();
