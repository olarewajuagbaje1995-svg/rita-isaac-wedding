/**
 * quiz.js — RITA & TOLU — THE ART OF FOREVER
 *
 * "How Well Do You Know Rita & Tolu?" quiz game.
 *
 * - 15 questions in 3 stages of 5 questions each.
 * - Every question is drawn from Rita's real story as supplied to the couple
 *   (wedding-data.js). No personal facts are invented. The incomplete "first
 *   move" answer uses only the confirmed part (Tolu texted Rita on New Year's
 *   Day); nothing beyond that is revealed or invented.
 * - Immediate correct/incorrect feedback with an explanation.
 * - Stage scores, stage-complete screens, and a final score out of 15.
 * - No login, no external submission, no data collection. Keyboard accessible.
 * - Respects prefers-reduced-motion.
 */

import { weddingData } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Questions — three stages of five questions each                   */
/* ------------------------------------------------------------------ */
// Each question: prompt, four options, index of the correct option,
// and an explanation drawn from Rita's supplied story.
const STAGES = [
  {
    title: "Getting to know Rita & Tolu",
    questions: [
      {
        question: "Where did Rita and Tolu first meet?",
        options: [
          "In school — she was 100-level, he was a corps member in her department",
          "At a wedding",
          "Online",
          "At a birthday party"
        ],
        correct: 0,
        explanation:
          "They met in school when Rita was a 100-level student and Tolu was serving in her department as a corps member."
      },
      {
        question: "What was Tolu's role in Rita's department when they met?",
        options: [
          "A corps member serving in her department",
          "A lecturer",
          "The head of department",
          "A fellow 100-level student"
        ],
        correct: 0,
        explanation:
          "Tolu was serving in Rita's department as a corps member when they met."
      },
      {
        question: "Where was their first encounter?",
        options: [
          "At their departmental ID card collection",
          "At the library",
          "At a faculty party",
          "In a lecture hall"
        ],
        correct: 0,
        explanation:
          "Their first encounter was during their departmental ID card collection."
      },
      {
        question: "How did Tolu get Rita's phone number?",
        options: [
          "Her course representative gave it to him",
          "She gave it to him directly",
          "A mutual friend passed it on",
          "He found it on social media"
        ],
        correct: 0,
        explanation:
          "He introduced himself and told her he had gotten her number from her course representative."
      },
      {
        question: "What was Rita's first impression of Tolu?",
        options: [
          "That he was a fine, good-looking guy",
          "That he was too quiet",
          "That he was unfriendly",
          "That he was much younger than her"
        ],
        correct: 0,
        explanation:
          "Rita's first impression was simple: he was a fine guy — and good-looking."
      }
    ]
  },
  {
    title: "The love story",
    questions: [
      {
        question: "When did Rita and Tolu officially start dating?",
        options: ["2023", "2019", "2020", "2027"],
        correct: 0,
        explanation:
          "They officially started dating in 2023 and have talked every single day since."
      },
      {
        question: "What happened only a few months after they first met?",
        options: [
          "The lockdown happened",
          "They got engaged",
          "They graduated",
          "They travelled abroad together"
        ],
        correct: 0,
        explanation:
          "Only a few months after they met, the lockdown happened — Rita traveled home while Tolu remained in school."
      },
      {
        question: "What brought them back together in 2023 after years apart?",
        options: [
          "A friend's birthday party",
          "A church programme",
          "A departmental reunion",
          "A wedding"
        ],
        correct: 0,
        explanation:
          "A friend's birthday party brought them back together in 2023."
      },
      {
        question: "Who made the first move?",
        options: [
          "Tolu — he texted Rita on New Year's Day",
          "Rita",
          "They both made the first move",
          "A mutual friend introduced them"
        ],
        correct: 0,
        explanation:
          "Rita has confirmed that Tolu made the first move, by texting her on New Year's Day. " +
          "The rest of their answer is still being completed by the couple."
      },
      {
        question: "What are Rita and Tolu's favourite things to do together?",
        options: [
          "Paddleboarding and biking in the park",
          "Cooking and dancing",
          "Reading and hiking",
          "Swimming and golf"
        ],
        correct: 0,
        explanation: "Rita says they love paddleboarding and biking in the park."
      }
    ]
  },
  {
    title: "How well do you really know them?",
    questions: [
      {
        question: "What did Rita call Tolu instead of his name in the early days?",
        options: ["Corper Tolu", "Mr. Tolu", "Sir", "Lover boy"],
        correct: 0,
        explanation:
          "She thought he was about ten years older, so instead of calling him Tolu she called him 'Corper Tolu'."
      },
      {
        question: "Where did they sit talking until the hostel was locked at 10 p.m.?",
        options: [
          "Under a statue at the Completed Building",
          "At the departmental office",
          "In a lecture hall",
          "At a cafeteria"
        ],
        correct: 0,
        explanation:
          "They sat under a statue at the Completed Building, talking and talking until Rita lost track of time and the hostel was locked at 10 p.m."
      },
      {
        question: "How often have Rita and Tolu talked since they started dating?",
        options: ["Every single day", "Every week", "Only on weekends", "Whenever they could travel"],
        correct: 0,
        explanation:
          "They officially started dating in 2023 and have literally talked every single day since."
      },
      {
        question: "Did Rita think they would eventually end up together?",
        options: ["No", "Yes", "She wasn't sure", "Her friends told her so"],
        correct: 0,
        explanation:
          "Honestly, not really — she genuinely didn't think they were going to end up together."
      },
      {
        question: "When is Rita and Tolu's wedding?",
        options: [
          "Saturday, 27 February 2027",
          "Sunday, 28 February 2027",
          "Saturday, 27 February 2026",
          "Friday, 26 February 2027"
        ],
        correct: 0,
        explanation: "Rita and Tolu begin forever on Saturday, 27 February 2027."
      }
    ]
  }
];

const QUESTIONS_PER_STAGE = 5;
const TOTAL = STAGES.length * QUESTIONS_PER_STAGE; // 15

/* ------------------------------------------------------------------ */
/*  State                                                             */
/* ------------------------------------------------------------------ */
let stageIndex = 0;
let questionIndex = 0;
const scores = [0, 0, 0];
let answered = false;

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const quizGame = document.getElementById("quizGame");
const quizStart = document.getElementById("quizStart");
const quizQuestion = document.getElementById("quizQuestion");
const quizStageResult = document.getElementById("quizStageResult");
const quizResults = document.getElementById("quizResults");

const quizStartBtn = document.getElementById("quizStartBtn");
const quizNextBtn = document.getElementById("quizNextBtn");
const quizContinueBtn = document.getElementById("quizContinueBtn");
const quizCopyResultBtn = document.getElementById("quizCopyResultBtn");
const quizPlayAgainBtn = document.getElementById("quizPlayAgainBtn");

const quizStageKicker = document.getElementById("quizStageKicker");
const quizStageNum = document.getElementById("quizStageNum");
const quizQnum = document.getElementById("quizQnum");
const quizOverall = document.getElementById("quizOverall");
const quizProgressBar = document.getElementById("quizProgressBar");
const quizQuestionText = document.getElementById("quizQuestionText");
const quizOptions = document.getElementById("quizOptions");
const quizFeedback = document.getElementById("quizFeedback");
const quizResultsTitle = document.getElementById("quizResultsTitle");
const quizScore = document.getElementById("quizScore");
const quizResultMessage = document.getElementById("quizResultMessage");
const quizStageTitle = document.getElementById("quizStageTitle");
const quizStageScore = document.getElementById("quizStageScore");
const quizStageMessage = document.getElementById("quizStageMessage");

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function currentQuestion() {
  return STAGES[stageIndex].questions[questionIndex];
}

function overallNumber() {
  return stageIndex * QUESTIONS_PER_STAGE + questionIndex + 1;
}

function showScreen(screen) {
  [quizStart, quizQuestion, quizStageResult, quizResults].forEach((s) => {
    if (s) s.classList.add("hidden");
  });
  if (screen) screen.classList.remove("hidden");
}

function setProgress() {
  if (!quizQnum || !quizProgressBar) return;
  const stage = STAGES[stageIndex];
  quizStageKicker.textContent = `Stage ${stageIndex + 1} of ${STAGES.length}`;
  quizStageNum.textContent = `Question ${questionIndex + 1} of ${QUESTIONS_PER_STAGE} &middot; ${overallNumber()} of ${TOTAL}`;
  quizQnum.textContent = String(questionIndex + 1);
  quizOverall.textContent = String(overallNumber());
  quizProgressBar.style.width = `${(overallNumber() / TOTAL) * 100}%`;
}

/* ------------------------------------------------------------------ */
/*  Clipboard                                                         */
/* ------------------------------------------------------------------ */
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.top = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    return true;
  } catch (err) {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/*  Screens                                                           */
/* ------------------------------------------------------------------ */
function startQuiz() {
  stageIndex = 0;
  questionIndex = 0;
  scores[0] = 0;
  scores[1] = 0;
  scores[2] = 0;
  answered = false;
  setProgress();
  renderQuestion();
  showScreen(quizQuestion);
}

function renderQuestion() {
  if (!quizQuestion) return;
  answered = false;

  const q = currentQuestion();
  quizQuestionText.textContent = q.question;
  quizOptions.innerHTML = "";
  quizFeedback.textContent = "";
  quizFeedback.className = "quiz-feedback";

  quizNextBtn.classList.add("hidden");
  quizNextBtn.disabled = true;

  q.options.forEach((option, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-choice";
    btn.textContent = option;
    btn.addEventListener("click", () => handleOption(i));
    quizOptions.appendChild(btn);
  });

  setProgress();
}

function handleOption(index) {
  if (answered) return;
  answered = true;

  const q = currentQuestion();
  const buttons = quizOptions.querySelectorAll(".quiz-choice");

  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.correct) {
      btn.classList.add("correct");
    } else if (i === index) {
      btn.classList.add("wrong");
    }
  });

  if (index === q.correct) {
    scores[stageIndex] += 1;
    quizFeedback.textContent = "Correct! " + q.explanation;
    quizFeedback.classList.add("correct");
  } else {
    quizFeedback.textContent = "Not quite. " + q.explanation;
    quizFeedback.classList.add("wrong");
  }

  quizNextBtn.classList.remove("hidden");
  quizNextBtn.disabled = false;

  if (reduceMotion()) {
    quizFeedback.style.animation = "none";
  }
}

function nextQuestion() {
  if (questionIndex < QUESTIONS_PER_STAGE - 1) {
    questionIndex += 1;
    answered = false;
    renderQuestion();
    showScreen(quizQuestion);
  } else if (stageIndex < STAGES.length - 1) {
    showStageResult();
  } else {
    showFinalResults();
  }
}

function stageMessage(scoreVal) {
  if (scoreVal === QUESTIONS_PER_STAGE) {
    return "Perfect! You know this part of their story inside out.";
  }
  if (scoreVal >= 3) {
    return "Great work — you're learning their story well.";
  }
  if (scoreVal >= 1) {
    return "A good start — there's more to discover.";
  }
  return "Don't worry — every love story takes a little learning.";
}

function showStageResult() {
  const scoreVal = scores[stageIndex];
  quizStageTitle.textContent = `Stage ${stageIndex + 1} complete`;
  quizStageScore.textContent = `${scoreVal} / ${QUESTIONS_PER_STAGE}`;
  quizStageMessage.textContent = stageMessage(scoreVal);
  quizContinueBtn.textContent =
    stageIndex < STAGES.length - 1 ? `Continue to Stage ${stageIndex + 2}` : "See my results";
  showScreen(quizStageResult);
}

function continueToNextStage() {
  stageIndex += 1;
  questionIndex = 0;
  answered = false;
  setProgress();
  renderQuestion();
  showScreen(quizQuestion);
}

function resultMessage(scoreVal) {
  if (scoreVal === TOTAL) {
    return "Perfect score! You know Rita & Tolu inside out.";
  }
  if (scoreVal >= 12) {
    return "Almost perfect — you clearly follow their story!";
  }
  if (scoreVal >= 8) {
    return "You know them pretty well!";
  }
  if (scoreVal >= 5) {
    return "You're getting to know their story.";
  }
  return "There's lots to learn — their story is worth rereading!";
}

function showFinalResults() {
  const scoreVal = scores.reduce((sum, s) => sum + s, 0);
  quizResultsTitle.textContent =
    scoreVal === TOTAL ? "Perfect score!" : `You scored ${scoreVal} of ${TOTAL}.`;
  quizScore.textContent = `${scoreVal} / ${TOTAL}`;
  quizResultMessage.textContent = resultMessage(scoreVal);

  const celebration = document.querySelector(".quiz-celebrate");
  if (celebration) celebration.classList.remove("quiz-celebrate");
  if (scoreVal === TOTAL && !reduceMotion()) {
    quizScore.classList.add("quiz-celebrate");
    spawnConfetti();
  }

  showScreen(quizResults);
}

/* ------------------------------------------------------------------ */
/*  Confetti burst (perfect score)                                    */
/* ------------------------------------------------------------------ */
function spawnConfetti() {
  if (!quizResults) return;
  const colors = ["var(--champagne-gold)", "var(--dusty-rose)", "var(--rose-light)", "var(--burgundy)"];
  const count = 36;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "quiz-confetti";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = Math.random() * 6 + 4 + "px";
    piece.style.height = piece.style.width;
    piece.style.left = (45 + Math.random() * 10) + "%";
    piece.style.top = "20%";
    piece.style.animation = `quizConfetti ${Math.random() * 0.8 + 0.8}s ease-out forwards`;
    piece.style.animationDelay = `${Math.random() * 0.5}s`;
    quizResults.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove());
  }
}

function copyResult() {
  const scoreVal = scores.reduce((sum, s) => sum + s, 0);
  const text = `I scored ${scoreVal} / 15 on the "How well do you know Rita & Tolu?" quiz! #RTLovestory2027`;
  copyToClipboard(text).then((ok) => {
    const btn = quizCopyResultBtn;
    if (!btn) return;
    const original = btn.textContent;
    btn.textContent = ok ? "Copied!" : "Copy failed";
    setTimeout(() => {
      btn.textContent = original;
    }, 1500);
  });
}

function playAgain() {
  startQuiz();
}

/* ------------------------------------------------------------------ */
/*  Init                                                              */
/* ------------------------------------------------------------------ */
function initQuiz() {
  if (!quizGame) return;

  quizStartBtn.addEventListener("click", (e) => {
    e.preventDefault();
    startQuiz();
  });

  quizNextBtn.addEventListener("click", (e) => {
    e.preventDefault();
    nextQuestion();
  });

  quizContinueBtn.addEventListener("click", (e) => {
    e.preventDefault();
    continueToNextStage();
  });

  quizCopyResultBtn.addEventListener("click", (e) => {
    e.preventDefault();
    copyResult();
  });

  quizPlayAgainBtn.addEventListener("click", (e) => {
    e.preventDefault();
    playAgain();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initQuiz);
} else {
  initQuiz();
}
