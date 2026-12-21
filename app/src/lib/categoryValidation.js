// Проверяет название категории, включая повторы без учёта регистра.
export function validateCategoryName(value, categories) {
  const name = value.trim()
  if (name === '') return 'Введите название категории.'
  if (/[-−]\s*\d/.test(name)) return 'Отрицательные числа недопустимы.'
  if (name.length > 100) return 'Введите не более 100 символов.'
  if (/\d{9,}/.test(name)) return 'Не вводите 9 и более цифр подряд.'
  if (categories.some(category => category.name.trim().toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru'))) return 'Такая категория уже есть.'
  return ''
}

// Проверяет целое число от 1 до 2000 либо пустое поле цели.
export function validateGoal(value, badInput = false) {
  const text = value.trim()
  const goal = Number(text)
  if (text.length > 100) return 'Введите не более 100 символов.'
  if (badInput || (text !== '' && (!/^\d+$/.test(text) || /\d{9,}/.test(text) || Number.isNaN(goal) || !Number.isSafeInteger(goal) || goal < 1 || goal > 2000))) {
    return 'Введите целое число от 1 до 2000 или очистите поле.'
  }
  return ''
}
