// GRUB website: scratched letters, the phone menu, the meat rail, the flashlight and the big picture viewer.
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

  // In The Dark: the page goes black and the mouse is the flashlight. The thing in the room keeps looking at it.
  const dark = document.getElementById("dark");
  if (dark) {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, scene = dark.querySelector(".scene"), look = dark.querySelector(".look"), root = document.documentElement;
    const night = document.createElement("div"), hint = document.createElement("p"); night.className = "night"; hint.setAttribute("aria-hidden", "true"); night.append(hint); document.body.append(night);
    const FACE = [.5, 0.405], KID = [0.612, 0.687]; const room = scene.querySelector("img"), faces = new Image(); faces.src = "images/dark-looks.webp"; let there = false; Promise.allSettled([room.decode(), faces.decode()]).then(() => there = true);
    let x = innerWidth * .3, y = innerHeight * .6, tx = x, ty = y, last = -1e9, on = 0, run = 0, was = 0, kid = 0, stare = 0, blink = 0, frame = "", mouse = matchMedia("(hover: hover)").matches;
    const say = () => { hint.textContent = kid > .6 ? "You found the kid. Now get it home." : mouse ? "Your mouse is the flashlight" : "Your finger is the flashlight"; };
    const point = (a, b, m) => { tx = a; ty = b; last = performance.now(); if (m !== mouse) { mouse = m; say(); } };
    addEventListener("pointermove", e => { if (e.pointerType !== "touch") point(e.clientX, e.clientY, true); }, { passive: true });
    for (const n of ["touchstart", "touchmove"]) addEventListener(n, e => { const t = e.touches[0]; if (t) point(t.clientX, t.clientY, false); }, { passive: true });
    const tick = now => {
      const box = dark.getBoundingClientRect(), H = innerHeight, seen = (Math.min(box.bottom, H) - Math.max(box.top, 0)) / H, want = Math.min(1, Math.max(0, (seen - .45) / .35)), dt = Math.min(.05, (now - was) / 1000); was = now; on = want;
      root.classList.toggle("lit", on > .5); night.style.opacity = on; scene.style.opacity = there ? on : 0; if (seen <= 0) { run = 0; return; }
      const s = scene.getBoundingClientRect(), fx = s.left + s.width * FACE[0], fy = s.top + s.height * FACE[1], idle = now - last > (mouse ? 1e9 : 2500) || last < 0;
      if (idle) { const t = now / 1000, w = Math.min(innerWidth * .36, 420); tx = calm ? fx : fx + Math.sin(t * .45) * w; ty = calm ? fy : fy + H * .16 + Math.sin(t * .72 + 1) * H * .2; }
      const k = 1 - Math.exp(-dt * (idle ? 3 : 16)); x += (tx - x) * k; y += (ty - y) * k;
      // it doesn't like the light in its face
      const near = Math.hypot(x - fx, y - fy) < s.width * .06; stare = near ? stare + dt : 0; if (!calm && stare > 1.6 && now > blink) blink = now + 2600 + Math.random() * 2600; const low = !calm && blink - now > 0 && blink - now < 130 && stare > 1.6 ? .45 : 1;
      night.style.setProperty("--x", x.toFixed(1) + "px"); night.style.setProperty("--y", y.toFixed(1) + "px"); night.style.setProperty("--r", (Math.max(210, Math.min(innerWidth, H * 1.3) * .30) * low).toFixed(0) + "px");
      const q = Math.round(4 + 4 * Math.max(-1, Math.min(1, (x - fx) / (innerWidth * .42)))), r = Math.round(2 + 2 * Math.max(-1, Math.min(1, (y - fy) / (H * .42)))), f = q * 12.5 + "% " + r * 25 + "%"; if (f !== frame) look.style.backgroundPosition = frame = f;
      if (kid <= .6 && !idle && on > .9) { kid = Math.hypot(x - s.left - s.width * KID[0], y - s.top - s.height * KID[1]) < s.width * .045 ? kid + dt : 0; if (kid > .6) { say(); hint.classList.add("found"); } }
      requestAnimationFrame(tick);
    };
    say(); new IntersectionObserver(e => { if (e[0].isIntersecting && !run) { run = 1; was = performance.now(); requestAnimationFrame(tick); } }).observe(dark);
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
