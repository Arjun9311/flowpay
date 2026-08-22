import React, { useState } from 'react'
import WalletCard from '../components/wallet/WalletCard'
import TransactionCard from '../components/wallet/TransactionCard'
import { History, ArrowRight, Activity } from 'lucide-react'

export default function WalletPage({
  user,
  walletConnected,
  setWalletConnected,
  web3Wallet,
  transactions,
  onOpenSend,
  onOpenReceive,
  onOpenGift,
  onOpenTip,
  onOpenSplit,
  onViewActivity,
}) {
  const [filter, setFilter] = useState('all')

  const filteredTransactions = transactions.filter((tx) => {
    if (filter === 'sent') return tx.type === 'sent'
    if (filter === 'gift') return tx.type === 'gift'
    if (filter === 'tip') return tx.type === 'tip'
    if (filter === 'split') return tx.type === 'split'
    if (filter === 'qr') return tx.type === 'qr'
    return true
  })

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Wallet Balance Hero Card */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)] font-display">Wallet Overview</h1>
          <p className="text-xs text-[var(--text-secondary)]">Manage your MON balance and view social transactions on Monad Testnet</p>
        </div>

        {onViewActivity && (
          <button
            type="button"
            onClick={onViewActivity}
            className="flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] text-[var(--color-primary)] text-xs font-bold transition hover:bg-[var(--color-primary)] hover:text-white"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Full Activity</span>
            <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
          </button>
        )}
      </div>

      <WalletCard
        user={user}
        walletConnected={walletConnected}
        setWalletConnected={setWalletConnected}
        web3Wallet={web3Wallet}
        onOpenSend={onOpenSend}
        onOpenReceive={onOpenReceive}
        onOpenGift={onOpenGift}
        onOpenTip={onOpenTip}
        onOpenSplit={onOpenSplit}
      />

      {/* Transaction History Section */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[var(--color-primary)]" />
            <h2 className="text-lg font-bold text-[var(--text-primary)] font-display">Recent Transactions</h2>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'sent', label: '💸 Sent' },
              { id: 'gift', label: '🎁 Gifts' },
              { id: 'tip', label: '❤️ Tips' },
              { id: 'split', label: '🍕 Splits' },
              { id: 'qr', label: '📱 QR' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`py-1.5 px-3 rounded-xl text-xs font-semibold border transition whitespace-nowrap ${
                  filter === f.id
                    ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary-border)] shadow-sm'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:border-[var(--border-default)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* List of Transactions */}
        <div className="space-y-2">
          {filteredTransactions.map((tx) => (
            <TransactionCard key={tx.id} transaction={tx} />
          ))}
        </div>
      </section>
    </div>
  )
}
