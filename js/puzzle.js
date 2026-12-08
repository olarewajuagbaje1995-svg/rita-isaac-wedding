/**
 * puzzle.js — RITA & ISAAC — THE ART OF FOREVER
 * Playable 3x3 sliding photo puzzle.
 *
 * Starts from the solved state and performs random legal moves, guaranteeing
 * a solvable configuration. One tile is empty; tap/click a tile adjacent to
 * the empty space to slide it.
 */

import { weddingData } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const board = document.getElementById("puzzleBoard");
const moveCounter = document.getElementById("puzzleMoves");
const resetBtn = document.getElementById("puzzleReset");
const completeModal = document.getElementById("puzzleComplete");

let tiles = [];        // array of tile DOM elements
let state = [];        // permutation of [0..8], 8 = empty
let moves = 0;
let puzzleImage = "";
let focusedIndex = null; // index of the currently focused tile (keyboard navigation)

/* Solved state: [0,1,2,3,4,5,6,7,8], empty (8) at bottom-right */
const SOLVED = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/* Adjacency map: index -> indices reachable by a slide (4-neighbour grid) */
const ADJACENCY = {
  0: [1, 3],
  1: [0, 2, 4],
  2: [1, 5],
  3: [0, 4, 6],
  4: [1, 3, 5, 7],
  5: [2, 4, 8],
  6: [3, 7],
  7: [4, 6, 8],
  8: [5, 7]
};

/* ------------------------------------------------------------------ */
/*  Image selection                                                   */
/* ------------------------------------------------------------------ */
function selectPuzzleImage() {
  // Prefer hero image; fall back gracefully
  puzzleImage =
    (weddingData && weddingData.images && weddingData.images.hero) ||
    "assets/images/hero-couple.jpg";
}

/* ------------------------------------------------------------------ */
/*  Build board                                                       */
/* ------------------------------------------------------------------ */
function buildBoard() {
  if (!board) return;
  board.innerHTML = "";
  tiles = [];

  for (let i = 0; i < 9; i++) {
    const tile = document.createElement("div");
    tile.className = "puzzle-tile";
    tile.dataset.index = i;
    tile.dataset.home = i; // original position in the source image
    tile.tabIndex = i === 8 ? -1 : 0; // empty tile is not directly focusable

    if (i === 8) {
      tile.classList.add("empty");
      tile.style.backgroundImage = "none";
    } else {
      // Each tile shows its corresponding 3x3 portion of the source image
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = -(col * (100 / 3));
      const y = -(row * (100 / 3));
      tile.style.backgroundImage = `url("${puzzleImage}")`;
      tile.style.backgroundSize = "300% 300%";
      tile.style.backgroundPosition = `${x}% ${y}%`;
      tile.style.backgroundRepeat = "no-repeat";
    }

    tile.addEventListener("click", () => attemptMove(i));
    tile.addEventListener("touchstart", (e) => {
      e.preventDefault();
      attemptMove(i);
    });

    board.appendChild(tile);
    tiles.push(tile);
  }
}

/* ------------------------------------------------------------------ */
/*  Solvable shuffle                                                  */
/* ------------------------------------------------------------------ */
function getEmptyIndex() {
  return state.indexOf(8);
}

function randomLegalMoves(count = 60) {
  let empty = getEmptyIndex();
  for (let i = 0; i < count; i++) {
    const neighbours = ADJACENCY[empty];
    const target = neighbours[Math.floor(Math.random() * neighbours.length)];
    swap(empty, target);
    empty = target;
  }
}

function swap(a, b) {
  [state[a], state[b]] = [state[b], state[a]];
  renderTiles();
}

function shuffle() {
  state = SOLVED.slice();
  randomLegalMoves(80);
  moves = 0;
  updateMoves();
  renderTiles();
  if (completeModal) completeModal.classList.remove("show");
}

/* ------------------------------------------------------------------ */
/*  Render tiles into DOM positions according to state                */
/* ------------------------------------------------------------------ */
function renderTiles() {
  state.forEach((value, pos) => {
    const tile = tiles[pos];
    tile.dataset.index = pos;
    tile.dataset.home = value;
    tile.classList.remove("completed", "moving");

    if (value === 8) {
      tile.classList.add("empty");
      tile.style.backgroundImage = "none";
    } else {
      tile.classList.remove("empty");
      const col = value % 3;
      const row = Math.floor(value / 3);
      const x = -(col * (100 / 3));
      const y = -(row * (100 / 3));
      tile.style.backgroundImage = `url("${puzzleImage}")`;
      tile.style.backgroundSize = "300% 300%";
      tile.style.backgroundPosition = `${x}% ${y}%`;
      tile.style.backgroundRepeat = "no-repeat";
    }
  });
}

/* ------------------------------------------------------------------ */
/*  Move logic                                                        */
/* ------------------------------------------------------------------ */
function attemptMove(pos) {
  if (board.classList.contains("lock")) return;
  const empty = getEmptyIndex();
  const neighbours = ADJACENCY[empty];

  if (!neighbours.includes(pos)) return; // not adjacent — cannot slide

  // Animate slide: move tile from pos into empty
  const tile = tiles[pos];
  tile.classList.add("moving");

  // Compute pixel translation from current pos to empty slot
  const fromCol = pos % 3;
  const fromRow = Math.floor(pos / 3);
  const toCol = empty % 3;
  const toRow = Math.floor(empty / 3);
  const dx = (toCol - fromCol) * (100 / 3);
  const dy = (toRow - fromRow) * (100 / 3);

  // Use CSS custom properties for the animation
  tile.style.setProperty("--tile-from", `translate(${dx}%, ${dy}%)`);
  tile.style.setProperty("--tile-to", "translate(0, 0)");

  // Swap state after animation starts
  requestAnimationFrame(() => {
    swap(pos, empty);
  });

  moves++;
  updateMoves();

  // Release moving class after animation
  setTimeout(() => {
    tile.classList.remove("moving");
    checkCompletion();
  }, 360);
}

function updateMoves() {
  if (moveCounter) moveCounter.textContent = moves;
}

/* ------------------------------------------------------------------ */
/*  Keyboard navigation (roving tabindex)                             */
/* ------------------------------------------------------------------ */
// Arrow keys move focus between tiles; Enter/Slide on a focused tile
// adjacent to the empty space slides it into place.
function setFocus(index) {
  if (focusedIndex !== null && tiles[focusedIndex]) {
    tiles[focusedIndex].tabIndex = -1;
  }
  focusedIndex = index;
  if (tiles[focusedIndex]) {
    tiles[focusedIndex].tabIndex = 0;
    tiles[focusedIndex].focus();
  }
}

function handleBoardKeydown(e) {
  if (focusedIndex === null) {
    // Focus the first non-empty tile
    setFocus(0);
    return;
  }

  const empty = getEmptyIndex();
  let next = null;

  switch (e.key) {
    case "ArrowLeft":
      e.preventDefault();
      if (focusedIndex % 3 > 0) next = focusedIndex - 1;
      break;
    case "ArrowRight":
      e.preventDefault();
      if (focusedIndex % 3 < 2) next = focusedIndex + 1;
      break;
    case "ArrowUp":
      e.preventDefault();
      if (Math.floor(focusedIndex / 3) > 0) next = focusedIndex - 3;
      break;
    case "ArrowDown":
      e.preventDefault();
      if (Math.floor(focusedIndex / 3) < 2) next = focusedIndex + 3;
      break;
    case "Enter":
    case " ":
      e.preventDefault();
      attemptMove(focusedIndex);
      return;
  }

  if (next !== null && next !== empty) {
    setFocus(next);
  }
}

/* ------------------------------------------------------------------ */
/*  Completion detection                                              */
/* ------------------------------------------------------------------ */
function checkCompletion() {
  const solved = state.every((v, i) => v === SOLVED[i]);
  if (solved) {
    if (completeModal) completeModal.classList.add("show");
    if (board) board.classList.add("lock");
    // Clean up any interval handled elsewhere; none here.
  }
}

/* ------------------------------------------------------------------ */
/*  Controls                                                          */
/* ------------------------------------------------------------------ */
function initPuzzle() {
  if (!board || !resetBtn) return;

  selectPuzzleImage();
  buildBoard();
  shuffle();

  // Initialise roving focus on the first playable tile
  setFocus(0);

  board.addEventListener("keydown", handleBoardKeydown);

  resetBtn.addEventListener("click", (e) => {
    e.preventDefault();
    shuffle();
  });

  // Clicking a tile focuses it so keyboard navigation can continue from there
  tiles.forEach((tile, index) => {
    tile.addEventListener("click", () => setFocus(index));
  });

  // Close completion modal on click outside
  completeModal.addEventListener("click", (e) => {
    if (e.target === completeModal) {
      completeModal.classList.remove("show");
      board.classList.remove("lock");
      shuffle();
    }
  });
}

initPuzzle();
