// Показывает общий прогресс сохранённого словаря.
export default function LearningOverview({ cards }) {
 const known = cards.filter(card => card.known).length
 const percent = cards.length ? Math.round(known / cards.length * 100) : 0
 return <section aria-labelledby="progress-heading" className="space-y-2">
 <h2 id="progress-heading" className="text-sm font-semibold text-on-surface-variant">Общий прогресс</h2>
 <p>Знаю {known} из {cards.length} · {percent}%</p>
 <progress className="h-2 w-full accent-primary" max="100" value={percent} aria-labelledby="progress-heading" />
 </section>
}
