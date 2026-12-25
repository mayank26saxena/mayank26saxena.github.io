// Page behaviour for "How Language Models Handle Typos and Misheard Speech": the contents list. Figures come from visuals/build.py.
(function () {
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

  window.Post = { chrome };
})();
