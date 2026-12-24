(() => {
  const menu = document.querySelector("#portfolio-menu");
  const menuButton = document.querySelector(".menu-disc");
  const bar = document.querySelector(".portfolio-bar");
  const projects = document.querySelector("#gastric-simulator");
  const contact = document.querySelector("#contact");
  if (!projects || !contact) return;

  const ridge = document.querySelector(".spectrum-shore");
  const spacer = document.querySelector(".peak-travel");
  const cover = contact.querySelector(".closing-cover");
  const nativeScroll = CSS.supports("(animation-timeline:--peaks) and (timeline-scope:--peaks) and (animation-range:0% 100%)");
  const layers = [document.querySelector(".motion-pin"), projects.querySelector(".project-stage"), ridge, cover];
  const sticks = ridge.querySelector(".centroid-sticks");
  const ground = ridge.querySelector(".spectrum-ground");
  const smoothStep = t => t * t * (3 - 2 * t);
  let lastShift = 0, lastGrowth = -1;
  function updateScroll() {
    const height = Math.max(1, window.innerHeight);
    const seam = contact.getBoundingClientRect().top;
    const extra = nativeScroll ? 0 : spacer.getBoundingClientRect().height;
    bar.classList.toggle("over-content", projects.getBoundingClientRect().top <= 0 && seam > height * .18);
    if (nativeScroll) return;
    // Older browsers use the same curve, applied locally without restyling the whole page.
    if (!extra) {
      if (lastGrowth !== -1) {
        for (const layer of [...layers, sticks, ground]) layer.style.removeProperty("transform");
        lastShift = 0;
        lastGrowth = -1;
      }
      return;
    }
    const travel = Math.max(0, height + extra - seam);
    const shift = extra * smoothStep(Math.min(1, travel / (height + extra)));
    if (shift !== lastShift) {
      lastShift = shift;
      for (const layer of layers) layer.style.transform = shift ? `translateY(${shift}px)` : "";
    }
    // Start at the visible baseline and finish before the contact headline arrives.
    const growth = Math.min(1, travel / (extra + height * .35));
    if (growth !== lastGrowth) {
      lastGrowth = growth;
      const smooth = smoothStep(growth);
      sticks.style.transform = `scaleY(${.08 + .92 * smooth})`;
      ground.style.transform = `scaleY(${.06 + .94 * smooth * smooth})`;
    }
  }
  window.addEventListener("scroll", updateScroll, {passive:true});
  window.addEventListener("resize", updateScroll);
  window.addEventListener("pageshow", updateScroll);
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", updateScroll);
  updateScroll();

  // One persistent button owns the three strokes. No focus handoff or glyph swap.
  const background = [document.querySelector("#motion-study"), contact];
  function setMenu(open) {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    menu.inert = !open;
    menu.classList.toggle("is-open", open);
    for (const section of background) section.inert = open;
  }
  menuButton.hidden = false;
  menuButton.addEventListener("click", () => setMenu(menu.inert));
  document.addEventListener("keydown", event => {
    if (menu.inert || event.key !== "Escape") return;
    event.preventDefault();
    setMenu(false);
    menuButton.focus({preventScroll:true});
  });
  menu.addEventListener("click", event => {
    if (event.target === menu) {
      setMenu(false);
      menuButton.focus({preventScroll:true});
    } else if (event.target.closest("a") && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
      // Unlock the page immediately and let the browser follow the anchor.
      setMenu(false);
    }
  });

  // The project previews still use native modal dialogs.
  for (const cover of projects.querySelectorAll(".project-shot")) {
    const preview = document.getElementById(cover.getAttribute("aria-controls"));
    const image = preview.querySelector("figure img");
    const caption = preview.querySelector("figcaption");
    const choices = [...preview.querySelectorAll(".preview-thumbs button")];
    let current = 0;
    function select(index) {
      current = (index + choices.length) % choices.length;
      const photo = choices[current].querySelector("img");
      image.src = photo.src;
      image.alt = photo.alt;
      caption.textContent = photo.alt;
      choices.forEach((choice, i) => choice.setAttribute("aria-pressed", String(i === current)));
    }
    cover.addEventListener("click", event => {
      select(Number(event.target.dataset.slide || 0));
      preview.showModal();
      preview.scrollTop = 0;
    });
    preview.addEventListener("click", event => {
      if (event.target === preview || event.target.closest(".preview-close")) preview.close();
    });
    choices.forEach((choice, index) => choice.addEventListener("click", () => select(index)));
    preview.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      select(current + (event.key === "ArrowRight" ? 1 : -1));
      if (choices.includes(document.activeElement)) choices[current].focus({preventScroll:true});
    });
    let start;
    image.addEventListener("touchstart", event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive:true});
    image.addEventListener("touchend", event => {
      if (!start || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      if (Math.abs(dx) > Math.max(36, Math.abs(end.clientY - start.clientY))) select(current + (dx < 0 ? 1 : -1));
      start = null;
    }, {passive:true});
  }
})();
