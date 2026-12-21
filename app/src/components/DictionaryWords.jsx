import { Badge } from './ui/badge'
// Показывает сохранённые слова, переводы и отметки знания.
export default function DictionaryWords({ cards, categories }) {
 return <section aria-labelledby="words-heading" className="space-y-4">
 <h2 id="words-heading" className="text-xl font-bold">Слова</h2>
 <h3 className="font-semibold">Мои слова</h3>
 {cards.length === 0 ? <p>Новые слова появятся здесь.</p> : <ul className="divide-y divide-card-outline">
 {cards.map(card => <li key={card.id} className="min-w-0 space-y-2 py-4">
 <p lang="en" className="text-xl font-semibold text-card-word">{card.word}</p>
 <p>{card.translation}</p>
 <p className="text-sm text-on-surface-variant">{categories.find(category => category.id === card.categoryId)?.name}</p>
 <Badge variant="outline" className="max-w-full whitespace-normal">{card.known ? 'Знаю' : 'Не знаю'}</Badge>
 </li>)}
 </ul>}
 </section>
}
