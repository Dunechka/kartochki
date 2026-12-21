import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { useRef, useState } from 'react'
import EditCardForm from './EditCardForm'

// Показывает отфильтрованный список и действия выбора, изменения и удаления.
export default function DictionaryWords({ cards, categories, activeId, onlyUnknown, onSelect, onEdit, onDelete, onAdd }) {
 const [editingId, setEditingId] = useState(null)
 const [editSession, setEditSession] = useState(0)
 const listRef = useRef(null)
 const editRef = useRef(null)
 const addRef = useRef(null)
 const editButtons = useRef({})
 const visibleCards = onlyUnknown ? cards.filter(card => !card.known) : cards
 const editing = cards.find(card => card.id === editingId)

 // Закрывает редактор и возвращает фокус к исходной кнопке.
 function closeEditor() {
   const id = editingId
   setEditingId(null)
   requestAnimationFrame(() => (editButtons.current[id] ?? addRef.current)?.focus())
 }

 // Сохраняет исправления и закрывает редактор при успехе.
 function saveEdit(id, fields) {
   const message = onEdit(id, fields)
   if (!message) closeEditor()
   return message
 }

 // Удаляет выбранное слово только после подтверждения с его названием.
 function deleteCard(card) {
   if (!window.confirm(`Удалить карточку «${card.word}»?`)) return
   if (!onDelete(card.id)) return
   if (editingId === card.id) setEditingId(null)
   requestAnimationFrame(() => (listRef.current?.querySelector('[data-word-select]') ?? addRef.current)?.focus())
 }

 return <section aria-labelledby="words-heading" className="space-y-4">
 <h2 id="words-heading" className="text-xl font-bold">Слова</h2>
 <Button ref={addRef} onClick={onAdd} className="min-h-12">Добавить слово</Button>
 <div ref={editRef}>{editing && <EditCardForm key={`${editing.id}:${editSession}`} card={editing} categories={categories} onSave={saveEdit} onCancel={closeEditor} />}</div>
 <h3 className="font-semibold">Мои слова</h3>
 {visibleCards.length === 0 ? <p>{cards.length && onlyUnknown ? 'Слов со статусом «Не знаю» не осталось. Чтобы увидеть все слова, откройте «Учить» и выберите «Все слова».' : 'Новые слова появятся здесь.'}</p> : <ul ref={listRef} className="divide-y divide-card-outline">
 {visibleCards.map(card => <li key={card.id} className="min-w-0 space-y-2 py-4">
 <button type="button" data-word-select aria-current={card.id === activeId ? 'true' : undefined} onClick={() => onSelect(card.id)} className="flex min-h-12 w-full min-w-0 flex-col items-start gap-2 rounded-xl p-2 text-left [overflow-wrap:anywhere] hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary aria-[current=true]:bg-surface-container aria-[current=true]:ring-1 aria-[current=true]:ring-primary">
 <span lang="en" className="max-w-full text-xl font-semibold text-card-word">{card.word}</span>
 <Badge variant="outline" className="max-w-full whitespace-normal">{card.known ? 'Знаю' : 'Не знаю'}</Badge>
 </button>
 <p>{card.translation}</p>
 <p className="text-sm text-on-surface-variant">{categories.find(category => category.id === card.categoryId)?.name}</p>
 <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
 <Button ref={element => { editButtons.current[card.id] = element }} variant="outline" className="min-h-12" aria-label={`Изменить: ${card.word}`} onClick={() => { setEditingId(card.id); setEditSession(current => current + 1); requestAnimationFrame(() => editRef.current?.querySelector('input')?.focus()) }}>Изменить</Button>
 <Button variant="outline" className="min-h-12" aria-label={`Удалить: ${card.word}`} onClick={() => deleteCard(card)}>Удалить</Button>
 </div>
 </li>)}
 </ul>}
 </section>
}
