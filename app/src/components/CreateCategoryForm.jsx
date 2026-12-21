import { useRef, useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { validateCategoryName, validateGoal } from '../lib/categoryValidation'

// Создаёт категорию с необязательной целью и проверками у полей.
export default function CreateCategoryForm({ categories, onCreate }) {
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const nameRef = useRef(null)
  const goalRef = useRef(null)

  // Проверяет оба поля и очищает их только после успешного создания.
  function submitCategory(event) {
    event.preventDefault()
    const nextErrors = { name: validateCategoryName(name, categories), goal: validateGoal(goal, goalRef.current.validity.badInput) }
    setErrors(nextErrors)
    if (nextErrors.name) {
      nameRef.current.focus()
      return
    } else if (nextErrors.goal) {
      goalRef.current.focus()
      return
    }
    const error = onCreate({ name: name.trim(), goal: goal.trim() === '' ? null : Number(goal) })
    setMessage(error || 'Категория создана.')
    if (error) return
    setName('')
    setGoal('')
    nameRef.current.focus()
  }

  return <section aria-labelledby="create-category-heading" className="my-6 space-y-4">
    <h3 id="create-category-heading" className="font-semibold">Своя категория</h3>
    <form noValidate onSubmit={submitCategory} className="grid min-w-0 gap-4">
      <div className="min-w-0 space-y-2">
        <Label htmlFor="category-name">Название категории</Label>
        <Input id="category-name" ref={nameRef} required value={name} onChange={event => { setName(event.target.value); setErrors(current => ({ ...current, name: validateCategoryName(event.target.value, categories) })) }} aria-invalid={Boolean(errors.name)} aria-describedby="category-name-error" className="min-h-12 min-w-0 bg-surface text-base" />
        <p id="category-name-error" aria-live="polite" className="text-sm text-destructive empty:hidden">{errors.name}</p>
      </div>
      <div className="min-w-0 space-y-2">
        <Label htmlFor="category-goal">Цель слов (необязательно)</Label>
        <Input id="category-goal" ref={goalRef} type="number" min="1" max="2000" step="1" inputMode="numeric" value={goal} onChange={event => { setGoal(event.target.value); setErrors(current => ({ ...current, goal: validateGoal(event.target.value, event.target.validity.badInput) })) }} aria-invalid={Boolean(errors.goal)} aria-describedby="category-goal-hint category-goal-error" className="min-h-12 min-w-0 bg-surface text-base" />
        <p id="category-goal-hint" className="text-sm text-on-surface-variant">Пустое поле — без цели.</p>
        <p id="category-goal-error" aria-live="polite" className="text-sm text-destructive empty:hidden">{errors.goal}</p>
      </div>
      <Button type="submit" className="min-h-12 sm:justify-self-start">Создать категорию</Button>
      <p role="status" className="text-sm empty:hidden">{message}</p>
    </form>
  </section>
}
