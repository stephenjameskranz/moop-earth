// Click-to-enlarge for images marked data-zoom. Opens a full-window viewer with
// previous/next arrows when a page has more than one. Arrow keys and swiping
// move between images; Escape, the close button, a click or a swipe down close it.
(function () {
  const images = [...document.querySelectorAll("img[data-zoom]")];
  if (!images.length) return;

  const style = document.createElement("style");
  style.textContent = `
    img[data-zoom] { cursor: zoom-in; }
    img[data-zoom]:focus-visible { outline: 2px solid var(--dark, #101010); outline-offset: 4px; }
    .lightbox { background: var(--light, #f8f8f8); border: 0; width: 100vw; max-width: none;
      height: 100dvh; max-height: none; margin: 0; padding: 0; overflow: hidden; }
    .lightbox[open] { display: grid; place-items: center; }
    .lightbox::backdrop { background: transparent; }
    .lightbox img { display: block; cursor: zoom-out; }
    .lightbox img.flag { outline: 1px solid rgba(16, 16, 16, .14); }
    .lightbox button { position: absolute; background: none; border: 0; padding: 12px 18px; cursor: pointer;
      color: var(--dark, #101010); font: 300 44px/1 'Ysabeau Infant', sans-serif; opacity: .6; }
    .lightbox button:hover, .lightbox button:focus-visible { opacity: 1; }
    .lightbox .lb-close { top: 8px; right: 8px; }
    .lightbox .lb-prev { top: 50%; left: 4px; transform: translateY(-50%); }
    .lightbox .lb-next { top: 50%; right: 4px; transform: translateY(-50%); }
    .lightbox.solo .lb-prev, .lightbox.solo .lb-next { display: none; }
    @media (width <= 560px) { .lightbox .lb-prev, .lightbox .lb-next { display: none; } }
  `;
  document.head.appendChild(style);

  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.setAttribute("aria-label", "Enlarged image");
  box.innerHTML = `<img alt="">
    <button type="button" class="lb-close" aria-label="Close">×</button>
    <button type="button" class="lb-prev" aria-label="Previous image">‹</button>
    <button type="button" class="lb-next" aria-label="Next image">›</button>`;
  document.body.appendChild(box);
  const big = box.querySelector("img");
  let current = 0;

  // As large as fits in the window. Drawings (SVG) can grow without limit;
  // photos and other pixel images stop at their own size.
  function fit() {
    const src = images[current];
    const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
    const vector = /\.svg(\?|#|$)/i.test(src.currentSrc || src.src);
    let scale = Math.min(innerWidth * 0.94 / w, innerHeight * 0.9 / h);
    if (!vector) scale = Math.min(scale, 1);
    big.style.width = Math.round(w * scale) + "px";
    big.style.height = Math.round(h * scale) + "px";
  }

  function show(i) {
    current = (i + images.length) % images.length;
    const src = images[current];
    big.src = src.currentSrc || src.src;
    big.alt = src.alt;
    big.className = src.classList.contains("flag") ? "flag" : "";
    box.classList.toggle("solo", images.length < 2);
    fit();
  }

  function open(img) { show(images.indexOf(img)); box.showModal(); }

  images.forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", `Enlarge: ${img.alt}`);
    img.addEventListener("click", () => open(img));
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); }
    });
  });

  box.querySelector(".lb-close").addEventListener("click", () => box.close());
  box.querySelector(".lb-prev").addEventListener("click", (e) => { e.stopPropagation(); show(current - 1); });
  box.querySelector(".lb-next").addEventListener("click", (e) => { e.stopPropagation(); show(current + 1); });
  box.addEventListener("click", (e) => { if (e.target === box || e.target === big) box.close(); });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  addEventListener("resize", () => { if (box.open) fit(); });

  let x0 = 0, y0 = 0;
  box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
    else if (dy > 80) box.close();
  });
})();
