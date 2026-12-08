/**
 * countdown.js — RITA & ISAAC — THE ART OF FOREVER
 * Timezone-aware countdown to Saturday, 23 January 2027, 1:00 PM Africa/Lagos.
 * Uses an explicit target timestamp (Lagos = UTC+1 year-round, no DST) so the
 * countdown never shifts with the visitor's device timezone.
 */

import { weddingStartUTC } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Target timestamp — derived from wedding-data.js (single source)   */
/* ------------------------------------------------------------------ */
// 2027-01-23 at 13:00 Africa/Lagos (= 12:00 UTC). Africa/Lagos observes
// WAT = UTC+1 year-round (no DST), so the timestamp is stable regardless
// of the visitor's device timezone. Derived from wedding-data.js so the
// countdown always stays in sync with the configured wedding date/time.
const TARGET_TIMESTAMP = weddingStartUTC.getTime();

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const units = {
  days: document.getElementById("cd-days"),
  hours: document.getElementById("cd-hours"),
  minutes: document.getElementById("cd-minutes"),
  seconds: document.getElementById("cd-seconds")
};
const countdownActive = document.getElementById("countdownActive");
const countdownDone = document.getElementById("countdownDone");

let intervalId = null;
let lastValues = { days: 0, hours: 0, minutes: 0, seconds: 0 };

/* ------------------------------------------------------------------ */
/*  Formatting                                                        */
/* ------------------------------------------------------------------ */
function pad(n) {
  return String(Math.max(0, n)).padStart(2, "0");
}

/* ------------------------------------------------------------------ */
/*  Render                                                            */
/* ------------------------------------------------------------------ */
function render(days, hours, minutes, seconds) {
  const next = { days, hours, minutes, seconds };
  const changed = {};

  Object.keys(next).forEach((key) => {
    if (next[key] !== lastValues[key]) {
      changed[key] = true;
      lastValues[key] = next[key];
    }
  });

  if (units.days) units.days.textContent = pad(days);
  if (units.hours) units.hours.textContent = pad(hours);
  if (units.minutes) units.minutes.textContent = pad(minutes);
  if (units.seconds) units.seconds.textContent = pad(seconds);

  // Animate changed numbers subtly
  Object.keys(changed).forEach((key) => {
    const el = units[key];
    if (el) el.classList.remove("number-flip");
    requestAnimationFrame(() => {
      if (el) el.classList.add("number-flip");
    });
  });
}

/* ------------------------------------------------------------------ */
/*  Core calculation                                                  */
/* ------------------------------------------------------------------ */
function update() {
  const now = Date.now();
  const diffMs = TARGET_TIMESTAMP - now;

  if (diffMs <= 0) {
    render(0, 0, 0, 0);
    finishCountdown();
    return;
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  render(days, hours, minutes, seconds);
}

function finishCountdown() {
  if (countdownActive) countdownActive.style.display = "none";
  if (countdownDone) countdownDone.style.display = "block";
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

/* ------------------------------------------------------------------ */
/*  Init                                                              */
/* ------------------------------------------------------------------ */
function initCountdown() {
  // Only run if all countdown elements exist on the page
  const allPresent = Object.values(units).every(Boolean) && countdownActive && countdownDone;
  if (!allPresent) return;

  update();
  intervalId = setInterval(update, 1000);
}

initCountdown();

/* Clean up interval on page unload */
window.addEventListener("beforeunload", () => {
  if (intervalId) clearInterval(intervalId);
});
