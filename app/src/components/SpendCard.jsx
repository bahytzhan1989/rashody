function SpendCard({ category, amount, date, comment, onDelete }) {
  const formattedAmount = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0,
  }).format(amount)

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#6f1d3a]">{category}</h2>
          <p className="mt-1 text-sm text-gray-600">{date}</p>
        </div>
        <p className="text-lg font-bold whitespace-nowrap text-gray-900">
          {formattedAmount} ₸
        </p>
      </div>
      {comment && <p className="mt-3 text-sm text-gray-700">{comment}</p>}
      <button
        type="button"
        className="mt-3 min-h-11 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-800"
        onClick={onDelete}
      >
        Удалить
      </button>
    </article>
  )
}

export default SpendCard
