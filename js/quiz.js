/**
 * quiz.js — RITA & TOLU — THE ART OF FOREVER
 *
 * "How Well Do You Know Rita & Tolu?" quiz game.
 *
 * - 8 questions drawn from Rita's real story (wedding-data.js).
 * - Immediate correct/incorrect feedback with an explanation.
 * - Score screen with result message bands and a perfect-score celebration.
 * - "Copy result" copies the actual score + #RTLovestory2027 to the clipboard.
 * - No login, no external submission, no data collection. Keyboard accessible.
 * - Respects prefers-reduced-motion.
 */

import { weddingData } from "./wedding-data.js";

/* ------------------------------------------------------------------ */
/*  Questions                                                         */
/* ------------------------------------------------------------------ */
// Each question: prompt, four options, index of the correct option,
// and an explanation drawn from Rita's story.
const QUESTIONS = [
  {
    question: "Where did Rita and Tolu first meet?",
    options: [
      "At a wedding",
      "In school (she was 100-level, he was a corps member)",
      "At a birthday party",
      "Online"
    ],
    correct: 1,
    explanation:
      "Their story began in school when Rita was a 100-level student and Tolu was serving in her department as a corps member."
  },
  {
    question: "What happened only a few months after they met?",
    options: [
      "They got engaged",
      "The lockdown happened",
      "They broke up",
      "He traveled abroad"
    ],
    correct: 1,
    explanation:
      "Only a few months after they met, the lockdown happened — Rita traveled home while Tolu remained in school."
  },
  {
    question: "In what year did they officially start dating?",
    options: ["2019", "2020", "2023", "2027"],
    correct: 2,
    explanation:
      "They officially started dating in 2023 and have talked every single day since."
  },
  {
    question: "What did Rita call Tolu instead of his name in the early days?",
    options: ["Corper Tolu", "Mr. Tolu", "Sir", "Lover boy"],
    correct: 0,
    explanation:
      "She thought he was much older, so instead of calling him Tolu she called him 'Corper Tolu'."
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
    explanation:
      "Rita says they love paddleboarding and biking in the park."
  },
  {
    question: "Who was more curious about the other person first?",
    options: ["Rita", "Tolu", "Equally", "Neither"],
    correct: 1,
    explanation:
      "'Definitely him. He asks a lot of questions — a truckload of questions!'"
  },
  {
    question: "Where did they meet again in 2023 after years apart?",
    options: ["At the office", "At a friend's birthday party", "At church", "At the market"],
    correct: 1,
    explanation:
      "A friend's birthday party brought them back together in 2023."
  },
  {
    question: "When do Rita and Tolu begin forever?",
    options: [
      "Saturday, 27th February 2027",
      "Sunday, 24th January 2027",
      "Friday, 22nd January 2027",
      "Saturday, 30th January 2027"
    ],
    correct: 0,
    explanation:
      "On Saturday, 27th February 2027, Rita and Tolu begin forever."
  }
];

const TOTAL = QUESTIONS.length;

/* ------------------------------------------------------------------ */
/*  State                                                             */
/* ------------------------------------------------------------------ */
let currentIndex = 0;
let score = 0;
let answered = false;

/* ------------------------------------------------------------------ */
/*  Selectors                                                         */
/* ------------------------------------------------------------------ */
const quizGame = document.getElementById("quizGame");
const quizStart = document.getElementById("quizStart");
const quizQuestion = document.getElementById("quizQuestion");
const quizResults = document.getElementById("quizResults");

const quizStartBtn = document.getElementById("quizStartBtn");
const quizNextBtn = document.getElementById("quizNextBtn");
const quizCopyResultBtn = document.getElementById("quizCopyResultBtn");
const quizPlayAgainBtn = document.getElementById("quizPlayAgainBtn");

const quizQnum = document.getElementById("quizQnum");
const quizProgressBar = document.getElementById("quizProgressBar");
const quizQuestionText = document.getElementById("quizQuestionText");
const quizOptions = document.getElementById("quizOptions");
const quizFeedback = document.getElementById("quizFeedback");
const quizResultsTitle = document.getElementById("quizResultsTitle");
const quizScore = document.getElementById("quizScore");
const quizResultMessage = document.getElementById("quizResultMessage");

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function showScreen(screen) {
  [quizStart, quizQuestion, quizResults].forEach((s) => {
    if (s) s.classList.add("hidden");
  });
  if (screen) screen.classList.remove("hidden");
}

function setProgress() {
  if (!quizQnum || !quizProgressBar) return;
  quizQnum.textContent = String(currentIndex + 1);
  quizProgressBar.style.width = (((currentIndex + 1) / TOTAL) * 100) + "%";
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
    // Fallback for non-secure contexts / older browsers.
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
  currentIndex = 0;
  score = 0;
  answered = false;
  setProgress();
  renderQuestion();
  showScreen(quizQuestion);
}

function renderQuestion() {
  if (!quizQuestion) return;
  answered = false;

  const q = QUESTIONS[currentIndex];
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

  const q = QUESTIONS[currentIndex];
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
    score += 1;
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
  currentIndex += 1;
  if (currentIndex < TOTAL) {
    renderQuestion();
    showScreen(quizQuestion);
  } else {
    showResults();
  }
}

function resultMessage(scoreVal) {
  if (scoreVal === TOTAL) {
    return "Perfect score! You know Rita & Tolu inside out.";
  }
  if (scoreVal >= 6) {
    return "Almost perfect — you clearly follow their story!";
  }
  if (scoreVal >= 3) {
    return "You know them pretty well!";
  }
  return "There's lots to learn — their story is worth rereading!";
}

function showResults() {
  quizResultsTitle.textContent = score === TOTAL ? "Perfect score!" : "You scored " + score + " of " + TOTAL + ".";
  quizScore.textContent = score + " / " + TOTAL;
  quizResultMessage.textContent = resultMessage(score);

  const celebration = document.querySelector(".quiz-celebrate");
  if (celebration) celebration.classList.remove("quiz-celebrate");
  if (score === TOTAL && !reduceMotion()) {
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
    piece.style.animation = "quizConfetti " + (Math.random() * 0.8 + 0.8) + "s ease-out forwards";
    piece.style.animationDelay = (Math.random() * 0.5) + "s";
    quizResults.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove());
  }
}

function copyResult() {
  const text = `I scored ${score} / 8 on the "How well do you know Rita & Tolu?" quiz! #RTLovestory2027`;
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

  quizCopyResultBtn.addEventListener("click", (e) => {
    e.preventDefault();
    copyResult();
  });

  quizPlayAgainBtn.addEventListener("click", (e) => {
    e.preventDefault();
    playAgain();
  });

  // Keyboard: Enter/Space on focused primary buttons is handled natively.
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initQuiz);
} else {
  initQuiz();
}
