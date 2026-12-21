import * as engine from './quizEngine.js';
import * as storage from './storage.js';

const DIFFICULTY_LABELS = { easy: 'Łatwy', medium: 'Średni', hard: 'Trudny' };
const COUNT_OPTIONS = [3, 5, 10];
const RECENT_ATTEMPTS = 5;

const app = document.querySelector('#app');

let questions = [];
let round = null; // stan rundy z silnika; null poza ekranem gry
let settings = { category: null, difficulty: null, count: 5, mistakesOnly: false };

// --- Pomocnicze ---

/** Tworzy element. Tekst trafia do DOM jako węzły tekstowe, nigdy jako HTML. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (name in node) node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children.filter((child) => child !== null));
  return node;
}

function button(label, onclick, className = 'button') {
  return el('button', { type: 'button', className, onclick }, label);
}

/** Podmienia ekran i przenosi fokus, żeby klawiatura i czytnik ekranu nie gubiły miejsca. */
function show(focusSelector, ...children) {
  app.replaceChildren(...children);
  app.querySelector(focusSelector)?.focus();
}

function stat(label, value) {
  return el('div', { className: 'stat' }, el('dt', {}, label), el('dd', {}, String(value)));
}

/** Zapisane błędy, które nadal istnieją w bazie pytań. */
function getKnownMistakeIds() {
  return storage.getMistakeIds().filter((id) => questions.some((question) => question.id === id));
}

// --- Ekran startowy ---

function select(label, options, value, onselect) {
  const control = el('select', { onchange: () => onselect(options[control.selectedIndex].value) },
    ...options.map((option) => el('option', { selected: option.value === value }, option.label)));
  return el('label', { className: 'field' }, label, control);
}

function renderHistory() {
  const attempts = storage.getHistory().slice(0, RECENT_ATTEMPTS);
  if (attempts.length === 0) return null;

  return el('section', { className: 'card' },
    el('h2', {}, 'Ostatnie podejścia'),
    el('ul', { className: 'history' }, ...attempts.map((attempt) => {
      const date = new Date(attempt.date);
      return el('li', {},
        el('span', {}, attempt.mistakesOnly ? 'Powtórka błędów' : attempt.category ?? 'Wszystkie kategorie'),
        el('span', { className: 'muted' }, Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' })),
        el('strong', {}, `${attempt.score} pkt`));
    })));
}

function showStart() {
  round = null;
  const mistakeCount = getKnownMistakeIds().length;
  const hint = el('p', { className: 'muted', role: 'status' });
  const startButton = button('Rozpocznij quiz', () => startRound({ mistakesOnly: false }), 'button primary');

  const update = (changes) => {
    settings = { ...settings, ...changes };
    const available = engine.filterQuestions(questions, {
      category: settings.category,
      difficulty: settings.difficulty,
    }).length;
    startButton.disabled = available === 0;
    hint.textContent = available === 0
      ? 'Brak pytań dla wybranych filtrów.'
      : `Pytania w rundzie: ${Math.min(settings.count, available)} (pasujących w bazie: ${available}).`;
  };
  update({});

  const mistakesButton = button(`Powtórz błędy (${mistakeCount})`, () => startRound({ mistakesOnly: true }));
  mistakesButton.disabled = mistakeCount === 0;

  show('h1',
    el('header', {},
      el('h1', { tabIndex: -1 }, 'Quiz App'),
      el('p', { className: 'muted' }, `Rekord: ${storage.getHighScore()} pkt`)),
    el('section', { className: 'card' },
      select('Kategoria', [
        { value: null, label: 'Wszystkie' },
        ...engine.getCategories(questions).map((category) => ({ value: category, label: category })),
      ], settings.category, (category) => update({ category })),
      select('Poziom trudności', [
        { value: null, label: 'Wszystkie' },
        ...Object.entries(DIFFICULTY_LABELS).map(([value, label]) => ({ value, label })),
      ], settings.difficulty, (difficulty) => update({ difficulty })),
      select('Liczba pytań', [
        ...COUNT_OPTIONS.map((count) => ({ value: count, label: String(count) })),
        { value: Infinity, label: 'Wszystkie' },
      ], settings.count, (count) => update({ count })),
      hint,
      el('div', { className: 'actions' }, startButton, mistakesButton)),
    renderHistory() ?? '');
}

// --- Ekran gry ---

function startRound(changes = {}) {
  settings = { ...settings, ...changes };
  round = engine.startRound(questions, settings.mistakesOnly
    ? { ids: getKnownMistakeIds() }
    : { category: settings.category, difficulty: settings.difficulty, count: settings.count });
  showQuestion();
}

function selectOption(index) {
  const updated = engine.answerQuestion(round, index);
  if (updated === round) return;
  round = updated;
  const { questionId, isCorrect } = engine.getCurrentAnswer(round);
  storage.recordAnswer(questionId, isCorrect);
  showQuestion();
}

function goToNext() {
  round = engine.nextQuestion(round);
  if (engine.isRoundOver(round)) finishRound();
  else showQuestion();
}

function applyFiftyFifty() {
  round = engine.useFiftyFifty(round).state;
  showQuestion();
}

function renderOption(option, index, question, answer) {
  const isCorrect = answer !== null && index === question.correctIndex;
  const isWrong = answer !== null && index === answer.selectedIndex && !isCorrect;
  const isHidden = round.hiddenOptions.includes(index);

  const node = button('', () => selectOption(index),
    ['option', isCorrect && 'correct', isWrong && 'wrong', isHidden && 'eliminated'].filter(Boolean).join(' '));
  node.disabled = answer !== null || isHidden;
  node.append(
    el('span', { className: 'key', 'aria-hidden': 'true' }, String(index + 1)),
    el('span', { className: 'option-text' }, option));
  if (isCorrect) node.append(el('span', { className: 'mark' }, '✓ Poprawna'));
  if (isWrong) node.append(el('span', { className: 'mark' }, '✗ Twój wybór'));
  return el('li', {}, node);
}

function renderFeedback(question, answer) {
  return el('div', { id: 'feedback', className: `feedback ${answer.isCorrect ? 'correct' : 'wrong'}` },
    el('strong', {}, answer.isCorrect ? `Dobrze! +${answer.points} pkt` : 'Niestety, to błędna odpowiedź.'),
    el('p', {}, question.explanation));
}

function showQuestion() {
  const question = engine.getCurrentQuestion(round);
  const answer = engine.getCurrentAnswer(round);
  const total = round.questions.length;
  const position = round.currentIndex + 1;

  const lifeline = button('Koło 50/50', applyFiftyFifty);
  lifeline.disabled = !engine.canUseFiftyFifty(round);

  const next = button(position === total ? 'Zobacz wynik' : 'Następne pytanie', goToNext, 'button primary next');
  next.setAttribute('aria-describedby', 'feedback');

  show(answer ? '.next' : 'h1',
    el('header', { className: 'game-header' },
      el('div', { className: 'progress' },
        el('span', {}, `Pytanie ${position} z ${total}`),
        el('progress', { max: total, value: round.answers.length, 'aria-label': 'Postęp rundy' })),
      el('dl', { className: 'stats' }, stat('Punkty', round.score), stat('Seria', round.streak))),
    el('section', { className: 'card' },
      el('p', { className: 'muted' }, `${question.category} · ${DIFFICULTY_LABELS[question.difficulty] ?? question.difficulty}`),
      el('h1', { className: 'question', tabIndex: -1 }, question.question),
      el('ol', { className: 'options' },
        ...question.options.map((option, index) => renderOption(option, index, question, answer))),
      answer ? renderFeedback(question, answer) : null,
      el('div', { className: 'actions' }, answer ? next : null, lifeline, button('Przerwij', showStart))),
    el('p', { className: 'muted keyboard-hint' }, 'Klawisze: 1–4 wybór odpowiedzi, Enter następne pytanie'));
}

document.addEventListener('keydown', (event) => {
  if (!round || engine.isRoundOver(round) || event.ctrlKey || event.altKey || event.metaKey) return;

  if (/^[1-4]$/.test(event.key)) {
    selectOption(Number(event.key) - 1);
  } else if (event.key === 'Enter' && engine.getCurrentAnswer(round)) {
    // Enter na innym przycisku (np. „Przerwij”) ma uruchomić ten przycisk.
    const focusedButton = event.target.closest('button');
    if (focusedButton && !focusedButton.matches('.next')) return;
    event.preventDefault();
    if (!event.repeat) goToNext();
  }
});

// --- Podsumowanie ---

function finishRound() {
  const { mistakesOnly } = settings;
  const previousRecord = storage.getHighScore();
  const isNewRecord = !mistakesOnly && storage.updateHighScore(round.score);
  storage.addHistoryEntry({
    score: round.score,
    category: mistakesOnly ? null : settings.category,
    mistakesOnly,
  });
  showSummary(previousRecord, isNewRecord);
}

function recordMessage(previousRecord, isNewRecord) {
  if (settings.mistakesOnly) return `Powtórka błędów nie liczy się do rekordu (${previousRecord} pkt).`;
  if (isNewRecord) return `Nowy rekord! Poprzedni: ${previousRecord} pkt.`;
  if (round.score === previousRecord) return `Rekord: ${previousRecord} pkt. Twój wynik jest mu równy.`;
  return `Rekord: ${previousRecord} pkt. Zabrakło ${previousRecord - round.score} pkt.`;
}

function renderMistake({ question, selectedIndex }) {
  return el('li', {},
    el('h3', {}, question.question),
    el('p', { className: 'text-wrong' }, `✗ Twoja odpowiedź: ${question.options[selectedIndex]}`),
    el('p', { className: 'text-correct' }, `✓ Poprawna: ${question.options[question.correctIndex]}`),
    el('p', { className: 'muted' }, question.explanation));
}

function showSummary(previousRecord, isNewRecord) {
  const mistakes = engine.getMistakes(round);
  const total = round.questions.length;
  const canRepeatMistakes = getKnownMistakeIds().length > 0;

  show('h1',
    el('section', { className: 'card summary' },
      el('h1', { tabIndex: -1 }, `Twój wynik: ${round.score} pkt`),
      el('p', { className: isNewRecord ? 'text-correct' : 'muted' }, recordMessage(previousRecord, isNewRecord)),
      el('dl', { className: 'stats' },
        stat('Poprawne', `${total - mistakes.length} z ${total}`),
        stat('Najdłuższa seria', round.bestStreak)),
      el('div', { className: 'actions' },
        button('Zagraj ponownie', () => startRound({ mistakesOnly: false }), 'button primary'),
        canRepeatMistakes ? button('Powtórz błędy', () => startRound({ mistakesOnly: true })) : null,
        button('Ekran startowy', showStart))),
    el('section', { className: 'card' },
      el('h2', {}, 'Błędne odpowiedzi'),
      mistakes.length > 0
        ? el('ul', { className: 'mistakes' }, ...mistakes.map(renderMistake))
        : el('p', {}, 'Brak. Wszystkie odpowiedzi były poprawne!')));
}

// --- Start aplikacji ---

async function init() {
  try {
    const response = await fetch(new URL('../data/questions.json', import.meta.url));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    questions = await response.json();
  } catch (error) {
    console.error('Nie udało się wczytać pytań:', error);
    show('h1',
      el('section', { className: 'card' },
        el('h1', { tabIndex: -1 }, 'Nie udało się wczytać pytań'),
        el('p', {}, 'Sprawdź połączenie i spróbuj ponownie.'),
        button('Spróbuj ponownie', init, 'button primary')));
    return;
  }
  showStart();
}

init();
