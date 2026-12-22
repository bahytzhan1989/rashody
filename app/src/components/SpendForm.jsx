import { useState } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog.jsx'

function SpendForm({ open, onOpenChange, onAdd, templates, onSaveTemplate }) {
  const [category, setCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [templateName, setTemplateName] = useState('')

  // Подставляет выбранный шаблон в поля формы.
  function applyTemplate(event) {
    const selectedTemplate = templates.find((template) => template.id === event.target.value)
    if (!selectedTemplate) return
    setCategory(selectedTemplate.category)
    setAmount(String(selectedTemplate.amount))
    setComment(selectedTemplate.comment || '')
    setError('')
  }

  // Сохраняет текущие корректные поля как шаблон.
  function handleSaveTemplate() {
    const cleanCategory = category.trim()
    const numericAmount = Number(amount.trim())
    const cleanTemplateName = templateName.trim()
    if (cleanTemplateName === '' || cleanCategory === '' || !Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
      setError('Для шаблона укажите название, категорию и целую сумму больше нуля.')
      return
    }
    onSaveTemplate({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: cleanTemplateName, category: cleanCategory, amount: numericAmount, comment: comment.trim() })
    setTemplateName('')
    setError('')
  }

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
      <DialogTrigger asChild><Button className="min-h-11 w-full bg-[#2dd4bf] text-[#06251f] hover:bg-[#14b8a6]">Добавить трату</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Новая трата</DialogTitle><DialogDescription>Укажите категорию, сумму и при желании комментарий.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          {templates.length > 0 && <div className="space-y-2"><Label htmlFor="spend-template">Шаблон</Label><select id="spend-template" className="min-h-11 w-full rounded-md border border-input bg-background px-3" defaultValue="" onChange={applyTemplate}><option value="">Выберите шаблон</option>{templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}</select></div>}
          <div className="space-y-2"><Label htmlFor="spend-category">Категория</Label><Input id="spend-category" className="min-h-11" value={category} onChange={(event) => setCategory(event.target.value)} aria-invalid={error !== '' && category.trim() === ''} /></div>
          <div className="space-y-2"><Label htmlFor="spend-amount">Сумма, ₸</Label><Input id="spend-amount" className="min-h-11" type="number" min="1" step="1" placeholder="Например, 1 250 000" value={amount} onChange={(event) => setAmount(event.target.value)} aria-invalid={error !== '' && (amount.trim() === '' || Number(amount) <= 0)} />{error && <p className="text-sm text-[#fda4af]" role="alert">{error}</p>}</div>
          <div className="space-y-2"><Label htmlFor="spend-comment">Комментарий (необязательно)</Label><Input id="spend-comment" className="min-h-11" value={comment} onChange={(event) => setComment(event.target.value)} /></div>
          <div className="space-y-2 rounded-lg border border-[#294257] p-3"><Label htmlFor="template-name">Сохранить поля как шаблон</Label><Input id="template-name" className="min-h-11" placeholder="Название шаблона" value={templateName} onChange={(event) => setTemplateName(event.target.value)} /><Button className="min-h-11 w-full" type="button" variant="outline" onClick={handleSaveTemplate}>Сохранить шаблон</Button></div>
          <Button className="min-h-11 w-full bg-[#2dd4bf] text-[#06251f] hover:bg-[#14b8a6]" type="submit">Сохранить трату</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default SpendForm



