import { useState } from 'react'
import { Button } from './ui/button'
const tips = ['Повторяйте карточки каждый день хотя бы пять минут.', 'Произносите английские слова вслух.', 'Составьте короткую фразу с новым словом.', 'Чаще возвращайтесь к словам, которые трудно запомнить.', 'Вспомните перевод сами, прежде чем перевернуть карточку.']
// Показывает приветствие и переключаемые советы.
export default function PageHeader() {
 const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * tips.length))
 const [hour] = useState(() => new Date().getHours())
 const greeting = hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер'
 return <header className="mb-4 grid grid-cols-[1fr_auto] items-center gap-2 sm:block sm:space-y-2">
 <h1 className="col-span-2 text-xl font-bold sm:text-2xl">Английский в карточках</h1>
 <p className="font-semibold text-primary">{greeting}</p>
 <p className="col-span-2 row-start-3 text-sm text-on-surface-variant" aria-live="polite">Совет дня: {tips[tipIndex]}</p>
 <Button variant="outline" className="col-start-2 row-start-2 min-h-11 px-4 sm:min-h-12" onClick={() => setTipIndex((tipIndex + 1) % tips.length)}>Ещё совет</Button>
 </header>
}
