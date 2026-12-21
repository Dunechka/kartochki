import CreateCategoryForm from './CreateCategoryForm'
import CategoryGoalForm from './CategoryGoalForm'

// Показывает категории и прогресс по сохранённым отметкам.
export default function DictionaryCategories({ cards, categories, onCreate, onSaveGoal }) {
 return <section aria-labelledby="categories-heading">
 <h2 id="categories-heading" className="mb-4 text-xl font-bold">Категории</h2>
 <p className="text-sm text-on-surface-variant">Базовые темы уже доступны в словаре.</p>
 <CreateCategoryForm categories={categories} onCreate={onCreate} />
 <h3 className="mt-6 font-semibold">Мои категории</h3>
 <ul className="divide-y divide-card-outline">{categories.map(category => {
 const words = cards.filter(card => card.categoryId === category.id)
 const known = words.filter(card => card.known).length
 const percent = category.goal ? known >= category.goal ? 100 : Math.min(99, Math.round(known / category.goal * 100)) : 0
 return <li key={category.id} className="min-w-0 space-y-2 py-4">
 <h4 className="font-semibold">{category.name}</h4>
 <p className="text-sm text-on-surface-variant">Добавлено: {words.length} · Знаю: {known} · {category.goal ? 'Цель: ' + category.goal + ' · До цели: ' + Math.max(category.goal - known, 0) : 'Цель не задана'}</p>
 <CategoryGoalForm category={category} onSave={onSaveGoal} />
 {category.goal && <><progress className="h-2 w-full accent-primary" max="100" value={percent} aria-label={'Прогресс категории ' + category.name} /><p className="text-sm">{percent}%{known >= category.goal ? ' · Цель достигнута' : words.length < category.goal ? ' · Добавьте ещё ' + (category.goal - words.length) : ''}</p></>}
 </li>
 })}</ul>
 </section>
}
