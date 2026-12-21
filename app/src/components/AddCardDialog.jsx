import { useRef, useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from './ui/dialog'
import { validateCardField } from '../lib/cardValidation'

const emptyFields = { word: '', translation: '', hint: '', categoryId: 'uncategorized' }
const formFields = [
  { name: 'word', label: 'Слово или фраза', required: true },
  { name: 'translation', label: 'Перевод', required: true },
  { name: 'hint', label: 'Пример или подсказка (необязательно)' },
  { name: 'categoryId', label: 'Категория' },
]

// Хранит черновик добавления и показывает ошибки в диалоге.
export default function AddCardDialog({ open, onOpenChange, categories, onAdd, openerRef, cardRef }) {
  const [fields, setFields] = useState(emptyFields)
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const inputs = useRef({})
  const added = useRef(false)

  // Обновляет поле и перепроверяет зависимый от слова перевод.
  function changeField(name, value) {
    const next = { ...fields, [name]: value }
    setFields(next)
    setErrors(current => ({ ...current, [name]: validateCardField(name, next, categories),
      ...(name === 'word' ? { translation: validateCardField('translation', next, categories) } : {}) }))
  }

  // Проверяет все поля и закрывает диалог после успешного сохранения.
  function submitCard(event) {
    event.preventDefault()
    const nextErrors = Object.fromEntries(formFields.map(({ name }) => [name, validateCardField(name, fields, categories)]))
    setErrors(nextErrors)
    const invalid = formFields.find(({ name }) => nextErrors[name])
    if (invalid) {
      inputs.current[invalid.name]?.focus()
      return
    }
    const message = onAdd(Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, value.trim()])))
    if (message) {
      setSaveError(message)
      return
    }
    added.current = true
    setFields(emptyFields)
    setErrors({})
    setSaveError('')
    onOpenChange(false)
  }

  // Возвращает фокус к кнопке открытия либо к добавленной карточке.
  function restoreFocus(event) {
    event.preventDefault()
    const target = added.current ? cardRef.current : openerRef.current
    added.current = false
    target?.focus({ preventScroll: true })
  }

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-32px)] overflow-y-auto bg-panel text-on-surface [overflow-wrap:anywhere] sm:max-w-lg motion-reduce:animate-none!" onCloseAutoFocus={restoreFocus} onOpenAutoFocus={event => { event.preventDefault(); inputs.current.word?.focus() }}>
      <DialogTitle className="text-xl font-bold">Новая карточка</DialogTitle>
      <DialogDescription className="text-on-surface-variant">Добавьте слово и перевод. Не более 100 символов в каждом поле.</DialogDescription>
      <form noValidate onSubmit={submitCard} className="grid min-w-0 gap-4">
        {formFields.map(({ name, label, required }) => {
          const props = {
            id: `add-${name}`, name, value: fields[name], required,
            onChange: event => changeField(name, event.target.value),
            'aria-invalid': Boolean(errors[name]), 'aria-describedby': `add-${name}-error`,
            className: 'min-h-12 min-w-0 w-full rounded-xl border border-outline bg-surface px-4 py-2 text-base text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-invalid:border-destructive',
          }
          return <div key={name} className="min-w-0 space-y-2">
            <Label htmlFor={props.id}>{label}</Label>
            {name === 'categoryId' ? <select {...props} ref={element => { inputs.current[name] = element }}>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
              : name === 'hint' ? <textarea {...props} ref={element => { inputs.current[name] = element }} rows={3} className={`${props.className} resize-y`} />
                : <Input {...props} ref={element => { inputs.current[name] = element }} type="text" lang={name === 'word' ? 'en' : undefined} />}
            <p id={`add-${name}-error`} aria-live="polite" className="text-sm text-destructive empty:hidden">{errors[name]}</p>
          </div>
        })}
        {saveError && <p role="alert" className="text-destructive">{saveError}</p>}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button type="submit" className="min-h-12">Добавить</Button>
          <DialogClose asChild><Button type="button" variant="outline" className="min-h-12">Закрыть</Button></DialogClose>
        </div>
      </form>
    </DialogContent>
  </Dialog>
}
