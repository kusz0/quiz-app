// Czysta logika quizu: bez DOM, bez localStorage i bez mutowania argumentów.
// Parametr `rng` pozwala podmienić źródło losowości, np. w testach.

export const BASE_POINTS = 10;
export const STREAK_BONUS = 2;
export const MAX_STREAK_BONUS = 10;

/** Zwraca potasowaną kopię tablicy (Fisher–Yates). */
export function shuffle(items, rng = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Zwraca kopię pytania z potasowanymi opcjami i przeliczonym `correctIndex`. */
export function shuffleOptions(question, rng = Math.random) {
  const order = shuffle(question.options.map((_, index) => index), rng);
  return {
    ...question,
    options: order.map((index) => question.options[index]),
    correctIndex: order.indexOf(question.correctIndex),
  };
}

export function getCategories(questions) {
  return [...new Set(questions.map((question) => question.category))];
}

/** Filtry o wartości `null` są pomijane. */
export function filterQuestions(questions, { category = null, difficulty = null, ids = null } = {}) {
  return questions.filter((question) =>
    (category === null || question.category === category)
    && (difficulty === null || question.difficulty === difficulty)
    && (ids === null || ids.includes(question.id)));
}

/** Tworzy stan nowej rundy. Bez `count` runda obejmuje wszystkie pasujące pytania. */
export function startRound(questions, { count = Infinity, rng = Math.random, ...filters } = {}) {
  const selected = shuffle(filterQuestions(questions, filters), rng).slice(0, count);
  return {
    questions: selected.map((question) => shuffleOptions(question, rng)),
    currentIndex: 0,
    answers: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    fiftyFiftyUsed: false,
    hiddenOptions: [],
  };
}

export function isRoundOver(state) {
  return state.currentIndex >= state.questions.length;
}

export function getCurrentQuestion(state) {
  return state.questions[state.currentIndex] ?? null;
}

/** Odpowiedź na bieżące pytanie albo `null`, jeśli jeszcze jej nie ma. */
export function getCurrentAnswer(state) {
  return state.answers[state.currentIndex] ?? null;
}

/** Punkty za poprawną odpowiedź, która jest `streak`-tą z rzędu. */
export function pointsForStreak(streak) {
  return BASE_POINTS + Math.min((streak - 1) * STREAK_BONUS, MAX_STREAK_BONUS);
}

/**
 * Zapisuje odpowiedź. Gdy pytanie ma już odpowiedź, runda się skończyła
 * albo opcja jest nieprawidłowa lub ukryta, zwraca ten sam stan.
 */
export function answerQuestion(state, selectedIndex) {
  const question = getCurrentQuestion(state);
  if (
    !question
    || getCurrentAnswer(state)
    || question.options[selectedIndex] === undefined
    || state.hiddenOptions.includes(selectedIndex)
  ) {
    return state;
  }

  const isCorrect = selectedIndex === question.correctIndex;
  const streak = isCorrect ? state.streak + 1 : 0;
  const points = isCorrect ? pointsForStreak(streak) : 0;

  return {
    ...state,
    answers: [...state.answers, { questionId: question.id, selectedIndex, isCorrect, points }],
    score: state.score + points,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
  };
}

/** Przechodzi dalej, ale dopiero po udzieleniu odpowiedzi. */
export function nextQuestion(state) {
  if (!getCurrentAnswer(state)) return state;
  return { ...state, currentIndex: state.currentIndex + 1, hiddenOptions: [] };
}

export function canUseFiftyFifty(state) {
  const question = getCurrentQuestion(state);
  return Boolean(question)
    && !state.fiftyFiftyUsed
    && !getCurrentAnswer(state)
    && question.options.length > 2;
}

/**
 * Koło 50/50, dostępne raz na rundę. `hiddenOptions` zawiera dwa błędne
 * indeksy do ukrycia; gdy koła nie można użyć, tablica jest pusta.
 */
export function useFiftyFifty(state, rng = Math.random) {
  if (!canUseFiftyFifty(state)) return { state, hiddenOptions: [] };

  const { options, correctIndex } = getCurrentQuestion(state);
  const wrongIndexes = options.map((_, index) => index).filter((index) => index !== correctIndex);
  const hiddenOptions = shuffle(wrongIndexes, rng).slice(0, 2);

  return { state: { ...state, fiftyFiftyUsed: true, hiddenOptions }, hiddenOptions };
}

/** Pytania z błędną odpowiedzią wraz z wybraną opcją. */
export function getMistakes(state) {
  return state.answers.flatMap((answer, index) =>
    (answer.isCorrect ? [] : [{ question: state.questions[index], selectedIndex: answer.selectedIndex }]));
}
