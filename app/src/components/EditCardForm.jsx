import { useRef, useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { validateCardField } from '../lib/cardValidation'

const formFields = [
  { name: 'word', label: 'Слово или фраза', required: true },
  { name: 'translation', label: 'Перевод', required: true },
  { name: 'hint', label: 'Пример или подсказка (необязательно)' },
  { name: 'categoryId', label: 'Категория' },
]

// Редактирует одну карточку, сохраняя введённое при ошибках.
export default function EditCardForm({ card, categories, onSave, onCancel }) {
  const [fields, setFields] = useState(() => ({ word: card.word, translation: card.translation, hint: card.hint, categoryId: card.categoryId }))
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const inputs = useRef({})

  // Обновляет поле и зависимую от слова проверку перевода.
  function changeField(name, value) {
    const next = { ...fields, [name]: value }
    setFields(next)
    setErrors(current => ({ ...current, [name]: validateCardField(name, next, categories),
      ...(name === 'word' ? { translation: validateCardField('translation', next, categories) } : {}) }))
  }

  // Проверяет все поля и передаёт исправленную карточку для сохранения.
  function submitEdit(event) {
    event.preventDefault()
    const nextErrors = Object.fromEntries(formFields.map(({ name }) => [name, validateCardField(name, fields, categories)]))
    setErrors(nextErrors)
    const invalid = formFields.find(({ name }) => nextErrors[name])
    if (invalid) {
      inputs.current[invalid.name]?.focus()
      return
    }
    const message = onSave(card.id, Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, value.trim()])))
    if (message) setSaveError(message)
  }

  return <section aria-labelledby="edit-heading" className="min-w-0 space-y-4 rounded-xl border border-outline p-4">
    <h3 id="edit-heading" className="text-lg font-bold">Изменить карточку</h3>
    <p className="text-sm text-on-surface-variant">При выборе другой карточки для изменения несохранённый ввод будет потерян.</p>
    <form noValidate onSubmit={submitEdit} className="grid min-w-0 gap-4">
      {formFields.map(({ name, label, required }) => {
        const props = {
          id: `edit-${name}`, name, value: fields[name], required,
          onChange: event => changeField(name, event.target.value),
          'aria-invalid': Boolean(errors[name]), 'aria-describedby': `edit-${name}-error`,
          className: 'min-h-12 min-w-0 w-full rounded-xl border border-outline bg-surface px-4 py-2 text-base text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-invalid:border-destructive',
        }
        return <div key={name} className="min-w-0 space-y-2">
          <Label htmlFor={props.id}>{label}</Label>
          {name === 'categoryId' ? <select {...props} ref={element => { inputs.current[name] = element }}>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
            : name === 'hint' ? <textarea {...props} ref={element => { inputs.current[name] = element }} rows={3} className={`${props.className} resize-y`} />
              : <Input {...props} ref={element => { inputs.current[name] = element }} type="text" lang={name === 'word' ? 'en' : undefined} />}
          <p id={`edit-${name}-error`} aria-live="polite" className="text-sm text-destructive empty:hidden">{errors[name]}</p>
        </div>
      })}
      {saveError && <p role="alert" className="text-destructive">{saveError}</p>}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button type="submit" className="min-h-12">Сохранить</Button>
        <Button type="button" variant="outline" onClick={onCancel} className="min-h-12">Отмена</Button>
      </div>
    </form>
  </section>
}
