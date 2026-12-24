(() => {
  const menu = document.querySelector("#portfolio-menu");
  const menuButton = document.querySelector(".portfolio-menu-open");
  const bar = document.querySelector(".portfolio-bar");
  const projects = document.querySelector("#gastric-simulator");
  const contact = document.querySelector("#contact");
  if (!projects || !contact) return;

  const ridge = document.querySelector(".spectrum-shore");
  const smoothStep = t => t * t * (3 - 2 * t);
  let lastShift = 0, lastGrowth = -1;
  function updateScroll() {
    const height = Math.max(1, window.innerHeight);
    const seam = contact.getBoundingClientRect().top;
    const extra = parseFloat(getComputedStyle(contact).marginTop);
    bar.classList.toggle("over-content", projects.getBoundingClientRect().top <= 0 && seam > 0);
    // Ease into and out of the extra distance without stopping the page or intercepting input.
    const travel = Math.max(0, height + extra - seam);
    const shift = extra * smoothStep(Math.min(1, travel / (height + extra)));
    if (shift !== lastShift) {
      lastShift = shift;
      document.body.style.setProperty("--peak-shift", shift + "px");
    }
    // Start at the visible baseline and finish before the contact headline arrives.
    const growth = Math.min(1, travel / (extra + height * .35));
    if (ridge && growth !== lastGrowth) {
      lastGrowth = growth;
      const smooth = smoothStep(growth);
      ridge.style.setProperty("--stick-growth", String(.08 + .92 * smooth));
      ridge.style.setProperty("--ground-growth", String(.06 + .94 * smooth * smooth));
    }
  }
  window.addEventListener("scroll", updateScroll, {passive:true});
  window.addEventListener("resize", updateScroll);
  window.addEventListener("pageshow", updateScroll);
  updateScroll();

  // Native dialogs keep keyboard focus inside the overlay and restore it on close.
  if (typeof menu.showModal !== "function") return;
  const panel = menu.querySelector(".portfolio-menu-panel");
  const closeButton = menu.querySelector(".portfolio-menu-close");
  const glyph = menuButton.querySelector(".menu-glyph");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  for (const control of [menuButton, closeButton, ...panel.querySelectorAll("nav a")]) {
    control.addEventListener("pointermove", event => {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      control.style.setProperty("--glint", event.offsetX + "px");
    });
  }
  menuButton.hidden = false;
  menuButton.addEventListener("click", () => {
    // Carry the same three strokes into the modal, above the glass as it opens.
    closeButton.append(glyph);
    menu.showModal();
    // Establish the starting scale before transitioning out of the menu button.
    panel.getBoundingClientRect();
    menu.classList.add("is-open");
    menuButton.setAttribute("aria-expanded", "true");
  });
  async function dismissMenu(link) {
    if (!menu.classList.contains("is-open")) return;
    menu.classList.remove("is-open");
    // The native dialog stays locked until the glass recedes. Reduced motion skips this.
    const transitions = [...menu.getAnimations(), ...panel.getAnimations(), ...glyph.getAnimations({subtree:true})];
    await Promise.allSettled(transitions.map(animation => animation.finished));
    menuButton.append(glyph);
    menuButton.setAttribute("aria-expanded", "false");
    menu.close();
    if (link) window.location.assign(link.href);
  }
  menu.addEventListener("cancel", event => {
    event.preventDefault();
    dismissMenu();
  });
  menu.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      dismissMenu(link);
    } else if (event.target === menu || event.target.closest(".portfolio-menu-close")) {
      dismissMenu();
    }
  });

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
