import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Copy, Check, ArrowDownLeft } from 'lucide-react'

export default function ReceiveModal({ isOpen, onClose, user }) {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const handleCopy = () => {
    navigator.clipboard.writeText(user.fullAddress)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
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
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] flex items-center justify-center text-[var(--color-primary)]">
                <ArrowDownLeft className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)] font-display">Receive MON</h3>
                <p className="text-xs text-[var(--text-secondary)]">Monad Testnet (Chain ID 10143)</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* QR Box */}
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3">
            <div className="p-4 bg-white rounded-2xl shadow-sm">
              <svg viewBox="0 0 100 100" className="w-36 h-36">
                <path d="M0,0 h30 v30 h-30 z M10,10 h10 v10 h-10 z" fill="#0f172a" />
                <path d="M70,0 h30 v30 h-30 z M80,10 h10 v10 h-10 z" fill="#0f172a" />
                <path d="M0,70 h30 v30 h-30 z M10,80 h10 v10 h-10 z" fill="#0f172a" />
                <rect x="40" y="10" width="10" height="20" fill="#7c3aed" />
                <rect x="55" y="15" width="10" height="10" fill="#0f172a" />
                <rect x="40" y="40" width="20" height="20" fill="#7c3aed" />
                <rect x="10" y="40" width="15" height="10" fill="#0f172a" />
                <rect x="75" y="45" width="15" height="15" fill="#7c3aed" />
                <rect x="40" y="70" width="15" height="20" fill="#0f172a" />
                <rect x="70" y="75" width="20" height="15" fill="#7c3aed" />
              </svg>
            </div>
            <span className="text-xs text-[var(--text-muted)] font-mono">Scan QR code to transfer MON</span>
          </div>

          {/* Address Box */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-muted)]">Your Full Address</label>
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] font-mono text-xs text-[var(--text-primary)] break-all select-all">
              <span>{user.fullAddress}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-2">
            <button
              onClick={handleCopy}
              className="w-full py-3.5 px-4 rounded-2xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-theme-primary"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied Address!' : 'Copy Address'}</span>
            </button>
            <button
              onClick={onClose}
              className="w-full py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium transition"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
