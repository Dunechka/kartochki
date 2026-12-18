import WordCard from './components/WordCard'
import './App.css'
import WordForm from './components/WordForm'
import { useState } from 'react'

// Показывает примеры карточек для изучения английского.
function App() {
  const [showWords, setShowWords] = useState(true)
  const [words, setWords] = useState([
    { word: 'leverage', translation: 'рычаг влияния', category: 'Работа', hint: 'Use your experience as leverage.' },
    { word: 'apple', translation: 'яблоко', category: 'Еда', hint: 'An apple a day.' },
    { word: 'book', translation: 'книга', category: 'Предметы', hint: '' },
  ])

  // Добавляет слово в новый массив, сохраняя прежние карточки.
  function addWord(newWord) {
    setWords((currentWords) => [...currentWords, { ...newWord, id: crypto.randomUUID() }])
  }

  return (
    <main className="min-h-screen bg-surface bg-page-glow px-4 py-8 font-sans text-on-surface sm:px-8 sm:py-16">
      <header className="mx-auto mb-8 max-w-[1080px]">
        <p className="mb-4 text-sm font-medium tracking-wide text-primary">Слова на каждый день</p>
        <h1 className="max-w-3xl text-3xl font-semibold leading-tight [overflow-wrap:anywhere] sm:text-4xl">
          Английский в карточках на React
        </h1>
      </header>
      <WordForm onAdd={addWord} />
      <p className="mx-auto mb-4 max-w-[1080px]">Всего слов: {words.length}</p>
      <div className="mx-auto mb-4 max-w-[1080px]">
        <button
          type="button"
          aria-expanded={showWords}
          onClick={() => setShowWords(!showWords)}
          className="min-h-11 rounded-xl bg-primary px-4 py-2 text-on-primary"
        >
          {showWords ? 'Скрыть слова' : 'Показать слова'}
        </button>
      </div>
      {showWords && <section aria-label="Карточки слов" className="mx-auto grid max-w-[1080px] grid-cols-1 gap-4 md:grid-cols-3">
        {words.map((item) => (
          <WordCard
            key={item.id ?? item.word}
            word={item.word}
            translation={item.translation}
            category={item.category}
            hint={item.hint}
          />
        ))}
      </section>}
    </main>
  )
}

export default App

