import React, { useState } from 'react'
import { PieChart, Plus } from 'lucide-react'
import SplitCard from '../components/split/SplitCard'

export default function SplitPage({ splitBills, onOpenNewSplit, onPayShare }) {
  const [filter, setFilter] = useState('all')

  const filteredBills = splitBills.filter((b) => {
    if (filter === 'active') return b.status === 'In Progress'
    if (filter === 'completed') return b.status === 'Completed'
    return true
  })

  return (
    <div className="space-y-6 pb-10">
      {/* Header with Create Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--color-warning-subtle)] border border-[var(--color-warning-border)] flex items-center justify-center text-[var(--color-warning)]">
              <PieChart className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[var(--text-primary)] font-display">Split Bills</h1>
              <p className="text-xs text-[var(--text-secondary)]">Group expenses on Monad. Splits created here sync directly to active social conversations.</p>
            </div>
          </div>
        </div>

        <button
          onClick={onOpenNewSplit}
          className="py-2.5 px-4 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-xs transition shadow-theme-primary active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Split Bill</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5">
        {[
          { id: 'all', label: 'All Splits' },
          { id: 'active', label: 'In Progress' },
          { id: 'completed', label: 'Settled' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`py-1.5 px-3 rounded-xl text-xs font-semibold border transition ${
              filter === tab.id
                ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary-border)] shadow-sm'
                : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:border-[var(--border-default)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Split Bills List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredBills.map((bill) => (
          <SplitCard
            key={bill.id}
            bill={bill}
            onPayShare={onPayShare}
          />
        ))}
      </div>
    </div>
  )
}
