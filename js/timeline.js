/**
 * timeline.js — RITA & TOLU — THE ART OF FOREVER
 * Love Story Timeline Challenge: four interactive stages using only confirmed
 * relationship facts:
 *   - 2019: Rita and Tolu became friends.
 *   - 2023: They started dating.
 *   - 27 February 2027: Their wedding.
 * No additional dates or relationship events are invented.
 */

const stageEl = document.getElementById("timeline-list");
const statusEl = document.getElementById("timeline-status");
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
    text: "Their wedding on Saturday, 27 February 2027."
  }
];

const CORRECT_ORDER = ["friends", "dating", "wedding"];
const YEARS = ["2019", "2023", "2027"];

/* ------------------------------------------------------------------ */
/*  State                                                             */
/* ------------------------------------------------------------------ */
let stage = 1;            // 1-4
let score = 0;
let answered = false;
let order = [];           // milestone ids (stages 1 & 4)
let selectedYear = null;  // stage 2
let selectedIndex = null; // stage 3
let completeOptions = []; // stage 3 — shuffled year options, maps index -> year
const stageScores = [0, 0, 0, 0];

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

function milestone(id) {
  return MILESTONES.find((m) => m.id === id);
}

function msTitle(id) {
  return milestone(id).title;
}

function updateProgress() {
  const bar = document.getElementById("timeline-progress");
  const label = document.getElementById("timeline-progress-text");
  const scoreEl = document.getElementById("timeline-score");
  if (bar) bar.style.width = `${((stage - 1) / 4) * 100}%`;
  if (label) label.textContent = String(stage);
  if (scoreEl) scoreEl.textContent = `Score: ${score}`;
}

function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function hideResult() {
  if (resultPanel) resultPanel.hidden = true;
}

/* ------------------------------------------------------------------ */
/*  Stage entry                                                       */
/* ------------------------------------------------------------------ */
function enterStage1() {
  order = shuffle([...CORRECT_ORDER]);
  if (JSON.stringify(order) === JSON.stringify(CORRECT_ORDER)) {
    order = shuffle([...CORRECT_ORDER]);
  }
  answered = false;
  renderStage();
}

function enterStage2() {
  answered = false;
  selectedYear = null;
  renderStage();
}

function enterStage3() {
  answered = false;
  selectedIndex = null;
  renderStage();
}

function enterStage4() {
  order = shuffle([...CORRECT_ORDER]);
  if (JSON.stringify(order) === JSON.stringify(CORRECT_ORDER)) {
    order = shuffle([...CORRECT_ORDER]);
  }
  answered = false;
  renderStage();
}

/* ------------------------------------------------------------------ */
/*  Render                                                            */
/* ------------------------------------------------------------------ */
function renderStage() {
  stageEl.innerHTML = "";
  hideResult();
  updateProgress();
  setStatus(`Stage ${stage} of 4`);

  const wrapper = document.createElement("div");
  wrapper.className = "timeline-stage-wrap";

  switch (stage) {
    case 1:
      buildOrderStage(wrapper);
      break;
    case 2:
      buildYearStage(wrapper);
      break;
    case 3:
      buildCompleteStage(wrapper);
      break;
    case 4:
      buildFinalStage(wrapper);
      break;
  }

  stageEl.appendChild(wrapper);
}

/* ---------- Stage 1: Order the milestones ---------- */
function buildOrderStage(wrapper) {
  const intro = document.createElement("p");
  intro.textContent = "Put our story milestones in chronological order.";
  wrapper.appendChild(intro);

  const list = document.createElement("div");
  list.className = "timeline-list";
  order.forEach((id, position) => {
    const m = milestone(id);
    const item = document.createElement("div");
    item.className = "timeline-item";
    item.innerHTML = `
      <div class="timeline-item-content">
        <span class="timeline-year">${m.year}</span>
        <h4>${m.title}</h4>
        <p>${m.text}</p>
      </div>
      <div class="timeline-item-moves">
        ${position > 0
          ? `<button type="button" class="btn btn-sm" data-move="up" data-position="${position}">Move up</button>`
          : `<button type="button" class="btn btn-sm" disabled>Move up</button>`}
        ${position < order.length - 1
          ? `<button type="button" class="btn btn-sm" data-move="down" data-position="${position}">Move down</button>`
          : `<button type="button" class="btn btn-sm" disabled>Move down</button>`}
      </div>
    `;
    item.querySelectorAll("[data-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        moveItem(Number(btn.dataset.position), btn.dataset.move);
        renderStage();
      });
    });
    list.appendChild(item);
  });
  wrapper.appendChild(list);

  if (!answered) {
    const check = document.createElement("button");
    check.type = "button";
    check.className = "btn btn-fill btn-sm";
    check.textContent = "Check Order";
    check.addEventListener("click", checkStage1);
    wrapper.appendChild(check);
  } else {
    const next = document.createElement("button");
    next.type = "button";
    next.className = "btn btn-fill btn-sm";
    next.textContent = "Next Stage";
    next.addEventListener("click", nextStage);
    wrapper.appendChild(next);
  }
}

function moveItem(position, direction) {
  const newPosition = direction === "up" ? position - 1 : position + 1;
  const moved = order.splice(position, 1)[0];
  order.splice(newPosition, 0, moved);
}

function checkStage1() {
  const correct = JSON.stringify(order) === JSON.stringify(CORRECT_ORDER);
  answered = true;
  stageScores[0] = correct ? 1 : 0;
  score = stageScores.reduce((a, b) => a + b, 0);

  hideResult();
  if (resultPanel) {
    resultPanel.hidden = false;
  }
  if (resultTitle) {
    resultTitle.textContent = correct
      ? "You got it in order!"
      : "Not quite right.";
  }
  if (resultMessage) {
    if (correct) {
      resultMessage.textContent = "Rita and Tolu's story, just as it happened.";
    } else {
      const names = CORRECT_ORDER.map(msTitle).join(" → ");
      resultMessage.textContent = `The correct order is: ${names}.`;
    }
  }
  setStatus(correct ? "Well done!" : "Have another go.");

  renderStage(); // show the Next button
}

/* ---------- Stage 2: Which Year Was It? ---------- */
function buildYearStage(wrapper) {
  // Pick one milestone and ask for its year.
  const milestoneId = shuffle([...CORRECT_ORDER])[0];
  const m = milestone(milestoneId);

  const intro = document.createElement("p");
  intro.textContent = `Which year was it — ${m.title}?`;
  wrapper.appendChild(intro);

  const question = document.createElement("p");
  question.className = "timeline-question";
  question.textContent = m.text;
  wrapper.appendChild(question);

  const options = document.createElement("div");
  options.className = "timeline-options";
  YEARS.slice().sort(() => Math.random() - 0.5).forEach((year) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `btn btn-outline timeline-choice${selectedYear === year ? " selected" : ""}`;
    btn.textContent = year;
    btn.addEventListener("click", () => {
      selectedYear = year;
      renderStage();
    });
    options.appendChild(btn);
  });
  wrapper.appendChild(options);

  if (!answered) {
    const check = document.createElement("button");
    check.type = "button";
    check.className = "btn btn-fill btn-sm";
    check.textContent = "Check Answer";
    check.disabled = selectedYear === null;
    check.addEventListener("click", () => checkStage2(m.year));
    wrapper.appendChild(check);
  } else {
    const next = document.createElement("button");
    next.type = "button";
    next.className = "btn btn-fill btn-sm";
    next.textContent = "Next Stage";
    next.addEventListener("click", nextStage);
    wrapper.appendChild(next);
  }
}

function checkStage2(correctYear) {
  const correct = selectedYear === correctYear;
  answered = true;
  stageScores[1] = correct ? 1 : 0;
  score = stageScores.reduce((a, b) => a + b, 0);

  hideResult();
  if (resultPanel) resultPanel.hidden = false;
  if (resultTitle) {
    resultTitle.textContent = correct ? "That's right!" : "Not quite.";
  }
  if (resultMessage) {
    if (correct) {
      resultMessage.textContent = `${correctYear} — well remembered.`;
    } else {
      resultMessage.textContent = `${selectedYear} is not correct. ${correctYear} is the right year.`;
    }
  }
  setStatus(correct ? "Well done!" : "Have another go.");
  renderStage();
}

/* ---------- Stage 3: Complete Our Story ---------- */
const COMPLETE_PROMPTS = [
  {
    text: "Rita and Tolu became friends in ____.",
    answer: "2019",
    detail: "They met in school and became friends in 2019."
  },
  {
    text: "They started dating in ____.",
    answer: "2023",
    detail: "They officially began dating in 2023."
  },
  {
    text: "Their wedding was on Saturday, 27 February ____.",
    answer: "2027",
    detail: "Their wedding on Saturday, 27 February 2027."
  }
];

function buildCompleteStage(wrapper) {
  const prompt = shuffle([...COMPLETE_PROMPTS])[0];

  const intro = document.createElement("p");
  intro.textContent = "Complete our story — fill in the missing year.";
  wrapper.appendChild(intro);

  const question = document.createElement("p");
  question.className = "timeline-question";
  question.textContent = prompt.text;
  wrapper.appendChild(question);

  const options = document.createElement("div");
  options.className = "timeline-options";
  completeOptions = YEARS.slice().sort(() => Math.random() - 0.5);
  completeOptions.forEach((year, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `btn btn-outline timeline-choice${selectedIndex === index ? " selected" : ""}`;
    btn.textContent = year;
    btn.addEventListener("click", () => {
      selectedIndex = index;
      renderStage();
    });
    options.appendChild(btn);
  });
  wrapper.appendChild(options);

  if (!answered) {
    const check = document.createElement("button");
    check.type = "button";
    check.className = "btn btn-fill btn-sm";
    check.disabled = selectedIndex === null;
    check.textContent = "Check Answer";
    check.addEventListener("click", () => checkStage3(prompt.answer, prompt.detail));
    wrapper.appendChild(check);
  } else {
    const next = document.createElement("button");
    next.type = "button";
    next.className = "btn btn-fill btn-sm";
    next.textContent = "Next Stage";
    next.addEventListener("click", nextStage);
    wrapper.appendChild(next);
  }
}

function checkStage3(correctAnswer, detail) {
  const chosen = completeOptions[selectedIndex];
  const correct = chosen === correctAnswer;
  answered = true;
  stageScores[2] = correct ? 1 : 0;
  score = stageScores.reduce((a, b) => a + b, 0);

  hideResult();
  if (resultPanel) resultPanel.hidden = false;
  if (resultTitle) {
    resultTitle.textContent = correct ? "That's right!" : "Not quite.";
  }
  if (resultMessage) {
    if (correct) {
      resultMessage.textContent = `${correctAnswer} — ${detail}`;
    } else {
      resultMessage.textContent = `${chosen} is not correct. ${correctAnswer} is the right year. ${detail}`;
    }
  }
  setStatus(correct ? "Well done!" : "Have another go.");
  renderStage();
}

/* ---------- Stage 4: Final Love Story Challenge ---------- */
function buildFinalStage(wrapper) {
  const intro = document.createElement("p");
  intro.textContent = "Final challenge — arrange all three milestones in order.";
  wrapper.appendChild(intro);

  const list = document.createElement("div");
  list.className = "timeline-list";
  order.forEach((id, position) => {
    const m = milestone(id);
    const item = document.createElement("div");
    item.className = "timeline-item";
    item.innerHTML = `
      <div class="timeline-item-content">
        <span class="timeline-year">${m.year}</span>
        <h4>${m.title}</h4>
        <p>${m.text}</p>
      </div>
      <div class="timeline-item-moves">
        ${position > 0
          ? `<button type="button" class="btn btn-sm" data-move="up" data-position="${position}">Move up</button>`
          : `<button type="button" class="btn btn-sm" disabled>Move up</button>`}
        ${position < order.length - 1
          ? `<button type="button" class="btn btn-sm" data-move="down" data-position="${position}">Move down</button>`
          : `<button type="button" class="btn btn-sm" disabled>Move down</button>`}
      </div>
    `;
    item.querySelectorAll("[data-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        moveItem(Number(btn.dataset.position), btn.dataset.move);
        renderStage();
      });
    });
    list.appendChild(item);
  });
  wrapper.appendChild(list);

  if (!answered) {
    const submit = document.createElement("button");
    submit.type = "button";
    submit.className = "btn btn-fill btn-sm";
    submit.textContent = "Submit Sequence";
    submit.addEventListener("click", checkStage4);
    wrapper.appendChild(submit);
  }
}

function checkStage4() {
  const correct = JSON.stringify(order) === JSON.stringify(CORRECT_ORDER);
  answered = true;
  stageScores[3] = correct ? 1 : 0;
  score = stageScores.reduce((a, b) => a + b, 0);

  hideResult();
  if (resultPanel) resultPanel.hidden = false;
  if (resultTitle) {
    resultTitle.textContent = correct ? "Perfect score!" : "Not quite right.";
  }
  if (resultMessage) {
    if (correct) {
      resultMessage.textContent = "You know our story inside and out.";
    } else {
      const names = CORRECT_ORDER.map(msTitle).join(" → ");
      resultMessage.textContent = `The correct order is: ${names}.`;
    }
  }
  setStatus(correct ? "Well done!" : "Have another go.");

  if (stage < 4) {
    // Not used for stage 4 (final), but kept for symmetry.
    renderStage();
  } else {
    showFinalResult();
  }
}

/* ------------------------------------------------------------------ */
/*  Progress / finish                                                 */
/* ------------------------------------------------------------------ */
function nextStage() {
  if (stage < 4) {
    stage += 1;
    if (stage === 2) enterStage2();
    else if (stage === 3) enterStage3();
    else if (stage === 4) enterStage4();
  }
}

function showFinalResult() {
  const perfect = score === 4;
  if (resultPanel) resultPanel.hidden = false;
  if (resultTitle) {
    resultTitle.textContent = perfect ? "Perfect score — 4 out of 4!" : `You scored ${score} out of 4.`;
  }
  if (resultMessage) {
    if (perfect) {
      resultMessage.textContent =
        "You know Rita and Tolu's story perfectly — every date, every milestone.";
    } else if (score >= 2) {
      resultMessage.textContent = "A lovely effort — you remember the key moments of our story.";
    } else {
      resultMessage.textContent = "Why not have another go and learn our story?";
    }
  }
  setStatus(perfect ? "Perfect celebration!" : "Challenge complete.");
  updateProgress();
  document.getElementById("timeline-progress")?.style.setProperty("width", "100%");

  // Build / refresh the action buttons inside the result panel.
  const existing = resultPanel.querySelector(".timeline-actions");
  if (existing) existing.remove();

  const actions = document.createElement("div");
  actions.className = "timeline-actions";

  const restart = document.createElement("button");
  restart.type = "button";
  restart.className = "btn btn-outline btn-sm";
  restart.textContent = "Play Again";
  restart.addEventListener("click", restartChallenge);
  actions.appendChild(restart);

  const share = document.createElement("button");
  share.type = "button";
  share.className = "btn btn-fill btn-sm";
  share.textContent = perfect ? "Celebrate & Share" : "Share Our Story";
  share.addEventListener("click", shareStory);
  actions.appendChild(share);

  resultPanel.appendChild(actions);
}

function restartChallenge() {
  stage = 1;
  score = 0;
  stageScores.fill(0);
  order = [];
  answered = false;
  selectedYear = null;
  selectedIndex = null;
  resultPanel.hidden = true;
  if (resultPanel) {
    const actions = resultPanel.querySelector(".timeline-actions");
    if (actions) actions.remove();
  }
  setStatus("Arrange the milestones in order.");
  enterStage1();
}

function shareStory() {
  const text = `I scored ${score}/4 on the Rita & Tolu Love Story Timeline! #RTLovestory2027`;
  if (navigator.share) {
    navigator.share({ title: "Rita & Tolu Love Story", text }).catch(() => {});
  } else if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      setStatus("Copied to clipboard — #RTLovestory2027");
    });
  } else {
    setStatus(`Share: ${text}`);
  }
}

/* ------------------------------------------------------------------ */
/*  Init                                                              */
/* ------------------------------------------------------------------ */
function initializeTimeline() {
  if (!stageEl || stageEl.dataset.initialized === "true") return;
  stageEl.dataset.initialized = "true";

  // Hide the legacy single Check button; stages render their own actions.
  const legacyCheck = document.getElementById("timeline-check");
  if (legacyCheck) legacyCheck.hidden = true;

  // Inject progress bar above the stage.
  const progressWrap = document.createElement("div");
  progressWrap.className = "timeline-progress-wrap";
  progressWrap.innerHTML = `
    <div class="timeline-progress-label">
      <span>Stage <span id="timeline-progress-text">1</span> of 4</span>
      <span id="timeline-score">Score: 0</span>
    </div>
    <div class="timeline-progress-track">
      <div id="timeline-progress" class="timeline-progress-bar"></div>
    </div>
  `;
  stageEl.parentNode.insertBefore(progressWrap, stageEl);

  restartBtn.addEventListener("click", restartChallenge);

  enterStage1();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeTimeline);
} else {
  initializeTimeline();
}
