import { useEffect, useState } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog.jsx'

function EditSpendDialog({ spend, onSave }) {
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState(spend.category)
  const [amount, setAmount] = useState(String(spend.amount))
  const [date, setDate] = useState(spend.date)
  const [comment, setComment] = useState(spend.comment || '')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setCategory(spend.category)
    setAmount(String(spend.amount))
    setDate(spend.date)
    setComment(spend.comment || '')
    setError('')
  }, [open, spend])

  // Проверяет и сохраняет изменённые поля траты.
  function handleSubmit(event) {
    event.preventDefault()
    const cleanCategory = category.trim()
    const cleanAmount = amount.trim()
    const numericAmount = Number(cleanAmount)
    const parsedDate = new Date(`${date}T12:00:00`)
    if (cleanCategory === '') {
      setError('Введите категорию.')
      return
    } else if (cleanAmount === '' || Number.isNaN(numericAmount) || !Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
      setError('Введите целую сумму больше нуля.')
      return
    } else if (date === '' || Number.isNaN(parsedDate.getTime())) {
      setError('Укажите корректную дату.')
      return
    } else {
      setError('')
    }
    onSave({ ...spend, category: cleanCategory, amount: numericAmount, date, comment: comment.trim() })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="min-h-11" variant="outline">Изменить</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Изменить трату</DialogTitle><DialogDescription>Исправьте данные и сохраните запись.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div className="space-y-2"><Label htmlFor={`edit-category-${spend.id}`}>Категория</Label><Input id={`edit-category-${spend.id}`} className="min-h-11" value={category} onChange={(event) => setCategory(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor={`edit-amount-${spend.id}`}>Сумма, ₸</Label><Input id={`edit-amount-${spend.id}`} className="min-h-11" type="number" min="1" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor={`edit-date-${spend.id}`}>Дата</Label><Input id={`edit-date-${spend.id}`} className="min-h-11" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor={`edit-comment-${spend.id}`}>Комментарий</Label><Input id={`edit-comment-${spend.id}`} className="min-h-11" value={comment} onChange={(event) => setComment(event.target.value)} /></div>
          {error && <p className="text-sm text-[#fda4af]" role="alert">{error}</p>}
          <Button className="min-h-11 w-full bg-[#2dd4bf] text-[#06251f] hover:bg-[#14b8a6]" type="submit">Сохранить изменения</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default EditSpendDialog



