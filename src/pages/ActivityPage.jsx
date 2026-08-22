import React, { useState } from 'react'
import { 
  Activity, 
  Search, 
  Send, 
  Download, 
  Gift, 
  Heart, 
  PieChart, 
  QrCode, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CheckCircle2, 
  ExternalLink,
  Calendar,
  Filter,
  RotateCcw
} from 'lucide-react'
import TransactionDetailModal from '../components/activity/TransactionDetailModal'
import { MONAD_TESTNET_EXPLORER_URL } from '../config/monad'

export default function ActivityPage({
  transactions = [],
  onOpenSend,
  onOpenScanQR,
}) {
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTx, setSelectedTx] = useState(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  // Filter transactions
  const filtered = transactions.filter((tx) => {
    // 1. Filter Tab
    if (filter === 'sent' && tx.type !== 'sent' && tx.isPositive) return false
    if (filter === 'received' && !tx.isPositive) return false
    if (filter === 'gifts' && tx.type !== 'gift') return false
    if (filter === 'tips' && tx.type !== 'tip') return false
    if (filter === 'splits' && tx.type !== 'split') return false
    if (filter === 'qr' && tx.type !== 'qr') return false

    // 2. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const matchTitle = tx.title?.toLowerCase().includes(q)
      const matchRecipient = tx.recipient?.toLowerCase().includes(q)
      const matchNote = tx.note?.toLowerCase().includes(q)
      const matchHash = tx.txHash?.toLowerCase().includes(q)
      const matchType = tx.type?.toLowerCase().includes(q)
      if (!matchTitle && !matchRecipient && !matchNote && !matchHash && !matchType) return false
    }

    return true
  })

  // Group transactions by date
  const groupedTransactions = filtered.reduce((groups, tx) => {
    const dateStr = tx.date || 'Today'
    let groupKey = 'Today'

    if (dateStr.toLowerCase().includes('today') || dateStr.toLowerCase().includes('just now') || dateStr.toLowerCase().includes('m ago')) {
      groupKey = 'Today'
    } else if (dateStr.toLowerCase().includes('yesterday')) {
      groupKey = 'Yesterday'
    } else if (dateStr.toLowerCase().includes('week') || dateStr.toLowerCase().includes('days ago')) {
      groupKey = 'This Week'
    } else {
      groupKey = 'Earlier'
    }

    if (!groups[groupKey]) groups[groupKey] = []
    groups[groupKey].push(tx)
    return groups
  }, {})

  const handleRowClick = (tx) => {
    setSelectedTx(tx)
    setIsDetailOpen(true)
  }

  const getIconAndColor = (type, isPositive) => {
    switch (type) {
      case 'gift':
        return {
          icon: Gift,
          bg: 'bg-[var(--color-pink-subtle)] text-[var(--color-pink)] border-[var(--color-pink-border)]',
          badgeText: '🎁 Gift',
        }
      case 'tip':
        return {
          icon: Heart,
          bg: 'bg-[var(--color-pink-subtle)] text-[var(--color-pink)] border-[var(--color-pink-border)]',
          badgeText: '❤️ Tip',
        }
      case 'split':
        return {
          icon: PieChart,
          bg: 'bg-[var(--color-warning-subtle)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
          badgeText: '🍕 Split',
        }
      case 'qr':
        return {
          icon: QrCode,
          bg: 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary-border)]',
          badgeText: '📱 QR Pay',
        }
      default:
        return {
          icon: isPositive ? ArrowDownLeft : ArrowUpRight,
          bg: isPositive 
            ? 'bg-[var(--color-success-subtle)] text-[var(--color-success)] border-[var(--color-success-border)]' 
            : 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary-border)]',
          badgeText: isPositive ? '⚡ Received' : '💸 Sent',
        }
    }
  }

  const filterTabs = [
    { id: 'all', label: 'All' },
    { id: 'sent', label: '💸 Sent' },
    { id: 'received', label: '⚡ Received' },
    { id: 'gifts', label: '🎁 Gifts' },
    { id: 'tips', label: '❤️ Tips' },
    { id: 'splits', label: '🍕 Splits' },
    { id: 'qr', label: '📱 QR' },
  ]

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] flex items-center justify-center text-[var(--color-primary)]">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[var(--text-primary)] font-display">Activity</h1>
              <p className="text-xs text-[var(--text-secondary)]">Live onchain social transaction history on Monad Testnet</p>
            </div>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search transactions, notes, hashes..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl theme-input text-xs focus:outline-none"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`py-1.5 px-3.5 rounded-xl text-xs font-semibold border transition whitespace-nowrap ${
              filter === tab.id
                ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary-border)] shadow-sm'
                : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:border-[var(--border-default)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grouped Transaction Rows */}
      {filtered.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-center space-y-4 shadow-theme-sm">
          <div className="w-14 h-14 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] flex items-center justify-center mx-auto text-[var(--text-muted)]">
            <Activity className="w-7 h-7 opacity-40" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)] font-display">No activity yet</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-sm mx-auto">
              Your FlowPay payments, gifts, tips, and split settlements will appear here.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenSend}
              className="py-2.5 px-5 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-xs transition shadow-sm"
            >
              Send MON
            </button>
            <button
              type="button"
              onClick={onOpenScanQR}
              className="py-2.5 px-5 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] font-semibold text-xs transition"
            >
              Scan QR
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedTransactions).map(([groupTitle, items]) => (
            <section key={groupTitle} className="space-y-2.5">
              <div className="flex items-center gap-2 px-1">
                <Calendar className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {groupTitle}
                </h2>
                <span className="text-[10px] text-[var(--text-muted)]">({items.length})</span>
              </div>

              <div className="space-y-2">
                {items.map((tx) => {
                  const { icon: Icon, bg, badgeText } = getIconAndColor(tx.type, tx.isPositive)
                  const hasRealHash = Boolean(tx.txHash && tx.txHash.startsWith('0x') && tx.txHash.length > 20)

                  return (
                    <div
                      key={tx.id}
                      onClick={() => handleRowClick(tx)}
                      className="flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] hover:border-[var(--border-default)] transition-all duration-150 shadow-theme-sm cursor-pointer group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${bg} flex-shrink-0 group-hover:scale-105 transition-transform`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                              {tx.title}
                            </p>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-medium flex-shrink-0">
                              {badgeText}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5">
                            <span className="text-xs text-[var(--text-muted)]">{tx.date || 'Just now'}</span>
                            {tx.note && (
                              <>
                                <span className="text-[var(--text-muted)]">•</span>
                                <span className="text-xs text-[var(--text-secondary)] italic truncate max-w-[140px] sm:max-w-xs">
                                  "{tx.note}"
                                </span>
                              </>
                            )}
                            {hasRealHash && (
                              <>
                                <span className="text-[var(--text-muted)]">•</span>
                                <span className="font-mono text-[10px] text-[var(--color-primary)]">
                                  {tx.txHash.slice(0, 6)}...{tx.txHash.slice(-4)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0 pl-3">
                        <p className={`text-sm font-bold font-display ${tx.isPositive ? 'text-[var(--color-success)]' : 'text-[var(--text-primary)]'}`}>
                          {tx.isPositive ? '+' : '-'}{tx.amount} <span className="text-xs text-[var(--color-primary)]">MON</span>
                        </p>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--color-success)] font-medium mt-0.5">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{tx.status || 'Confirmed'}</span>
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Interactive Transaction Detail Modal */}
      <TransactionDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        transaction={selectedTx}
      />
    </div>
  )
}
