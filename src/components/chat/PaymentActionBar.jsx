import React from 'react'
import { Send, Gift, Heart, PieChart } from 'lucide-react'

export default function PaymentActionBar({ onOpenSend, onOpenGift, onOpenTip, onOpenSplit }) {
  const actions = [
    {
      id: 'send',
      label: 'Send',
      emoji: '💸',
      icon: Send,
      btnClass: 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white border-[var(--color-primary-border)]',
      onClick: onOpenSend,
    },
    {
      id: 'gift',
      label: 'Gift',
      emoji: '🎁',
      icon: Gift,
      btnClass: 'bg-[var(--color-pink-subtle)] text-[var(--color-pink)] hover:bg-[var(--color-pink)] hover:text-white border-[var(--color-pink-border)]',
      onClick: onOpenGift,
    },
    {
      id: 'tip',
      label: 'Tip',
      emoji: '❤️',
      icon: Heart,
      btnClass: 'bg-[var(--color-pink-subtle)] text-[var(--color-pink)] hover:bg-[var(--color-pink)] hover:text-white border-[var(--color-pink-border)]',
      onClick: onOpenTip,
    },
    {
      id: 'split',
      label: 'Split',
      emoji: '🍕',
      icon: PieChart,
      btnClass: 'bg-[var(--color-warning-subtle)] text-[var(--color-warning)] hover:bg-[var(--color-warning)] hover:text-white border-[var(--color-warning-border)]',
      onClick: onOpenSplit,
    },
  ]

  return (
    <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-theme-sm overflow-x-auto">
      {actions.map((act) => (
        <button
          key={act.id}
          type="button"
          onClick={act.onClick}
          className={`flex-1 min-w-[74px] py-2 px-2.5 rounded-xl font-semibold text-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 border shadow-sm ${act.btnClass}`}
        >
          <span className="text-sm">{act.emoji}</span>
          <span>{act.label}</span>
        </button>
      ))}
    </div>
  )
}
