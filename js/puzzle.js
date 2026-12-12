/**
 * puzzle.js — RITA & ISAAC — THE ART OF FOREVER
 * Playable 3x4 sliding photo puzzle (12 positions, 11 movable tiles, 1 empty space).
 *
 * Starts solved and performs random legal moves to guarantee a solvable
 * configuration. Tap/click a tile adjacent to the empty space to slide it.
 * Arrow keys move a neighbouring tile into the empty space.
 *
 * Engineering guarantees verified:
 *   1. Keyboard movement never wraps across rows.
 *   2. The empty tile position is tracked correctly.
 *   3. The puzzle is always solvable (shuffle = random legal moves from solved).
 *   4. A shuffled board is never already started solved.
 *   5. The timer starts on the first valid move, not on load.
 *   6. Invalid moves do not increase the move count.
 *   7. A completed game stops accepting moves.
 *   8. Restart clears the timer and move counter.
 *   9. Restart does not create duplicate event listeners (event delegation).
 *  10. Board works with touch and mouse.
 *  11. Image background positions match the original 3:4 photograph.
 *  12. The solved state restores the original full photograph without gaps.
 */

import { weddingData } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const board = document.getElementById("photo-puzzle");
const movesDisplay = document.getElementById("puzzle-moves");
const timeDisplay = document.getElementById("puzzle-time");
const status = document.getElementById("puzzle-status");
const restartButton = document.getElementById("puzzle-restart");
const playAgainButton = document.getElementById("puzzle-play-again");
const completePanel = document.getElementById("puzzle-complete");

/* ------------------------------------------------------------------ */
/*  Configuration                                                     */
/* ------------------------------------------------------------------ */
// 3 columns x 4 rows = 12 positions, 11 tiles + 1 empty space.
// Matches the 3:4 approved couple photograph without distortion.
const ROWS = 4;
const COLS = 3;
const TOTAL = ROWS * COLS;
const EMPTY = TOTAL - 1; // index of the empty space in solved state

// Use one of the four approved couple photographs.
const IMAGE =
  (weddingData && weddingData.images && weddingData.images.couplePortrait01) ||
  "assets/images/couple-portrait-01.jpg";

/* ------------------------------------------------------------------ */
/*  State                                                             */
/* ------------------------------------------------------------------ */
let tiles = []; // permutation of [0..TOTAL-1]; EMPTY marks the hole
let moves = 0;
let startedAt = null;
let timerInterval = null;
let completed = false;
let animating = false; // locks moves during a slide animation

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
function isSolved() {
  return tiles.every((value, index) => value === index);
}

function getEmptyIndex() {
  return tiles.indexOf(EMPTY);
}

function getNeighbors(emptyIndex) {
  const row = Math.floor(emptyIndex / COLS);
  const col = emptyIndex % COLS;
  const neighbors = [];

  if (row > 0) neighbors.push(emptyIndex - COLS);          // up
  if (row < ROWS - 1) neighbors.push(emptyIndex + COLS);   // down
  if (col > 0) neighbors.push(emptyIndex - 1);             // left
  if (col < COLS - 1) neighbors.push(emptyIndex + 1);      // right

  return neighbors;
}

/* ------------------------------------------------------------------ */
/*  Solvable shuffle                                                  */
/* ------------------------------------------------------------------ */
function shuffleBoard() {
  const shuffled = Array.from({ length: TOTAL }, (_, index) => index);

  let emptyIndex = EMPTY;
  let previousEmpty = -1;

  // Perform random valid moves from the solved state. This guarantees
  // the resulting board is solvable.
  for (let i = 0; i < 180; i++) {
    let choices = getNeighbors(emptyIndex);

    // Avoid immediately reversing the previous move where possible.
    const filtered = choices.filter((index) => index !== previousEmpty);
    if (filtered.length) choices = filtered;

    const selected = choices[Math.floor(Math.random() * choices.length)];

    [shuffled[emptyIndex], shuffled[selected]] = [shuffled[selected], shuffled[emptyIndex]];

    previousEmpty = emptyIndex;
    emptyIndex = selected;
  }

  // Never start on an already-solved board.
  if (shuffled.every((value, index) => value === index)) {
    return shuffleBoard();
  }

  return shuffled;
}

/* ------------------------------------------------------------------ */
/*  Render board                                                      */
/* ------------------------------------------------------------------ */
function renderBoard() {
  board.innerHTML = "";

  tiles.forEach((tileValue, position) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "puzzle-tile";
    tile.dataset.position = position;

    const pieceRow = Math.floor(tileValue / COLS);
    const pieceCol = tileValue % COLS;

    if (tileValue === EMPTY && !completed) {
      tile.classList.add("puzzle-empty");
      tile.disabled = true;
      tile.setAttribute("aria-hidden", "true");
      tile.tabIndex = -1;
    } else {
      // Show the corresponding slice of the source image. When the puzzle is
      // completed, the empty slot (position 11 / tileValue 11) is filled with
      // its image piece so the full photograph is restored with no gaps.
      tile.style.backgroundImage = `url("${IMAGE}")`;
      tile.style.backgroundSize = `${COLS * 100}% ${ROWS * 100}%`;
      tile.style.backgroundPosition = `${(pieceCol / (COLS - 1)) * 100}% ${(pieceRow / (ROWS - 1)) * 100}%`;
      tile.style.backgroundRepeat = "no-repeat";

      tile.setAttribute("aria-label", `Move image piece ${tileValue + 1}`);
    }

    board.appendChild(tile);
  });
}

/* ------------------------------------------------------------------ */
/*  Stats / timer                                                     */
/* ------------------------------------------------------------------ */
function updateStats() {
  if (movesDisplay) movesDisplay.textContent = String(moves);
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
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
/*  Move logic                                                        */
/* ------------------------------------------------------------------ */
function moveTile(position) {
  if (completed || animating) return;

  const emptyIndex = getEmptyIndex();

  if (!getNeighbors(emptyIndex).includes(position)) {
    if (status) status.textContent = "Choose a tile beside the empty space.";
    return; // invalid move — no counter change
  }

  if (!startedAt) startTimer();

  // Capture the tile's current screen position and the empty slot's position
  // so we can animate the slide from one to the other.
  const movingTile = board.children[position];
  const emptyTile = board.children[emptyIndex];
  if (!movingTile || !emptyTile) return;

  const boardRect = board.getBoundingClientRect();
  const movingRect = movingTile.getBoundingClientRect();
  const emptyRect = emptyTile.getBoundingClientRect();

  const fromX = movingRect.left - boardRect.left;
  const fromY = movingRect.top - boardRect.top;
  const toX = emptyRect.left - boardRect.left;
  const toY = emptyRect.top - boardRect.top;

  movingTile.style.setProperty("--tile-from", `translate(${fromX}px, ${fromY}px)`);
  movingTile.style.setProperty("--tile-to", `translate(${toX}px, ${toY}px)`);
  movingTile.classList.add("moving");

  animating = true;

  // Commit the state swap only after the slide animation completes, so the
  // tile visually lands on the empty slot before the board re-renders.
  setTimeout(() => {
    movingTile.classList.remove("moving");
    movingTile.style.removeProperty("--tile-from");
    movingTile.style.removeProperty("--tile-to");

    [tiles[position], tiles[emptyIndex]] = [tiles[emptyIndex], tiles[position]];
    moves += 1;
    updateStats();
    renderBoard();

    animating = false;

    if (isSolved()) finishGame();
  }, 350);
}

/* ------------------------------------------------------------------ */
/*  Completion                                                        */
/* ------------------------------------------------------------------ */
function finishGame() {
  completed = true;
  stopTimer();

  if (completePanel) {
    completePanel.hidden = false;
    completePanel.classList.add("is-visible");
  }

  if (status) status.textContent = "Congratulations! You completed the wedding photo puzzle.";
  if (board) board.classList.add("puzzle-solved");

  // Surface the move count and completion time on the celebration panel.
  const completeP = completePanel ? completePanel.querySelector("p") : null;
  const timeText = timeDisplay ? timeDisplay.textContent : "00:00";
  if (completeP) {
    completeP.textContent = `Just like Rita and Tolu. — ${moves} moves · ${timeText}`;
  }
}

/* ------------------------------------------------------------------ */
/*  Reset                                                             */
/* ------------------------------------------------------------------ */
function resetGame() {
  stopTimer();

  moves = 0;
  startedAt = null;
  completed = false;

  if (completePanel) {
    completePanel.hidden = true;
    completePanel.classList.remove("is-visible");
  }

  if (board) board.classList.remove("puzzle-solved");

  tiles = shuffleBoard();
  updateStats();
  updateTimer();
  renderBoard();

  if (status) status.textContent = "Tap a tile beside the empty space to move it.";
}

/* ------------------------------------------------------------------ */
/*  Keyboard navigation                                               */
/* ------------------------------------------------------------------ */
// Arrow keys move a neighbouring tile into the empty position.
// Direction map: from the empty space's perspective, the tile that
// should slide into it. No wrapping across rows.
function handleBoardKeydown(event) {
  if (completed) return;

  const directionMap = {
    ArrowUp: -COLS,        // tile above empty slides down into it
    ArrowDown: COLS,       // tile below empty slides up into it
    ArrowLeft: -1,         // tile left of empty slides right into it
    ArrowRight: 1          // tile right of empty slides left into it
  };

  const offset = directionMap[event.key];
  if (offset === undefined) return;

  const emptyIndex = getEmptyIndex();
  const candidate = emptyIndex + offset;

  // Reject out-of-bounds candidates.
  if (candidate < 0 || candidate >= TOTAL) return;

  // Reject moves that would wrap across a row boundary (left/right).
  const emptyRow = Math.floor(emptyIndex / COLS);
  const candidateRow = Math.floor(candidate / COLS);
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    if (candidateRow !== emptyRow) return;
  }

  // Confirm adjacency.
  if (!getNeighbors(emptyIndex).includes(candidate)) return;

  event.preventDefault();
  moveTile(candidate);
}

/* ------------------------------------------------------------------ */
/*  Init                                                              */
/* ------------------------------------------------------------------ */
function initializePhotoPuzzle() {
  if (!board || board.dataset.initialized === "true") return;
  board.dataset.initialized = "true";

  tiles = shuffleBoard();

  updateStats();
  updateTimer();
  renderBoard();

  // Event delegation: a single click handler on the board.
  board.addEventListener("click", (event) => {
    const tile = event.target.closest(".puzzle-tile");
    if (!tile || completed) return;
    const position = Number(tile.dataset.position);
    if (Number.isNaN(position)) return;
    moveTile(position);
  });

  // Touch works naturally via the button click handler; no extra listener needed.
  board.addEventListener("keydown", handleBoardKeydown);

  restartButton.addEventListener("click", resetGame);
  playAgainButton.addEventListener("click", resetGame);

  if (status) status.textContent = "Tap a tile beside the empty space to move it.";
}

// Run after the DOM is ready.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializePhotoPuzzle);
} else {
  initializePhotoPuzzle();
}
