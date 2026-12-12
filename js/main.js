/**
 * main.js — RITA & TOLU — THE ART OF FOREVER
 * Cinematic opening envelope sequence + global interactions (nav, scroll, music, back-to-top).
 *
 * Opening sequence (triggered by clicking the envelope, the wax seal, or "Open your invitation"):
 *   1. Seal gently scales and fades.
 *   2. Envelope flap rotates open.
 *   3. Invitation card rises out of the envelope.
 *   4. Card pauses briefly.
 *   5. Main website fades into view.
 *   6. Intro is removed from the DOM (no invisible overlay left behind).
 *
 * A "Skip intro" button is always visible. prefers-reduced-motion opens immediately.
 * The sequence can only run once (repeated clicks are ignored).
 */

import { initScrollAnimations } from "./animations.js";
import { weddingData } from "./wedding-data.js";
import {
  ensureAudio,
  isAvailable,
  isPlaying as audioIsPlaying,
  play as audioPlay,
  pause as audioPause,
  toggle as audioToggle,
  setMuted,
  isMuted
} from "./audio.js";

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const opening = document.getElementById("opening");
const openingCover = document.getElementById("openingCover");
const btnOpen = document.getElementById("btnOpen");
const skipIntro = document.getElementById("skipIntro");
const waxSeal = document.getElementById("waxSeal");
const envelope = document.getElementById("envelope");
const envelopeFlap = document.getElementById("envelopeFlap");
const envelopeBase = document.getElementById("envelopeBase");
const petalShower = document.getElementById("petalShower");
const invitationCard = document.getElementById("invitationCard");

const nav = document.getElementById("mainNav");
const navLinks = document.querySelectorAll(".nav-links a");
const navMenuBtn = document.getElementById("navMenuBtn");
const navMobile = document.getElementById("navMobile");

const backToTop = document.getElementById("backToTop");
const scrollProgress = document.getElementById("scrollProgress");

const musicBtn = document.getElementById("musicBtn");
const musicLabel = document.getElementById("musicLabel");
const musicControl = document.getElementById("musicControl");

/* ------------------------------------------------------------------ */
/*  Opening sequence state                                            */
/* ------------------------------------------------------------------ */
let openingCompleted = false; // guards against repeated triggers

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/*  Envelope open helpers                                             */
/* ------------------------------------------------------------------ */
function sealGlowOn() {
  waxSeal.classList.add("glowing");
}

function sealGlowOff() {
  waxSeal.classList.remove("glowing");
}

/* ------------------------------------------------------------------ */
/*  Falling rose petals (envelope opening)                            */
/* ------------------------------------------------------------------ */
function spawnPetals() {
  if (reducedMotion) return;
  const container = document.getElementById("openingPetals");
  if (!container) return;

  const count = 14;
  const petals = [];
  for (let i = 0; i < count; i++) {
    const petal = document.createElement("div");
    petal.className = "petal-fall";
    const size = Math.random() * 6 + 6; // 6–12 px
    petal.style.width = size + "px";
    petal.style.height = size + "px";
    petal.style.left = Math.random() * 100 + "%";
    petal.style.top = "0";
    petal.style.setProperty("--petal-duration", (Math.random() * 2 + 2) + "s");
    petal.style.setProperty("--petal-drift", (Math.random() * 40 - 20) + "vw");
    petal.style.animationDelay = Math.random() * 1.5 + "s";
    container.appendChild(petal);
    petals.push(petal);
  }
  return petals;
}

function clearPetals() {
  const container = document.getElementById("openingPetals");
  if (container) container.innerHTML = "";
}

/* ------------------------------------------------------------------ */
/*  Ambient rose petal shower                                         */
/* ------------------------------------------------------------------ */
let showerInterval = null;

function spawnShowerPetal() {
  if (reducedMotion || !petalShower) return;
  const petal = document.createElement("div");
  petal.className = "petal";
  const size = Math.random() * 8 + 6; // 6–14 px
  petal.style.width = size + "px";
  petal.style.height = size + "px";
  petal.style.left = Math.random() * 100 + "%";
  petal.style.top = "-14vh";
  petal.style.setProperty("--petal-duration", (Math.random() * 3 + 4) + "s"); // 4–7 s
  petal.style.setProperty("--petal-drift", (Math.random() * 60 - 30) + "vw");
  petal.style.animationDelay = Math.random() * 2 + "s";
  petalShower.appendChild(petal);
  petal.addEventListener("animationend", () => petal.remove());
}

function startPetalShower() {
  if (reducedMotion) return;
  // Gentle initial burst so the effect is visible right away.
  for (let i = 0; i < 10; i++) spawnShowerPetal();
  // Continuous trickle — balanced so it never feels heavy.
  showerInterval = setInterval(spawnShowerPetal, 500);
}

function stopPetalShower() {
  if (showerInterval) {
    clearInterval(showerInterval);
    showerInterval = null;
  }
  if (petalShower) petalShower.innerHTML = "";
}

function endOpening() {
  // Fade the intro cover out, then remove it from the DOM so no
  // invisible overlay remains under the website.
  openingCover.classList.add("is-fading-out");
  clearPetals();

  const finish = () => {
    if (opening) opening.remove();
    document.body.style.overflow = "";
    openingCompleted = true;
    initGlobalInteractions();
  };

  // Wait for the fade transition, with a safe fallback timeout.
  const fallback = setTimeout(finish, 1000);
  openingCover.addEventListener(
    "transitionend",
    () => {
      clearTimeout(fallback);
      finish();
    },
    { once: true }
  );
}

function runOpeningSequence() {
  if (openingCompleted) return;
  openingCompleted = true;

  btnOpen.disabled = true;

  if (reducedMotion) {
    // Immediate open — no long animation.
    sealGlowOff();
    endOpening();
    return;
  }

  // 1. Seal glows briefly, then scales/fades away.
  sealGlowOn();
  setTimeout(() => {
    sealGlowOff();
    waxSeal.classList.add("is-fading");
  }, 500);

  // 2. Flap rotates open.
  setTimeout(() => {
    envelopeFlap.classList.add("is-opening");
    envelopeBase.classList.add("is-settled");
    spawnPetals();
  }, 900);

  // 3. Card rises (overlaps the flap opening).
  setTimeout(() => {
    invitationCard.classList.add("is-rising");
  }, 900);

  // 4. Card pauses, then the website fades in and the intro is removed.
  setTimeout(() => {
    endOpening();
  }, 2200);
}

function skipOpening() {
  if (openingCompleted) return;
  openingCompleted = true;
  sealGlowOff();
  clearPetals();
  endOpening();
}

/* ------------------------------------------------------------------ */
/*  Opening triggers                                                  */
/* ------------------------------------------------------------------ */
function bindOpeningTriggers() {
  const triggerOpen = (e) => {
    e.preventDefault();
    runOpeningSequence();
  };

  if (btnOpen) btnOpen.addEventListener("click", triggerOpen);
  if (skipIntro) skipIntro.addEventListener("click", (e) => {
    e.preventDefault();
    skipOpening();
  });
  if (envelope) envelope.addEventListener("click", triggerOpen);
  if (waxSeal) waxSeal.addEventListener("click", triggerOpen);

  // Keyboard access for the envelope.
  if (envelope) {
    envelope.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        runOpeningSequence();
      }
    });
  }
}

/* Auto-start the entrance appearance once the DOM is ready.
   The envelope and its contents fade/scale in via the scroll-reveal
   system (data-reveal). We also seal the glow on load.              */
document.addEventListener("DOMContentLoaded", () => {
  document.body.style.overflow = "hidden";
  sealGlowOn();
  bindOpeningTriggers();
});

/* ------------------------------------------------------------------ */
/*  Global interactions                                               */
/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/*  Our Story — render from wedding-data.js (Rita's real story)       */
/* ------------------------------------------------------------------ */
function initStory() {
  const chaptersContainer = document.getElementById("storyChapters");
  const qaContainer = document.getElementById("storyQa");

  if (!chaptersContainer || !qaContainer) return;

  const stages = (weddingData && weddingData.story && weddingData.story.stages) || [];

  // Render story chapters (alternating photo/text).
  stages.forEach((stage, index) => {
    const chapter = document.createElement("article");
    chapter.className = "story-chapter";
    chapter.setAttribute("data-reveal", "up");

    const hasImage = stage.image;

    chapter.innerHTML = `
      ${hasImage ? `<div class="chapter-image image-reveal" data-reveal="image"><img src="${stage.image}" alt="${stage.title}" loading="lazy" width="810" height="1080" /></div>` : ""}
      <div class="chapter-text">
        <div class="chapter-meta">
          <span class="chapter-year">${stage.year}</span>
        </div>
        <h3>${stage.title}</h3>
        <p>${stage.body}</p>
      </div>
      ${!hasImage ? `<div class="chapter-image image-reveal" data-reveal="image" style="visibility:hidden;height:0;"></div>` : ""}
    `;

    // Alternate visual order via CSS (nth-child). For the single-image
    // stages without a photo, keep text-first on all viewports.
    chaptersContainer.appendChild(chapter);
  });

  // Render Q&A expandable moments.
  const qa = (weddingData && weddingData.story && weddingData.story.qa) || [];
  qa.forEach((item) => {
    // Hide incomplete answers entirely — never show unfinished fragments.
    if (item.status === "awaiting" || item.answer === null) return;

    const qaItem = document.createElement("div");
    qaItem.className = "qa-item";

    qaItem.innerHTML = `
      <button class="qa-question" aria-expanded="false" aria-controls="qa-${qa.indexOf(item)}">
        <span class="qa-q">${item.question}</span>
        <span class="qa-toggle">&#9654;</span>
      </button>
      <div class="qa-answer" id="qa-${qa.indexOf(item)}">
        <p>${item.answer}</p>
        <span class="qa-source">Supplied by Rita</span>
      </div>
    `;

    const btn = qaItem.querySelector(".qa-question");
    const answer = qaItem.querySelector(".qa-answer");

    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      if (!expanded) {
        answer.classList.add("open");
        btn.querySelector(".qa-toggle").textContent = "&#9660;";
      } else {
        answer.classList.remove("open");
        btn.querySelector(".qa-toggle").textContent = "&#9654;";
      }
    });

    btn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        btn.click();
      }
    });

    qaContainer.appendChild(qaItem);
  });
}

async function initGlobalInteractions() {
  initSmoothScroll();
  initNav();
  initStory();
  initScrollAnimations(); // scroll reveals, stagger, image reveals, parallax
  initScrollProgress();
  initBackToTop();
  startPetalShower();
  await initMusic();
}

/* Smooth scroll for anchor links */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerOffset = 70;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
        closeMobileMenu();
      }
    });
  });
}

/* Navigation */
function initNav() {
  if (navMenuBtn && navMobile) {
    navMenuBtn.addEventListener("click", () => {
      const isOpen = navMobile.classList.toggle("open");
      navMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  window.addEventListener("scroll", () => {
    if (window.scrollY > 60) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  });

  // Highlight active section on scroll
  const sections = document.querySelectorAll("section[id]");
  const observerOpts = { threshold: 0.25, rootMargin: "-10% 0% -60% 0%" };
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => link.classList.remove("active"));
        const active = document.querySelector(
          `.nav-links a[href="#${entry.target.id}"]`
        );
        if (active) active.classList.add("active");
      }
    });
  }, observerOpts);
  sections.forEach((s) => sectionObserver.observe(s));
}

function closeMobileMenu() {
  if (navMobile) navMobile.classList.remove("open");
  if (navMenuBtn) navMenuBtn.setAttribute("aria-expanded", "false");
}

/* Scroll progress bar */
function initScrollProgress() {
  window.addEventListener("scroll", () => {
    const winScroll =
      document.body.scrollTop || document.documentElement.scrollTop;
    const height =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const scrolled = height ? (winScroll / height) * 100 : 0;
    scrollProgress.style.transform = `scaleX(${scrolled / 100})`;
  });
}

/* Back to top */
function initBackToTop() {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
      backToTop.classList.add("show");
    } else {
      backToTop.classList.remove("show");
    }
  });
  backToTop.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* Music control */
async function initMusic() {
  await ensureAudio();
  const avail = isAvailable();

  if (!avail) {
    // No soundtrack supplied — keep the control completely hidden.
    return;
  }

  musicControl.style.display = "flex";
  musicControl.classList.remove("inactive");
  musicBtn.disabled = false;

  audioSyncUI();

  // Resume playback only if it was playing earlier in this session. There is
  // no autoplay on the first load — browsers block it, and we respect that.
  const wasPlaying = sessionStorage.getItem("wedding-music-playing") === "true";
  if (wasPlaying) {
    audioPlay().catch(() => {
      // Autoplay still blocked; user can tap the control to start.
    });
  }

  musicBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    audioToggle();
    audioSyncUI();
    sessionStorage.setItem("wedding-music-playing", String(audioIsPlaying()));
  });
}

let musicPlaying = false;

function audioSyncUI() {
  musicPlaying = isPlaying();
  const icon = musicBtn.querySelector("svg");
  if (musicPlaying) {
    musicBtn.classList.remove("muted");
    musicLabel.textContent = "Playing";
    icon.innerHTML =
      '<path d="M5 5v14l11-7z" fill="currentColor" stroke="none"/><path d="M19 5v14l11-7z" fill="currentColor" stroke="none"/>';
  } else {
    musicBtn.classList.add("muted");
    musicLabel.textContent = "Paused";
    icon.innerHTML =
      '<polygon points="5,3 19,12 5,21" fill="currentColor" stroke="none"/>';
  }
}
