// Page behaviour for "Why Language Models Are Non-Deterministic": the contents list. Figures come from visuals/build.py.
(function () {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function table(el, F) {
    const rows = F.e4.rows;
    el.innerHTML = `<thead><tr><th>Question</th><th>Same reply?</th><th>First different word</th><th>Alone → in a batch</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(r.question)}</td><td>${r.same ? "Yes" : "<b>No</b>"}</td><td class="num">${r.first_diff_token == null ? "–" : r.first_diff_token + 1}</td><td>${r.same ? "" : `“${esc(r.alone.trim().split(/\s+/)[0])}” → “${esc(r.batched.trim().split(/\s+/)[0])}”`}</td></tr>`).join("")}</tbody>`;
  }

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

  window.Post = { table, chrome };
})();
