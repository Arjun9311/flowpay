import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  Send, 
  Sparkles, 
  UserCheck, 
  AlertTriangle, 
  Loader2, 
  CheckCircle2, 
  ExternalLink,
  AlertCircle
} from 'lucide-react'
import { useNativeMONTransfer } from '../../hooks/useNativeMONTransfer'
import { MONAD_TESTNET_EXPLORER_URL } from '../../config/monad'

export default function SendModal({ 
  isOpen, 
  onClose, 
  recipient, 
  onSendPayment,
  web3Wallet
}) {
  const [amount, setAmount] = useState('0.01')
  const [message, setMessage] = useState('Great work! 🔥')

  const {
    sendMON,
    status,
    txHash,
    receipt,
    errorMessage,
    reset,
    isProcessing,
    isWrongNetwork,
    isConnected,
    balance
  } = useNativeMONTransfer()

  useEffect(() => {
    if (isOpen) {
      reset()
      setAmount('0.01')
      setMessage('Great work! 🔥')
    }
  }, [isOpen, reset])

  if (!isOpen || !recipient) return null

  const recipientAddress = recipient.fullAddress || recipient.address || ''
  const shortRecipientAddress = recipientAddress && recipientAddress.length === 42
    ? `${recipientAddress.slice(0, 6)}...${recipientAddress.slice(-4)}`
    : recipientAddress

  const handleSendTransaction = async () => {
    if (!isConnected) {
      web3Wallet?.connectWallet?.()
      return
    }

    if (isWrongNetwork) {
      web3Wallet?.switchToMonad?.()
      return
    }

    if (!recipientAddress) {
      alert(`${recipient.name} hasn't connected a wallet yet.`)
      return
    }

    const result = await sendMON({
      recipientAddress,
      amount: amount || '0.01',
      message: message || 'Payment on Monad',
      type: 'send',
    })

    if (result && result.success) {
      // ONLY CREATE PAYMENT MESSAGE AFTER REAL ONCHAIN RECEIPT CONFIRMATION
      onSendPayment({
        type: 'send',
        amount: result.amount,
        message: result.message,
        title: '💸 Payment Sent',
        badge: '💸 Send',
        recipient: recipient.name,
        txHash: result.txHash,
        senderWallet: result.senderWallet,
        recipientWallet: result.recipientWallet,
        status: 'confirmed',
      })

      setTimeout(() => {
        onClose()
      }, 2000)
    }
  }

  const presets = ['0.01', '0.05', '0.1', '0.5']

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm">
        <div className="absolute inset-0" onClick={isProcessing ? undefined : onClose} />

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
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)] font-display">Send MON</h3>
                <p className="text-xs text-[var(--text-secondary)]">Native onchain transfer on Monad Testnet</p>
              </div>
            </div>

            <button
              onClick={onClose}
              disabled={isProcessing}
              className="p-2 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition disabled:opacity-30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Verified Recipient Card */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={recipient.avatar}
                alt={recipient.name}
                className="w-10 h-10 rounded-xl object-cover border border-[var(--border-default)] flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-[var(--text-primary)] truncate">{recipient.name}</span>
                  <UserCheck className="w-3.5 h-3.5 text-[var(--color-primary)] flex-shrink-0" />
                </div>
                <p className="text-xs font-mono text-[var(--text-muted)] truncate">{recipient.username}</p>
                <p className="text-[10px] font-mono text-[var(--text-muted)] truncate mt-0.5">{shortRecipientAddress}</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[var(--color-primary)] bg-[var(--color-primary-subtle)] px-2.5 py-1 rounded-full border border-[var(--color-primary-border)] flex-shrink-0">
              Recipient
            </span>
          </div>

          {/* Connected Balance Display */}
          {isConnected && (
            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-[var(--text-muted)]">Your Balance:</span>
              <span className="font-bold text-[var(--color-primary)] font-mono">{balance} MON</span>
            </div>
          )}

          {/* Amount Input */}
          <div className="space-y-2 text-center py-1">
            <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider block">
              Transfer Amount
            </label>
            <div className="relative inline-flex items-center justify-center">
              <input
                type="number"
                step="0.001"
                min="0.001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={isProcessing || status === 'confirmed'}
                placeholder="0.01"
                className="w-full text-center py-2 text-4xl sm:text-5xl font-black font-display text-[var(--text-primary)] bg-transparent border-none focus:outline-none tracking-tight disabled:opacity-50"
                autoFocus
              />
              <span className="text-xl font-bold text-[var(--color-primary)] ml-2">MON</span>
            </div>

            {/* Quick Presets */}
            <div className="flex gap-2 pt-1">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  disabled={isProcessing || status === 'confirmed'}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-semibold border transition disabled:opacity-50 ${
                    amount === preset
                      ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] border-[var(--color-primary-border)] shadow-sm'
                      : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-default)]'
                  }`}
                >
                  {preset} MON
                </button>
              ))}
            </div>
          </div>

          {/* Personal Note */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-muted)]">Personal Note</label>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={isProcessing || status === 'confirmed'}
              placeholder="e.g. Great work! 🔥"
              className="w-full px-4 py-2.5 rounded-xl theme-input text-sm focus:outline-none disabled:opacity-50"
            />
          </div>

          {/* Live Web3 Status Banners */}
          {status === 'awaiting_wallet' && (
            <div className="p-3.5 rounded-xl bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] text-[var(--color-primary)] text-xs font-semibold flex items-center gap-2.5">
              <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
              <div>
                <p className="font-bold">Confirm in your wallet</p>
                <p className="text-[11px] opacity-80 mt-0.5">Sending {amount} MON to {recipient.name}</p>
              </div>
            </div>
          )}

          {status === 'pending' && (
            <div className="p-3.5 rounded-xl bg-[var(--color-warning-subtle)] border border-[var(--color-warning-border)] text-[var(--color-warning)] text-xs font-semibold space-y-1.5">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
                <span>Transaction submitted! Waiting for Monad confirmation...</span>
              </div>
              {txHash && (
                <p className="font-mono text-[11px] opacity-90 pl-6">
                  Hash: {txHash.slice(0, 8)}...{txHash.slice(-6)}
                </p>
              )}
            </div>
          )}

          {status === 'confirmed' && (
            <div className="p-3.5 rounded-xl bg-[var(--color-success-subtle)] border border-[var(--color-success-border)] text-[var(--color-success)] text-xs font-semibold space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>✓ Payment Sent & Confirmed on Monad!</span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] pl-6">
                "{message}"
              </p>
              {txHash && (
                <div className="pl-6 pt-1">
                  <a
                    href={`${MONAD_TESTNET_EXPLORER_URL}/tx/${txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--color-success-border)] text-[var(--color-success)] font-bold text-xs transition font-mono shadow-sm"
                  >
                    <span>View on Monad ({txHash.slice(0, 6)}...{txHash.slice(-4)})</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-[var(--color-error-subtle)] border border-[var(--color-error-border)] text-[var(--color-error)] text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Action CTAs */}
          <div className="space-y-2 pt-1">
            {!isConnected ? (
              <button
                type="button"
                onClick={() => web3Wallet?.connectWallet?.()}
                className="w-full py-3.5 px-6 rounded-2xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-sm transition shadow-theme-primary flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Connect Wallet to Send MON</span>
              </button>
            ) : isWrongNetwork ? (
              <button
                type="button"
                onClick={() => web3Wallet?.switchToMonad?.()}
                className="w-full py-3.5 px-6 rounded-2xl bg-[var(--color-warning)] text-black font-bold text-sm transition shadow-md flex items-center justify-center gap-2"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Switch to Monad Testnet</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSendTransaction}
                disabled={isProcessing || status === 'confirmed' || !amount}
                className="w-full py-3.5 px-6 rounded-2xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-sm transition shadow-theme-primary active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {status === 'awaiting_wallet' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Confirm in your wallet...</span>
                  </>
                ) : status === 'pending' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Confirming on Monad...</span>
                  </>
                ) : status === 'confirmed' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>✓ Confirmed on Monad</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send {amount || '0.01'} MON</span>
                  </>
                )}
              </button>
            )}

            {!isProcessing && (
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium transition"
              >
                Cancel
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
