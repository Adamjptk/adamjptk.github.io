(() => {
  const printButton = document.querySelector("[data-print]");
  if (printButton) {
    printButton.hidden = false;
    printButton.addEventListener("click", () => window.print());
  }

  const header = document.querySelector(".site-header");
  const menu = header?.querySelector(".nav-toggle");
  if (menu && header) {
    const narrow = window.matchMedia("(max-width: 58rem)");
    function closeMenu() { menu.setAttribute("aria-expanded", "false"); }
    function syncMenu() {
      closeMenu();
      menu.hidden = !narrow.matches;
      header.classList.toggle("with-menu", narrow.matches);
    }
    syncMenu();
    narrow.addEventListener("change", syncMenu);
    menu.addEventListener("click", () => {
      menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menu.focus();
      }
    });
    document.addEventListener("click", event => {
      if (!header.contains(event.target) || event.target.closest("nav a")) closeMenu();
    });
    if (document.querySelector(".mountain")) {
      const updateHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 32);
      updateHeader();
      window.addEventListener("scroll", updateHeader, { passive: true });
    }
  }

  for (const sequence of document.querySelectorAll("[data-sequence]")) {
    const controls = sequence.querySelector(".sequence-controls");
    const frames = [...sequence.querySelectorAll("[data-frame]")];
    const buttons = [...controls.querySelectorAll("button")];
    function selectFrame(selected) {
      frames.forEach((frame, index) => { frame.hidden = index !== selected; });
      buttons.forEach((button, index) => {
        button.setAttribute("aria-pressed", String(index === selected));
      });
    }
    buttons.forEach((button, index) => button.addEventListener("click", () => selectFrame(index)));
    selectFrame(0);
    controls.hidden = false;
  }

  const photos = Array.from(document.querySelectorAll("a[data-photo]"));
  if (!photos.length || typeof HTMLDialogElement === "undefined") return;
  let links;
  const viewer = document.createElement("dialog");
  viewer.className = "photo-viewer";
  viewer.setAttribute("aria-label", "Image viewer");
  viewer.innerHTML = '<div class="viewer-bar"><p data-count></p><div class="viewer-controls"><button type="button" data-prev aria-label="Previous image">←</button><button type="button" data-next aria-label="Next image">→</button><button type="button" data-close>Close</button></div></div><img alt=""><p class="viewer-caption" aria-live="polite"></p>';
  document.body.append(viewer);
  const image = viewer.querySelector("img");
  const caption = viewer.querySelector(".viewer-caption");
  let current = 0;
  let opener;
  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    viewer.querySelector("[data-prev]").hidden = links.length < 2;
    viewer.querySelector("[data-next]").hidden = links.length < 2;
    image.alt = link.querySelector("img").alt;
    image.src = link.href;
    caption.textContent = link.dataset.caption;
    viewer.querySelector("[data-count]").textContent = (current + 1) + " / " + links.length;
  }
  photos.forEach(link => {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      // Keep the project overview separate from the simulator's 16 photos.
      links = photos.filter(photo => photo.dataset.photo === link.dataset.photo);
      show(links.indexOf(link));
      viewer.showModal();
      viewer.querySelector("[data-close]").focus();
    });
  });
  viewer.querySelector("[data-prev]").addEventListener("click", () => show(current - 1));
  viewer.querySelector("[data-next]").addEventListener("click", () => show(current + 1));
  viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target === viewer) {
      const box = viewer.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
    }
  });
  viewer.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      show(current + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  let touchStart;
  image.addEventListener("touchstart", event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  image.addEventListener("touchend", event => {
    if (!touchStart || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touchStart.clientX;
    const dy = end.clientY - touchStart.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      show(current + (dx < 0 ? 1 : -1));
    }
    touchStart = null;
  }, { passive: true });
  image.addEventListener("touchcancel", () => { touchStart = null; });
  viewer.addEventListener("close", () => opener?.focus({ preventScroll: true }));
})();

(() => {
  const hero = document.querySelector(".feature-cover");
  const header = document.querySelector(".site-header");
  if (hero && header) {
    const checkHeader = () => header.classList.toggle("is-scrolled", hero.getBoundingClientRect().top < -35);
    window.addEventListener("scroll", checkHeader, {passive:true});
    checkHeader();
  }
  const rail=document.querySelector(".build-rail");
  if(!rail)return;
  const controls=document.querySelector(".rail-controls"),frames=[...rail.children];
  const prev=controls.querySelector("[data-rail-prev]"),next=controls.querySelector("[data-rail-next]");
  const number=controls.querySelector("[data-rail-count]");
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  function positions(){
    const first=frames[0].getBoundingClientRect().left;
    return frames.map(f=>f.getBoundingClientRect().left-first);
  }
  function nearest(){const d=positions().map(x=>Math.abs(x-rail.scrollLeft));return d.indexOf(Math.min(...d));}
  function update(){
    prev.disabled=rail.scrollLeft<2;next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
    const visible=frames.map((f,i)=>[f.getBoundingClientRect(),i+1]).filter(([r])=>r.left<rail.clientWidth-10&&r.right>10).map(([,i])=>i);
    number.textContent=(visible.length>1?visible[0]+"–"+visible.at(-1):String(visible[0]||1))+" / "+frames.length;
  }
  function move(step){
    const points=positions(),index=step<0?(points.findLastIndex(x=>x<rail.scrollLeft-3)):(nearest()+1);
    rail.scrollTo({left:points[Math.max(0,Math.min(index,points.length-1))],behavior:motion.matches?"instant":"smooth"});
  }
  prev.addEventListener("click",()=>move(-1));next.addEventListener("click",()=>move(1));
  rail.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);
  controls.hidden=false;update();
})();
