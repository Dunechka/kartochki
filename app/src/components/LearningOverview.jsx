// Показывает общий прогресс сохранённого словаря.
export default function LearningOverview({ cards }) {
 const known = cards.filter(card => card.known).length
 const percent = cards.length ? Math.round(known / cards.length * 100) : 0
 return <section aria-labelledby="progress-heading" className="space-y-2">
 <h2 id="progress-heading" className="text-sm font-semibold text-on-surface-variant">Общий прогресс</h2>
 <p>Знаю {known} из {cards.length} · {percent}%</p>
 <progress className="h-2 w-full accent-primary" max="100" value={percent} aria-labelledby="progress-heading" />
 <h3 className="pt-4 text-xl font-bold">Учить слова</h3>
 <p className="text-on-surface-variant">{cards.length ? 'Сохранённые карточки доступны в разделе «Слова».' : 'Пока нет карточек. Новые слова появятся здесь.'}</p>
 </section>
}
