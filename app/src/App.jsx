import SpendCard from './components/SpendCard.jsx'

function App() {
  const spends = [
    { id: 1, category: 'Еда', amount: 5000, date: '17.12.2026', comment: '' },
    { id: 2, category: 'Такси', amount: 2500, date: '17.12.2026', comment: '' },
    { id: 3, category: 'Кафе', amount: 12000, date: '17.12.2026', comment: '' },
  ]

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 text-gray-900 sm:px-6">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-6 text-2xl font-bold text-[#6f1d3a] sm:text-3xl">
          Учёт расходов на React
        </h1>
        <section className="space-y-4" aria-label="Список трат">
          {spends.map((spend) => (
            <SpendCard
              key={spend.id}
              category={spend.category}
              amount={spend.amount}
              date={spend.date}
              comment={spend.comment}
            />
          ))}
        </section>
      </div>
    </main>
  )
}

export default App
