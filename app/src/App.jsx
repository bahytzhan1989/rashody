import { useEffect, useState } from 'react'
import { Wallet } from 'lucide-react'
import SpendCard from './components/SpendCard.jsx'
import SpendForm from './components/SpendForm.jsx'
import { Button } from './components/ui/button.jsx'
import { Card, CardContent } from './components/ui/card.jsx'

const storageKey = 'rashody-react-spends'
const moneyFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

// Возвращает сохранённые траты или пустой список.
function readSpends() {
  try {
    const savedSpends = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(savedSpends) ? savedSpends.filter((spend) => Number.isInteger(spend.amount) && spend.amount > 0) : []
  } catch {
    return []
  }
}

function App() {
  const [spends, setSpends] = useState(readSpends)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const currentMonth = new Date().toISOString().slice(0, 7)
  const monthSpends = spends.filter((spend) => spend.date?.slice(0, 7) === currentMonth)
  const total = monthSpends.reduce((sum, spend) => sum + spend.amount, 0)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(spends))
    } catch {
      // Оставляет текущий экран доступным, если хранилище браузера недоступно.
    }
  }, [spends])

  // Добавляет новую трату в начало истории.
  function addSpend(newSpend) {
    setSpends((currentSpends) => [newSpend, ...currentSpends])
    setIsDialogOpen(false)
  }

  // Удаляет трату из истории.
  function deleteSpend(spendId) {
    setSpends((currentSpends) => currentSpends.filter((spend) => spend.id !== spendId))
  }

  return (
    <div className="min-h-screen bg-[#f5f6f2] text-[#242923]">
      <header className="border-b border-[#e8ebe5] bg-white">
        <div className="mx-auto flex h-[68px] max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3 font-semibold"><span className="grid size-10 place-items-center rounded-lg bg-[#7c203a] text-white"><Wallet aria-hidden="true" size={20} /></span>Расходы</div>
          <span className="text-sm text-[#60665f]">Ваш бюджет под контролем</span>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-2">
        <section className="md:col-span-2">
          <p className="mb-2 text-xs font-bold tracking-widest text-[#7c203a]">ЛИЧНЫЙ БЮДЖЕТ</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Мои расходы</h1>
          <p className="mt-2 text-sm text-[#60665f]">Добавляйте траты и следите за расходами в течение месяца.</p>
        </section>
        <Card className="min-h-36 border-0 bg-[#7c203a] text-white shadow-md">
          <CardContent className="flex h-full items-center justify-between p-6">
            <div><p className="text-sm font-semibold">Итого за месяц</p><p className="mt-1 text-sm opacity-80">{new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(new Date())}</p><p className="mt-3 text-3xl font-bold tabular-nums">{moneyFormatter.format(total)} ₸</p></div>
            <Wallet aria-hidden="true" size={28} />
          </CardContent>
        </Card>
        <Card className="min-h-36">
          <CardContent className="flex h-full flex-col justify-center gap-3 p-6">
            <h2 className="text-lg font-semibold">История трат</h2>
            <p className="text-sm text-[#60665f]">Всего записей: {spends.length}</p>
            <SpendForm open={isDialogOpen} onOpenChange={setIsDialogOpen} onAdd={addSpend} />
          </CardContent>
        </Card>
        <section className="space-y-3 md:col-span-2" aria-label="Список трат">
          {spends.length === 0 ? <Card><CardContent className="p-6 text-sm text-[#60665f]">Пока нет трат. Добавьте первую запись.</CardContent></Card> : spends.map((spend) => <SpendCard key={spend.id} {...spend} onDelete={() => deleteSpend(spend.id)} />)}
        </section>
      </main>
    </div>
  )
}

export default App
