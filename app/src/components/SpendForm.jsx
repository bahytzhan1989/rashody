import { useState } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog.jsx'

function SpendForm({ open, onOpenChange, onAdd }) {
  const [category, setCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  // Проверяет поля и передаёт новую трату родительскому компоненту.
  function handleSubmit(event) {
    event.preventDefault()
    const cleanCategory = category.trim()
    const cleanAmount = amount.trim()
    const numericAmount = Number(cleanAmount)
    if (cleanCategory === '') {
      setError('Введите категорию.')
      return
    } else if (cleanAmount === '' || Number.isNaN(numericAmount) || !Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
      setError('Введите целую сумму больше нуля.')
      return
    } else {
      setError('')
    }
    const now = new Date()
    onAdd({ id: `${now.getTime()}-${Math.random().toString(36).slice(2)}`, category: cleanCategory, amount: numericAmount, date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`, comment: comment.trim() })
    setCategory('')
    setAmount('')
    setComment('')
    setError('')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild><Button className="min-h-11 w-full bg-[#7c203a] text-white hover:bg-[#651a30]">Добавить трату</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Новая трата</DialogTitle><DialogDescription>Укажите категорию, сумму и при желании комментарий.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div className="space-y-2"><Label htmlFor="spend-category">Категория</Label><Input id="spend-category" className="min-h-11" value={category} onChange={(event) => setCategory(event.target.value)} aria-invalid={error !== '' && category.trim() === ''} /></div>
          <div className="space-y-2"><Label htmlFor="spend-amount">Сумма, ₸</Label><Input id="spend-amount" className="min-h-11" type="number" min="1" step="1" placeholder="Например, 1 250 000" value={amount} onChange={(event) => setAmount(event.target.value)} aria-invalid={error !== '' && (amount.trim() === '' || Number(amount) <= 0)} />{error && <p className="text-sm text-[#b3261e]" role="alert">{error}</p>}</div>
          <div className="space-y-2"><Label htmlFor="spend-comment">Комментарий (необязательно)</Label><Input id="spend-comment" className="min-h-11" value={comment} onChange={(event) => setComment(event.target.value)} /></div>
          <Button className="min-h-11 w-full bg-[#7c203a] text-white hover:bg-[#651a30]" type="submit">Сохранить трату</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default SpendForm
