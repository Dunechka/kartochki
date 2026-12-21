import { useState } from 'react'
import { Button } from './components/ui/button'
import { Card, CardContent } from './components/ui/card'
import PageHeader from './components/PageHeader'
import DictionaryWords from './components/DictionaryWords'
import DictionaryCategories from './components/DictionaryCategories'
import LearningOverview from './components/LearningOverview'
import AboutProject from './components/AboutProject'
import { readDictionary } from './lib/dictionary'
const sections = [{ id: 'learn', label: 'Учить' }, { id: 'words', label: 'Слова' }, { id: 'categories', label: 'Категории' }]
// Собирает основу страницы и читает словарь без записи в браузер.
export default function App() {
 const [dictionary] = useState(readDictionary)
 const [view, setView] = useState('learn')
 return <div className="min-h-dvh bg-surface bg-page-glow px-4 py-4 font-sans text-on-surface [overflow-wrap:anywhere] sm:px-6 sm:py-6">
 <div className="mx-auto max-w-[1080px] min-w-0">
 <PageHeader />
 <nav aria-label="Разделы" className="mb-4 grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-3 sm:gap-4">{sections.map(section => <Button key={section.id} variant={view === section.id ? 'default' : 'outline'} className="min-h-12 min-w-11 px-2 text-base" aria-current={view === section.id ? 'page' : undefined} aria-controls="current-view" onClick={() => setView(section.id)}>{section.label}</Button>)}</nav>
 {dictionary.error && <p role="status" className="mb-4 text-destructive">{dictionary.error}</p>}
 <main id="current-view" className="mx-auto min-w-0 max-w-[680px]">
 <Card className="min-w-0 rounded-2xl border border-card-outline bg-panel text-on-surface"><CardContent className="min-w-0">
 {view === 'learn' && <LearningOverview cards={dictionary.cards} />}
 {view === 'words' && <DictionaryWords {...dictionary} />}
 {view === 'categories' && <DictionaryCategories {...dictionary} />}
 </CardContent></Card>
 </main>
 <AboutProject />
 <footer className="mt-8 text-center text-sm text-on-surface-variant">Карточки сохраняются в этом браузере.</footer>
 </div>
 </div>
}
