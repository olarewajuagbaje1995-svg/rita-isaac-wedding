/**
 * puzzle.js — RITA & TOLU — THE ART OF FOREVER
 * Playable sliding photo puzzle: 12 photograph tiles in the original 3 x 4
 * board, plus 1 empty movement space (13 positions total) positioned at the
 * right-hand side of the board, vertically centred between the second and
 * third rows. The empty space is a genuine movable slot: it starts at the
 * side, changes location as tiles slide into it, and can move through the
 * connected layout back to the side or anywhere on the board.
 *
 * The photograph is divided into exactly 12 sections (3 x 4). Shuffling uses
 * only legal moves from the solved state, so every generated puzzle is
 * solvable. When solved, the empty slot is hidden and the complete 3 x 4
 * photograph shows.
 */

import { weddingData } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const board = document.getElementById("photo-puzzle");
const blockContainer = document.getElementById("puzzle-block");
const emptySlot = document.getElementById("puzzle-empty-slot");
const movesDisplay = document.getElementById("puzzle-moves");
const timeDisplay = document.getElementById("puzzle-time");
const status = document.getElementById("puzzle-status");
const restartButton = document.getElementById("puzzle-restart");
const playAgainButton = document.getElementById("puzzle-play-again");
const completePanel = document.getElementById("puzzle-complete");

/* ------------------------------------------------------------------ */
/*  Configuration                                                     */
/* ------------------------------------------------------------------ */
// 3 columns x 4 rows = 12 photograph slots in the board; the 13th position
// is the empty movement slot at the right-hand side of the board.
const ROWS = 4;
const COLS = 3;
const GRID = ROWS * COLS;      // 12 photograph positions
const EMPTY = GRID;            // index 12 — empty movement slot (at the side)
const TOTAL = GRID + 1;        // 13 positions

const IMAGE =
  (weddingData && weddingData.images && weddingData.images.couplePortrait01) ||
  "assets/images/couple-portrait-01.jpg";

/* ------------------------------------------------------------------ */
/*  Movement graph                                                    */
/* ------------------------------------------------------------------ */
// Orthogonal adjacency inside the 3 x 4 board (no wrapping). The side slot
// (index 12) sits at the right of the board, vertically centred between the
// second and third rows, so it neighbours the right-edge tiles of those two
// rows (indices 5 and 8). Tiles 5 and 8 in turn neighbour the side slot.
function buildAdjacency() {
  const adj = Array.from({ length: TOTAL }, () => []);
  const at = (row, col) => row * COLS + col;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = at(r, c);
      if (r > 0) adj[i].push(at(r - 1, c));          // up
      if (r < ROWS - 1) adj[i].push(at(r + 1, c));   // down
      if (c > 0) adj[i].push(at(r, c - 1));          // left
      if (c < COLS - 1) adj[i].push(at(r, c + 1));   // right
    }
  }
  adj[12].push(5, 8); // side slot <-> right-edge tiles of rows 1 and 2
  adj[5].push(12);
  adj[8].push(12);
  return adj;
}

const ADJ = buildAdjacency();

function positionRC(index) {
  return { row: Math.floor(index / COLS), col: index % COLS };
}

/* ------------------------------------------------------------------ */
/*  State                                                             */
/* ------------------------------------------------------------------ */
let tiles = [];
let moves = 0;
let startedAt = null;
let timerInterval = null;
let completed = false;
let animating = false;

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
function isSolved() {
  return tiles.every((value, index) => value === index);
}

function getEmptyIndex() {
  return tiles.indexOf(EMPTY);
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateStats() {
  if (movesDisplay) movesDisplay.textContent = String(moves);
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
/*  Solvable shuffle                                                  */
/* ------------------------------------------------------------------ */
// Walk the empty slot through legal moves from the solved state. Every
// resulting arrangement is reachable, hence solvable. The walk ends with the
// empty slot back at the side of the board (position 12).
function shuffleBoard() {
  const shuffled = Array.from({ length: TOTAL }, (_, index) => index);
  let emptyIndex = EMPTY;
  let previousEmpty = -1;

  for (let i = 0; i < 300; i++) {
    let choices = ADJ[emptyIndex].slice();
    const filtered = choices.filter((index) => index !== previousEmpty);
    if (filtered.length) choices = filtered;
    const selected = choices[Math.floor(Math.random() * choices.length)];
    [shuffled[emptyIndex], shuffled[selected]] = [shuffled[selected], shuffled[emptyIndex]];
    previousEmpty = emptyIndex;
    emptyIndex = selected;
  }

  // Return the empty slot to the side of the board using only legal moves,
  // keeping the arrangement solvable.
  while (emptyIndex !== EMPTY) {
    const choices = ADJ[emptyIndex].slice();
    const selected = choices[Math.floor(Math.random() * choices.length)];
    [shuffled[emptyIndex], shuffled[selected]] = [shuffled[selected], shuffled[emptyIndex]];
    emptyIndex = selected;
  }

  // Never start on an already-solved board.
  if (shuffled.every((value, index) => value === index)) {
    return shuffleBoard();
  }
  return shuffled;
}

/* ------------------------------------------------------------------ */
/*  Tile image helpers                                                */
/* ------------------------------------------------------------------ */
function styleImageTile(tile, tileValue) {
  const pieceRow = Math.floor(tileValue / COLS);
  const pieceCol = tileValue % COLS;
  tile.style.backgroundImage = `url("${IMAGE}")`;
  tile.style.backgroundSize = `${COLS * 100}% ${ROWS * 100}%`;
  tile.style.backgroundPosition = `${(pieceCol / (COLS - 1)) * 100}% ${(pieceRow / (ROWS - 1)) * 100}%`;
  tile.style.backgroundRepeat = "no-repeat";
  tile.setAttribute("aria-label", `Move image piece ${tileValue + 1}`);
}

function styleEmptyTile(tile) {
  tile.classList.add("puzzle-empty");
  tile.disabled = true;
  tile.tabIndex = -1;
  tile.setAttribute("aria-hidden", "true");
  tile.setAttribute("aria-label", "Empty movement space");
}

/* ------------------------------------------------------------------ */
/*  Render board                                                      */
/* ------------------------------------------------------------------ */
function renderBoard() {
  blockContainer.innerHTML = "";

  for (let i = 0; i < GRID; i++) {
    const tileValue = tiles[i];
    const isEmpty = tileValue === EMPTY;
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = `puzzle-tile${isEmpty ? " puzzle-empty" : ""}`;
    tile.dataset.position = i;
    tile.tabIndex = isEmpty ? -1 : 0;
    if (isEmpty) {
      styleEmptyTile(tile);
    } else {
      tile.disabled = false;
      styleImageTile(tile, tileValue);
    }
    blockContainer.appendChild(tile);
  }

  // The 13th position: the empty movement slot at the side of the board.
  const sideValue = tiles[EMPTY];
  const sideIsEmpty = sideValue === EMPTY;
  emptySlot.className = `puzzle-tile${sideIsEmpty ? " puzzle-empty" : ""}`;
  emptySlot.dataset.position = EMPTY;
  emptySlot.tabIndex = -1;
  if (sideIsEmpty) {
    emptySlot.setAttribute("aria-hidden", "true");
    styleEmptyTile(emptySlot);
    emptySlot.setAttribute("aria-label", "Empty movement space");
  } else {
    emptySlot.disabled = false;
    emptySlot.removeAttribute("aria-hidden");
    emptySlot.setAttribute("aria-label", `Move image piece ${sideValue + 1}`);
    styleImageTile(emptySlot, sideValue);
  }
}

/* ------------------------------------------------------------------ */
/*  Move logic                                                        */
/* ------------------------------------------------------------------ */
function slotElement(position) {
  return position === EMPTY ? emptySlot : blockContainer.querySelector(`[data-position="${position}"]`);
}

function moveTile(position) {
  if (completed || animating) return;

  const emptyIndex = getEmptyIndex();
  if (!ADJ[emptyIndex].includes(position)) {
    if (status) status.textContent = "Tap a tile beside the empty space to slide it.";
    return; // invalid move — no counter change
  }

  if (!startedAt) startTimer();

  const movingTile = slotElement(position);
  const emptyTile = slotElement(emptyIndex);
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

  board.classList.add("is-solved"); // hides the side slot — complete photograph shows

  if (completePanel) {
    completePanel.hidden = false;
    completePanel.classList.add("is-visible");
  }

  if (status) status.textContent = "Congratulations! You put the picture back together.";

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
  board.classList.remove("is-solved");

  if (completePanel) {
    completePanel.hidden = true;
    completePanel.classList.remove("is-visible");
  }

  tiles = shuffleBoard();
  updateStats();
  updateTimer();
  renderBoard();

  if (status) status.textContent = "The empty space is the movement space — tap a tile beside it to slide it.";
}

/* ------------------------------------------------------------------ */
/*  Keyboard navigation                                               */
/* ------------------------------------------------------------------ */
function handleBoardKeydown(event) {
  if (completed) return;

  const directionMap = {
    ArrowUp: { dr: -1, dc: 0 },
    ArrowDown: { dr: 1, dc: 0 },
    ArrowLeft: { dr: 0, dc: -1 },
    ArrowRight: { dr: 0, dc: 1 }
  };

  const dir = directionMap[event.key];
  if (!dir) return;

  const emptyIndex = getEmptyIndex();
  let candidate;

  if (emptyIndex === EMPTY) {
    // The side slot neighbours the right-edge tiles of rows 1 and 2.
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") candidate = 5;
    else if (event.key === "ArrowDown") candidate = 8;
  } else if (emptyIndex === 5 || emptyIndex === 8) {
    if (event.key === "ArrowRight") candidate = EMPTY;
  } else {
    const er = positionRC(emptyIndex);
    const targetRow = er.row + dir.dr;
    const targetCol = er.col + dir.dc;
    candidate = ADJ[emptyIndex].find((n) => {
      const nr = positionRC(n);
      return nr.row === targetRow && nr.col === targetCol;
    });
  }

  if (candidate === undefined) return;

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

  // Single event delegation on the board — no duplicate listeners.
  board.addEventListener("click", (event) => {
    const tile = event.target.closest(".puzzle-tile");
    if (!tile || completed) return;
    const position = Number(tile.dataset.position);
    if (Number.isNaN(position)) return;
    moveTile(position);
  });

  board.addEventListener("keydown", handleBoardKeydown);

  restartButton.addEventListener("click", resetGame);
  playAgainButton.addEventListener("click", resetGame);

  if (status) status.textContent = "The empty space is the movement space — tap a tile beside it to slide it.";
}

// Run after the DOM is ready.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializePhotoPuzzle);
} else {
  initializePhotoPuzzle();
}
