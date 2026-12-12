/**
 * memory.js — RITA & TOLU — THE ART OF FOREVER
 * Memory match game: find the matching pairs of Rita & Tolu.
 *
 * Three matching identities (six cards), each revealed with a visible icon:
 *   1. Heart
 *   2. Wedding rings
 *   3. Camera
 *
 * Every unmatched card shares the identical card-back design
 * (deep burgundy, champagne-gold R | T monogram, dusty-rose and
 * champagne-gold borders). Revealed faces always show visible content.
 * Icons are inline SVGs so no external icon library or image asset is
 * required and nothing can render blank.
 */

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
 /*  Configuration — three matching identities (inline SVG icons)      */
 /* ------------------------------------------------------------------ */
 // Icons use explicit fill/stroke colours drawn from the Rita & Tolu
 // palette so they are visible on the warm-ivory card face in any theme.
 const ICON_HEART =
   '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
   '<path fill="#B76E79" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41 0.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>' +
   '</svg>';

 const ICON_RINGS =
   '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
   '<circle fill="none" stroke="#D6B77A" stroke-width="3" cx="9" cy="12" r="4"/>' +
   '<circle fill="none" stroke="#D6B77A" stroke-width="3" cx="15" cy="12" r="4"/>' +
   '</svg>';

 const ICON_CAMERA =
   '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
   '<rect x="3" y="7" width="18" height="10" rx="2" fill="none" stroke="#321624" stroke-width="3"/>' +
   '<circle cx="12" cy="12" r="3" fill="#321624"/>' +
   '<rect x="8" y="3.5" width="8" height="3" rx="0.5" fill="#321624"/>' +
   '</svg>';

 const ICON_PAIRS = [
   { id: "heart", icon: ICON_HEART },
   { id: "rings", icon: ICON_RINGS },
   { id: "camera", icon: ICON_CAMERA }
 ];

 const PAIRS = 3; // three matching identities
 const TOTAL = PAIRS * 2; // six cards

 /* ------------------------------------------------------------------ */
 /*  State                                                             */
 /* ------------------------------------------------------------------ */
 // { id, icon, flipped, matched } — icon is an inline SVG string.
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
 function cardFaceIcon(card) {
   return `<div class="memory-card-icon">${card.icon}</div>`;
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

     wrapper.innerHTML = `
       <div class="memory-card-inner">
         <div class="memory-card-face memory-card-back"></div>
         <div class="memory-card-face memory-card-front">
           ${cardFaceIcon(card)}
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
   const pairs = [...ICON_PAIRS];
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
   if (status) {
     status.textContent =
       "You found every pair — just like Rita and Tolu. #RTLovestory2027";
   }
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
