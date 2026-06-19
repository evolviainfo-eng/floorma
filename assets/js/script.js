/* =========================================================
   FLOORMA — interactions
   ========================================================= */
(function () {
  "use strict";

  const TOTAL = 64;
  const INITIAL = 24;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");
  const imgSrc = (i) => `assets/gallery/work-${pad(i)}.jpg`;

  /* ---------- year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- header scroll state ---------- */
  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile nav ---------- */
  const burger = document.getElementById("burger");
  const mobileNav = document.getElementById("mobileNav");
  const toggleNav = (open) => {
    const isOpen = open ?? !mobileNav.classList.contains("is-open");
    mobileNav.classList.toggle("is-open", isOpen);
    burger.classList.toggle("is-open", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  };
  burger.addEventListener("click", () => toggleNav());
  mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggleNav(false)));

  /* ---------- reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- hero parallax ---------- */
  const heroImg = document.getElementById("heroImg");
  if (heroImg && !reduce) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = Math.min(window.scrollY, window.innerHeight);
          heroImg.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ---------- gallery build ---------- */
  const masonry = document.getElementById("masonry");
  const loadMoreBtn = document.getElementById("loadMore");

  const makeFigure = (i) => {
    const fig = document.createElement("figure");
    fig.dataset.index = i;
    const img = document.createElement("img");
    img.loading = "lazy";
    img.decoding = "async";
    img.src = imgSrc(i);
    img.alt = `Floorma darbas — grindų danga Nr. ${i}`;
    img.addEventListener("load", () => img.classList.add("loaded"));
    if (img.complete) img.classList.add("loaded");
    const zoom = document.createElement("span");
    zoom.className = "zoom";
    zoom.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
    fig.appendChild(img);
    fig.appendChild(zoom);
    fig.addEventListener("click", () => openLightbox(i));
    return fig;
  };

  const frag = document.createDocumentFragment();
  for (let i = 1; i <= TOTAL; i++) {
    const fig = makeFigure(i);
    if (i > INITIAL) fig.classList.add("is-hidden");
    frag.appendChild(fig);
  }
  masonry.appendChild(frag);

  let expanded = false;
  loadMoreBtn.addEventListener("click", () => {
    expanded = !expanded;
    masonry.querySelectorAll("figure").forEach((f, idx) => {
      if (idx >= INITIAL) f.classList.toggle("is-hidden", !expanded);
    });
    loadMoreBtn.textContent = expanded ? "Rodyti mažiau" : "Rodyti visus darbus";
    if (!expanded) document.getElementById("darbai").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });

  /* ---------- lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCount = document.getElementById("lbCount");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");
  let current = 1;

  function showImage(i) {
    current = ((i - 1 + TOTAL) % TOTAL) + 1;
    lbImg.src = imgSrc(current);
    lbImg.alt = `Floorma darbas — grindų danga Nr. ${current}`;
    lbCount.textContent = `${current} / ${TOTAL}`;
    // preload neighbours
    [current + 1, current - 1].forEach((n) => {
      const idx = ((n - 1 + TOTAL) % TOTAL) + 1;
      const pre = new Image();
      pre.src = imgSrc(idx);
    });
  }
  function openLightbox(i) {
    showImage(i);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }
  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => showImage(current - 1));
  lbNext.addEventListener("click", () => showImage(current + 1));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") showImage(current - 1);
    else if (e.key === "ArrowRight") showImage(current + 1);
  });

  // basic swipe on touch
  let touchX = null;
  lightbox.addEventListener("touchstart", (e) => (touchX = e.changedTouches[0].clientX), { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showImage(current + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const q = item.querySelector(".faq-item__q");
    const a = item.querySelector(".faq-item__a");
    q.addEventListener("click", () => {
      const open = item.classList.contains("is-open");
      document.querySelectorAll(".faq-item").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".faq-item__q").setAttribute("aria-expanded", "false");
        other.querySelector(".faq-item__a").style.maxHeight = null;
      });
      if (!open) {
        item.classList.add("is-open");
        q.setAttribute("aria-expanded", "true");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------- contact form → mailto ---------- */
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid) firstInvalid.focus();
      form.reportValidity();
      return;
    }
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const subject = `Užklausa iš svetainės — ${name}`;
    const body =
      `Vardas: ${name}\n` +
      `Telefonas: ${phone}\n` +
      (email ? `El. paštas: ${email}\n` : "") +
      `\nŽinutė:\n${message}\n`;
    const href = `mailto:mbfloorma@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    status.textContent = "Ačiū! Atsidaro jūsų el. pašto programa su paruošta žinute. Jei nepavyko — skambinkite +370 602 83968.";
    status.classList.add("ok");
  });
})();
