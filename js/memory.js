/**
 * memory.js — RITA & TOLU — THE ART OF FOREVER
 * Memory match game: find the matching pairs of Rita & Tolu.
 *
 * Three matching identities (six cards):
 *   1. An approved photograph of Rita & Tolu.
 *   2. A different approved photograph of Rita & Tolu.
 *   3. A wedding-themed design displaying #RTLovestory2027.
 *
 * Every unmatched card shares the identical card-back design
 * (deep burgundy, champagne-gold R | T monogram, dusty-rose and
 * champagne-gold borders). Revealed faces always show visible content.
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
/*  Configuration — three matching identities                         */
/* ------------------------------------------------------------------ */
// Pair 1 & 2: approved couple photographs. Pair 3: hashtag design.
const PHOTO_PAIRS = [
  weddingData.images.couplePortrait01 || "assets/images/couple-portrait-01.jpg",
  weddingData.images.couplePortrait02 || "assets/images/couple-portrait-02.jpg"
];

const HASHTAG_ID = "hashtag";
const PAIRS = 3; // three matching identities
const TOTAL = PAIRS * 2; // six cards

/* ------------------------------------------------------------------ */
/*  State                                                             */
/* ------------------------------------------------------------------ */
// { id, image, flipped, matched } — image is a photo URL or "hashtag".
let cards = [];
let moves = 0;
let pairsFound = 0;
let startedAt = null;
let timerInterval = null;
let completed = false;
let locked = false; // locks input while mismatched cards flip back
let firstCardId = null; // identity of the first flipped card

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
/*  Card face markup                                                  */
/* ------------------------------------------------------------------ */
function cardFaceImage(card) {
  return `
    <img src="${card.image}" alt="Rita &amp; Tolu" loading="lazy" />
  `;
}

function cardFaceHashtag() {
  return `
    <div class="memory-card-hashtag">
      <span class="hashtag-mark">#</span>
      <span class="hashtag-text">RTLovestory2027</span>
    </div>
  `;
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
    wrapper.dataset.identity = card.id;
    wrapper.setAttribute("role", "button");
    wrapper.setAttribute("aria-label", `Card ${index + 1}`);
    wrapper.tabIndex = card.matched ? -1 : 0;

    if (card.flipped || card.matched) {
      wrapper.classList.add("flipped");
    }
    if (card.matched) {
      wrapper.classList.add("matched");
    }

    const face = card.image === HASHTAG_ID ? cardFaceHashtag() : cardFaceImage(card);

    wrapper.innerHTML = `
      <div class="memory-card-inner">
        <div class="memory-card-face memory-card-back"></div>
        <div class="memory-card-face memory-card-front">
          ${face}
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
  const pairs = [
    { id: 0, image: PHOTO_PAIRS[0] },
    { id: 1, image: PHOTO_PAIRS[1] },
    { id: 2, image: HASHTAG_ID }
  ];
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
    // First card of the pair — remember its identity.
    firstCardId = card.id;
  } else {
    // Second card — compare identities.
    moves += 1;
    updateStats();
    locked = true;

    if (card.id === firstCardId) {
      // Match — both cards of this identity stay face-up.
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
