import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Gift, 
  Heart, 
  PieChart, 
  QrCode, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Copy, 
  Check, 
  ExternalLink,
  Zap,
  ShieldCheck
} from 'lucide-react'
import { MONAD_TESTNET_EXPLORER_URL } from '../../config/monad'

export default function TransactionDetailModal({ isOpen, onClose, transaction }) {
  const [copiedKey, setCopiedKey] = useState(null)

  if (!isOpen || !transaction) return null

  const handleCopy = (text, key) => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const getVariantDetails = () => {
    switch (transaction.type) {
      case 'gift':
        return {
          icon: Gift,
          badgeLabel: '🎁 Gift',
          colorClass: 'text-[var(--color-pink)]',
          bgClass: 'bg-[var(--color-pink-subtle)]',
          borderClass: 'border-[var(--color-pink-border)]',
        }
      case 'tip':
        return {
          icon: Heart,
          badgeLabel: '❤️ Tip',
          colorClass: 'text-[var(--color-pink)]',
          bgClass: 'bg-[var(--color-pink-subtle)]',
          borderClass: 'border-[var(--color-pink-border)]',
        }
      case 'split':
        return {
          icon: PieChart,
          badgeLabel: '🍕 Split Payment',
          colorClass: 'text-[var(--color-warning)]',
          bgClass: 'bg-[var(--color-warning-subtle)]',
          borderClass: 'border-[var(--color-warning-border)]',
        }
      case 'qr':
        return {
          icon: QrCode,
          badgeLabel: '📱 QR Payment',
          colorClass: 'text-[var(--color-primary)]',
          bgClass: 'bg-[var(--color-primary-subtle)]',
          borderClass: 'border-[var(--color-primary-border)]',
        }
      default:
        return {
          icon: transaction.isPositive ? ArrowDownLeft : ArrowUpRight,
          badgeLabel: transaction.isPositive ? '⚡ Received' : '💸 Sent',
          colorClass: transaction.isPositive ? 'text-[var(--color-success)]' : 'text-[var(--color-primary)]',
          bgClass: transaction.isPositive ? 'bg-[var(--color-success-subtle)]' : 'bg-[var(--color-primary-subtle)]',
          borderClass: transaction.isPositive ? 'border-[var(--color-success-border)]' : 'border-[var(--color-primary-border)]',
        }
    }
  }

  const { icon: Icon, badgeLabel, colorClass, bgClass, borderClass } = getVariantDetails()
  const txHash = transaction.txHash || ''
  const hasRealHash = Boolean(txHash && txHash.startsWith('0x') && txHash.length > 20)

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm">
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[var(--bg-modal)] border border-[var(--border-default)] p-6 sm:p-7 space-y-5 shadow-theme-lg"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`w-9 h-9 rounded-xl ${bgClass} border ${borderClass} flex items-center justify-center ${colorClass}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)] font-display">
                  Transaction Details
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">Monad Testnet Onchain Record</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Large Financial Amount & Status */}
          <div className="text-center py-2 bg-[var(--bg-surface-subtle)] rounded-2xl border border-[var(--border-subtle)] space-y-1">
            <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider block">
              {badgeLabel}
            </span>
            <div className="flex items-baseline justify-center gap-1.5">
              <span className={`text-4xl font-black font-display ${transaction.isPositive ? 'text-[var(--color-success)]' : 'text-[var(--text-primary)]'}`}>
                {transaction.isPositive ? '+' : '-'}{transaction.amount}
              </span>
              <span className="text-lg font-bold text-[var(--color-primary)] font-display">MON</span>
            </div>

            <div className="pt-1 flex items-center justify-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-success)] bg-[var(--color-success-subtle)] px-2.5 py-0.5 rounded-full border border-[var(--color-success-border)]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirmed on Monad</span>
              </span>
            </div>
          </div>

          {/* Details Table */}
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3 text-xs">
            {/* Title / Description */}
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">Description</span>
              <span className="font-semibold text-[var(--text-primary)]">{transaction.title}</span>
            </div>

            {/* Note if present */}
            {transaction.note && (
              <div className="flex items-start justify-between gap-3 pt-1 border-t border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)] flex-shrink-0">Message</span>
                <span className="italic text-[var(--text-secondary)] text-right">"{transaction.note}"</span>
              </div>
            )}

            {/* Date & Time */}
            <div className="flex items-center justify-between pt-1 border-t border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)]">Date & Time</span>
              <span className="font-medium text-[var(--text-primary)]">{transaction.date || 'Just now'}</span>
            </div>

            {/* Network */}
            <div className="flex items-center justify-between pt-1 border-t border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)]">Network</span>
              <div className="flex items-center gap-1 font-semibold text-[var(--color-primary)]">
                <Zap className="w-3.5 h-3.5" />
                <span>Monad Testnet (10143)</span>
              </div>
            </div>

            {/* Transaction Hash */}
            {txHash && (
              <div className="flex items-center justify-between pt-1 border-t border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Tx Hash</span>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-primary)]">
                  <span>{txHash.slice(0, 8)}...{txHash.slice(-6)}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(txHash, 'hash')}
                    className="text-[var(--text-muted)] hover:text-[var(--color-primary)] transition"
                    title="Copy Transaction Hash"
                  >
                    {copiedKey === 'hash' ? <Check className="w-3.5 h-3.5 text-[var(--color-success)]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action: View on Monad Explorer */}
          <div className="space-y-2 pt-1">
            {hasRealHash ? (
              <a
                href={`${MONAD_TESTNET_EXPLORER_URL}/tx/${txHash}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3.5 px-4 rounded-2xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-xs transition shadow-theme-primary flex items-center justify-center gap-2"
              >
                <span>View on MonadExplorer</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 px-4 rounded-2xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-xs transition"
              >
                Close
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium transition"
            >
              Back to Activity
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
