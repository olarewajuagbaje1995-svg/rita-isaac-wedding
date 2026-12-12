/**
 * memory.js — RITA & TOLU — THE ART OF FOREVER
 * Memory match game: find the matching pairs of Rita & Tolu.
 *
 * Uses only the approved couple photographs. Each photograph forms one
 * matching pair. Cards flip on click/tap or Enter/Space. Two flipped cards
 * are compared: matches stay face-up, mismatches flip back after a short
 * delay. Moves, pairs found and a timer are tracked.
 */

import { weddingData } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const board = document.getElementById("memory-board");
const movesDisplay = document.getElementById("memory-moves");
const pairsDisplay = document.getElementById("memory-pairs");
const timeDisplay = document.getElementById("memory-time");
const status = document.getElementById("memory-status");
const shuffleBtn = document.getElementById("memory-shuffle");
const restartBtn = document.getElementById("memory-restart");
const playAgainBtn = document.getElementById("memory-play-again");
const completePanel = document.getElementById("memory-complete");

/* ------------------------------------------------------------------ */
/*  Configuration — approved couple photographs only                  */
/* ------------------------------------------------------------------ */
// Each photograph is used for exactly one matching pair.
const IMAGE_SRC = [
  weddingData.images.couplePortrait01 || "assets/images/couple-portrait-01.jpg",
  weddingData.images.couplePortrait02 || "assets/images/couple-portrait-02.jpg",
  weddingData.images.engagement01 || "assets/images/engagement-01.jpg",
  weddingData.images.hero || "assets/images/hero-couple.jpg"
];

const PAIRS = IMAGE_SRC.length; // 4 pairs
const TOTAL = PAIRS * 2;        // 8 cards

/* ------------------------------------------------------------------ */
/*  State                                                             */
/* ------------------------------------------------------------------ */
let cards = []; // { id, image, flipped, matched }
let moves = 0;
let pairsFound = 0;
let startedAt = null;
let timerInterval = null;
let completed = false;
let locked = false; // locks input while mismatched cards flip back
let firstCardId = null; // image id of the first flipped card

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateStats() {
  if (movesDisplay) movesDisplay.textContent = String(moves);
  if (pairsDisplay) pairsDisplay.textContent = `${pairsFound} / ${PAIRS}`;
}

function updateTimer() {
  if (!startedAt) {
    if (timeDisplay) timeDisplay.textContent = "00:00";
    return;
  }
  const seconds = Math.floor((Date.now() - startedAt) / 1000);
  if (timeDisplay) timeDisplay.textContent = formatTime(seconds);
}

function startTimer() {
  if (timerInterval) return;
  startedAt = Date.now();
  timerInterval = window.setInterval(updateTimer, 1000);
}

function stopTimer() {
  if (timerInterval) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
}

/* ------------------------------------------------------------------ */
/*  Render board                                                      */
/* ------------------------------------------------------------------ */
function renderBoard() {
  board.innerHTML = "";

  cards.forEach((card, index) => {
    const wrapper = document.createElement("button");
    wrapper.type = "button";
    wrapper.className = "memory-card";
    wrapper.dataset.index = index;
    wrapper.dataset.imageId = card.image;
    wrapper.setAttribute("role", "button");
    wrapper.setAttribute("aria-label", `Card ${index + 1}`);
    wrapper.tabIndex = card.matched ? -1 : 0;

    if (card.flipped || card.matched) {
      wrapper.classList.add("flipped");
    }
    if (card.matched) {
      wrapper.classList.add("matched");
    }

    wrapper.innerHTML = `
      <div class="memory-card-inner">
        <div class="memory-card-face memory-card-back"></div>
        <div class="memory-card-face memory-card-front">
          <img src="${card.image}" alt="Rita &amp; Tolu" loading="lazy" />
        </div>
      </div>
    `;

    wrapper.addEventListener("click", () => flipCard(index));
    wrapper.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        flipCard(index);
      }
    });

    board.appendChild(wrapper);
  });
}

/* ------------------------------------------------------------------ */
/*  Game logic                                                        */
/* ------------------------------------------------------------------ */
function initGame() {
  const pairs = IMAGE_SRC.map((image, index) => ({ id: index, image }));
  const deck = [...pairs, ...pairs];
  cards = shuffle(deck).map((card) => ({ ...card, flipped: false, matched: false }));

  moves = 0;
  pairsFound = 0;
  startedAt = null;
  completed = false;
  locked = false;
  firstCardId = null;

  stopTimer();
  updateStats();
  updateTimer();
  renderBoard();

  if (status) status.textContent = "Find all matching pairs.";
  if (completePanel) {
    completePanel.hidden = true;
    completePanel.classList.remove("is-visible");
  }
}

function flipCard(index) {
  if (completed || locked) return;
  const card = cards[index];
  if (card.matched || card.flipped) return;

  if (!startedAt) startTimer();

  card.flipped = true;
  renderBoard();

  if (!firstCardId) {
    // First card of the pair — remember its image id.
    firstCardId = card.id;
  } else {
    // Second card — compare image ids.
    moves += 1;
    updateStats();
    locked = true;

    if (card.id === firstCardId) {
      // Match — both cards of this image stay face-up.
      pairsFound += 1;
      cards.forEach((c) => {
        if (c.id === firstCardId && !c.matched) c.matched = true;
      });
      locked = false;
      firstCardId = null;

      if (pairsFound === PAIRS) {
        completed = true;
        stopTimer();
        finishGame();
      }
    } else {
      // Mismatch — flip both back after a short delay.
      window.setTimeout(() => {
        cards.forEach((c) => {
          if (c.id === firstCardId || c.id === card.id) c.flipped = false;
        });
        locked = false;
        firstCardId = null;
        renderBoard();
      }, 1000);
    }
  }
}

function finishGame() {
  if (completePanel) {
    completePanel.hidden = false;
    completePanel.classList.add("is-visible");
  }
  if (status) status.textContent = "You found every pair — just like Rita and Tolu.";
}

function resetGame() {
  initGame();
}

/* ------------------------------------------------------------------ */
/*  Init                                                              */
/* ------------------------------------------------------------------ */
function initializeMemoryGame() {
  if (!board || board.dataset.initialized === "true") return;
  board.dataset.initialized = "true";

  initGame();

  shuffleBtn.addEventListener("click", initGame);
  restartBtn.addEventListener("click", resetGame);
  playAgainBtn.addEventListener("click", resetGame);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeMemoryGame);
} else {
  initializeMemoryGame();
}
