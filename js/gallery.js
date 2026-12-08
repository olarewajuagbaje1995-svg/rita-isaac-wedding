/**
 * gallery.js — RITA & ISAAC — THE ART OF FOREVER
 * Editorial photo gallery with a full-screen lightbox.
 *
 * Uses all four approved couple photographs (never stock or AI-generated).
 * Gallery items reveal progressively, have a tasteful hover state on desktop,
 * respond to touch on mobile, and open into a smooth lightbox with:
 *   - previous / next controls
 *   - keyboard arrow navigation
 *   - Escape to close
 *   - mobile swipe navigation
 *   - accessible image descriptions
 *   - focus restored to the triggering image when closed
 */

import { weddingData } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const grid = document.getElementById("galleryGrid");

/* Build the list of available real images only (4 approved photos). */
const galleryImages = [
  { src: weddingData.images.hero, label: "Rita & Isaac — wedding portrait" },
  { src: weddingData.images.couplePortrait01, label: "Rita & Isaac — couple portrait" },
  { src: weddingData.images.couplePortrait02, label: "Rita & Isaac — couple portrait" },
  { src: weddingData.images.engagement01, label: "Rita & Isaac — engagement" }
].filter((item) => item.src);

/* ------------------------------------------------------------------ */
/*  Render gallery (editorial, asymmetric layout)                     */
/* ------------------------------------------------------------------ */
function renderGallery() {
  if (!grid) return;
  grid.innerHTML = "";

  galleryImages.forEach((image, i) => {
    const item = document.createElement("div");
    item.className = `gallery-item ${i === 0 ? "featured" : ""}`;
    item.setAttribute("role", "button");
    item.setAttribute("aria-label", `View photo ${i + 1}: ${image.label}`);
    item.tabIndex = 0;
    item.dataset.index = i;
    item.dataset.label = image.label;

    const img = document.createElement("img");
    img.src = image.src;
    img.alt = image.label;
    img.width = 810;
    img.height = 1080;
    img.loading = i === 0 ? "eager" : "lazy";
    img.decoding = "async";

    item.appendChild(img);
    grid.appendChild(item);

    item.addEventListener("click", () => openLightbox(i));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(i);
      }
    });
  });
}

/* ------------------------------------------------------------------ */
/*  Lightbox                                                          */
/* ------------------------------------------------------------------ */
let currentIndex = 0;
let lightboxKeydownHandler = null;
let lastFocusedElement = null;
let touchStartX = 0;
let touchEndX = 0;

const lightboxHtml = `
  <div class="lightbox-overlay" id="lightbox" role="dialog" aria-modal="true" aria-label="Gallery lightbox">
    <button class="lightbox-nav lightbox-prev" id="lightboxPrev" aria-label="Previous image">&#10094;</button>
    <div class="lightbox-content">
      <img class="lightbox-img image-reveal" id="lightboxImg" alt="" />
      <div class="lightbox-caption" id="lightboxCaption"></div>
    </div>
    <button class="lightbox-nav lightbox-next" id="lightboxNext" aria-label="Next image">&#10095;</button>
    <button class="lightbox-close" id="lightboxClose" aria-label="Close lightbox">&#10006;</button>
  </div>
`;

function injectLightbox() {
  if (document.getElementById("lightbox")) return;
  const wrapper = document.createElement("div");
  wrapper.innerHTML = lightboxHtml;
  document.body.appendChild(wrapper.firstElementChild);
}

const overlay = () => document.getElementById("lightbox");
const lightboxImg = () => document.getElementById("lightboxImg");
const captionEl = () => document.getElementById("lightboxCaption");

function openLightbox(index) {
  injectLightbox();
  currentIndex = index;
  lastFocusedElement = document.activeElement;

  const ov = overlay();
  if (!ov) return;

  const img = galleryImages[currentIndex];
  const imgEl = lightboxImg();
  imgEl.src = img.src;
  imgEl.alt = img.label;
  imgEl.classList.remove("is-visible");
  // Force reflow then reveal.
  void imgEl.offsetWidth;
  imgEl.classList.add("is-visible");

  captionEl().textContent = `${img.label} — Photo ${currentIndex + 1} of ${galleryImages.length}`;

  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  attachLightboxControls(ov);
}

function attachLightboxControls(ov) {
  if (ov.dataset.controlsAttached === "true") return;
  ov.dataset.controlsAttached = "true";

  ov.querySelector("#lightboxClose").addEventListener("click", closeLightbox);
  ov.querySelector("#lightboxPrev").addEventListener("click", (e) => {
    e.stopPropagation();
    showImage(currentIndex - 1);
  });
  ov.querySelector("#lightboxNext").addEventListener("click", (e) => {
    e.stopPropagation();
    showImage(currentIndex + 1);
  });

  // Click backdrop to close.
  ov.addEventListener("click", (e) => {
    if (e.target === ov) closeLightbox();
  });

  // Swipe navigation on the lightbox image.
  const imgEl = lightboxImg();
  imgEl.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  });
  imgEl.addEventListener("touchend", (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  });

  if (!lightboxKeydownHandler) {
    lightboxKeydownHandler = handleLightboxKeydown;
    document.addEventListener("keydown", lightboxKeydownHandler);
  }
}

function handleSwipe() {
  const threshold = 50;
  const diff = touchStartX - touchEndX;
  if (diff > threshold) showImage(currentIndex + 1); // swipe left → next
  else if (diff < -threshold) showImage(currentIndex - 1); // swipe right → prev
}

function closeLightbox() {
  const ov = overlay();
  if (!ov) return;
  ov.classList.remove("open");
  ov.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  // Restore focus to the element that opened the lightbox.
  if (lastFocusedElement && lastFocusedElement.focus) {
    lastFocusedElement.focus();
  }
  lastFocusedElement = null;

  if (lightboxKeydownHandler) {
    document.removeEventListener("keydown", lightboxKeydownHandler);
    lightboxKeydownHandler = null;
  }
}

function showImage(index) {
  currentIndex = (index + galleryImages.length) % galleryImages.length;
  const img = galleryImages[currentIndex];
  const imgEl = lightboxImg();
  imgEl.src = img.src;
  imgEl.alt = img.label;
  imgEl.classList.remove("is-visible");
  void imgEl.offsetWidth;
  imgEl.classList.add("is-visible");

  captionEl().textContent = `${img.label} — Photo ${currentIndex + 1} of ${galleryImages.length}`;
}

function handleLightboxKeydown(e) {
  const ov = overlay();
  if (!ov || !ov.classList.contains("open")) return;

  if (e.key === "Escape") {
    e.preventDefault();
    closeLightbox();
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    showImage(currentIndex - 1);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    showImage(currentIndex + 1);
  } else if (e.key === "Tab") {
    const focusable = ov.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last || document.activeElement === ov) {
        e.preventDefault();
        first.focus();
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Init                                                              */
/* ------------------------------------------------------------------ */
function initGallery() {
  renderGallery();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initGallery);
} else {
  initGallery();
}
