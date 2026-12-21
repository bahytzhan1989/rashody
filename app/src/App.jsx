import { useState } from 'react'
import SpendCard from './components/SpendCard.jsx'
import SpendForm from './components/SpendForm.jsx'

function App() {
  const [areSpendsVisible, setAreSpendsVisible] = useState(true)
  const [spends, setSpends] = useState([
    { id: 1, category: 'Еда', amount: 5000, date: '17.12.2026', comment: '' },
    { id: 2, category: 'Такси', amount: 2500, date: '17.12.2026', comment: '' },
    { id: 3, category: 'Кафе', amount: 12000, date: '17.12.2026', comment: '' },
  ])
  const total = spends.reduce((sum, spend) => sum + spend.amount, 0)
  const formattedTotal = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0,
  }).format(total)

  // Добавляет новую трату в начало списка.
  function addSpend(newSpend) {
    setSpends((currentSpends) => [newSpend, ...currentSpends])
  }

  // Удаляет трату по её идентификатору.
  function deleteSpend(spendId) {
    setSpends((currentSpends) => currentSpends.filter((spend) => spend.id !== spendId))
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 text-gray-900 sm:px-6">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-6 text-2xl font-bold text-[#6f1d3a] sm:text-3xl">
          Учёт расходов на React
        </h1>
        <SpendForm onAdd={addSpend} />
        <button
          type="button"
          className="mb-4 min-h-11 rounded-lg bg-[#6f1d3a] px-4 py-2 text-white"
          onClick={() => setAreSpendsVisible((visible) => !visible)}
        >
          {areSpendsVisible ? 'Скрыть траты' : 'Показать траты'}
        </button>
        <p className="mb-4 text-lg font-bold">Итого: {formattedTotal} ₸</p>
        {areSpendsVisible && (
          <section className="space-y-4" aria-label="Список трат">
            {spends.map((spend) => (
              <SpendCard
                key={spend.id}
                category={spend.category}
                amount={spend.amount}
                date={spend.date}
                comment={spend.comment}
                onDelete={() => deleteSpend(spend.id)}
              />
            ))}
          </section>
        )}
      </div>
    </main>
  )
}

export default App
