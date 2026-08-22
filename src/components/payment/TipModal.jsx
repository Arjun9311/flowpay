import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  Heart, 
  Sparkles, 
  AlertTriangle, 
  Loader2, 
  CheckCircle2, 
  ExternalLink,
  AlertCircle,
  UserCheck
} from 'lucide-react'
import { useNativeMONTransfer } from '../../hooks/useNativeMONTransfer'
import { MONAD_TESTNET_EXPLORER_URL } from '../../config/monad'

export default function TipModal({ 
  isOpen, 
  onClose, 
  recipient, 
  onSendPayment,
  web3Wallet
}) {
  const [amount, setAmount] = useState('5')
  const [message, setMessage] = useState('Great contribution! 🔥')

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
      setAmount('5')
      setMessage('Great contribution! 🔥')
    }
  }, [isOpen, reset])

  if (!isOpen || !recipient) return null

  const recipientAddress = recipient.fullAddress || recipient.address || ''
  const shortRecipientAddress = recipientAddress && recipientAddress.length === 42
    ? `${recipientAddress.slice(0, 6)}...${recipientAddress.slice(-4)}`
    : recipientAddress

  const presets = ['1', '5', '10']

  const handleSendTip = async () => {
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

    // Call the exact same native MON transfer engine
    const result = await sendMON({
      recipientAddress,
      amount: amount || '5',
      message: message || 'Great contribution! 🔥',
      type: 'tip',
    })

    if (result && result.success) {
      // ONLY CREATE PAYMENT MESSAGE AFTER REAL ONCHAIN RECEIPT CONFIRMATION
      onSendPayment({
        type: 'tip',
        amount: result.amount,
        message: result.message,
        title: '❤️ Tip Sent',
        badge: '❤️ Tip',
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
              <div className="w-10 h-10 rounded-xl bg-[var(--color-pink-subtle)] border border-[var(--color-pink-border)] flex items-center justify-center text-[var(--color-pink)]">
                <Heart className="w-5 h-5 fill-[var(--color-pink)]" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)] font-display">
                  Tip {recipient.username}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">Direct onchain tip on Monad Testnet</p>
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
            <span className="text-xs font-semibold text-[var(--color-pink)] bg-[var(--color-pink-subtle)] px-2.5 py-1 rounded-full border border-[var(--color-pink-border)] flex-shrink-0">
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

          {/* Three Preset Buttons (1 MON, 5 MON, 10 MON) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
              Preset Tip Amounts
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {presets.map((preset) => {
                const isSelected = amount === preset
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    disabled={isProcessing || status === 'confirmed'}
                    className={`py-3 px-4 rounded-2xl border font-bold font-display text-base transition-all flex flex-col items-center justify-center gap-0.5 disabled:opacity-50 ${
                      isSelected
                        ? 'bg-[var(--color-pink-subtle)] border-[var(--color-pink-border)] text-[var(--color-pink)] shadow-sm scale-[1.02]'
                        : 'bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-default)]'
                    }`}
                  >
                    <span>{preset} MON</span>
                    <span className="text-[10px] text-[var(--text-muted)] font-normal">Tip</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Custom Amount Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-muted)]">Custom Amount</label>
            <div className="relative">
              <input
                type="number"
                step="0.001"
                min="0.001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={isProcessing || status === 'confirmed'}
                placeholder="2.5"
                className="w-full px-4 py-2.5 rounded-xl theme-input font-bold font-display text-lg focus:outline-none disabled:opacity-50"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-[var(--color-pink)] text-xs">
                MON
              </span>
            </div>
          </div>

          {/* Personal Note */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-muted)]">Message Note</label>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={isProcessing || status === 'confirmed'}
              placeholder="Great contribution! 🔥"
              className="w-full px-4 py-2.5 rounded-xl theme-input text-sm focus:outline-none disabled:opacity-50"
            />
          </div>

          {/* Web3 Status Banners */}
          {status === 'awaiting_wallet' && (
            <div className="p-3.5 rounded-xl bg-[var(--color-pink-subtle)] border border-[var(--color-pink-border)] text-[var(--color-pink)] text-xs font-semibold flex items-center gap-2.5">
              <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
              <div>
                <p className="font-bold">Confirm tip in your wallet</p>
                <p className="text-[11px] opacity-80 mt-0.5">Sending {amount} MON tip to {recipient.name}</p>
              </div>
            </div>
          )}

          {status === 'pending' && (
            <div className="p-3.5 rounded-xl bg-[var(--color-warning-subtle)] border border-[var(--color-warning-border)] text-[var(--color-warning)] text-xs font-semibold space-y-1.5">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
                <span>Tip transaction submitted! Confirming on Monad...</span>
              </div>
              {txHash && (
                <p className="font-mono text-[11px] opacity-90 pl-6">
                  Hash: {txHash.slice(0, 8)}...{txHash.slice(-6)}
                </p>
              )}
            </div>
          )}

          {status === 'confirmed' && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-4 rounded-2xl bg-[var(--color-success-subtle)] border border-[var(--color-success-border)] text-[var(--color-success)] text-xs font-semibold space-y-2 text-center"
            >
              <div className="text-3xl">❤️</div>
              <p className="text-sm font-extrabold font-display">Tip Sent!</p>
              <p className="text-base font-black font-display text-[var(--text-primary)]">
                {amount} MON
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                To {recipient.username} • "{message}"
              </p>
              <div className="pt-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--color-success)]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>✓ Confirmed on Monad</span>
                </span>
              </div>
              {txHash && (
                <div className="pt-2">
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
            </motion.div>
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
                className="w-full py-3.5 px-6 rounded-2xl bg-[var(--color-pink)] hover:opacity-90 text-white font-bold text-sm transition shadow-theme-sm flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Connect Wallet to Tip</span>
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
                onClick={handleSendTip}
                disabled={isProcessing || status === 'confirmed' || !amount}
                className="w-full py-3.5 px-6 rounded-2xl bg-[var(--color-pink)] hover:opacity-90 text-white font-bold text-sm transition shadow-theme-sm active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {status === 'awaiting_wallet' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Confirm in your wallet...</span>
                  </>
                ) : status === 'pending' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending tip on Monad...</span>
                  </>
                ) : status === 'confirmed' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>✓ Confirmed on Monad</span>
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4 fill-white" />
                    <span>Send Tip ({amount || '5'} MON)</span>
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
