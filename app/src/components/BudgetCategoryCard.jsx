import { useState } from 'react'
import { Badge } from './ui/badge.jsx'
import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'

const moneyFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

function BudgetCategoryCard({ category, spent, limit, onSave }) {
  const [amount, setAmount] = useState(limit ? String(limit) : '')
  const [error, setError] = useState('')
  const remainder = limit - spent

  // Проверяет и сохраняет месячный лимит категории.
  function handleSubmit(event) {
    event.preventDefault()
    const cleanAmount = amount.trim()
    const numericAmount = Number(cleanAmount)
    if (cleanAmount === '' || Number.isNaN(numericAmount) || !Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
      setError('Введите целый лимит больше нуля.')
      return
    } else {
      setError('')
    }
    onSave(category, numericAmount)
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4">
        <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">{category}</h3>{limit > 0 && <Badge variant={remainder < 0 ? 'destructive' : 'secondary'}>{remainder < 0 ? 'Превышен' : 'В пределах'}</Badge>}</div>
        <dl className="grid grid-cols-2 gap-2 text-sm"><div><dt className="text-[#9cb5c5]">Расходы</dt><dd className="font-semibold tabular-nums">{moneyFormatter.format(spent)} ₸</dd></div><div><dt className="text-[#9cb5c5]">{limit > 0 ? 'Остаток' : 'Лимит'}</dt><dd className="font-semibold tabular-nums">{limit > 0 ? `${moneyFormatter.format(remainder)} ₸` : 'Не задан'}</dd></div></dl>
        <form className="space-y-2" onSubmit={handleSubmit} noValidate><Label htmlFor={`limit-${category}`}>Лимит, ₸</Label><div className="flex gap-2"><Input id={`limit-${category}`} className="min-h-11 min-w-0" type="number" min="1" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} aria-invalid={error !== ''} /><Button className="min-h-11 bg-[#2dd4bf] text-[#06251f] hover:bg-[#14b8a6]" type="submit">Сохранить</Button></div>{error && <p className="text-sm text-[#fda4af]" role="alert">{error}</p>}</form>
      </CardContent>
    </Card>
  )
}

export default BudgetCategoryCard



