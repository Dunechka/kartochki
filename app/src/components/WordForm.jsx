import { useRef, useState } from 'react'

// Показывает управляемую форму добавления слова.
function WordForm({ onAdd }) {
  const [word, setWord] = useState('')
  const [translation, setTranslation] = useState('')
  const [hint, setHint] = useState('')
  const [errors, setErrors] = useState({})
  const wordInput = useRef(null)
  const translationInput = useRef(null)
  const inputClass = 'min-h-11 min-w-0 w-full rounded-lg border border-outline bg-surface px-4 py-2 text-on-surface'

  // Проверяет поля и передаёт новое слово родительскому компоненту.
  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {
      word: word.trim() === '' ? 'Введите слово.' : '',
      translation: translation.trim() === '' ? 'Введите перевод.' : '',
    }
    setErrors(nextErrors)
    if (nextErrors.word || nextErrors.translation) {
      (nextErrors.word ? wordInput : translationInput).current.focus()
    } else {
      onAdd({ word: word.trim(), translation: translation.trim(), hint: hint.trim(), category: 'Без категории' })
      setWord('')
      setTranslation('')
      setHint('')
    }
  }

  return (
    <section aria-labelledby="word-form-title" className="mx-auto mb-8 min-w-0 max-w-[1080px] rounded-2xl border border-card-outline bg-card-front p-6 text-card-text shadow-card [overflow-wrap:anywhere]">
      <h2 id="word-form-title" className="mb-4 text-2xl font-semibold">Добавить слово</h2>
      <form onSubmit={handleSubmit} noValidate className="grid min-w-0 gap-4">
        <div className="min-w-0">
          <label htmlFor="word" className="mb-2 block">Слово</label>
          <input ref={wordInput} id="word" type="text" value={word} onChange={(event) => setWord(event.target.value)} aria-invalid={Boolean(errors.word)} aria-describedby={errors.word ? 'word-error' : undefined} className={inputClass} />
          {errors.word && <p id="word-error" role="alert" className="mt-2 text-card-gold">{errors.word}</p>}
        </div>
        <div className="min-w-0">
          <label htmlFor="translation" className="mb-2 block">Перевод</label>
          <input ref={translationInput} id="translation" type="text" value={translation} onChange={(event) => setTranslation(event.target.value)} aria-invalid={Boolean(errors.translation)} aria-describedby={errors.translation ? 'translation-error' : undefined} className={inputClass} />
          {errors.translation && <p id="translation-error" role="alert" className="mt-2 text-card-gold">{errors.translation}</p>}
        </div>
        <div className="min-w-0">
          <label htmlFor="hint" className="mb-2 block">Подсказка (необязательно)</label>
          <input id="hint" type="text" value={hint} onChange={(event) => setHint(event.target.value)} className={inputClass} />
        </div>
        <button type="submit" className="min-h-11 rounded-xl bg-primary px-4 py-2 font-medium text-surface sm:justify-self-start">Добавить слово</button>
      </form>
    </section>
  )
}

export default WordForm
