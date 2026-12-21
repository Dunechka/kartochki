// Приводит перевод к общему виду для сравнения вариантов.
export function translationKey(text) {
  return text.trim().toLocaleLowerCase('ru')
}

// Возвращает перемешанную копию массива.
function shuffled(items) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

// Выделяет изменения текста и состава карточек, не учитывая отметки и категории.
export function quizDictionary(cards) {
  return JSON.stringify(cards.map(({ id, word, translation, hint }) => [id, word, translation, hint]))
}

// Возвращает разные переводы без повторов из-за регистра и пробелов.
export function quizTranslations(cards) {
  return [...new Map(cards.map(card => [translationKey(card.translation), card.translation])).values()]
}

// Создаёт раунд по всем карточкам либо по ошибкам с вариантами из всего словаря.
export function createQuiz(cards, roundCards = cards) {
  const translations = quizTranslations(cards)
  if (translations.length < 4 || roundCards.length === 0) return null
  return {
    questions: shuffled(roundCards).map(card => ({
      id: card.id, word: card.word, translation: card.translation, answer: null,
      options: shuffled([card.translation, ...shuffled(translations.filter(text => translationKey(text) !== translationKey(card.translation))).slice(0, 3)]),
    })),
    index: 0, score: 0, finished: false,
  }
}

// Учитывает первый ответ на текущий вопрос и оставляет остальные попытки без изменений.
export function answerQuiz(round, option) {
  if (!round || round.finished) return round
  const question = round.questions[round.index]
  if (question.answer !== null || !Number.isInteger(option) || option < 0 || option >= question.options.length) return round
  const correct = translationKey(question.options[option]) === translationKey(question.translation)
  return { ...round, score: round.score + Number(correct), questions: round.questions.map((item, index) => index === round.index ? { ...item, answer: option } : item) }
}

// Переходит к следующему вопросу либо завершает отвеченный раунд.
export function advanceQuiz(round) {
  if (!round || round.finished || round.questions[round.index].answer === null) return round
  return round.index === round.questions.length - 1 ? { ...round, finished: true } : { ...round, index: round.index + 1 }
}

// Возвращает вопросы с неверными ответами последнего раунда.
export function quizMistakes(round) {
  if (!round) return []
  return round.questions.filter(question => question.answer !== null && translationKey(question.options[question.answer]) !== translationKey(question.translation))
}
