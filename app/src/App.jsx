import { useRef, useState } from 'react'
import { Button } from './components/ui/button'
import { Card, CardContent } from './components/ui/card'
import PageHeader from './components/PageHeader'
import DictionaryWords from './components/DictionaryWords'
import DictionaryCategories from './components/DictionaryCategories'
import LearningOverview from './components/LearningOverview'
import AboutProject from './components/AboutProject'
import AddCardDialog from './components/AddCardDialog'
import FlashcardPractice from './components/FlashcardPractice'
import { readDictionary, writeDictionary } from './lib/dictionary'
const sections = [{ id: 'learn', label: 'Учить' }, { id: 'words', label: 'Слова' }, { id: 'categories', label: 'Категории' }]
// Управляет словарём, обучением и диалогом добавления карточек.
export default function App() {
 const [dictionary, setDictionary] = useState(readDictionary)
 const [view, setView] = useState('learn')
 const [activeId, setActiveId] = useState(() => dictionary.cards[0]?.id ?? null)
 const [onlyUnknown, setOnlyUnknown] = useState(false)
 const [dialogOpen, setDialogOpen] = useState(false)
 const [storageError, setStorageError] = useState(dictionary.error)
 const [practiceRevision, setPracticeRevision] = useState(0)
 const openerRef = useRef(null)
 const cardRef = useRef(null)

 // Сохраняет изменения только после действия и успешной загрузки словаря.
 function saveDictionary(next) {
   const message = dictionary.error || writeDictionary(next)
   setStorageError(message)
   if (message) return message
   setDictionary(next)
   return ''
 }

 // Открывает диалог и запоминает кнопку для возврата фокуса.
 function openAdd(event) {
   openerRef.current = event.currentTarget
   setDialogOpen(true)
 }

 // Добавляет карточку в начало словаря и открывает её для обучения.
 function addCard(fields) {
   const card = { ...fields, id: crypto.randomUUID(), known: false }
   const message = saveDictionary({ ...dictionary, cards: [card, ...dictionary.cards] })
   if (message) return message
   setActiveId(card.id)
   setView('learn')
   return ''
 }

 // Меняет отметку без повторного увеличения счётчика и выбирает доступную карточку.
 function markCard(id, known) {
   const cards = dictionary.cards.map(card => card.id === id ? { ...card, known } : card)
   if (saveDictionary({ ...dictionary, cards })) return false
   if (onlyUnknown && known) setActiveId(cards.find(card => !card.known)?.id ?? null)
   return true
 }

 // Переключает фильтр и сохраняет текущую карточку, если она в нём доступна.
 function changeReview(unknown) {
   setOnlyUnknown(unknown)
   const available = unknown ? dictionary.cards.filter(card => !card.known) : dictionary.cards
   if (!available.some(card => card.id === activeId)) setActiveId(available[0]?.id ?? null)
 }

 // Выбирает слово из списка и открывает его английской стороной.
 function selectCard(id) {
   setActiveId(id)
   setPracticeRevision(current => current + 1)
   setView('learn')
   requestAnimationFrame(() => cardRef.current?.focus({ preventScroll: true }))
 }

 // Сохраняет исправления без изменения порядка и отметки знания.
 function editCard(id, fields) {
   const cards = dictionary.cards.map(card => card.id === id ? { ...card, ...fields } : card)
   const message = saveDictionary({ ...dictionary, cards })
   if (!message) setPracticeRevision(current => current + 1)
   return message
 }

 // Удаляет только выбранную карточку, сохраняя категории и цели.
 function deleteCard(id) {
   const cards = dictionary.cards.filter(card => card.id !== id)
   if (saveDictionary({ ...dictionary, cards })) return false
   if (activeId === id) {
     const available = onlyUnknown ? cards.filter(card => !card.known) : cards
     setActiveId(available[0]?.id ?? null)
     setPracticeRevision(current => current + 1)
   }
   return true
 }

 // Создаёт категорию с заданной целью после проверки формы.
 function createCategory(fields) {
   return saveDictionary({ ...dictionary, categories: [...dictionary.categories, { ...fields, id: crypto.randomUUID() }] })
 }

 // Меняет цель одной категории, сохраняя остальные данные словаря.
 function saveCategoryGoal(id, goal) {
   return saveDictionary({ ...dictionary, categories: dictionary.categories.map(category => category.id === id ? { ...category, goal } : category) })
 }

 // Переносит карточку в существующую категорию без изменения стороны и отметки.
 function changeCardCategory(id, categoryId) {
   if (!dictionary.categories.some(category => category.id === categoryId)) return
   saveDictionary({ ...dictionary, cards: dictionary.cards.map(card => card.id === id ? { ...card, categoryId } : card) })
 }
 return <div className="min-h-dvh overflow-x-clip bg-surface bg-page-glow px-4 py-4 font-sans text-on-surface [overflow-wrap:anywhere] sm:px-6 sm:py-6">
 <div className="mx-auto max-w-[1080px] min-w-0">
 <PageHeader />
 <nav aria-label="Разделы" className="mb-4 grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-3 sm:gap-4">{sections.map(section => <Button key={section.id} variant={view === section.id ? 'default' : 'outline'} className="min-h-12 min-w-11 px-2 text-base" aria-current={view === section.id ? 'page' : undefined} aria-controls="current-view" onClick={() => setView(section.id)}>{section.label}</Button>)}</nav>
 {storageError && <p role="status" className="mb-4 text-destructive">{storageError}</p>}
 <main id="current-view" className="mx-auto min-w-0 max-w-[680px]">
 <Card className="min-w-0 rounded-2xl border border-card-outline bg-panel text-on-surface"><CardContent className="min-w-0">
 <div hidden={view !== 'learn'}>
   <LearningOverview cards={dictionary.cards} />
   <FlashcardPractice key={practiceRevision} cards={dictionary.cards} categories={dictionary.categories} activeId={activeId} setActiveId={setActiveId} onlyUnknown={onlyUnknown} onReviewChange={changeReview} onMark={markCard} onAdd={openAdd} onCategoryChange={changeCardCategory} cardRef={cardRef} visible={view === 'learn'} />
 </div>
 <div hidden={view !== 'words'}><DictionaryWords {...dictionary} activeId={activeId} onlyUnknown={onlyUnknown} onSelect={selectCard} onEdit={editCard} onDelete={deleteCard} onAdd={openAdd} /></div>
 <div hidden={view !== 'categories'}><DictionaryCategories {...dictionary} onCreate={createCategory} onSaveGoal={saveCategoryGoal} /></div>
 </CardContent></Card>
 </main>
 <AddCardDialog open={dialogOpen} onOpenChange={setDialogOpen} categories={dictionary.categories} onAdd={addCard} openerRef={openerRef} cardRef={cardRef} />
 <AboutProject />
 <footer className="mt-8 text-center text-sm text-on-surface-variant">Карточки сохраняются в этом браузере.</footer>
 </div>
 </div>
}
