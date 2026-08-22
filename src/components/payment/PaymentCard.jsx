import React from 'react'
import { Gift, Heart, Send, PieChart, CheckCircle2, Clock } from 'lucide-react'

export default function PaymentCard({ 
  type = 'send', 
  amount = '0.1', 
  title, 
  badge,
  message, 
  status = 'Completed',
  time,
  isMe = true,
  onActionClick
}) {
  const getCardStyle = () => {
    switch (type) {
      case 'gift':
        return {
          icon: Gift,
          gradient: 'from-pink-900/40 via-purple-900/30 to-slate-900/60',
          border: 'border-pink-500/30',
          badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
          amountColor: 'from-pink-300 via-purple-200 to-white',
          iconColor: 'text-pink-400',
          defaultTitle: '🎁 Gift Sent',
        }
      case 'tip':
        return {
          icon: Heart,
          gradient: 'from-rose-900/40 via-purple-900/30 to-slate-900/60',
          border: 'border-rose-500/30',
          badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
          amountColor: 'from-rose-300 via-pink-200 to-white',
          iconColor: 'text-rose-400',
          defaultTitle: '❤️ Tip Sent',
        }
      case 'split':
        return {
          icon: PieChart,
          gradient: 'from-amber-900/40 via-orange-900/30 to-slate-900/60',
          border: 'border-amber-500/30',
          badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          amountColor: 'from-amber-300 via-orange-200 to-white',
          iconColor: 'text-amber-400',
          defaultTitle: '🍕 Split Request',
        }
      default:
        return {
          icon: Send,
          gradient: 'from-purple-900/40 via-indigo-900/30 to-slate-900/60',
          border: 'border-purple-500/30',
          badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
          amountColor: 'from-purple-300 via-indigo-200 to-white',
          iconColor: 'text-purple-400',
          defaultTitle: '💸 Payment Sent',
        }
    }
  }

  const style = getCardStyle()
  const Icon = style.icon

  return (
    <div className={`w-full max-w-sm rounded-2xl p-4 sm:p-5 bg-gradient-to-br ${style.gradient} border ${style.border} shadow-xl backdrop-blur-md space-y-3 relative overflow-hidden`}>
      {/* Glow orb */}
      <div className="absolute -right-8 -top-8 w-24 h-24 bg-purple-500/10 rounded-full blur-xl pointer-events-none" />

      {/* Header with Badge & Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg bg-white/10 ${style.iconColor}`}>
            <Icon className="w-4 h-4" />
          </div>
          <span className="font-semibold text-xs text-white">
            {title || style.defaultTitle}
          </span>
        </div>

        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${style.badgeBg}`}>
          {badge || (type === 'gift' ? '🎁 Gift' : type === 'tip' ? '❤️ Tip' : type === 'split' ? '🍕 Split' : '💸 Transfer')}
        </span>
      </div>

      {/* Amount Display */}
      <div className="pt-1">
        <div className="flex items-baseline gap-1.5">
          <span className={`text-2xl sm:text-3xl font-black bg-gradient-to-r ${style.amountColor} bg-clip-text text-transparent font-display`}>
            {amount}
          </span>
          <span className="text-sm font-bold text-purple-300">MON</span>
        </div>
      </div>

      {/* Message Note */}
      {message && (
        <div className="p-2.5 rounded-xl bg-black/30 border border-white/5 text-xs text-slate-200 font-medium italic">
          "{message}"
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 text-[11px] border-t border-white/10">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Clock className="w-3 h-3" />
          <span>{time || 'Just now'}</span>
        </div>

        <div className="flex items-center gap-1 font-semibold text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{status}</span>
        </div>
      </div>

      {type === 'split' && status === 'Pending' && onActionClick && (
        <button
          onClick={onActionClick}
          className="w-full mt-2 py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs transition shadow-md"
        >
          Pay My Share (5 MON)
        </button>
      )}
    </div>
  )
}
