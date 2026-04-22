const GAME_DURATION = 60;

const screens = {
  lobby: document.getElementById("lobby-screen"),
  game: document.getElementById("game-screen"),
  end: document.getElementById("end-screen"),
};

const elements = {
  modeLabel: document.getElementById("mode-label"),
  score: document.getElementById("score"),
  bestScore: document.getElementById("best-score"),
  operation: document.getElementById("operation"),
  answerForm: document.getElementById("answer-form"),
  answerInput: document.getElementById("answer-input"),
  timerFill: document.getElementById("timer-fill"),
  finalScore: document.getElementById("final-score"),
  finalBestScore: document.getElementById("final-best-score"),
  retryButton: document.getElementById("retry-button"),
  backButton: document.getElementById("back-button"),
  lobbyBestSum: document.getElementById("lobby-best-sum"),
  lobbyBestSubtract: document.getElementById("lobby-best-subtract"),
};

const modeButtons = document.querySelectorAll("[data-mode]");

const labels = {
  sum: "Sumas 1-10",
  subtract: "Restas 1-10",
};

const state = {
  mode: null,
  score: 0,
  bestScore: 0,
  currentAnswer: 0,
  timeLeft: GAME_DURATION,
  timerId: null,
  locked: false,
};

function getBestScore(mode) {
  return Number(localStorage.getItem(`cy-best-${mode}`) || 0);
}

function setBestScore(mode, value) {
  localStorage.setItem(`cy-best-${mode}`, String(value));
}

function refreshLobbyRecords() {
  elements.lobbyBestSum.textContent = getBestScore("sum");
  elements.lobbyBestSubtract.textContent = getBestScore("subtract");
}

function showScreen(name) {
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[name].classList.add("active");
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildProblem() {
  const first = randomInt(1, 10);
  let second = randomInt(1, 10);

  if (state.mode === "subtract") {
    const bigger = Math.max(first, second);
    const smaller = Math.min(first, second);
    state.currentAnswer = bigger - smaller;
    elements.operation.textContent = `${bigger} - ${smaller}`;
  } else {
    state.currentAnswer = first + second;
    elements.operation.textContent = `${first} + ${second}`;
  }

  elements.operation.classList.remove("correct", "incorrect");
}

function updateHud() {
  elements.modeLabel.textContent = labels[state.mode];
  elements.score.textContent = state.score;
  elements.bestScore.textContent = state.bestScore;
}

function updateTimer() {
  const progress = Math.max(0, (state.timeLeft / GAME_DURATION) * 100);
  elements.timerFill.style.width = `${progress}%`;
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function endGame() {
  stopTimer();
  state.locked = true;
  elements.answerInput.blur();

  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    setBestScore(state.mode, state.bestScore);
  }

  refreshLobbyRecords();
  elements.finalScore.textContent = state.score;
  elements.finalBestScore.textContent = state.bestScore;
  showScreen("end");
}

function startTimer() {
  stopTimer();
  updateTimer();

  state.timerId = setInterval(() => {
    state.timeLeft -= 1;
    updateTimer();

    if (state.timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

function startGame(mode) {
  state.mode = mode;
  state.score = 0;
  state.bestScore = getBestScore(mode);
  state.timeLeft = GAME_DURATION;
  state.locked = false;

  updateHud();
  buildProblem();
  updateTimer();
  showScreen("game");
  elements.answerInput.value = "";
  elements.answerInput.focus();
  startTimer();
}

function markAnswer(isCorrect) {
  elements.operation.classList.remove("correct", "incorrect");
  void elements.operation.offsetWidth;
  elements.operation.classList.add(isCorrect ? "correct" : "incorrect");
}

function handleAnswerSubmit(event) {
  event.preventDefault();

  if (state.locked) {
    return;
  }

  const value = Number(elements.answerInput.value);
  if (elements.answerInput.value.trim() === "") {
    return;
  }

  const isCorrect = value === state.currentAnswer;
  markAnswer(isCorrect);

  if (isCorrect) {
    state.score += 1;
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      setBestScore(state.mode, state.bestScore);
    }
    updateHud();
  }

  elements.answerInput.value = "";

  setTimeout(() => {
    if (!state.locked) {
      buildProblem();
      elements.answerInput.focus();
    }
  }, 280);
}

modeButtons.forEach((button) => {
  button.addEventListener("click", () => startGame(button.dataset.mode));
});

elements.answerForm.addEventListener("submit", handleAnswerSubmit);
elements.retryButton.addEventListener("click", () => startGame(state.mode || "sum"));
elements.backButton.addEventListener("click", () => {
  stopTimer();
  showScreen("lobby");
});

refreshLobbyRecords();
