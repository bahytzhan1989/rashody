function SpendCard({ category, amount, date, comment }) {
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
    </article>
  )
}

export default SpendCard
