/**
 * animations.js — RITA & ISAAC — THE ART OF FOREVER
 * Complete animation system:
 *   A. Global scroll reveal system (IntersectionObserver)
 *   B. Staggered reveals
 *   C. Image reveal
 *   D. Subtle parallax (requestAnimationFrame, passive listeners)
 *
 * Reveal types via data-reveal="up | left | right | scale | image".
 * Staggered children via data-stagger on a container.
 *
 * No-JS fallback: HTML carries class="no-js"; CSS makes [data-reveal]
 * visible when JS never runs. This module swaps no-js → js on load.
 */

export function initScrollReveals() {
  const htmlRoot = document.documentElement;
  if (htmlRoot.classList.contains("no-js")) {
    htmlRoot.classList.replace("no-js", "js");
  } else {
    htmlRoot.classList.add("js");
  }

  const elements = document.querySelectorAll("[data-reveal]");

  // No-JS / IntersectionObserver-unsupported fallback: show everything.
  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        // Observe once — reveals are one-shot entrances.
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -60px 0px"
    }
  );

  elements.forEach((el) => observer.observe(el));
}

export function initStaggeredReveals() {
  const containers = document.querySelectorAll("[data-stagger]");
  containers.forEach((container) => {
    const children = container.querySelectorAll("[data-reveal]");
    children.forEach((child, index) => {
      const delay = index * 100; // 80–120ms range; 100ms default
      child.style.setProperty("--stagger-delay", `${delay}ms`);
    });
  });
}

export function initImageReveals() {
  const images = document.querySelectorAll(".image-reveal");
  if (!("IntersectionObserver" in window)) {
    images.forEach((img) => img.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
  );
  images.forEach((img) => observer.observe(img));
}

export function initParallax() {
  const items = document.querySelectorAll("[data-parallax]");

  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    window.matchMedia("(max-width: 700px)").matches
  ) {
    return;
  }

  let ticking = false;

  function updateParallax() {
    const viewportHeight = window.innerHeight;
    items.forEach((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewportHeight) return;
      const speed = Number(element.dataset.parallax) || 0.08;
      const progress =
        (rect.top + rect.height / 2 - viewportHeight / 2) / viewportHeight;
      const offset = progress * speed * 100;
      element.style.setProperty("--parallax-y", `${offset}px`);
    });
    ticking = false;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateParallax);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateParallax();
}

export function initScrollAnimations() {
  initScrollReveals();
  initStaggeredReveals();
  initImageReveals();
  initParallax();
}
