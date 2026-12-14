import WordCard from './components/WordCard'
import './App.css'

// Показывает примеры карточек для изучения английского.
function App() {
  const words = [
    { word: 'leverage', translation: 'рычаг влияния', category: 'Работа', hint: 'Use your experience as leverage.' },
    { word: 'apple', translation: 'яблоко', category: 'Еда', hint: 'An apple a day.' },
    { word: 'book', translation: 'книга', category: 'Предметы', hint: '' },
  ]

  return (
    <main className="min-h-screen bg-surface bg-page-glow px-4 py-8 font-sans text-on-surface sm:px-8 sm:py-16">
      <header className="mx-auto mb-8 max-w-[1080px]">
        <p className="mb-4 text-sm font-medium tracking-wide text-primary">Слова на каждый день</p>
        <h1 className="max-w-3xl text-3xl font-semibold leading-tight [overflow-wrap:anywhere] sm:text-4xl">
          Английский в карточках на React
        </h1>
      </header>
      <section aria-label="Карточки слов" className="mx-auto grid max-w-[1080px] grid-cols-1 gap-4 md:grid-cols-3">
        {words.map((item) => (
          <WordCard
            key={item.word}
            word={item.word}
            translation={item.translation}
            category={item.category}
            hint={item.hint}
          />
        ))}
      </section>
    </main>
  )
}

export default App

