import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'

const moneyFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

function SpendCard({ category, amount, date, comment, onDelete }) {
  const displayDate = new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU')

  return (
    <Card>
      <CardContent className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-5">
        <div className="min-w-0"><h2 className="text-lg font-semibold text-[#7c203a]">{category}</h2><p className="mt-1 text-sm text-[#60665f]">{displayDate}</p>{comment && <p className="mt-3 break-words text-sm">{comment}</p>}</div>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:flex-col sm:items-end"><p className="text-lg font-bold tabular-nums">{moneyFormatter.format(amount)} ₸</p><Button className="min-h-11" variant="outline" onClick={onDelete}>Удалить</Button></div>
      </CardContent>
    </Card>
  )
}

export default SpendCard
