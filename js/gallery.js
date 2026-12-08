/**
 * gallery.js — RITA & ISAAC — THE ART OF FOREVER
 * Gallery with lightbox, prev/next navigation, close, and keyboard support.
 */

import { weddingData } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const grid = document.getElementById("galleryGrid");

/* Build list of available real images only */
const galleryImages = [
  weddingData.images.hero,
  weddingData.images.couplePortrait01,
  weddingData.images.couplePortrait02,
  weddingData.images.engagement01
].filter(Boolean);

/* ------------------------------------------------------------------ */
/*  Render gallery                                                    */
/* ------------------------------------------------------------------ */
function renderGallery() {
  if (!grid) return;
  grid.innerHTML = "";

  galleryImages.forEach((src, i) => {
    const item = document.createElement("div");
    item.className = `gallery-item ${i === 0 ? "featured" : ""}`;
    item.setAttribute("role", "button");
    item.setAttribute("aria-label", `View photo ${i + 1}`);
    item.tabIndex = 0;

    const img = document.createElement("img");
    img.src = src;
    img.alt = `Rita & Isaac — photo ${i + 1}`;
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

  // If fewer than 3 real images exist, render placeholder tiles
  const placeholderCount = Math.max(0, 3 - galleryImages.length);
  for (let p = 0; p < placeholderCount; p++) {
    const item = document.createElement("div");
    item.className = "gallery-item placeholder";
    item.textContent = "Photo to be supplied by the couple";
    grid.appendChild(item);
  }
}

/* ------------------------------------------------------------------ */
/*  Lightbox                                                          */
/* ------------------------------------------------------------------ */
let currentIndex = 0;
let lightboxKeydownHandler = null;

const lightboxHtml = `
  <div class="lightbox-overlay" id="lightbox" role="dialog" aria-modal="true" aria-label="Gallery lightbox">
    <button class="lightbox-nav lightbox-prev" id="lightboxPrev" aria-label="Previous image">&#10094;</button>
    <div class="lightbox-content">
      <img class="lightbox-img" id="lightboxImg" alt="" />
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
  const ov = overlay();
  if (!ov) return;
  const img = galleryImages[currentIndex];
  lightboxImg().src = img;
  lightboxImg().alt = `Rita & Isaac — photo ${currentIndex + 1}`;
  captionEl().textContent = `Photo ${currentIndex + 1} of ${galleryImages.length}`;
  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  attachLightboxControls(ov);
}

function attachLightboxControls(ov) {
  if (ov.dataset.controlsAttached !== "true") {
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

    // Click overlay backdrop to close
    ov.addEventListener("click", (e) => {
      if (e.target === ov) closeLightbox();
    });
  }

  // Always ensure the keyboard listener is active while the lightbox is open
  // (closeLightbox nulls it, so it must be re-attached on each open).
  if (!lightboxKeydownHandler) {
    lightboxKeydownHandler = handleLightboxKeydown;
    document.addEventListener("keydown", lightboxKeydownHandler);
  }
}

function closeLightbox() {
  const ov = overlay();
  if (!ov) return;
  ov.classList.remove("open");
  ov.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (lightboxKeydownHandler) {
    document.removeEventListener("keydown", lightboxKeydownHandler);
    lightboxKeydownHandler = null;
  }
}

function showImage(index) {
  currentIndex = (index + galleryImages.length) % galleryImages.length;
  const img = galleryImages[currentIndex];
  lightboxImg().src = img;
  captionEl().textContent = `Photo ${currentIndex + 1} of ${galleryImages.length}`;
}

function initLightboxControls() {
  // Controls are attached per-open in attachLightboxControls(); nothing to do here.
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

function ovOpen() {
  const ov = overlay();
  return ov && ov.classList.contains("open");
}

/* ------------------------------------------------------------------ */
/*  Init                                                              */
/* ------------------------------------------------------------------ */
function initGallery() {
  renderGallery();
  initLightboxControls();
}

initGallery();
