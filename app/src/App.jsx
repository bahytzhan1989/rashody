import { useState } from 'react'
import SpendCard from './components/SpendCard.jsx'

function App() {
  const [areSpendsVisible, setAreSpendsVisible] = useState(true)
  const spends = [
    { id: 1, category: 'Р•РґР°', amount: 5000, date: '17.12.2026', comment: '' },
    { id: 2, category: 'РўР°РєСЃРё', amount: 2500, date: '17.12.2026', comment: '' },
    { id: 3, category: 'РљР°С„Рµ', amount: 12000, date: '17.12.2026', comment: '' },
  ]

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 text-gray-900 sm:px-6">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-6 text-2xl font-bold text-[#6f1d3a] sm:text-3xl">
          РЈС‡С‘С‚ СЂР°СЃС…РѕРґРѕРІ РЅР° React
        </h1>
        <button
          type="button"
          className="mb-4 min-h-11 rounded-lg bg-[#6f1d3a] px-4 py-2 text-white"
          onClick={() => setAreSpendsVisible((visible) => !visible)}
        >
          {areSpendsVisible ? 'Скрыть траты' : 'Показать траты'}
        </button>
        {areSpendsVisible && (
          <section className="space-y-4" aria-label="РЎРїРёСЃРѕРє С‚СЂР°С‚">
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
        )}
      </div>
    </main>
  )
}

export default App
