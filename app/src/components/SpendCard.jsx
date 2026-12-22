import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import EditSpendDialog from './EditSpendDialog.jsx'

const moneyFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

function SpendCard({ id, category, amount, date, comment, onEdit, onDelete }) {
  const displayDate = new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU')

  return (
    <Card>
      <CardContent className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-5">
        <div className="min-w-0"><h2 className="text-lg font-semibold text-[#2dd4bf]">{category}</h2><p className="mt-1 text-sm text-[#9cb5c5]">{displayDate}</p>{comment && <p className="mt-3 break-words text-sm">{comment}</p>}</div>
        <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:flex-col sm:items-end"><p className="text-lg font-bold tabular-nums">{moneyFormatter.format(amount)} ₸</p><div className="flex gap-2"><EditSpendDialog spend={{ id, category, amount, date, comment }} onSave={onEdit} /><Button className="min-h-11" variant="outline" onClick={onDelete}>Удалить</Button></div></div>
      </CardContent>
    </Card>
  )
}

export default SpendCard



