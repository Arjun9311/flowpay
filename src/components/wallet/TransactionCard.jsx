import React from 'react'
import { ArrowUpRight, ArrowDownLeft, Gift, Heart, PieChart, CheckCircle2, ExternalLink, QrCode } from 'lucide-react'
import { MONAD_TESTNET_EXPLORER_URL } from '../../config/monad'

export default function TransactionCard({ transaction }) {
  const getIconAndColor = (type) => {
    switch (type) {
      case 'sent':
        return {
          icon: ArrowUpRight,
          bg: 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary-border)]',
          badgeText: '💸 Sent',
        }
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
          icon: ArrowDownLeft,
          bg: 'bg-[var(--color-success-subtle)] text-[var(--color-success)] border-[var(--color-success-border)]',
          badgeText: '⚡ Received',
        }
    }
  }

  const { icon: Icon, bg, badgeText } = getIconAndColor(transaction.type)

  return (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] hover:border-[var(--border-default)] transition-all duration-150 shadow-theme-sm">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${bg} flex-shrink-0`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
              {transaction.title}
            </p>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-medium flex-shrink-0">
              {badgeText}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-0.5">
            <span className="text-xs text-[var(--text-muted)]">{transaction.date}</span>
            {transaction.note && (
              <>
                <span className="text-[var(--text-muted)]">•</span>
                <span className="text-xs text-[var(--text-secondary)] italic truncate max-w-[140px] sm:max-w-xs">
                  "{transaction.note}"
                </span>
              </>
            )}
            {transaction.txHash && transaction.txHash.startsWith('0x') && transaction.txHash.length > 20 && (
              <>
                <span className="text-[var(--text-muted)]">•</span>
                <a
                  href={`${MONAD_TESTNET_EXPLORER_URL}/tx/${transaction.txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[10px] text-[var(--color-primary)] hover:underline flex items-center gap-0.5"
                >
                  <span>{transaction.txHash.slice(0, 6)}...{transaction.txHash.slice(-4)}</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="text-right flex-shrink-0 pl-2">
        <p className={`text-sm font-bold font-display ${transaction.isPositive ? 'text-[var(--color-success)]' : 'text-[var(--text-primary)]'}`}>
          {transaction.isPositive ? '+' : '-'}{transaction.amount} <span className="text-xs text-[var(--color-primary)]">MON</span>
        </p>
        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--color-success)] font-medium mt-0.5">
          <CheckCircle2 className="w-3 h-3" />
          <span>{transaction.status}</span>
        </span>
      </div>
    </div>
  )
}
