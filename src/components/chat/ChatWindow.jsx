import React, { useState, useRef, useEffect } from 'react'
import { ArrowLeft, Send, Zap } from 'lucide-react'
import MessageBubble from './MessageBubble'
import PaymentActionBar from './PaymentActionBar'

export default function ChatWindow({
  activeContact,
  messages = [],
  splitBills = [],
  onSendMessage,
  onPaySplitShare,
  onBack,
  onOpenSend,
  onOpenGift,
  onOpenTip,
  onOpenSplit,
  web3Wallet,
}) {
  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = (e) => {
    e.preventDefault()
    if (!inputText.trim()) return

    onSendMessage({
      sender: 'me',
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text',
    })

    setInputText('')
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-theme-lg overflow-hidden relative">
      {/* Chat Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-[var(--border-default)] bg-[var(--bg-surface-elevated)] z-10">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="md:hidden p-2 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] transition"
              aria-label="Back to contacts list"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <div className="relative">
            <img
              src={activeContact.avatar}
              alt={activeContact.name}
              className="w-10 h-10 rounded-xl object-cover border border-[var(--border-default)]"
            />
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[var(--bg-surface)] ${
                activeContact.online ? 'bg-[var(--color-success)]' : 'bg-[var(--text-muted)]'
              }`}
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[var(--text-primary)] font-display">{activeContact.name}</h2>
              <span className="text-xs font-mono text-[var(--color-primary)] font-medium">{activeContact.username}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${activeContact.online ? 'bg-[var(--color-success)]' : 'bg-[var(--text-muted)]'}`} />
              <span className="text-[11px] text-[var(--text-secondary)] font-medium">
                {activeContact.online ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Monad Testnet Indicator */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] text-[var(--color-primary)] text-xs font-semibold">
          <Zap className="w-3 h-3" />
          <span className="hidden sm:inline">Monad Testnet</span>
          <span className="sm:hidden font-mono">10k TPS</span>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2 bg-[var(--bg-app)]">
        {messages.map((msg) => {
          // If message is a split payment, match with splitBill from state
          const splitBill = msg.splitBillId
            ? splitBills.find((b) => b.id === msg.splitBillId)
            : null

          return (
            <MessageBubble
              key={msg.id}
              message={msg}
              splitBill={splitBill}
              isMe={msg.sender === 'me'}
              onPaySplitShare={onPaySplitShare}
              web3Wallet={web3Wallet}
            />
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Bottom Controls */}
      <div className="p-3 sm:p-4 bg-[var(--bg-surface-elevated)] border-t border-[var(--border-default)] space-y-2.5">
        {/* Prominent Payment Actions Bar */}
        <PaymentActionBar
          onOpenSend={onOpenSend}
          onOpenGift={onOpenGift}
          onOpenTip={onOpenTip}
          onOpenSplit={onOpenSplit}
        />

        {/* Message Input Bar */}
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Message ${activeContact.name}...`}
            className="flex-1 px-4 py-3 rounded-xl theme-input text-sm focus:outline-none"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-3 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white transition shadow-theme-sm active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  )
}
