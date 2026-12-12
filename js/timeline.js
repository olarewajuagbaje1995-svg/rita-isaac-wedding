/**
 * timeline.js — RITA & TOLU — THE ART OF FOREVER
 * Love Story Timeline: arrange the couple's milestones in chronological order.
 *
 * Uses only confirmed facts:
 *   - 2019: Rita and Tolu became friends.
 *   - 2023: They started dating.
 *   - 23 January 2027: Their wedding.
 *
 * No additional dates or relationship events are invented.
 */

const list = document.getElementById("timeline-list");
const status = document.getElementById("timeline-status");
const checkBtn = document.getElementById("timeline-check");
const restartBtn = document.getElementById("timeline-restart");
const resultPanel = document.getElementById("timeline-result");
const resultTitle = document.getElementById("timeline-result-title");
const resultMessage = document.getElementById("timeline-result-message");

/* ------------------------------------------------------------------ */
/*  Configuration — confirmed facts only                              */
/* ------------------------------------------------------------------ */
const MILESTONES = [
  {
    id: "friends",
    year: "2019",
    title: "Became friends",
    text: "Rita and Tolu met in school and became friends."
  },
  {
    id: "dating",
    year: "2023",
    title: "Started dating",
    text: "They officially began dating in 2023."
  },
  {
    id: "wedding",
    year: "2027",
    title: "Wedding day",
    text: "Their wedding on Saturday, 23 January 2027."
  }
];

const CORRECT_ORDER = ["friends", "dating", "wedding"];

/* ------------------------------------------------------------------ */
/*  State                                                             */
/* ------------------------------------------------------------------ */
let order = []; // milestone ids in current displayed (player) order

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

function milestoneIndex(id) {
  return MILESTONES.findIndex((m) => m.id === id);
}

function milestoneTitle(id) {
  return MILESTONES[milestoneIndex(id)].title;
}

/* ------------------------------------------------------------------ */
/*  Render list                                                       */
/* ------------------------------------------------------------------ */
function renderList() {
  list.innerHTML = "";

  order.forEach((id, position) => {
    const milestone = MILESTONES[milestoneIndex(id)];
    const moveUp = position > 0;
    const moveDown = position < order.length - 1;

    const item = document.createElement("div");
    item.className = "timeline-item";
    item.setAttribute("role", "option");
    item.setAttribute("aria-label", `${milestone.year} — ${milestone.title}`);
    item.setAttribute("data-order", position + 1);
    item.tabIndex = 0;

    item.innerHTML = `
      <div class="timeline-item-content">
        <span class="timeline-year">${milestone.year}</span>
        <h4>${milestone.title}</h4>
        <p>${milestone.text}</p>
      </div>
      <div class="timeline-item-moves">
        ${moveUp
          ? `<button type="button" class="btn btn-sm" data-move="up" data-position="${position}">Move up</button>`
          : `<button type="button" class="btn btn-sm" disabled>Move up</button>`}
        ${moveDown
          ? `<button type="button" class="btn btn-sm" data-move="down" data-position="${position}">Move down</button>`
          : `<button type="button" class="btn btn-sm" disabled>Move down</button>`}
      </div>
    `;

    item.addEventListener("click", (event) => {
      const target = event.target.closest("[data-move]");
      if (!target) return;
      moveItem(Number(target.dataset.position), target.dataset.move);
    });

    list.appendChild(item);
  });
}

function moveItem(position, direction) {
  const newPosition = direction === "up" ? position - 1 : position + 1;
  const moved = order.splice(position, 1)[0];
  order.splice(newPosition, 0, moved);
  renderList();
}

/* ------------------------------------------------------------------ */
/*  Game logic                                                        */
/* ------------------------------------------------------------------ */
function checkAnswer() {
  const correct = JSON.stringify(order) === JSON.stringify(CORRECT_ORDER);

  resultPanel.hidden = false;

  if (correct) {
    resultTitle.textContent = "You got it in order!";
    resultMessage.textContent = "Rita and Tolu's story, just as it happened.";
  } else {
    resultTitle.textContent = "Not quite right.";
    const correctNames = CORRECT_ORDER.map(milestoneTitle);
    resultMessage.textContent = `The correct order is: ${correctNames.join(" → ")}.`;
  }

  if (status) status.textContent = correct ? "Well done!" : "Have another go.";
}

function restart() {
  order = shuffle([...CORRECT_ORDER]);
  // Ensure the shuffled order is not already correct.
  if (JSON.stringify(order) === JSON.stringify(CORRECT_ORDER)) {
    order = shuffle([...CORRECT_ORDER]);
  }
  resultPanel.hidden = true;
  if (status) status.textContent = "Arrange the milestones in order.";
  renderList();
}

/* ------------------------------------------------------------------ */
/*  Init                                                              */
/* ------------------------------------------------------------------ */
function initializeTimeline() {
  if (!list || list.dataset.initialized === "true") return;
  list.dataset.initialized = "true";

  order = shuffle([...CORRECT_ORDER]);
  if (JSON.stringify(order) === JSON.stringify(CORRECT_ORDER)) {
    order = shuffle([...CORRECT_ORDER]);
  }

  renderList();

  checkBtn.addEventListener("click", checkAnswer);
  restartBtn.addEventListener("click", restart);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeTimeline);
} else {
  initializeTimeline();
}
