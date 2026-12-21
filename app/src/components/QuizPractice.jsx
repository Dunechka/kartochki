import { useRef } from 'react'
import { Button } from './ui/button'
import { quizTranslations, translationKey } from '../lib/quiz'

// Показывает вопросы, обратную связь, итог и повторение ошибок квиза.
export default function QuizPractice({ cards, quiz, onStart, onAnswer, onAdvance, onAdd }) {
  const questionRef = useRef(null)
  const nextRef = useRef(null)
  const resultRef = useRef(null)
  const round = quiz.round
  const question = round && !round.finished ? round.questions[round.index] : null
  const enough = quizTranslations(cards).length >= 4

  // Начинает раунд и переводит фокус на английское слово.
  function startRound(mistakesOnly = false) {
    onStart(mistakesOnly)
    requestAnimationFrame(() => questionRef.current?.focus({ preventScroll: true }))
  }

  // Запоминает ответ и переводит фокус к следующему действию.
  function chooseAnswer(index) {
    onAnswer(index)
    requestAnimationFrame(() => nextRef.current?.focus({ preventScroll: true }))
  }

  // Открывает следующий вопрос или итог и ставит туда фокус.
  function advance() {
    const last = round.index === round.questions.length - 1
    onAdvance()
    requestAnimationFrame(() => (last ? resultRef.current : questionRef.current)?.focus({ preventScroll: true }))
  }

  return <section aria-labelledby="quiz-heading" className="mt-4 min-w-0 space-y-4">
    <h2 id="quiz-heading" className="text-xl font-bold">Квиз по своим словам</h2>
    <p role="status" className="text-sm text-on-surface-variant empty:hidden">{quiz.message}</p>
    {!round && <div className="flex min-w-0 flex-wrap gap-2">
      {!enough && <p className="w-full" role="status">Для квиза нужны 4 разных перевода</p>}
      <Button className="min-h-12" disabled={!enough} onClick={() => startRound()}>Начать</Button>
      {!enough && <Button variant="outline" className="min-h-12" onClick={onAdd}>Добавить слово</Button>}
    </div>}
    {question && <>
      <p className="text-sm text-on-surface-variant">Вопрос {round.index + 1} из {round.questions.length}</p>
      <h3 ref={questionRef} tabIndex={-1} lang="en" className="whitespace-pre-wrap text-2xl font-bold [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-primary sm:text-3xl">{question.word}</h3>
      <div role="group" aria-label="Варианты перевода" className="grid min-w-0 grid-cols-1 gap-2 md:grid-cols-2">
        {question.options.map((option, index) => {
          const answered = question.answer !== null
          const correct = translationKey(option) === translationKey(question.translation)
          const wrong = answered && question.answer === index && !correct
          const feedback = answered && correct ? ' — Верно' : wrong ? ' — Неверно' : ''
          return <Button key={option} variant="outline" disabled={answered} onClick={() => chooseAnswer(index)} className={`h-auto min-h-12 min-w-0 justify-start whitespace-normal px-4 py-3 text-left text-base [overflow-wrap:anywhere] disabled:opacity-100 ${answered && correct ? 'border-success bg-success-container text-success hover:bg-success-container' : wrong ? 'border-destructive bg-error-container text-destructive hover:bg-error-container' : ''}`}>{option}{feedback}</Button>
        })}
      </div>
      <p role="status" className="empty:hidden">{question.answer === null ? '' : translationKey(question.options[question.answer]) === translationKey(question.translation) ? 'Верно' : `Неверно. Правильный ответ: ${question.translation}`}</p>
      {question.answer !== null && <Button ref={nextRef} className="min-h-12" onClick={advance}>{round.index === round.questions.length - 1 ? 'Итог' : 'Далее'}</Button>}
    </>}
    {round?.finished && <div ref={resultRef} tabIndex={-1} className="min-w-0 space-y-4 focus-visible:outline-2 focus-visible:outline-primary">
      <p className="text-xl font-bold">Верно: {round.score} из {round.questions.length}</p>
      <p>{round.score === round.questions.length ? 'Без ошибок' : `Ошибок: ${round.questions.length - round.score}`}</p>
      <div className="flex min-w-0 flex-wrap gap-2">
        {round.score < round.questions.length && <Button className="min-h-12" onClick={() => startRound(true)}>Повторить ошибки</Button>}
        <Button variant="outline" className="min-h-12" onClick={() => startRound()}>Новый раунд</Button>
      </div>
    </div>}
  </section>
}
