/**
 * puzzle.js — RITA & TOLU — THE ART OF FOREVER
 * Playable sliding photo puzzle: 12 photograph tiles + 1 empty movement space
 * (13 playable positions). The photograph is divided into a 3 x 4 grid (12
 * tiles). The empty movement space sits centred beneath the board and is
 * connected to the centre tile of the bottom row. Only tiles adjacent to the
 * empty space can slide into it. Shuffling uses legal moves from a solved
 * state, so every generated puzzle is solvable. When solved, all 12
 * photograph tiles are visible with no blank space inside the photograph.
 */

import { weddingData } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const board = document.getElementById("photo-puzzle");
const gridContainer = document.getElementById("puzzle-grid");
const movementContainer = document.getElementById("puzzle-movement");
const movesDisplay = document.getElementById("puzzle-moves");
const timeDisplay = document.getElementById("puzzle-time");
const status = document.getElementById("puzzle-status");
const restartButton = document.getElementById("puzzle-restart");
const playAgainButton = document.getElementById("puzzle-play-again");
const completePanel = document.getElementById("puzzle-complete");

/* ------------------------------------------------------------------ */
/*  Configuration                                                     */
/* ------------------------------------------------------------------ */
// 3 columns x 4 rows = 12 photograph tiles, plus 1 empty movement space
// centred beneath the board = 13 playable positions.
const ROWS = 4;
const COLS = 3;
const GRID = ROWS * COLS;        // 12 photograph positions
const EMPTY = GRID;              // index 12 — empty movement space (below board)
const TOTAL = GRID + 1;          // 13

const IMAGE =
  (weddingData && weddingData.images && weddingData.images.couplePortrait01) ||
  "assets/images/couple-portrait-01.jpg";

/* ------------------------------------------------------------------ */
/*  Movement graph                                                    */
/* ------------------------------------------------------------------ */
// Orthogonal adjacency within the 3 x 4 grid (no wrapping), plus position
// 12 (below the board) connected to position 10 (centre of bottom row).
function buildAdjacency() {
  const adj = Array.from({ length: TOTAL }, () => []);
  const at = (r, c) => r * COLS + c;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = at(r, c);
      if (r > 0) adj[i].push(at(r - 1, c));
      if (r < ROWS - 1) adj[i].push(at(r + 1, c));
      if (c > 0) adj[i].push(at(r, c - 1));
      if (c < COLS - 1) adj[i].push(at(r, c + 1));
    }
  }
  adj[12].push(10);
  adj[10].push(12);
  return adj;
}
const ADJ = buildAdjacency();

// Logical (row, column) for each position. Position 12 is row 4, col 1
// (centred beneath the 3-column board).
function positionRC(index) {
  if (index === EMPTY) return { row: ROWS, col: 1 };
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
function shuffleBoard() {
  const shuffled = Array.from({ length: TOTAL }, (_, index) => index);
  let emptyIndex = EMPTY;
  let previousEmpty = -1;
  for (let i = 0; i < 200; i++) {
    let choices = ADJ[emptyIndex].slice();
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
  gridContainer.innerHTML = "";
  movementContainer.innerHTML = "";

  // Grid positions 0-11 — every cell gets a button (image or empty).
  for (let i = 0; i < GRID; i++) {
    const tileValue = tiles[i];
    const isEmpty = tileValue === EMPTY;
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "puzzle-tile";
    tile.dataset.position = i;
    if (isEmpty) {
      styleEmptyTile(tile);
    } else {
      styleImageTile(tile, tileValue);
    }
    gridContainer.appendChild(tile);
  }

  // Position 12 — the movable empty space, centred beneath the board and
  // connected to position 10 (centre of the bottom row). It renders as an
  // image tile when it holds one (during play) and as the empty space only
  // when it is the empty position — exactly one position is empty at all times.
  const tileValue = tiles[EMPTY];
  const isEmpty = tileValue === EMPTY;
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = `puzzle-tile puzzle-movement${isEmpty ? " puzzle-empty" : ""}`;
  tile.dataset.position = EMPTY;
  if (isEmpty) {
    styleEmptyTile(tile);
  } else {
    styleImageTile(tile, tileValue);
  }
  movementContainer.appendChild(tile);
}

/* ------------------------------------------------------------------ */
/*  Move logic                                                        */
/* ------------------------------------------------------------------ */
function moveTile(position) {
  if (completed || animating) return;

  const emptyIndex = getEmptyIndex();
  if (!ADJ[emptyIndex].includes(position)) {
    if (status) status.textContent = "Tap a tile beside the empty space to slide it.";
    return; // invalid move — no counter change
  }

  if (!startedAt) startTimer();

  const movingTile = board.querySelector(`[data-position="${position}"]`);
  const emptyTile = board.querySelector(`[data-position="${emptyIndex}"]`);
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
  const er = positionRC(emptyIndex);
  const targetRow = er.row + dir.dr;
  const targetCol = er.col + dir.dc;

  const candidate = ADJ[emptyIndex].find((n) => {
    const nr = positionRC(n);
    return nr.row === targetRow && nr.col === targetCol;
  });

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

  // Event delegation on the grid and movement space.
  gridContainer.addEventListener("click", (event) => {
    const tile = event.target.closest(".puzzle-tile");
    if (!tile || completed) return;
    const position = Number(tile.dataset.position);
    if (Number.isNaN(position)) return;
    moveTile(position);
  });
  movementContainer.addEventListener("click", (event) => {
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
