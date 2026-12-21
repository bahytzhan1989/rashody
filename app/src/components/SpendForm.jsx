import { useState } from 'react'

function SpendForm({ onAdd }) {
  const [category, setCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [amountError, setAmountError] = useState('')

  // Отправляет корректную трату в App и очищает поля.
  function handleSubmit(event) {
    event.preventDefault()
    const cleanCategory = category.trim()
    const cleanAmount = amount.trim()
    const numericAmount = Number(cleanAmount)
    let isValid = true

    if (cleanCategory === '') {
      setCategoryError('Введите категорию.')
      isValid = false
    } else {
      setCategoryError('')
    }

    if (cleanAmount === '' || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setAmountError('Введите сумму больше нуля.')
      isValid = false
    } else {
      setAmountError('')
    }

    if (!isValid) return

    const today = new Date()
    const date = `${String(today.getDate()).padStart(2, '0')}.${String(today.getMonth() + 1).padStart(2, '0')}.${today.getFullYear()}`
    onAdd({
      id: Date.now(),
      category: cleanCategory,
      amount: numericAmount,
      date,
      comment: comment.trim(),
    })
    setCategory('')
    setAmount('')
    setComment('')
  }

  return (
    <form
      className="mb-6 space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
      onSubmit={handleSubmit}
      noValidate
    >
      <h2 className="text-xl font-semibold text-[#6f1d3a]">Добавить трату</h2>

      <label className="block text-sm font-medium text-gray-700">
        Категория
        <input
          className="mt-1 min-h-11 w-full rounded-lg border border-gray-300 px-3 text-base text-gray-900"
          type="text"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-invalid={categoryError !== ''}
          aria-describedby={categoryError ? 'category-error' : undefined}
        />
        {categoryError && <span id="category-error" className="mt-1 block text-sm text-red-700">{categoryError}</span>}
      </label>

      <label className="block text-sm font-medium text-gray-700">
        Сумма, ₸
        <input
          className="mt-1 min-h-11 w-full rounded-lg border border-gray-300 px-3 text-base text-gray-900"
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          aria-invalid={amountError !== ''}
          aria-describedby={amountError ? 'amount-error' : undefined}
        />
        {amountError && <span id="amount-error" className="mt-1 block text-sm text-red-700">{amountError}</span>}
      </label>

      <label className="block text-sm font-medium text-gray-700">
        Комментарий (необязательно)
        <input
          className="mt-1 min-h-11 w-full rounded-lg border border-gray-300 px-3 text-base text-gray-900"
          type="text"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </label>

      <button
        className="min-h-11 rounded-lg bg-[#6f1d3a] px-4 py-2 font-medium text-white"
        type="submit"
      >
        Добавить трату
      </button>
    </form>
  )
}

export default SpendForm
