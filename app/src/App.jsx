import { useEffect, useState } from 'react'
import { Bot, Wallet } from 'lucide-react'
import SpendCard from './components/SpendCard.jsx'
import SpendForm from './components/SpendForm.jsx'
import BudgetCategoryCard from './components/BudgetCategoryCard.jsx'
import FeedbackForm from './components/FeedbackForm.jsx'
import { Button } from './components/ui/button.jsx'
import { Card, CardContent } from './components/ui/card.jsx'

const storageKey = 'rashody-react-spends'
const budgetsStorageKey = 'rashody-react-budgets'
const templatesStorageKey = 'rashody-react-templates'
const defaultCategories = ['Еда', 'Транспорт', 'Дом', 'Другое']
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

// Возвращает сохранённые лимиты категорий.
function readBudgets() {
  try {
    const savedBudgets = JSON.parse(localStorage.getItem(budgetsStorageKey) || '{}')
    return savedBudgets && typeof savedBudgets === 'object' && !Array.isArray(savedBudgets) ? savedBudgets : {}
  } catch {
    return {}
  }
}

// Возвращает сохранённые шаблоны трат.
function readTemplates() {
  try {
    const savedTemplates = JSON.parse(localStorage.getItem(templatesStorageKey) || '[]')
    return Array.isArray(savedTemplates) ? savedTemplates.filter((template) => typeof template.name === 'string' && typeof template.category === 'string' && Number.isSafeInteger(template.amount) && template.amount > 0) : []
  } catch {
    return []
  }
}

function App() {
  const [spends, setSpends] = useState(readSpends)
  const [budgets, setBudgets] = useState(readBudgets)
  const [templates, setTemplates] = useState(readTemplates)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const monthSpends = spends.filter((spend) => spend.date?.slice(0, 7) === currentMonth)
  const total = monthSpends.reduce((sum, spend) => sum + spend.amount, 0)
  const categories = [...new Set([...defaultCategories, ...Object.keys(budgets), ...monthSpends.map((spend) => spend.category)])]
  const totalBudget = Object.values(budgets).reduce((sum, amount) => sum + (Number.isSafeInteger(amount) && amount > 0 ? amount : 0), 0)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(spends))
    } catch {
      // Оставляет текущий экран доступным, если хранилище браузера недоступно.
    }
  }, [spends])

  useEffect(() => {
    try {
      localStorage.setItem(budgetsStorageKey, JSON.stringify(budgets))
    } catch {
      // Оставляет текущий экран доступным, если хранилище браузера недоступно.
    }
  }, [budgets])

  useEffect(() => {
    try {
      localStorage.setItem(templatesStorageKey, JSON.stringify(templates))
    } catch {
      // Оставляет текущий экран доступным, если хранилище браузера недоступно.
    }
  }, [templates])

  // Добавляет новую трату в начало истории.
  function addSpend(newSpend) {
    setSpends((currentSpends) => [newSpend, ...currentSpends])
    setIsDialogOpen(false)
  }

  // Удаляет трату из истории.
  function deleteSpend(spendId) {
    setSpends((currentSpends) => currentSpends.filter((spend) => spend.id !== spendId))
  }

  // Обновляет существующую трату.
  function updateSpend(updatedSpend) {
    setSpends((currentSpends) => currentSpends.map((spend) => spend.id === updatedSpend.id ? updatedSpend : spend))
  }

  // Сохраняет новый шаблон и не добавляет трату в историю.
  function saveTemplate(template) {
    setTemplates((currentTemplates) => [template, ...currentTemplates])
  }

  // Сохраняет лимит одной категории.
  function saveBudget(category, amount) {
    setBudgets((currentBudgets) => ({ ...currentBudgets, [category]: amount }))
  }

  return (
    <div className="app-shell min-h-screen bg-[#07111f] text-[#e5f1f5]">
      <header className="border-b border-[#294257] bg-[#081727]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3 font-semibold tracking-wide"><span className="grid size-10 place-items-center rounded-xl border border-[#2dd4bf]/40 bg-[#2dd4bf]/10 text-[#2dd4bf] shadow-[0_0_24px_rgb(45_212_191/15%)]"><Bot aria-hidden="true" size={22} /></span><span>РАСХОДЫ<span className="ml-2 text-xs font-normal text-[#718da1]">AI FINANCE</span></span></div>
          <span className="flex items-center gap-2 text-sm text-[#9cb5c5]"><span className="size-2 rounded-full bg-[#2dd4bf] shadow-[0_0_12px_#2dd4bf]" />Система активна</span>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-2">
        <section className="md:col-span-2">
          <p className="mb-2 text-xs font-bold tracking-[0.24em] text-[#2dd4bf]">ЦИФРОВАЯ ПАНЕЛЬ УПРАВЛЕНИЯ</p>
          <h1 className="bg-gradient-to-r from-white via-[#d8fbff] to-[#2dd4bf] bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">Финансовый обзор</h1>
          <p className="mt-2 text-sm text-[#9cb5c5]">Контроль расходов в реальном времени</p>
        </section>
        <Card className="min-h-36 border-0 bg-[#2dd4bf] text-[#06251f] shadow-md">
          <CardContent className="flex h-full items-center justify-between p-6">
            <div><p className="text-sm font-semibold">Итого за месяц</p><p className="mt-1 text-sm opacity-80">{new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(new Date())}</p><p className="mt-3 text-3xl font-bold tabular-nums">{moneyFormatter.format(total)} ₸</p></div>
            <Wallet aria-hidden="true" size={28} />
          </CardContent>
        </Card>
        <Card className="min-h-36">
          <CardContent className="flex h-full flex-col justify-center gap-3 p-6">
            <h2 className="text-lg font-semibold">История трат</h2>
            <p className="text-sm text-[#9cb5c5]">Всего записей: {spends.length}</p>
            <SpendForm open={isDialogOpen} onOpenChange={setIsDialogOpen} onAdd={addSpend} templates={templates} onSaveTemplate={saveTemplate} />
          </CardContent>
        </Card>
        <section className="space-y-4 md:col-span-2" aria-labelledby="budget-title">
          <div><h2 id="budget-title" className="text-xl font-semibold">Лимиты по категориям</h2><p className="mt-1 text-sm text-[#9cb5c5]">Общий бюджет: <strong className="text-[#e5f1f5]">{moneyFormatter.format(totalBudget)} ₸</strong> · Потрачено: <strong className="text-[#e5f1f5]">{moneyFormatter.format(total)} ₸</strong> · Осталось: <strong className="text-[#e5f1f5]">{moneyFormatter.format(totalBudget - total)} ₸</strong></p></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{categories.map((category) => <BudgetCategoryCard key={category} category={category} limit={budgets[category] || 0} spent={monthSpends.filter((spend) => spend.category === category).reduce((sum, spend) => sum + spend.amount, 0)} onSave={saveBudget} />)}</div>
        </section>
        <Card className="md:col-span-2">
          <CardContent className="space-y-3 p-5"><h2 className="text-lg font-semibold">Отчёт за месяц</h2><p className="text-sm text-[#9cb5c5]">Потрачено за текущий месяц: <strong className="text-[#e5f1f5]">{moneyFormatter.format(total)} ₸</strong></p>{categories.map((category) => { const categoryTotal = monthSpends.filter((spend) => spend.category === category).reduce((sum, spend) => sum + spend.amount, 0); return <div key={category} className="flex justify-between gap-3 border-t border-[#294257] pt-3 text-sm"><span>{category}</span><span className="font-semibold tabular-nums">{moneyFormatter.format(categoryTotal)} ₸</span></div> })}</CardContent>
        </Card>
        <section className="space-y-3 md:col-span-2" aria-label="Список трат">
          {spends.length === 0 ? <Card><CardContent className="p-6 text-sm text-[#9cb5c5]">Пока нет трат. Добавьте первую запись.</CardContent></Card> : spends.map((spend) => <SpendCard key={spend.id} {...spend} onEdit={updateSpend} onDelete={() => deleteSpend(spend.id)} />)}
        </section>
        <FeedbackForm />
      </main>
    </div>
  )
}

export default App



