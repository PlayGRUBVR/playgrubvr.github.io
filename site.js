// GRUB website: stencil letters, the meat line arrows, and doors that open when you get close.
{
  const { map, src } = window.STENCIL || {};
  if (map) {
    document.documentElement.style.setProperty("--letters", `url(${src})`);
    const k = v => (v / 105).toFixed(4) + "em";
    for (const el of document.querySelectorAll(".s")) {
      const text = el.textContent.trim(), all = document.createElement("span"), read = document.createElement("span");
      all.setAttribute("aria-hidden", "true"); read.textContent = text; read.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
      for (const word of text.toUpperCase().split(/\s+/)) {
        const w = document.createElement("span"); w.className = "w"; w.style.marginRight = ".12em";
        for (const c of word) {
          const m = map[c === "\u2019" ? "'" : c]; if (!m) continue;
          const i = document.createElement("i"), pos = `-${k(m[0])} -${k(1024 - m[1] - 116)}`;
          i.style.width = k(m[2]); i.style.marginRight = k(m[3] - m[2]); i.style.webkitMaskPosition = pos; i.style.maskPosition = pos; w.append(i);
        }
        all.append(w, " ");
      }
      el.replaceChildren(read, all); el.style.position = el.style.position || "relative";
    }
  }

  const line = document.getElementById("hooks");
  if (line) {
    const back = document.getElementById("back"), next = document.getElementById("next");
    const step = d => line.scrollBy({ left: d * Math.max(line.firstElementChild.offsetWidth, line.clientWidth * .7), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    const check = () => { back.disabled = line.scrollLeft < 4; next.disabled = line.scrollLeft > line.scrollWidth - line.clientWidth - 4; };
    back.addEventListener("click", () => step(-1)); next.addEventListener("click", () => step(1));
    line.addEventListener("scroll", check, { passive: true }); addEventListener("resize", check); check();
  }

  const near = new IntersectionObserver(list => { for (const e of list) e.target.classList.toggle("shut", e.intersectionRatio < .45); }, { threshold: [0, .45] });
  document.querySelectorAll(".door").forEach(d => { d.classList.add("shut"); near.observe(d); });
}