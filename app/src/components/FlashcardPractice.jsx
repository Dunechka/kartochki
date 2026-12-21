import { useEffect, useRef, useState } from 'react'
import { Button } from './ui/button'
import { Label } from './ui/label'

// Показывает карточку с переворотом, подсказкой и сменой с прежней анимацией.
export default function FlashcardPractice({ cards, categories, activeId, setActiveId, onlyUnknown, onReviewChange, onMark, onAdd, onCategoryChange, cardRef, visible }) {
  const [cardState, setCardState] = useState({ key: '', flipped: false, hintOpen: false })
  const [busy, setBusy] = useState(false)
  const [previousVisible, setPreviousVisible] = useState(visible)
  const motion = useRef(null)
  const locked = useRef(false)
  const reviewRef = useRef(null)
  const visibleCards = onlyUnknown ? cards.filter(card => !card.known) : cards
  const active = visibleCards.find(card => card.id === activeId) ?? visibleCards[0]
  const index = visibleCards.findIndex(card => card.id === active?.id)
  const reviewFinished = onlyUnknown && cards.length > 0 && !active
  const cardKey = `${active?.id ?? ''}:${onlyUnknown}`
  const flipped = cardState.key === cardKey && cardState.flipped
  const hintOpen = cardState.key === cardKey && cardState.hintOpen
  if (cardState.key !== cardKey) setCardState({ key: cardKey, flipped: false, hintOpen: false })
  if (previousVisible !== visible) {
    setPreviousVisible(visible)
    setBusy(false)
  }

  // Останавливает текущую анимацию и снимает блокировку кнопок.
  function cancelMotion() {
    const current = motion.current
    motion.current = null
    current?.animation?.cancel()
    locked.current = false
    setBusy(false)
  }

  // Отменяет анимацию при уходе из раздела и изменении настройки движения.
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    preference.addEventListener('change', cancelMotion)
    return () => {
      preference.removeEventListener('change', cancelMotion)
      const current = motion.current
      motion.current = null
      current?.animation?.cancel()
      locked.current = false
    }
  }, [visible])

  // Переворачивает карточку с учётом уменьшения движения.
  async function flipCard() {
    if (!active || locked.current) return
    const restoreCardFocus = document.activeElement === cardRef.current
    setCardState({ key: cardKey, flipped: !flipped, hintOpen })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !cardRef.current?.animate) return
    const current = { animation: null }
    motion.current = current
    locked.current = true
    setBusy(true)
    try {
      current.animation = cardRef.current.animate([
        { transform: 'rotateY(0deg) scale(1)' },
        { transform: 'rotateY(88deg) scale(.97)', offset: .48 },
        { transform: 'rotateY(-88deg) scale(.97)', offset: .52 },
        { transform: 'rotateY(0deg) scale(1)' },
      ], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
      await current.animation.finished
    } catch (error) {
      if (error.name !== 'AbortError') console.error(error)
    } finally {
      if (motion.current === current) {
        cancelMotion()
        requestAnimationFrame(() => {
          if (restoreCardFocus && document.activeElement === document.body) cardRef.current?.focus({ preventScroll: true })
        })
      }
    }
  }

  // Меняет карточку двумя фазами ухода и появления, сохраняя фокус стрелки.
  async function moveCard(direction, event) {
    if (locked.current || visibleCards.length < 2) return
    const arrow = event.currentTarget
    const target = visibleCards[(index + direction + visibleCards.length) % visibleCards.length]
    // Выбирает новую карточку лицевой стороной.
    function selectTarget() {
      setActiveId(target.id)
      setCardState({ key: `${target.id}:${onlyUnknown}`, flipped: false, hintOpen: false })
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !cardRef.current?.animate) {
      selectTarget()
      return
    }
    const current = { animation: null }
    motion.current = current
    locked.current = true
    setBusy(true)
    const center = { transform: 'perspective(900px) translateX(0) translateZ(0) rotateY(0deg)', opacity: 1 }
    // Возвращает положение карточки у края анимации.
    const edge = sign => ({ transform: `perspective(900px) translateX(${sign * 60}%) translateZ(-120px) rotateY(${-sign * 35}deg)`, opacity: 0 })
    const timing = { duration: 200, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'both' }
    try {
      current.animation = cardRef.current.animate([center, edge(-direction)], timing)
      await current.animation.finished
      if (motion.current !== current) return
      selectTarget()
      current.animation.cancel()
      current.animation = cardRef.current.animate([edge(direction), center], timing)
      await current.animation.finished
    } catch (error) {
      if (error.name !== 'AbortError') console.error(error)
    } finally {
      if (motion.current === current) {
        cancelMotion()
        requestAnimationFrame(() => {
          if (arrow.isConnected && !arrow.disabled && (document.activeElement === document.body || document.activeElement === arrow)) arrow.focus({ preventScroll: true })
        })
      }
    }
  }

  // Сохраняет отметку и возвращает фокус к фильтру после завершения повторения.
  function markCard(known) {
    if (!active || locked.current) return
    const saved = onMark(active.id, known)
    if (saved && known && onlyUnknown && visibleCards.length === 1) reviewRef.current?.focus()
  }

  return <section aria-labelledby="practice-heading" className="mt-2 min-w-0 space-y-2">
    <h2 id="practice-heading" className="sr-only">Учить слова</h2>
    <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
    <Label htmlFor="review-mode">Повторение</Label>
    <select id="review-mode" ref={reviewRef} value={onlyUnknown ? 'unknown' : 'all'} onChange={event => { cancelMotion(); onReviewChange(event.target.value === 'unknown') }} className="min-h-11 w-full min-w-0 rounded-xl border border-outline bg-surface px-4 py-2 focus-visible:outline-2 focus-visible:outline-primary">
      <option value="all">Все слова</option><option value="unknown">Только невыученные</option>
    </select>
    </div>
    {reviewFinished ? <p role="status" className="py-4">Все слова выучены! Добавьте новые или выберите «Все слова».</p> : <>
      <div className="flex min-w-0 items-center justify-between gap-2">
        <Button variant="outline" aria-label="Предыдущая карточка" disabled={busy || visibleCards.length < 2} onClick={event => moveCard(-1, event)} className="min-h-11 min-w-11">←</Button>
        <p aria-live="polite" className="text-sm">{active ? `${index + 1} из ${visibleCards.length}` : 'Нет карточек'}</p>
        <Button variant="outline" aria-label="Следующая карточка" disabled={busy || visibleCards.length < 2} onClick={event => moveCard(1, event)} className="min-h-11 min-w-11">→</Button>
      </div>
      <div className="-mx-1 overflow-x-clip px-1 py-1">
      <button ref={cardRef} type="button" disabled={!active || busy} onClick={flipCard} aria-label={active ? (flipped ? 'Перевод: ' + active.translation + '. Показать слово' : 'Слово: ' + active.word + '. Показать перевод') : 'Пока нет карточек'} className={`flex min-h-28 w-full min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border border-card-gold/40 px-4 py-4 text-center shadow-card [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-100 ${flipped ? 'bg-card-back' : 'bg-card-front'}`}>
        <span lang={flipped ? 'ru' : 'en'} className="max-w-full whitespace-pre-wrap text-2xl font-bold text-card-word sm:text-3xl">{active ? flipped ? active.translation : active.word : 'Добавьте первое слово'}</span>
        <span className="text-sm text-on-surface-variant">{active ? 'Нажмите, чтобы перевернуть' : 'Начните свой словарь'}</span>
      </button>
      </div>
    </>}
    <div className="grid grid-cols-2 gap-2">
      <Button disabled={!active || busy} aria-pressed={active?.known === true} onClick={() => markCard(true)} className="min-h-12 aria-pressed:ring-2 aria-pressed:ring-success">Знаю</Button>
      <Button disabled={!active || busy} variant="outline" aria-pressed={active?.known === false} onClick={() => markCard(false)} className="min-h-12 aria-pressed:border-destructive aria-pressed:text-destructive">Не знаю</Button>
    </div>
    {(!cards.length || reviewFinished) && <Button onClick={onAdd} className="min-h-12 w-full sm:w-auto">Добавить слово</Button>}
    <Button variant="outline" disabled={!active?.hint || busy} aria-expanded={Boolean(active?.hint && hintOpen)} aria-controls="card-hint" onClick={() => setCardState({ key: cardKey, flipped, hintOpen: !hintOpen })} className="min-h-11">Подсказка</Button>
    {active?.hint && hintOpen && <p id="card-hint" className="whitespace-pre-wrap rounded-lg border-l-4 border-primary bg-surface-container p-4">{active.hint}</p>}
    <div className="min-w-0 space-y-2">
      <Label htmlFor="active-category">Категория карточки</Label>
      <select id="active-category" disabled={!active || busy} value={active?.categoryId ?? 'uncategorized'} onChange={event => onCategoryChange(active.id, event.target.value)} className="min-h-12 w-full min-w-0 rounded-xl border border-outline bg-surface px-4 py-2 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50">
        {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
      </select>
    </div>
  </section>
}
