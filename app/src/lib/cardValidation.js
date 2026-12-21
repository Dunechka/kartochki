// Возвращает сообщение об ошибке поля карточки по прежним правилам.
export function validateCardField(field, fields, categories) {
  const value = fields[field].trim()
  if (field === 'word' && value === '') return 'Введите слово или фразу.'
  if (field === 'translation' && value === '') return 'Введите перевод.'
  if (field === 'categoryId') {
    return categories.some(category => category.id === value)
      ? '' : 'Выберите существующую категорию или «Без категории».'
  }
  if (/[-−]\s*\d/.test(value)) return 'Отрицательные числа недопустимы.'
  const requiredText = field === 'word' || field === 'translation'
  const hasLetter = /\p{L}/u.test(value)
  const numberTranslation = field === 'translation' && /\p{L}/u.test(fields.word.trim()) && /^\+?\d+(?:[.,]\d+)?$/.test(value)
  if (requiredText && /^(undefined|null|nan)$/i.test(value)) return 'Введите текст вместо undefined, null или NaN.'
  if (value.length > 100) return 'Введите не более 100 символов.'
  if (/\d{9,}/.test(value) && !numberTranslation) return 'Не вводите 9 и более цифр подряд.'
  if (field === 'word' && !hasLetter) return 'Введите слово или фразу с буквами.'
  if (field === 'translation' && !hasLetter && !numberTranslation) return 'Введите перевод с буквами или перевод числа.'
  return ''
}
