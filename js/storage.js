// Trwały zapis w localStorage. Gdy storage jest zablokowany lub dane są
// uszkodzone, odczyt zwraca wartości domyślne, a zapis zwraca `false`.

const KEYS = {
  history: 'quiz-app:history',
  highScore: 'quiz-app:high-score',
  mistakes: 'quiz-app:mistakes',
};

const HISTORY_LIMIT = 50;

function read(key, fallback, isValid) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Ukończone podejścia, od najnowszego. */
export function getHistory() {
  return read(KEYS.history, [], Array.isArray)
    .filter((entry) => entry !== null && typeof entry === 'object');
}

/** @param {{ score: number, category: string|null }} entry Podejście; datę dopisuje funkcja. */
export function addHistoryEntry(entry) {
  const history = [{ date: new Date().toISOString(), ...entry }, ...getHistory()];
  return write(KEYS.history, history.slice(0, HISTORY_LIMIT));
}

export function getHighScore() {
  return read(KEYS.highScore, 0, (value) => Number.isFinite(value) && value >= 0);
}

/** Zapisuje wynik, jeśli bije rekord. Zwraca `true` przy nowym rekordzie. */
export function updateHighScore(score) {
  if (score <= getHighScore()) return false;
  write(KEYS.highScore, score);
  return true;
}

export function getMistakeIds() {
  return read(KEYS.mistakes, [], Array.isArray).filter((id) => typeof id === 'string');
}

/** Błędna odpowiedź dodaje pytanie do listy błędów, a poprawna je usuwa. */
export function recordAnswer(questionId, isCorrect) {
  const others = getMistakeIds().filter((id) => id !== questionId);
  return write(KEYS.mistakes, isCorrect ? others : [...others, questionId]);
}
