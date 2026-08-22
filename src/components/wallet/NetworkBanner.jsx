import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, ArrowRight, RefreshCw, Loader2 } from 'lucide-react'

export default function NetworkBanner({ isWrongNetwork, onSwitchNetwork, isSwitching }) {
  if (!isWrongNetwork) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="mb-5 p-4 rounded-2xl bg-[var(--color-warning-subtle)] border border-[var(--color-warning-border)] text-[var(--color-warning)] shadow-theme-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[var(--color-warning)]/10 text-[var(--color-warning)] flex-shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold font-display uppercase tracking-wider">Wrong Network Detected</h4>
            <p className="text-xs opacity-90">FlowPay is built on Monad Testnet (Chain ID: 10143). Switch your wallet to continue.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchNetwork}
          disabled={isSwitching}
          className="py-2 px-4 rounded-xl bg-[var(--color-warning)] text-black font-bold text-xs transition shadow-sm hover:opacity-90 active:scale-95 flex items-center justify-center gap-1.5 flex-shrink-0 disabled:opacity-50"
        >
          {isSwitching ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Switching...</span>
            </>
          ) : (
            <>
              <span>Switch to Monad</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </motion.div>
    </AnimatePresence>
  )
}
