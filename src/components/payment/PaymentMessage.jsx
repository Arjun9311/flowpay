import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Send, 
  Gift, 
  Heart, 
  PieChart, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Users,
  ArrowRight,
  ExternalLink,
  QrCode,
  Loader2,
  AlertTriangle
} from 'lucide-react'
import { useNativeMONTransfer } from '../../hooks/useNativeMONTransfer'
import { MONAD_TESTNET_EXPLORER_URL } from '../../config/monad'

export default function PaymentMessage({
  message,
  splitBill,
  isMe = true,
  onPaySplitShare,
  web3Wallet,
}) {
  const { paymentType = 'send', amount, title, badge, status = 'Confirmed', time, txHash } = message

  // Reusable native MON transfer hook for split settlements
  const {
    sendMON,
    status: transferStatus,
    txHash: splitTxHash,
    errorMessage: splitError,
    isProcessing,
    isConnected,
    isWrongNetwork
  } = useNativeMONTransfer()

  // Render Status Badge
  const renderStatus = (currStatus) => {
    switch (currStatus) {
      case 'Pending':
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-warning)] bg-[var(--color-warning-subtle)] px-2 py-0.5 rounded-full border border-[var(--color-warning-border)]">
            <Clock className="w-3 h-3 animate-spin" style={{ animationDuration: '4s' }} />
            <span>In Progress</span>
          </span>
        )
      case 'Failed':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-error)] bg-[var(--color-error-subtle)] px-2 py-0.5 rounded-full border border-[var(--color-error-border)]">
            <AlertCircle className="w-3 h-3" />
            <span>Failed</span>
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-success)] bg-[var(--color-success-subtle)] px-2 py-0.5 rounded-full border border-[var(--color-success-border)]">
            <CheckCircle2 className="w-3 h-3" />
            <span>✓ Confirmed on Monad</span>
          </span>
        )
    }
  }

  // -------------------------------------------------------------
  // VARIANT: SPLIT BILL CARD (INLINE IN CHAT)
  // -------------------------------------------------------------
  if (paymentType === 'split') {
    const bill = splitBill || {
      id: message.splitBillId || 'split-demo',
      title: title || 'Hackathon Dinner',
      total: amount || '20',
      sharePerPerson: message.shareAmount || '5',
      creatorWallet: message.creatorWallet || '0x82A451C1580E8f74a0058b88820Bcf9c3C91F240',
      participants: [
        { name: 'Manikanta', username: '@manikanta', share: '5', paid: true, isMe: true },
        { name: 'Harsha', username: '@harsha', share: '5', paid: false, isMe: false },
        { name: 'Trisha', username: '@trisha', share: '5', paid: false, isMe: false },
        { name: 'Rahul', username: '@rahul', share: '5', paid: false, isMe: false },
      ],
    }

    const participants = bill.participants || []
    const paidCount = participants.filter((p) => p.paid).length
    const totalCount = participants.length || 4
    const percentPaid = Math.round((paidCount / totalCount) * 100)
    const isCompleted = paidCount === totalCount || bill.status === 'Completed' || bill.status === 'complete'

    const myParticipant = participants.find((p) => p.isMe)
    const isMyPaid = myParticipant?.paid

    const handleExecuteSharePayment = async () => {
      if (!isConnected) {
        web3Wallet?.connectWallet?.()
        return
      }

      if (isWrongNetwork) {
        web3Wallet?.switchToMonad?.()
        return
      }

      const organizerWallet = bill.creatorWallet || '0x82A451C1580E8f74a0058b88820Bcf9c3C91F240'
      const shareToPay = myParticipant?.share || bill.sharePerPerson || '5'

      const result = await sendMON({
        recipientAddress: organizerWallet,
        amount: shareToPay,
        message: `Split Share: ${bill.title}`,
        type: 'split',
      })

      if (result && result.success) {
        onPaySplitShare && onPaySplitShare(bill.id, {
          txHash: result.txHash,
          senderWallet: result.senderWallet,
          amount: shareToPay,
          billTitle: bill.title,
        })
      }
    }

    return (
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-sm rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-theme-md p-4 sm:p-5 space-y-4 my-2"
      >
        {/* Split Card Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl ${isCompleted ? 'bg-[var(--color-success-subtle)] border-[var(--color-success-border)] text-[var(--color-success)]' : 'bg-[var(--color-warning-subtle)] border-[var(--color-warning-border)] text-[var(--color-warning)]'} border flex items-center justify-center`}>
              <PieChart className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                  🍕 {isCompleted ? 'Split Complete' : 'Split Bill'}
                </span>
              </div>
              <h4 className="text-base font-bold text-[var(--text-primary)] font-display">
                {bill.title}
              </h4>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-[var(--text-muted)] block">Total</span>
            <span className="text-base font-black text-[var(--text-primary)] font-display">
              {bill.total} <span className="text-xs text-[var(--color-primary)]">MON</span>
            </span>
          </div>
        </div>

        {/* People count & Progress Summary */}
        <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[var(--color-primary)]" />
              <span>{totalCount} people</span>
            </span>
            <span className={`font-semibold ${isCompleted ? 'text-[var(--color-success)]' : 'text-[var(--text-primary)]'}`}>
              {paidCount} / {totalCount} paid
            </span>
          </div>

          {/* Clean Progress Bar */}
          <div className="w-full h-1.5 rounded-full bg-[var(--bg-surface)] overflow-hidden">
            <div
              className={`h-full ${isCompleted ? 'bg-[var(--color-success)]' : 'bg-[var(--color-primary)]'} transition-all duration-500 rounded-full`}
              style={{ width: `${percentPaid}%` }}
            />
          </div>
        </div>

        {/* Participants Breakdown List */}
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {participants.map((person, idx) => (
            <div
              key={person.username || idx}
              className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-center font-bold text-[10px] text-[var(--text-primary)]">
                  {person.name?.[0] || 'U'}
                </div>
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {person.name} {person.isMe && <span className="text-[10px] text-[var(--color-primary)] font-normal">(You)</span>}
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)] block font-mono">
                    {person.share || bill.sharePerPerson} MON
                  </span>
                </div>
              </div>

              <div>
                {person.paid ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-success)]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Paid</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-warning)] bg-[var(--color-warning-subtle)] px-2 py-0.5 rounded-full border border-[var(--color-warning-border)]">
                    <Clock className="w-3 h-3" />
                    <span>Pending</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Action Button inside Chat (Double Payment Protected) */}
        {!isMyPaid && !isCompleted ? (
          <div className="space-y-2">
            {!isConnected ? (
              <button
                type="button"
                onClick={() => web3Wallet?.connectWallet?.()}
                className="w-full py-2.5 px-4 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-xs transition shadow-theme-sm flex items-center justify-center gap-2"
              >
                <span>Connect Wallet to Pay Share</span>
              </button>
            ) : isWrongNetwork ? (
              <button
                type="button"
                onClick={() => web3Wallet?.switchToMonad?.()}
                className="w-full py-2.5 px-4 rounded-xl bg-[var(--color-warning)] text-black font-bold text-xs transition flex items-center justify-center gap-2"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Switch to Monad</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleExecuteSharePayment}
                disabled={isProcessing}
                className="w-full py-2.5 px-4 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-xs transition shadow-theme-sm active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {transferStatus === 'awaiting_wallet' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Confirm in wallet...</span>
                  </>
                ) : transferStatus === 'pending' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Confirming on Monad...</span>
                  </>
                ) : (
                  <>
                    <span>Pay My {myParticipant?.share || bill.sharePerPerson} MON</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            )}

            {splitError && (
              <p className="text-[11px] text-[var(--color-error)] text-center font-medium">
                {splitError}
              </p>
            )}
          </div>
        ) : (
          <div className="w-full py-2.5 px-3 rounded-xl bg-[var(--color-success-subtle)] border border-[var(--color-success-border)] text-[var(--color-success)] text-xs font-semibold flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {isCompleted 
                ? `✓ Split Complete — ${bill.total} MON collected (${totalCount}/${totalCount} paid)`
                : `You have settled your ${myParticipant?.share || bill.sharePerPerson} MON share`}
            </span>
          </div>
        )}

        {/* Footer Timestamp */}
        <div className="flex items-center justify-between pt-1 text-[10px] text-[var(--text-muted)] border-t border-[var(--border-subtle)]">
          <span>{time || 'Just now'}</span>
          {renderStatus(isCompleted ? 'Confirmed' : status)}
        </div>
      </motion.div>
    )
  }

  // -------------------------------------------------------------
  // VARIANTS: SEND, GIFT, TIP, QR
  // -------------------------------------------------------------
  const getVariantDetails = () => {
    switch (paymentType) {
      case 'gift':
        return {
          icon: Gift,
          badgeLabel: '🎁 Gift Sent',
          colorClass: 'text-[var(--color-pink)]',
          bgClass: 'bg-[var(--color-pink-subtle)]',
          borderClass: 'border-[var(--color-pink-border)]',
        }
      case 'tip':
        return {
          icon: Heart,
          badgeLabel: '❤️ Tip Sent',
          colorClass: 'text-[var(--color-pink)]',
          bgClass: 'bg-[var(--color-pink-subtle)]',
          borderClass: 'border-[var(--color-pink-border)]',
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
          icon: Send,
          badgeLabel: '💸 Payment Sent',
          colorClass: 'text-[var(--color-primary)]',
          bgClass: 'bg-[var(--color-primary-subtle)]',
          borderClass: 'border-[var(--color-primary-border)]',
        }
    }
  }

  const { icon: Icon, badgeLabel, colorClass, bgClass, borderClass } = getVariantDetails()

  const explorerUrl = txHash ? `${MONAD_TESTNET_EXPLORER_URL}/tx/${txHash}` : null
  const shortTxHash = txHash ? `${txHash.slice(0, 6)}...${txHash.slice(-4)}` : null

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0, y: 10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`w-full max-w-sm rounded-2xl bg-[var(--bg-surface)] border ${paymentType === 'gift' ? 'border-[var(--color-pink-border)]' : 'border-[var(--border-default)]'} shadow-theme-md p-4 sm:p-5 space-y-3.5 my-2`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-xl ${bgClass} border ${borderClass} flex items-center justify-center ${colorClass}`}>
            <Icon className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-[var(--text-primary)] font-display">
            {badgeLabel}
          </span>
        </div>

        {renderStatus(status)}
      </div>

      {/* Large Financial Amount */}
      <div className="py-0.5">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-[var(--text-primary)] font-display tracking-tight">
            {amount}
          </span>
          <span className={`text-sm font-bold font-display ${paymentType === 'gift' ? 'text-[var(--color-pink)]' : 'text-[var(--color-primary)]'}`}>
            MON
          </span>
        </div>
      </div>

      {/* Gift / QR Gesture Badge if present */}
      {badge && badge !== '🎁 Gift Sent' && badge !== '💸 Payment Sent' && badge !== '📱 QR Payment' && (
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] text-[var(--color-primary)]">
            {badge}
          </span>
        </div>
      )}

      {/* Message Note */}
      {message.message && (
        <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] italic">
          "{message.message}"
        </div>
      )}

      {/* Onchain Confirmation & Explorer Action */}
      {txHash && (
        <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-[var(--text-muted)] font-mono text-[11px]">
            <span>Tx:</span>
            <span className="text-[var(--text-primary)] font-semibold">{shortTxHash}</span>
          </div>

          <a
            href={explorerUrl}
            target="_blank"
            rel="noreferrer"
            className={`text-xs font-semibold hover:underline flex items-center gap-1 transition ${paymentType === 'gift' ? 'text-[var(--color-pink)]' : 'text-[var(--color-primary)]'}`}
          >
            <span>View transaction →</span>
          </a>
        </div>
      )}

      {/* Footer Timestamp */}
      <div className="flex items-center justify-between pt-0.5 text-[10px] text-[var(--text-muted)]">
        <span>{time || 'Just now'}</span>
        <span className="font-mono text-[10px]">Monad Testnet</span>
      </div>
    </motion.div>
  )
}
