/**
 * countdown.js — RITA & ISAAC — THE ART OF FOREVER
 * Timezone-aware countdown to Saturday, 23 January 2027, 11:00 AM Africa/Lagos.
 *
 * Uses WEDDING_CONFIG from wedding-data.js as the single source of truth:
 *   startUTC: 2027-01-23 10:00 UTC (= 11:00 Lagos, UTC+1, no DST)
 *   endUTC:   2027-01-23 23:00 UTC (end-of-day boundary for the after-wedding message;
 *             NOT an advertised reception time)
 *
 * Africa/Lagos observes WAT = UTC+1 year-round with no DST, so the target
 * instant never shifts with the visitor's device timezone.
 */

import { WEDDING_CONFIG } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const countdownElements = {
  days: document.getElementById("countdown-days"),
  hours: document.getElementById("countdown-hours"),
  minutes: document.getElementById("countdown-minutes"),
  seconds: document.getElementById("countdown-seconds"),
  message: document.getElementById("countdown-message")
};

let intervalId = null;
let initialized = false;

/* ------------------------------------------------------------------ */
/*  Formatting                                                        */
/* ------------------------------------------------------------------ */
function pad2(n) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function pad3(n) {
  return String(Math.max(0, n)).padStart(3, "0");
}

/* ------------------------------------------------------------------ */
/*  Set a single countdown value, restarting its transition           */
/* ------------------------------------------------------------------ */
function setCountdownValue(element, value) {
  if (!element) return;

  const nextValue = String(value);

  if (element.textContent === nextValue) return;

  element.textContent = nextValue;

  // Restart the visual transition without changing the value.
  element.classList.remove("number-changed");
  void element.offsetWidth; // force reflow
  element.classList.add("number-changed");
}

/* ------------------------------------------------------------------ */
/*  Core calculation                                                  */
/* ------------------------------------------------------------------ */
function updateWeddingCountdown() {
  const now = Date.now();
  const difference = WEDDING_CONFIG.startUTC - now;

  // Wedding has started or passed.
  if (difference <= 0) {
    [countdownElements.days, countdownElements.hours, countdownElements.minutes, countdownElements.seconds].forEach((element) => {
      if (element) element.textContent = "00";
    });

    if (now <= WEDDING_CONFIG.endUTC) {
      if (countdownElements.message) {
        countdownElements.message.textContent = "Today is the day. Let the celebration begin!";
      }
    } else {
      if (countdownElements.message) {
        countdownElements.message.textContent = "Thank you for celebrating Rita and Tolu's special day.";
      }
    }

    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    return;
  }

  const totalSeconds = Math.floor(difference / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  setCountdownValue(countdownElements.days, pad3(days));
  setCountdownValue(countdownElements.hours, pad2(hours));
  setCountdownValue(countdownElements.minutes, pad2(minutes));
  setCountdownValue(countdownElements.seconds, pad2(seconds));

  if (countdownElements.message) {
    countdownElements.message.textContent = "Every moment brings us closer to forever.";
  }
}

/* ------------------------------------------------------------------ */
/*  Init                                                              */
/* ------------------------------------------------------------------ */
function initializeCountdown() {
  // Only run once, and only if all countdown elements exist.
  if (initialized) return;
  const allPresent = Object.values(countdownElements)
    .slice(0, 4)
    .every(Boolean);
  if (!allPresent) return;

  initialized = true;

  updateWeddingCountdown();

  intervalId = window.setInterval(updateWeddingCountdown, 1000);

  // When the page returns from a background tab, refresh immediately so
  // the displayed value is correct without waiting for the next tick.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      updateWeddingCountdown();
    }
  });
}

// Run after the DOM is ready.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeCountdown);
} else {
  initializeCountdown();
}

/* Clean up the interval on page unload so no duplicate interval lingers. */
window.addEventListener("beforeunload", () => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
});
