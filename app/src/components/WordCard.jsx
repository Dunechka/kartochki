// Показывает слово, перевод, категорию и непустую подсказку.
function WordCard({ word, translation, category, hint }) {
  const visibleHint = hint?.trim()

  return (
    <article className="min-w-0 rounded-2xl border border-card-outline bg-card-front p-6 text-card-text shadow-card [overflow-wrap:anywhere]">
      <p className="mb-8 text-sm font-medium text-card-gold">{category}</p>
      <h2 lang="en" className="mb-4 text-3xl font-semibold leading-tight text-card-word">{word}</h2>
      <p className="text-xl leading-relaxed">{translation}</p>
      {visibleHint && (
        <p lang="en" className="mt-6 border-t border-card-outline pt-4 text-base leading-relaxed text-on-surface-variant">
          {visibleHint}
        </p>
      )}
    </article>
  )
}

export default WordCard

