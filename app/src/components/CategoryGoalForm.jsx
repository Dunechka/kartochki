import { useRef, useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { validateGoal } from '../lib/categoryValidation'

// Сохраняет или снимает цель категории, сохраняя черновик при ошибке.
export default function CategoryGoalForm({ category, onSave }) {
  const [goal, setGoal] = useState(() => category.goal ? String(category.goal) : '')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const inputRef = useRef(null)
  const id = `goal-${category.id}`

  // Проверяет цель перед сохранением и возвращает фокус к полю.
  function submitGoal(event) {
    event.preventDefault()
    const validation = validateGoal(goal, inputRef.current.validity.badInput)
    setError(validation)
    setMessage('')
    if (validation) {
      inputRef.current.focus()
      return
    }
    const failure = onSave(category.id, goal.trim() === '' ? null : Number(goal))
    setError(failure)
    if (!failure) setMessage('Цель сохранена.')
    inputRef.current.focus()
  }

  return <form noValidate onSubmit={submitGoal} className="grid min-w-0 items-start gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id}>Цель слов</Label>
      <Input id={id} ref={inputRef} type="number" min="1" max="2000" step="1" inputMode="numeric" value={goal} onChange={event => { setGoal(event.target.value); setError(validateGoal(event.target.value, event.target.validity.badInput)); setMessage('') }} aria-invalid={Boolean(error)} aria-describedby={`${id}-hint ${id}-error`} className="min-h-12 min-w-0 bg-surface text-base" />
      <p id={`${id}-hint`} className="text-sm text-on-surface-variant">Пустое поле — без цели.</p>
      <p id={`${id}-error`} aria-live="polite" className="text-sm text-destructive empty:hidden">{error}</p>
      <p role="status" className="text-sm empty:hidden">{message}</p>
    </div>
    <Button type="submit" variant="outline" className="min-h-12 sm:mt-6">Сохранить цель</Button>
  </form>
}
