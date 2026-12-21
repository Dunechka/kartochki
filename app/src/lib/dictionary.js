const storageKey = 'english-flashcards-v1';

// Сохраняет совместимый словарь и возвращает сообщение при ошибке.
export function writeDictionary(dictionary) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ cards: dictionary.cards, categories: dictionary.categories }))
    return ''
  } catch {
    return 'Не удалось сохранить карточки. Проверьте доступ к хранилищу браузера.'
  }
}
// Читает прежние форматы словаря без записи в хранилище.
export function readDictionary() {
  const defaultCategory = { id: 'uncategorized', name: 'Без категории', goal: null };
  const baseCategoryNames = ['Повседневное общение', 'Путешествия', 'Работа', 'Учёба', 'Еда', 'Дом', 'Здоровье', 'Хобби'];
  const categories = [defaultCategory];
  let cards = [];
  let error = '';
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
    error = 'Не удалось загрузить карточки. Проверьте доступ к хранилищу браузера.';
  }
  for (const [index, name] of baseCategoryNames.entries()) {
    // Проверяет наличие категории с таким же названием.
    if (categories.some(category => category.name.trim().toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru'))) continue;
    let id = 'base-' + index;
    // Проверяет, занят ли идентификатор базовой категории.
    while (categories.some(category => category.id === id)) id += '-base';
    categories.push({ id, name, goal: null });
  }

  return { cards, categories, error };
}
