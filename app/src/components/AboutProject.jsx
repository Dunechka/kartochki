import hero from '../images/screenshot.png'
// Показывает описание проекта и иллюстрацию карточек.
export default function AboutProject() {
 const features = ['Интерактивные карточки с переворотом.', 'Мини-тест из 4 вариантов ответа.', 'Распределение слов по категориям с целями и отслеживанием прогресса.']
 return <section aria-labelledby="about-heading" className="mx-auto mt-8 max-w-[680px] space-y-4 rounded-2xl border border-card-outline bg-panel bg-progress-panel p-4 sm:p-6">
 <h2 id="about-heading" className="text-xl font-bold">О проекте</h2>
 <p>Для тех, кто изучает английский язык и хочет удобно запоминать новые слова и фразы понемногу каждый день без перегруза.</p>
 <ul className="list-inside list-disc space-y-2">{features.map(feature => <li key={feature}>{feature}</li>)}</ul>
 <a className="inline-flex min-h-11 items-center text-primary underline" href="https://github.com/Dunechka/kartochki" target="_blank" rel="noopener noreferrer">Репозиторий на GitHub</a>
 <figure className="mx-auto max-w-[360px]"><img src={hero} alt="Зелёная и золотая карточки с буквой A" className="h-auto w-full" /><figcaption className="mt-2 text-center text-sm text-on-surface-variant">Карточки для ежедневного изучения английского.</figcaption></figure>
 </section>
}
