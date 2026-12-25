(() => {
  const menu = document.querySelector("#portfolio-menu");
  const menuButton = document.querySelector(".menu-disc");
  const bar = document.querySelector(".portfolio-bar");
  const projects = document.querySelector("#gastric-simulator");
  const contact = document.querySelector("#contact");
  if (!projects || !contact) return;

  const ridge = document.querySelector(".spectrum-shore");
  const peaks = ridge.querySelector("svg");
  const nativePeaks = CSS.supports("(view-timeline-name:--peaks) and (animation-timeline:--peaks) and (animation-range:contain 0% contain 45%)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function updateScroll() {
    const height = window.innerHeight;
    const edge = ridge.getBoundingClientRect();
    bar.classList.toggle("over-content", projects.getBoundingClientRect().top <= 0 && edge.bottom > height * .18);
    if (nativePeaks) return;
    if (reducedMotion.matches) {
      peaks.style.removeProperty("transform");
      return;
    }
    // Match the CSS contain range from the moment the baseline enters the viewport.
    const range = Math.max(1, (height - edge.height) * .45);
    const growth = Math.min(1, Math.max(0, (height - edge.bottom) / range));
    peaks.style.transform = `scaleY(${.08 + .92 * growth})`;
  }
  window.addEventListener("scroll", updateScroll, {passive:true});
  window.addEventListener("resize", updateScroll);
  window.addEventListener("pageshow", updateScroll);
  reducedMotion.addEventListener("change", updateScroll);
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
