// GRUB website: scratched letters, the phone menu, the meat rail and the big picture viewer.
{
  const L = window.LETTERS;
  if (L) {
    const size = .8 / L.cap, em = v => (v * size).toFixed(4) + "em"; let n = 0;
    document.documentElement.classList.add("cut");
    for (const el of document.querySelectorAll(".s")) {
      const text = el.textContent.trim(), all = document.createElement("span"), read = document.createElement("span");
      all.className = "all"; all.setAttribute("aria-hidden", "true"); read.className = "read"; read.textContent = text;
      for (const word of text.toUpperCase().replace(/\u2019/g, "'").split(/\s+/)) {
        const w = document.createElement("span"); w.className = "w";
        for (const c of word) {
          const m = L.map[c]; if (!m) continue;
          const [x, y, wide] = m[n++ % m.length], i = document.createElement("i"), pos = `-${em(x)} -${em(y)}`;
          i.style.width = em(wide); i.style.webkitMaskPosition = pos; i.style.maskPosition = pos;
          i.style.transform = `translateY(${[0, .025, -.02, .01, -.03][n % 5]}em) rotate(${[0, -1.6, 1.2, 2, -.8, .6, -2][n % 7]}deg)`; w.append(i);
        }
        all.append(w, " ");
      }
      el.replaceChildren(read, all);
    }
  }

  const bar = document.querySelector(".bar"), menu = document.querySelector(".menu");
  if (menu) {
    const open = on => { bar.classList.toggle("open", on); menu.setAttribute("aria-expanded", on); };
    menu.addEventListener("click", () => open(!bar.classList.contains("open")));
    document.getElementById("links").addEventListener("click", e => { if (e.target.closest("a")) open(false); });
    addEventListener("keydown", e => { if (e.key === "Escape" && bar.classList.contains("open")) { open(false); menu.focus(); } });
    const down = () => bar.classList.toggle("down", scrollY > 40);
    addEventListener("scroll", down, { passive: true }); down();
  }

  const line = document.getElementById("hooks");
  if (line) {
    const back = document.getElementById("back"), next = document.getElementById("next");
    const step = d => line.scrollBy({ left: d * Math.max(line.firstElementChild.offsetWidth, line.clientWidth * .7), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    const check = () => { back.disabled = line.scrollLeft < 4; next.disabled = line.scrollLeft > line.scrollWidth - line.clientWidth - 4; };
    back.addEventListener("click", () => step(-1)); next.addEventListener("click", () => step(1));
    line.addEventListener("scroll", check, { passive: true }); addEventListener("resize", check); check();
  }

  const grid = document.getElementById("grid"), view = document.getElementById("view");
  if (grid) {
    const all = [...grid.children];
    let at = 0;
    const show = b => { at = all.indexOf(b); const from = b.querySelector("img"), to = view.querySelector("img"); to.src = from.src; to.alt = from.alt; view.querySelector("p").textContent = b.querySelector("span").textContent; };
    const go = d => show(all[(at + d + all.length) % all.length]);
    for (const b of all) b.addEventListener("click", () => { show(b); view.showModal(); });
    view.addEventListener("click", e => { const d = e.target.closest("[data-go]")?.dataset.go; if (d === "0" || e.target === view) view.close(); else if (d) go(+d); });
    view.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); });
  }
}
