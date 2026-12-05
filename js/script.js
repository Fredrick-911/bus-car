/**
 * BUSCAR – Header + Hero Slider
 * Vanilla JS only
 */

(function () {
  "use strict";

  // ---------- DOM refs ----------
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");
  const header = document.getElementById("header");
  const langBtn = document.getElementById("langBtn");

  const navLinks = document.querySelectorAll(
    ".header__nav-link, .header__mobile-link"
  );

  // ---------- Mobile menu ----------
  function toggleMenu() {
    const isOpen = hamburger.classList.toggle("is-open");
    mobileMenu.classList.toggle("is-open", isOpen);
    header.classList.toggle("is-menu-open", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
    hamburger.setAttribute("aria-label", isOpen ? "Close menu" : "Toggle menu");
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  function closeMenu() {
    if (!hamburger.classList.contains("is-open")) return;
    hamburger.classList.remove("is-open");
    mobileMenu.classList.remove("is-open");
    header.classList.remove("is-menu-open");
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Toggle menu");
    document.body.style.overflow = "";
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener("click", toggleMenu);
  }

  document.querySelectorAll(".header__mobile-link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (e) => {
    if (!header.contains(e.target) && hamburger.classList.contains("is-open")) {
      closeMenu();
    }
  });

  // Leaving the mobile layout while the menu is open: reset it
  window.addEventListener("resize", () => {
    if (window.innerWidth > 991) closeMenu();
  });

  // ---------- Active nav link (in-page anchors only) ----------
  // Links to other pages are left alone: the new page marks its own active link.
  navLinks.forEach((link) => {
    link.addEventListener("click", function () {
      const href = this.getAttribute("href");
      if (!href || href.charAt(0) !== "#") return;

      navLinks.forEach((l) => l.classList.remove("active"));
      this.classList.add("active");
      document
        .querySelectorAll(
          `.header__nav-link[href="${href}"], .header__mobile-link[href="${href}"]`
        )
        .forEach((l) => l.classList.add("active"));
    });
  });

  // ---------- Language button ----------
  if (langBtn) {
    langBtn.addEventListener("click", () => {
      const expanded = langBtn.getAttribute("aria-expanded") === "true";
      langBtn.setAttribute("aria-expanded", String(!expanded));
    });
  }

  // ---------- Header shadow on scroll ----------
  window.addEventListener(
    "scroll",
    () => {
      header.style.boxShadow =
        window.scrollY > 10
          ? "0 2px 12px rgba(0,0,0,0.08)"
          : "0 1px 0 rgba(0,0,0,0.06)";
    },
    { passive: true }
  );

  // =====================================================
  // HERO SLIDER – instant switch every 2 seconds
  // (only runs on pages that have a hero)
  // =====================================================

  const slides = document.querySelectorAll(".hero__slide");
  const dots = document.querySelectorAll(".hero__dot");
  const INTERVAL = 2000;
  let current = 0;
  let timer = null;

  function goToSlide(index) {
    if (!slides.length) return;

    // Instant hide current
    slides[current].classList.remove("is-active");
    if (dots[current]) dots[current].classList.remove("is-active");

    // Instant show next
    current = (index + slides.length) % slides.length;
    slides[current].classList.add("is-active");
    if (dots[current]) dots[current].classList.add("is-active");
  }

  function nextSlide() {
    goToSlide(current + 1);
  }

  function startAutoplay() {
    stopAutoplay();
    timer = setInterval(nextSlide, INTERVAL);
  }

  function stopAutoplay() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  // Dot clicks – jump to slide, then restart the 2s timer
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      goToSlide(Number(dot.dataset.index));
      startAutoplay();
    });
  });

  // Preload both images so the swap is instant
  function preloadImages() {
    const sources = [
      "assets/hero.png",
      "assets/hero-2.png",
    ];
    sources.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }

  if (slides.length) preloadImages();

  if (slides.length > 1) {
    startAutoplay();
  }
})();