import React from 'react'
import { motion } from 'framer-motion'
import PaymentMessage from '../payment/PaymentMessage'

export default function MessageBubble({ message, isMe, splitBill, onPaySplitShare, web3Wallet }) {
  if (message.type === 'payment') {
    return (
      <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} my-2.5`}>
        <PaymentMessage
          message={message}
          splitBill={splitBill}
          isMe={isMe}
          onPaySplitShare={onPaySplitShare}
          web3Wallet={web3Wallet}
        />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ scale: 0.96, opacity: 0, y: 6 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className={`flex ${isMe ? 'justify-end' : 'justify-start'} my-1.5`}
    >
      <div
        className={`max-w-[85%] sm:max-w-[70%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isMe
            ? 'bg-[var(--chat-bubble-me)] text-[var(--chat-bubble-me-text)] rounded-br-xs shadow-theme-sm'
            : 'bg-[var(--chat-bubble-other)] text-[var(--chat-bubble-other-text)] rounded-bl-xs border border-[var(--border-default)] shadow-theme-sm'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
        <span
          className={`block text-[10px] text-right mt-1 font-mono ${
            isMe ? 'text-white/70' : 'text-[var(--text-muted)]'
          }`}
        >
          {message.time}
        </span>
      </div>
    </motion.div>
  )
}
