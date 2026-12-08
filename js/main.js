/**
 * main.js — RITA & ISAAC — THE ART OF FOREVER
 * Opening envelope sequence + global interactions (nav, scroll, music, back-to-top)
 */

import {
  ensureAudio,
  isAvailable,
  isPlaying,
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
const btnOpen = document.getElementById("btnOpen");
const skipIntro = document.getElementById("skipIntro");
const waxSeal = document.getElementById("waxSeal");
const envelopeFlap = document.getElementById("envelopeFlap");
const envelopeBase = document.getElementById("envelopeBase");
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
/*  Opening sequence                                                  */
/* ------------------------------------------------------------------ */
function sealGlowOn() {
  waxSeal.classList.add("glowing");
}

function sealGlowOff() {
  waxSeal.classList.remove("glowing");
}

function startOpeningSequence() {
  btnOpen.disabled = true;
  btnOpen.style.opacity = "0.6";

  // 1. seal glows
  sealGlowOn();

  // 2. seal fades / moves away (~400ms)
  setTimeout(() => {
    waxSeal.classList.add("fade-out");
  }, 400);

  // 3. envelope flap opens (~900ms)
  setTimeout(() => {
    envelopeFlap.classList.add("opening");
  }, 900);

  // 4. card rises (~900ms, overlaps flap)
  setTimeout(() => {
    invitationCard.classList.add("rising");
    envelopeBase.classList.add("base-settle");
  }, 900);

  // 5. transition to hero (~800ms after card rises)
  setTimeout(() => {
    finishOpening();
  }, 1900);
}

function finishOpening() {
  opening.style.opacity = "0";
  opening.style.visibility = "hidden";
  opening.style.transition = "opacity 800ms ease, visibility 800ms ease";

  setTimeout(() => {
    opening.remove();
    document.body.style.overflow = "";
    initGlobalInteractions();
  }, 800);
}

function skipOpening() {
  opening.style.opacity = "0";
  opening.style.visibility = "hidden";
  setTimeout(() => {
    opening.remove();
    document.body.style.overflow = "";
    initGlobalInteractions();
  }, 400);
}

if (btnOpen) {
  btnOpen.addEventListener("click", (e) => {
    e.preventDefault();
    startOpeningSequence();
  });
}

/* Replace no-js with js once the script runs so reveal content stays
   visible even if JS fails to load entirely. */
const htmlRoot = document.documentElement;
if (htmlRoot.classList.contains("no-js")) {
  htmlRoot.classList.replace("no-js", "js");
} else {
  htmlRoot.classList.add("js");
}

if (skipIntro) {
  skipIntro.addEventListener("click", (e) => {
    e.preventDefault();
    skipOpening();
  });
}

/* Auto-start opening once DOM is ready */
document.addEventListener("DOMContentLoaded", () => {
  document.body.style.overflow = "hidden";
  sealGlowOn();
});

/* ------------------------------------------------------------------ */
/*  Global interactions                                               */
/* ------------------------------------------------------------------ */
async function initGlobalInteractions() {
  initSmoothScroll();
  initNav();
  initScrollReveals();
  initScrollProgress();
  initBackToTop();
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
      navMenuBtn.setAttribute("aria-expanded", isOpen);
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

/* Scroll-triggered reveals */
function initScrollReveals() {
  const reveals = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  reveals.forEach((r) => revealObserver.observe(r));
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
    // No soundtrack supplied — keep the control completely hidden (Phase 12).
    return;
  }

  musicControl.style.display = "flex";
  musicControl.classList.remove("inactive");
  musicBtn.disabled = false;

  audioSyncUI();

  musicBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    audioToggle();
    musicPlaying = isPlaying();
    audioSyncUI();
  });
}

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
