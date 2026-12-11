'use strict';

const tips = [
  'Повторяйте карточки каждый день хотя бы пять минут.',
  'Произносите английские слова вслух.',
  'Составьте короткую фразу с новым словом.',
  'Чаще возвращайтесь к словам, которые трудно запомнить.',
  'Вспомните перевод сами, прежде чем перевернуть карточку.'
];
let tipIndex = 0;

// Показывает приветствие по текущему часу и случайный совет.
function showGreeting() {
  const hour = new Date().getHours();
  let greeting;

  if (hour < 12) {
    greeting = 'Доброе утро';
  } else if (hour < 18) {
    greeting = 'Добрый день';
  } else {
    greeting = 'Добрый вечер';
  }

  tipIndex = Math.floor(Math.random() * tips.length);

  document.getElementById('greeting').textContent = greeting;
  document.getElementById('daily-tip').textContent = 'Совет дня: ' + tips[tipIndex];
}

// Показывает следующий совет и возвращается к первому после последнего.
function showNextTip() {
  tipIndex = tipIndex + 1;
  if (tipIndex >= tips.length) {
    tipIndex = 0;
  }
  document.getElementById('daily-tip').textContent = 'Совет дня: ' + tips[tipIndex];
}

showGreeting();
document.getElementById('next-tip').addEventListener("click", showNextTip);

const secondaryButtonClasses = 'min-h-12! min-w-11! max-w-full rounded-md! border! border-card-outline! bg-navigation! px-4! py-2! wrap-anywhere text-body! font-semibold! text-card-text! transition-colors! hover:enabled:bg-navigation-hover! hover:enabled:border-card-gold/38! hover:enabled:transform-none! active:enabled:transform-none! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-card-gold! disabled:opacity-45! cursor-pointer touch-manipulation duration-200 disabled:cursor-default!';
const storageKey = 'english-flashcards-v1';
const form = document.getElementById('add-form');
const wordInput = document.getElementById('word');
const translationInput = document.getElementById('translation');
const hintInput = document.getElementById('hint');
const hintToggle = document.getElementById('hint-toggle');
const cardHint = document.getElementById('card-hint');
const flashcard = document.getElementById('flashcard');
const previousCard = document.getElementById('previous-card');
const nextCard = document.getElementById('next-card');
const cardPosition = document.getElementById('card-position');
const knownButton = document.getElementById('known');
const unknownButton = document.getElementById('unknown');
const list = document.getElementById('word-list');
const storageMessage = document.getElementById('storage-message');
const categoryForm = document.getElementById('category-form');
const categoryName = document.getElementById('category-name');
const categoryGoal = document.getElementById('category-goal');
const newCategory = document.getElementById('new-category');
const activeCategory = document.getElementById('active-category');
const reviewMode = document.getElementById('review-mode');
const editPanel = document.getElementById('edit-panel');
const editForm = document.getElementById('edit-form');
const editWord = document.getElementById('edit-word');
const editTranslation = document.getElementById('edit-translation');
const editHint = document.getElementById('edit-hint');
const editCategory = document.getElementById('edit-category');
let editingId = null;
reviewMode.value = 'all';
let onlyUnknown = false;
const defaultCategory = { id: 'uncategorized', name: 'Без категории', goal: null };
const baseCategoryNames = ['Повседневное общение', 'Путешествия', 'Работа', 'Учёба', 'Еда', 'Дом', 'Здоровье', 'Хобби'];
let categories = [defaultCategory];
let cards = [];
let activeId = null;
let flipped = false;
let hintOpen = false;
let cardMotion = null;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Отменяет текущую анимацию смены карточки.
function cancelCardMotion() {
  if (!cardMotion) return;
  cardMotion.animation?.cancel();
  cardMotion = null;
}

// Блокирует кнопки карточки на время анимации.
function lockCardControls() {
  for (const button of [previousCard, nextCard, flashcard, knownButton, unknownButton, hintToggle]) {
    button.disabled = true;
  }
}

// Учитывает изменение настройки уменьшения движения.
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) flashcard.classList.remove('is-flipping');
  if (cardMotion) render();
});

const viewButtons = document.querySelectorAll('[data-view]');
const addPanel = document.getElementById('add-panel');
const addToggle = document.getElementById('add-toggle');
const practiceMode = document.getElementById('practice-mode');
let quiz = null;
practiceMode.value = 'cards';

// Переключает режим тренировки и обновляет тест.
function setPracticeMode(mode) {
  if (cardMotion) render();
  practiceMode.value = mode;
  document.getElementById('cards-practice').hidden = mode !== 'cards';
  document.getElementById('quiz-practice').hidden = mode !== 'quiz';
  renderQuiz();
}

// Возвращает перемешанную копию списка.
function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Убирает крайние пробелы и приводит перевод к нижнему регистру.
function translationKey(text) {
  return text.trim().toLocaleLowerCase('ru');
}

// Возвращает список переводов без повторов.
function quizTranslations() {
  // Сопоставляет нормализованный перевод с исходным текстом.
  return [...new Map(cards.map(card => [translationKey(card.translation), card.translation])).values()];
}

// Возвращает строку с данными словаря для отслеживания изменений.
function quizDictionary() {
  // Собирает данные карточки для сравнения версий словаря.
  return JSON.stringify(cards.map(({ id, word, translation, hint }) => [id, word, translation, hint]));
}

// Возвращает вопросы с неправильными ответами.
function quizMistakes() {
  // Отбирает вопросы, на которые дан неправильный ответ.
  return quiz.questions.filter(question => question.answer !== null &&
    translationKey(question.options[question.answer]) !== translationKey(question.translation));
}

// Обновляет вопросы, варианты ответов и результат теста.
function renderQuiz() {
  const enough = quizTranslations().length >= 4;
  document.getElementById('quiz-start').disabled = !enough;
  document.getElementById('quiz-shortage').hidden = enough;
  document.getElementById('quiz-add').hidden = enough;
  document.getElementById('quiz-launch').hidden = Boolean(quiz);
  document.getElementById('quiz-question').hidden = !quiz || quiz.finished;
  document.getElementById('quiz-result').hidden = !quiz?.finished;
  if (!quiz) return;
  if (quiz.finished) {
    document.getElementById('quiz-score').textContent = `Верно: ${quiz.score} из ${quiz.questions.length}`;
    const errors = quiz.questions.length - quiz.score;
    document.getElementById('quiz-errors').textContent = errors ? `Ошибок: ${errors}` : 'Без ошибок';
    document.getElementById('quiz-repeat').hidden = errors === 0;
    return;
  }
  const question = quiz.questions[quiz.index];
  document.getElementById('quiz-progress').textContent = `Вопрос ${quiz.index + 1} из ${quiz.questions.length}`;
  document.getElementById('quiz-word').textContent = question.word;
  const options = document.getElementById('quiz-options');
  options.replaceChildren();
  // Создаёт кнопку для каждого варианта ответа.
  question.options.forEach((text, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = "min-h-12! min-w-11! rounded-md! border! border-outline! bg-surface-container-high! bg-none! px-4! py-2! text-body! font-semibold! text-on-surface! shadow-level-0! transition-colors! hover:enabled:transform-none! hover:enabled:border-primary! hover:enabled:bg-primary-container! active:enabled:transform-none! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-primary! disabled:cursor-default! disabled:transform-none! min-w-0! wrap-anywhere text-left! disabled:opacity-100! [&.quiz-correct]:border-success! [&.quiz-correct]:bg-success-container! [&.quiz-correct]:text-on-success-container! [&.quiz-wrong]:border-error! [&.quiz-wrong]:bg-error-container! [&.quiz-wrong]:text-on-error-container! cursor-pointer touch-manipulation duration-200";
    const correct = translationKey(text) === translationKey(question.translation);
    const answered = question.answer !== null;
    button.textContent = text;
    button.disabled = answered;
    if (answered && correct) {
      button.classList.add('quiz-correct');
      button.textContent += ' — Верно';
    } else if (answered && question.answer === index) {
      button.classList.add('quiz-wrong');
      button.textContent += ' — Неверно';
    }
    // Сохраняет выбранный ответ и показывает результат проверки.
    button.addEventListener('click', () => {
      if (question.answer !== null) return;
      question.answer = index;
      if (correct) quiz.score++;
      renderQuiz();
      document.getElementById('quiz-next').focus();
    });
    options.append(button);
  });
  const selected = question.options[question.answer];
  document.getElementById('quiz-feedback').textContent = question.answer === null ? '' :
    translationKey(selected) === translationKey(question.translation) ? 'Верно' : `Неверно. Правильный ответ: ${question.translation}`;
  const next = document.getElementById('quiz-next');
  next.hidden = question.answer === null;
  next.textContent = quiz.index === quiz.questions.length - 1 ? 'Итог' : 'Далее';
}

// Переключает тренировку в выбранный режим.
practiceMode.addEventListener('change', () => setPracticeMode(practiceMode.value));
// Начинает новый раунд теста по переданным карточкам.
function startQuiz(roundCards = cards) {
  const translations = quizTranslations();
  if (translations.length < 4 || !roundCards.length) return;
  document.getElementById('quiz-reset-message').textContent = '';
  quiz = {
    dictionary: quizDictionary(),
    // Создаёт вопрос теста из карточки.
    questions: shuffled(roundCards).map(card => ({
      id: card.id, word: card.word, translation: card.translation, answer: null,
      // Отбирает переводы, отличающиеся от правильного ответа.
      options: shuffled([card.translation, ...shuffled(translations.filter(text =>
        translationKey(text) !== translationKey(card.translation))).slice(0, 3)])
    })),
    index: 0, score: 0, finished: false
  };
  renderQuiz();
  document.getElementById('quiz-word').focus();
}
// Запускает первый раунд теста.
document.getElementById('quiz-start').addEventListener('click', () => startQuiz());
// Запускает новый раунд теста.
document.getElementById('quiz-new').addEventListener('click', () => startQuiz());
// Запускает повторение вопросов с ошибками.
document.getElementById('quiz-repeat').addEventListener('click', () => {
  if (!quiz?.finished) return;
  // Получает идентификатор карточки из вопроса с ошибкой.
  const ids = new Set(quizMistakes().map(question => question.id));
  // Отбирает карточки для повторения ошибок.
  startQuiz(cards.filter(card => ids.has(card.id)));
});
// Показывает следующий вопрос или итог теста.
document.getElementById('quiz-next').addEventListener('click', () => {
  if (!quiz || quiz.finished || quiz.questions[quiz.index].answer === null) return;
  if (quiz.index === quiz.questions.length - 1) quiz.finished = true;
  else quiz.index++;
  renderQuiz();
  document.getElementById(quiz.finished ? 'quiz-result' : 'quiz-word').focus();
});
// Открывает добавление слова из теста.
document.getElementById('quiz-add').addEventListener('click', () => {
  showView('words');
  showAdd(true);
});

// Показывает выбранный раздел страницы.
function showView(name) {
  if (cardMotion) render();
  for (const view of document.querySelectorAll('.app-view')) {
    view.hidden = view.id !== `view-${name}`;
  }
  for (const button of viewButtons) {
    if (button.dataset.view === name) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
}

// Открывает или закрывает форму добавления слова.
function showAdd(open) {
  addPanel.hidden = !open;
  addToggle.setAttribute('aria-expanded', String(open));
  if (open) wordInput.focus();
  else addToggle.focus();
}

for (const button of viewButtons) {
  // Открывает раздел, указанный на кнопке.
  button.addEventListener('click', () => showView(button.dataset.view));
}
// Переключает видимость формы добавления слова.
addToggle.addEventListener('click', () => showAdd(addPanel.hidden));
// Закрывает форму добавления слова.
document.getElementById('add-close').addEventListener('click', () => showAdd(false));
// Открывает добавление слова из тренировки.
document.getElementById('practice-add').addEventListener('click', () => {
  showView('words');
  showAdd(true);
});

// Запускает анимацию переворота карточки.
function triggerFlipAnimation() {
  flashcard.classList.remove('is-flipping');
  if (reducedMotion.matches) return;
  void flashcard.offsetWidth;
  flashcard.classList.add('is-flipping');
}

for (const eventName of ['animationend', 'animationcancel']) {
  // Убирает признак переворота после завершения или отмены анимации.
  flashcard.addEventListener(eventName, () => {
    flashcard.classList.remove('is-flipping');
  });
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  const savedCards = Array.isArray(saved) ? saved : saved?.cards;
  if (!Array.isArray(savedCards)) throw new Error('Invalid cards');
  const categoryIds = new Set([defaultCategory.id]);
  const categoryNames = new Set([defaultCategory.name.toLocaleLowerCase('ru')]);
  if (Array.isArray(saved.categories)) {
    for (const category of saved.categories) {
      if (category?.id === defaultCategory.id) {
        defaultCategory.goal = Number.isSafeInteger(category.goal) && category.goal > 0 ? category.goal : null;
        continue;
      }
      if (!category || typeof category.id !== 'string' || !category.id || categoryIds.has(category.id) ||
          typeof category.name !== 'string' || !category.name.trim()) continue;
      const name = category.name.trim();
      if (categoryNames.has(name.toLocaleLowerCase('ru'))) continue;
      categories.push({ id: category.id, name, goal: Number.isSafeInteger(category.goal) && category.goal > 0 ? category.goal : null });
      categoryIds.add(category.id);
      categoryNames.add(name.toLocaleLowerCase('ru'));
    }
  }
  const ids = new Set();
  // Отбирает корректные сохранённые карточки без повторных идентификаторов.
  cards = savedCards.filter(card => {
    if (!card || typeof card.id !== 'string' || ids.has(card.id) ||
        typeof card.word !== 'string' || !card.word.trim() ||
        typeof card.translation !== 'string' || !card.translation.trim()) return false;
    ids.add(card.id);
    return true;
  // Подготавливает сохранённую карточку и заполняет недостающие значения.
  }).map(card => ({ id: card.id, word: card.word.trim(), translation: card.translation.trim(), known: card.known === true,
    categoryId: categoryIds.has(card.categoryId) ? card.categoryId : defaultCategory.id,
    hint: typeof card.hint === 'string' ? card.hint.trim() : '' }));
} catch {
  storageMessage.textContent = 'Не удалось загрузить карточки. Проверьте доступ к хранилищу браузера.';
}
for (const [index, name] of baseCategoryNames.entries()) {
  // Проверяет наличие категории с таким же названием.
  if (categories.some(category => category.name.trim().toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru'))) continue;
  let id = 'base-' + index;
  // Проверяет, занят ли идентификатор базовой категории.
  while (categories.some(category => category.id === id)) id += '-base';
  categories.push({ id, name, goal: null });
}
activeId = cards[0]?.id ?? null;

// Сохраняет карточки и категории и сбрасывает устаревший тест.
function save() {
  if (quiz && quiz.dictionary !== quizDictionary()) {
    quiz = null;
    document.getElementById('quiz-reset-message').textContent = 'Словарь изменился. Начните новый раунд';
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify({ cards, categories }));
    storageMessage.textContent = '';
  } catch {
    storageMessage.textContent = 'Не удалось сохранить карточки. После закрытия страницы изменения могут потеряться.';
  }
}

// Обновляет карточку, список слов, категории и показатели прогресса.
function render(preserveMotion = false) {
  if (!preserveMotion) cancelCardMotion();
  renderQuiz();
  // Отбирает карточки со статусом «Не знаю».
  const visibleCards = onlyUnknown ? cards.filter(card => !card.known) : cards;
  // Проверяет наличие текущей карточки среди видимых.
  if (!visibleCards.some(card => card.id === activeId)) {
    activeId = visibleCards[0]?.id ?? null;
    flipped = false;
    hintOpen = false;
  }
  // Находит текущую карточку по идентификатору.
  const active = cards.find(card => card.id === activeId);
  if (!active?.hint) hintOpen = false;
  previousCard.disabled = nextCard.disabled = visibleCards.length < 2;
  cardPosition.hidden = visibleCards.length === 0;
  // Находит позицию текущей карточки среди видимых.
  cardPosition.textContent = visibleCards.length ? `${visibleCards.findIndex(card => card.id === activeId) + 1} из ${visibleCards.length}` : '';
  hintToggle.disabled = !active?.hint;
  hintToggle.setAttribute('aria-expanded', String(hintOpen));
  cardHint.hidden = !hintOpen;
  cardHint.textContent = active?.hint ?? '';
  const reviewFinished = onlyUnknown && cards.length > 0 && visibleCards.length === 0;
  document.getElementById('practice-add').hidden = cards.length > 0 && !reviewFinished;
  document.getElementById('review-message').hidden = !reviewFinished;
  flashcard.hidden = reviewFinished;
  // Отбирает выученные карточки для общего счётчика.
  const knownCount = cards.filter(card => card.known).length;
  const percent = cards.length ? Math.round(knownCount / cards.length * 100) : 0;
  document.getElementById('overall-count').textContent = `Знаю ${knownCount} из ${cards.length} · ${percent}%`;
  document.getElementById('overall-progress').value = percent;
  const selectedCategory = newCategory.value;
  const selectedEditCategory = editCategory.value;
  for (const select of [newCategory, activeCategory, editCategory]) {
    select.replaceChildren();
    for (const category of categories) {
      const option = document.createElement('option');
      option.value = category.id;
      option.textContent = category.name;
      select.append(option);
    }
  }
  // Проверяет существование выбранной категории для добавления слова.
  newCategory.value = categories.some(category => category.id === selectedCategory) ? selectedCategory : defaultCategory.id;
  // Проверяет существование выбранной категории для редактирования.
  editCategory.value = categories.some(category => category.id === selectedEditCategory) ? selectedEditCategory : defaultCategory.id;
  activeCategory.value = active?.categoryId ?? defaultCategory.id;
  activeCategory.disabled = !active;
  const categoryList = document.getElementById('category-list');
  // Связывает сохранённую форму цели с идентификатором её поля.
  const goalForms = new Map(Array.from(categoryList.querySelectorAll('.goal-form'), goalForm =>
    [goalForm.querySelector('input').id, goalForm]));
  categoryList.replaceChildren();
  for (const category of categories) {
    const item = document.createElement('li');
    item.className = 'min-w-0 wrap-anywhere py-4';
    const heading = document.createElement('h3');
    heading.className = 'mb-2 mt-0 wrap-anywhere text-body font-bold text-card-gold-light';
    heading.textContent = category.name;
    // Отбирает карточки текущей категории.
    const categoryCards = cards.filter(card => card.categoryId === category.id);
    // Отбирает выученные карточки категории.
    const known = categoryCards.filter(card => card.known).length;
    const stats = document.createElement('p');
    stats.className = 'category-stats mb-4 mt-0 wrap-anywhere text-body text-on-surface-variant';
    stats.setAttribute('role', 'status');
    stats.textContent = `Добавлено: ${categoryCards.length} · Знаю: ${known} · ` +
      (category.goal ? `Цель: ${category.goal} · До цели: ${Math.max(category.goal - known, 0)}` : 'Цель не задана');
    const goalForm = document.createElement('form');
    goalForm.className = 'goal-form grid min-w-0 grid-cols-1 items-start gap-4! sm:grid-cols-[minmax(0,1fr)_auto]';
    goalForm.noValidate = true;
    const field = document.createElement('div');
    field.className = 'min-w-0';
    const label = document.createElement('label');
    label.className = 'mb-2! block wrap-anywhere text-label! font-semibold text-on-surface!';
    label.htmlFor = `goal-${category.id}`;
    label.textContent = 'Цель слов';
    const input = document.createElement('input');
    input.className = 'min-h-12! min-w-0! w-full! max-w-full! rounded-md! border! border-outline! bg-surface! px-4! py-2! text-body! text-card-text! hover:border-card-text/28! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-card-gold! aria-invalid:border-mark-error! aria-invalid:shadow-field-error!';
    input.id = label.htmlFor;
    input.type = 'number';
    input.min = '1';
    input.max = '2000';
    input.step = '1';
    input.inputMode = 'numeric';
    input.value = category.goal ? String(category.goal) : '';
    const hint = document.createElement('p');
    hint.id = `goal-hint-${category.id}`;
    hint.className = 'goal-hint mt-2 mb-0 wrap-anywhere text-label text-on-surface-variant';
    hint.textContent = 'Пустое поле — без цели.';
    const error = document.createElement('p');
    error.id = `goal-error-${category.id}`;
    error.className = 'error mt-2! mb-0 wrap-anywhere text-label! text-error! empty:hidden';
    error.setAttribute('aria-live', 'polite');
    input.setAttribute('aria-describedby', `${hint.id} ${error.id}`);
    const button = document.createElement('button');
    button.className = `${secondaryButtonClasses} mt-0 sm:mt-8`;
    button.type = 'submit';
    button.textContent = 'Сохранить цель';
    // Перепроверяет цель категории после изменения поля.
    input.addEventListener('input', () => {
      validateGoalField(input, error);
    });
    // Проверяет и сохраняет цель категории.
    goalForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!validateGoalField(input, error)) {
        input.focus();
        return;
      }
      const value = input.value.trim();
      category.goal = value === '' ? null : Number(value);
      save();
      render();
      document.getElementById(`goal-${category.id}`).focus();
    });
    field.append(label, input, hint, error);
    goalForm.append(field, button);
    item.append(heading, stats, goalForms.get(input.id) ?? goalForm);
    if (category.goal) {
      const percent = known >= category.goal ? 100 : Math.min(99, Math.round(known / category.goal * 100));
      const progressLabel = document.createElement('label');
      progressLabel.className = 'mb-2! block wrap-anywhere text-label! font-semibold text-on-surface! mt-4';
      progressLabel.htmlFor = `progress-${category.id}`;
      progressLabel.textContent = `К цели: ${percent}%`;
      const progress = document.createElement('progress');
      progress.className = 'mt-2 block h-3 w-full overflow-hidden rounded-sm border-0 bg-card-track accent-card-gold-light [&::-webkit-progress-bar]:bg-card-track [&::-webkit-progress-value]:bg-card-gold-light [&::-moz-progress-bar]:bg-card-gold-light';
      progress.id = progressLabel.htmlFor;
      progress.max = 100;
      progress.value = percent;
      progress.textContent = `${percent}%`;
      item.append(progressLabel, progress);
    }
    if (category.goal && (categoryCards.length < category.goal || known >= category.goal)) {
      const message = document.createElement('p');
      const reached = known >= category.goal;
      message.className = reached ? 'category-message goal-reached mt-4 mb-0 wrap-anywhere rounded-md border border-card-green/32 bg-card-green/14 px-4 py-2 text-label text-on-success-container' : 'category-message goal-shortage mt-4 mb-0 wrap-anywhere rounded-md border border-card-gold/30 bg-card-gold/14 px-4 py-2 text-label text-card-gold-light';
      message.setAttribute('role', 'status');
      message.textContent = reached ? 'Цель достигнута' : `Добавьте ещё ${category.goal - categoryCards.length}`;
      item.append(message);
    }
    categoryList.append(item);
  }
  flashcard.disabled = knownButton.disabled = unknownButton.disabled = !active;
  flashcard.classList.toggle('is-back', Boolean(active && flipped));
  document.getElementById('card-side').textContent = active ? (flipped ? 'Перевод' : 'Слово или фраза') : 'Пока нет карточек';
  document.getElementById('card-text').textContent = active ? (flipped ? active.translation : active.word) : 'Добавьте первое слово';
  document.getElementById('card-text').lang = active && !flipped ? 'en' : 'ru';
  document.getElementById('flip-hint').hidden = !active;
  knownButton.setAttribute('aria-pressed', String(Boolean(active?.known)));
  unknownButton.setAttribute('aria-pressed', String(Boolean(active && !active.known)));
  document.getElementById('learned-count').textContent = `Выучено: ${knownCount}`;
  const emptyList = document.getElementById('empty-list');
  emptyList.hidden = visibleCards.length > 0;
  emptyList.textContent = reviewFinished
    ? 'Слов со статусом «Не знаю» не осталось. Чтобы увидеть все слова, откройте «Учить» и выберите «Все слова».'
    : 'Новые слова появятся здесь.';
  list.replaceChildren();
  for (const card of visibleCards) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'word-item min-h-12! min-w-11! max-w-full rounded-md! border! border-card-outline! bg-transparent! px-4! py-2! wrap-anywhere text-body! font-semibold! text-card-text! transition-colors! hover:enabled:bg-card-text/4! hover:enabled:border-card-gold/38! hover:enabled:transform-none! active:enabled:transform-none! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-card-gold! disabled:opacity-45! flex w-full! flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 border-0! text-left! aria-[current=true]:bg-card-gold/12! aria-[current=true]:shadow-word-selected! cursor-pointer touch-manipulation duration-200 disabled:cursor-default!';
    button.setAttribute('aria-current', String(card.id === activeId));
    const label = document.createElement('span');
    label.className = 'word-label min-w-0 max-w-full wrap-anywhere font-semibold';
    label.lang = 'en';
    label.textContent = card.word;
    const status = document.createElement('span');
    status.className = 'word-status max-w-full shrink-0 wrap-anywhere rounded-xl bg-card-text/6 px-2 py-0 text-label font-semibold text-on-surface-variant in-[[aria-current=true]]:bg-card-gold/16 in-[[aria-current=true]]:text-card-gold-light';
    status.textContent = card.known ? 'Знаю' : 'Не знаю';
    button.append(label, status);
    // Открывает выбранное слово в режиме карточек.
    button.addEventListener('click', () => {
      activeId = card.id;
      flipped = false;
      hintOpen = false;
      render();
      showView('learn');
      setPracticeMode('cards');
      flashcard.focus();
    });
    item.append(button);
    const actions = document.createElement('div');
    actions.className = 'word-actions grid min-w-0 grid-cols-1 gap-2 px-4 pb-4 pt-2 sm:flex sm:flex-wrap';
    const editButton = document.createElement('button');
    editButton.className = secondaryButtonClasses;
    editButton.type = 'button';
    editButton.id = `edit-button-${card.id}`;
    editButton.textContent = 'Изменить';
    editButton.setAttribute('aria-label', `Изменить: ${card.word}`);
    // Открывает редактирование выбранной карточки.
    editButton.addEventListener('click', () => openEditor(card));
    actions.append(editButton);
    const deleteButton = document.createElement('button');
    deleteButton.className = secondaryButtonClasses;
    deleteButton.type = 'button';
    deleteButton.textContent = 'Удалить';
    deleteButton.setAttribute('aria-label', `Удалить: ${card.word}`);
    // Удаляет карточку после подтверждения и обновляет страницу.
    deleteButton.addEventListener('click', () => {
      if (!confirm(`Удалить карточку «${card.word}»?`)) return;
      // Оставляет все карточки, кроме удаляемой.
      cards = cards.filter(item => item.id !== card.id);
      if (editingId === card.id) closeEditor();
      save();
      render();
      const nextWord = list.querySelector('.word-item');
      if (nextWord) nextWord.focus();
      else addToggle.focus();
    });
    actions.append(deleteButton);
    item.append(actions);
    list.append(item);
  }
}

const addFields = [
  [wordInput, 'word-error'],
  [translationInput, 'translation-error'],
  [hintInput, 'hint-error'],
  [newCategory, 'new-category-error']
];

// Проверяет поле карточки по правилам его формы и показывает ошибку.
function validateCardField(input, errorId, wordField, translationField, categoryField) {
  const value = input.value.trim();
  let message = '';
  if (input === wordField && value === '') {
    message = 'Введите слово или фразу.';
  } else if (input === translationField && value === '') {
    message = 'Введите перевод.';
  } else if (input !== categoryField && /[-−]\s*\d/.test(value)) {
    message = 'Отрицательные числа недопустимы.';
  } else if (input === categoryField) {
    // Проверяет, что выбранная категория существует.
    const categoryExists = categories.some(category => category.id === value);
    if (!categoryExists) {
      message = 'Выберите существующую категорию или «Без категории».';
    }
  } else {
    const requiredText = input === wordField || input === translationField;
    const hasLetter = /\p{L}/u.test(value);
    const numberTranslation = input === translationField &&
      /\p{L}/u.test(wordField.value.trim()) && /^\+?\d+(?:[.,]\d+)?$/.test(value);
    if (requiredText && /^(undefined|null|nan)$/i.test(value)) {
      message = 'Введите текст вместо undefined, null или NaN.';
    } else if (value.length > 100) {
      message = 'Введите не более 100 символов.';
    } else if (/\d{9,}/.test(value) && !numberTranslation) {
      message = 'Не вводите 9 и более цифр подряд.';
    } else if (input === wordField && !hasLetter) {
      message = 'Введите слово или фразу с буквами.';
    } else if (input === translationField && !hasLetter && !numberTranslation) {
      message = 'Введите перевод с буквами или перевод числа.';
    }
  }
  input.setAttribute('aria-invalid', String(message !== ''));
  document.getElementById(errorId).textContent = message;
  return message === '';
}

for (const [input, errorId] of addFields) {
  // Перепроверяет изменённое поле и зависимый от слова перевод.
  input.addEventListener(input === newCategory ? 'change' : 'input', () => {
    validateCardField(input, errorId, wordInput, translationInput, newCategory);
    if (input === wordInput) {
      validateCardField(translationInput, 'translation-error', wordInput, translationInput, newCategory);
    }
  });
}

// Проверяет поля и сохраняет новую карточку.
form.addEventListener('submit', event => {
  event.preventDefault();
  let firstInvalid = null;
  for (const [input, errorId] of addFields) {
    const valid = validateCardField(input, errorId, wordInput, translationInput, newCategory);
    if (!valid && firstInvalid === null) {
      firstInvalid = input;
    }
  }
  if (firstInvalid !== null) {
    firstInvalid.focus();
    return;
  }
  const card = { id: crypto.randomUUID(), word: wordInput.value.trim(), translation: translationInput.value.trim(), known: false, categoryId: newCategory.value, hint: hintInput.value.trim() };
  cards.unshift(card);
  activeId = card.id;
  flipped = false;
  hintOpen = false;
  save();
  form.reset();
  render();
  addPanel.hidden = true;
  addToggle.setAttribute('aria-expanded', 'false');
  showView('learn');
  setPracticeMode('cards');
  flashcard.focus();
});
const editFields = [
  [editWord, 'edit-word-error'],
  [editTranslation, 'edit-translation-error'],
  [editHint, 'edit-hint-error'],
  [editCategory, 'edit-category-error']
];

for (const [input, errorId] of editFields) {
  // Перепроверяет поле редактора и зависимый от слова перевод.
  input.addEventListener(input === editCategory ? 'change' : 'input', () => {
    validateCardField(input, errorId, editWord, editTranslation, editCategory);
    if (input === editWord) {
      validateCardField(editTranslation, 'edit-translation-error', editWord, editTranslation, editCategory);
    }
  });
}

// Заполняет и открывает форму редактирования карточки.
function openEditor(card) {
  editingId = card.id;
  editWord.value = card.word;
  editTranslation.value = card.translation;
  editHint.value = card.hint;
  editCategory.replaceChildren();
  for (const category of categories) {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.name;
    editCategory.append(option);
  }
  editCategory.value = card.categoryId;
  for (const [input, errorId] of editFields) {
    input.setAttribute('aria-invalid', 'false');
    document.getElementById(errorId).textContent = '';
  }
  editPanel.hidden = false;
  editWord.focus();
}

// Закрывает форму редактирования и возвращает фокус.
function closeEditor() {
  const button = document.getElementById(`edit-button-${editingId}`);
  editingId = null;
  editPanel.hidden = true;
  editForm.reset();
  if (button) button.focus();
  else addToggle.focus();
}

// Проверяет поля и сохраняет изменения карточки.
editForm.addEventListener('submit', event => {
  event.preventDefault();
  // Находит редактируемую карточку по идентификатору.
  const card = cards.find(card => card.id === editingId);
  if (!card) { closeEditor(); return; }
  let firstInvalid = null;
  for (const [input, errorId] of editFields) {
    const valid = validateCardField(input, errorId, editWord, editTranslation, editCategory);
    if (!valid && firstInvalid === null) {
      firstInvalid = input;
    }
  }
  if (firstInvalid !== null) {
    firstInvalid.focus();
    return;
  }
  card.word = editWord.value.trim();
  card.translation = editTranslation.value.trim();
  card.hint = editHint.value.trim();
  card.categoryId = editCategory.value;
  flipped = false;
  hintOpen = false;
  save();
  render();
  closeEditor();
});
document.getElementById('edit-cancel').addEventListener('click', closeEditor);

// Проверяет цель и показывает ошибку под её полем.
function validateGoalField(input, error) {
  const value = input.value.trim();
  const goal = Number(value);
  let message = '';
  if (value.length > 100) {
    message = 'Введите не более 100 символов.';
  } else if (input.validity.badInput || (value !== '' &&
      (!/^\d+$/.test(value) || /\d{9,}/.test(value) || Number.isNaN(goal) ||
       !Number.isSafeInteger(goal) || goal < 1 || goal > 2000))) {
    message = 'Введите целое число от 1 до 2000 или очистите поле.';
  }
  error.textContent = message;
  input.setAttribute('aria-invalid', String(message !== ''));
  return message === '';
}

// Проверяет название новой категории и показывает ошибку под полем.
function validateCategoryName() {
  const name = categoryName.value.trim();
  // Проверяет совпадение названия с существующей категорией без учёта регистра.
  const duplicate = categories.some(category => category.name.trim().toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru'));
  let message = '';
  if (name === '') {
    message = 'Введите название категории.';
  } else if (/[-−]\s*\d/.test(name)) {
    message = 'Отрицательные числа недопустимы.';
  } else if (name.length > 100) {
    message = 'Введите не более 100 символов.';
  } else if (/\d{9,}/.test(name)) {
    message = 'Не вводите 9 и более цифр подряд.';
  } else if (duplicate) {
    message = 'Такая категория уже есть.';
  }
  categoryName.setAttribute('aria-invalid', String(message !== ''));
  document.getElementById('category-error').textContent = message;
  return message === '';
}

categoryName.addEventListener('input', validateCategoryName);
// Перепроверяет цель новой категории после изменения поля.
categoryGoal.addEventListener('input', () => {
  validateGoalField(categoryGoal, document.getElementById('category-goal-error'));
});

// Проверяет название и цель и создаёт категорию.
categoryForm.addEventListener('submit', event => {
  event.preventDefault();
  const validName = validateCategoryName();
  const validGoal = validateGoalField(categoryGoal, document.getElementById('category-goal-error'));
  if (!validName) {
    categoryName.focus();
    return;
  } else if (!validGoal) {
    categoryGoal.focus();
    return;
  }
  const name = categoryName.value.trim();
  const goalValue = categoryGoal.value.trim();
  const goal = goalValue === '' ? null : Number(goalValue);
  categories.push({ id: crypto.randomUUID(), name, goal });
  save();
  categoryForm.reset();
  render();
  categoryName.focus();
});
// Сохраняет выбранную категорию текущей карточки.
activeCategory.addEventListener('change', () => {
  // Находит текущую карточку для смены категории.
  const active = cards.find(card => card.id === activeId);
  // Проверяет существование выбранной категории.
  if (!active || !categories.some(category => category.id === activeCategory.value)) return;
  active.categoryId = activeCategory.value;
  save();
  render();
});
// Переключает показ всех или только невыученных карточек.
reviewMode.addEventListener('change', () => {
  onlyUnknown = reviewMode.value === 'unknown';
  flipped = false;
  hintOpen = false;
  render();
});
// Переворачивает карточку и запускает анимацию.
flashcard.addEventListener('click', () => {
  if (cardMotion) return;
  flipped = !flipped;
  render();
  triggerFlipAnimation();
});
// Показывает или скрывает подсказку текущей карточки.
hintToggle.addEventListener('click', () => {
  // Находит текущую карточку для показа подсказки.
  const active = cards.find(card => card.id === activeId);
  if (!active?.hint) return;
  hintOpen = !hintOpen;
  render();
});
// Сохраняет отметку о знании текущей карточки.
function mark(known) {
  if (cardMotion) return;
  // Находит текущую карточку для изменения отметки.
  const active = cards.find(card => card.id === activeId);
  if (!active) return;
  active.known = known;
  save();
  const restoreReviewFocus = document.activeElement === knownButton;
  render();
  if (restoreReviewFocus && knownButton.disabled) reviewMode.focus();
}
// Переключает карточку в указанном направлении с анимацией.
async function moveCard(direction) {
  if (cardMotion || flashcard.classList.contains('is-flipping')) return;
  // Отбирает невыученные карточки для переключения.
  const visibleCards = onlyUnknown ? cards.filter(card => !card.known) : cards;
  if (visibleCards.length < 2) return;
  // Находит позицию текущей карточки для переключения.
  const index = visibleCards.findIndex(card => card.id === activeId);
  const targetId = visibleCards[(index + direction + visibleCards.length) % visibleCards.length].id;
  // Выбирает целевую карточку и показывает её лицевую сторону.
  const selectTarget = () => {
    activeId = targetId;
    flipped = false;
    hintOpen = false;
    render(true);
  };
  if (reducedMotion.matches || typeof flashcard.animate !== 'function') {
    selectTarget();
    return;
  }
  const focusedArrow = [previousCard, nextCard].includes(document.activeElement) ? document.activeElement : null;
  const motion = { animation: null };
  cardMotion = motion;
  lockCardControls();
  const center = { transform: 'perspective(900px) translateX(0) translateZ(0) rotateY(0deg)', opacity: 1 };
  // Создаёт параметры положения карточки у края анимации.
  const edge = sign => ({
    transform: `perspective(900px) translateX(${sign * 60}%) translateZ(-120px) rotateY(${-sign * 35}deg)`,
    opacity: 0
  });
  const timing = { duration: 200, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'both' };
  try {
    motion.animation = flashcard.animate([center, edge(-direction)], timing);
    await motion.animation.finished;
    if (cardMotion !== motion) return;
    selectTarget();
    lockCardControls();
    motion.animation.cancel();
    motion.animation = flashcard.animate([edge(direction), center], timing);
    await motion.animation.finished;
  } catch (error) {
    // Отмена анимации отклоняет её обещание завершения.
    if (error.name !== 'AbortError') console.error(error);
  } finally {
    if (cardMotion === motion) {
      cancelCardMotion();
      render();
      if (focusedArrow && !focusedArrow.disabled &&
          (document.activeElement === document.body || document.activeElement === focusedArrow)) {
        focusedArrow.focus({ preventScroll: true });
      }
    }
  }
}
// Переключает на предыдущую карточку.
previousCard.addEventListener('click', () => moveCard(-1));
// Переключает на следующую карточку.
nextCard.addEventListener('click', () => moveCard(1));
// Отмечает текущую карточку как выученную.
knownButton.addEventListener('click', () => mark(true));
// Отмечает текущую карточку как невыученную.
unknownButton.addEventListener('click', () => mark(false));
render();
