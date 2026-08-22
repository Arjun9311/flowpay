import React from 'react'
import { motion } from 'framer-motion'
import { 
  Zap, 
  MessageSquare, 
  ArrowRight, 
  Send, 
  Gift, 
  Heart, 
  PieChart, 
  Sparkles, 
  Search, 
  QrCode, 
  Activity,
  History,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react'
import WalletCard from '../components/wallet/WalletCard'

export default function HomePage({ 
  user, 
  contacts, 
  walletConnected, 
  setWalletConnected, 
  web3Wallet,
  transactions = [],
  onSelectContact, 
  setActiveTab,
  onOpenSend,
  onOpenReceive,
  onOpenGift,
  onOpenTip,
  onOpenSplit,
  onOpenSearch,
  onOpenScanQR
}) {
  const isConnected = web3Wallet?.isConnected ?? walletConnected

  const handleConnectClick = () => {
    if (web3Wallet?.connectWallet) {
      web3Wallet.connectWallet()
    } else if (setWalletConnected) {
      setWalletConnected(true)
    }
  }

  // Latest 4 transactions
  const recentTransactions = transactions.slice(0, 4)

  const getTxIcon = (type, isPositive) => {
    switch (type) {
      case 'gift':
        return { icon: Gift, color: 'text-[var(--color-pink)]', bg: 'bg-[var(--color-pink-subtle)] border-[var(--color-pink-border)]' }
      case 'tip':
        return { icon: Heart, color: 'text-[var(--color-pink)]', bg: 'bg-[var(--color-pink-subtle)] border-[var(--color-pink-border)]' }
      case 'split':
        return { icon: PieChart, color: 'text-[var(--color-warning)]', bg: 'bg-[var(--color-warning-subtle)] border-[var(--color-warning-border)]' }
      case 'qr':
        return { icon: QrCode, color: 'text-[var(--color-primary)]', bg: 'bg-[var(--color-primary-subtle)] border-[var(--color-primary-border)]' }
      default:
        return {
          icon: isPositive ? ArrowDownLeft : ArrowUpRight,
          color: isPositive ? 'text-[var(--color-success)]' : 'text-[var(--color-primary)]',
          bg: isPositive ? 'bg-[var(--color-success-subtle)] border-[var(--color-success-border)]' : 'bg-[var(--color-primary-subtle)] border-[var(--color-primary-border)]',
        }
    }
  }

  return (
    <div className="space-y-8 pb-10 max-w-5xl mx-auto">
      {/* Hero Section */}
      <section className="space-y-4 pt-1 sm:pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] text-[var(--color-primary)] text-xs font-semibold">
          <Zap className="w-3.5 h-3.5" />
          <span>Monad High-Throughput EVM (10,000 TPS)</span>
        </div>

        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] font-display leading-[1.15]">
            FLOWPAY <br />
            <span className="bg-gradient-to-r from-[var(--color-primary)] via-indigo-500 to-[var(--color-pink)] bg-clip-text text-transparent">
              Money moves like a message.
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-[var(--text-secondary)] font-medium leading-relaxed">
            Send, gift, tip and split MON directly through conversations. Social gestures made instant on Monad.
          </p>
        </div>

        {/* Action Buttons & Quick Discovery */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {!isConnected ? (
            <button
              onClick={handleConnectClick}
              disabled={web3Wallet?.isConnecting}
              className="py-3 px-6 rounded-2xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-sm transition shadow-theme-primary active:scale-[0.98] flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{web3Wallet?.isConnecting ? 'Connecting...' : 'Connect Wallet'}</span>
            </button>
          ) : (
            <button
              onClick={() => setActiveTab('chat')}
              className="py-3 px-6 rounded-2xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-sm transition shadow-theme-primary active:scale-[0.98] flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Open Social Chats</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onOpenSearch}
            className="py-3 px-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] font-semibold text-sm transition flex items-center gap-2 shadow-theme-sm"
          >
            <Search className="w-4 h-4 text-[var(--color-primary)]" />
            <span>Search Users</span>
          </button>

          <button
            onClick={onOpenScanQR}
            className="py-3 px-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] font-semibold text-sm transition flex items-center gap-2 shadow-theme-sm"
          >
            <QrCode className="w-4 h-4 text-[var(--color-primary)]" />
            <span>Scan QR</span>
          </button>

          <button
            onClick={() => setActiveTab('activity')}
            className="py-3 px-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] font-semibold text-sm transition flex items-center gap-2 shadow-theme-sm"
          >
            <Activity className="w-4 h-4 text-[var(--color-primary)]" />
            <span>Activity</span>
          </button>
        </div>
      </section>

      {/* Wallet Card Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--text-primary)] font-display">Wallet Overview</h2>
          <span className="text-xs text-[var(--color-primary)] font-mono font-semibold">Chain ID: 10143</span>
        </div>

        <WalletCard
          user={user}
          walletConnected={walletConnected}
          setWalletConnected={setWalletConnected}
          web3Wallet={web3Wallet}
          onOpenSend={onOpenSend}
          onOpenReceive={onOpenReceive}
          onOpenGift={onOpenGift}
          onOpenTip={onOpenTip}
          onOpenSplit={onOpenSplit}
        />
      </section>

      {/* Recent Activity Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] font-display flex items-center gap-2">
              <Activity className="w-5 h-5 text-[var(--color-primary)]" />
              <span>Recent Activity</span>
            </h2>
            <p className="text-xs text-[var(--text-muted)]">Latest verified onchain transactions on Monad</p>
          </div>

          <button
            onClick={() => setActiveTab('activity')}
            className="text-xs text-[var(--color-primary)] hover:underline font-semibold flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)]">
            No transactions yet. Send MON or gift friends to see activity here.
          </div>
        ) : (
          <div className="space-y-2">
            {recentTransactions.map((tx) => {
              const { icon: Icon, color, bg } = getTxIcon(tx.type, tx.isPositive)
              return (
                <div
                  key={tx.id}
                  onClick={() => setActiveTab('activity')}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] hover:border-[var(--border-default)] transition-all cursor-pointer shadow-theme-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${bg} ${color} flex-shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                        {tx.title}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">{tx.date || 'Just now'}</p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 pl-2">
                    <p className={`text-xs sm:text-sm font-bold font-display ${tx.isPositive ? 'text-[var(--color-success)]' : 'text-[var(--text-primary)]'}`}>
                      {tx.isPositive ? '+' : '-'}{tx.amount} <span className="text-[10px] text-[var(--color-primary)]">MON</span>
                    </p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-[var(--color-success)] font-medium">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      <span>{tx.status || 'Confirmed'}</span>
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Recent Contacts Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] font-display">Recent Contacts</h2>
            <p className="text-xs text-[var(--text-muted)]">Tap any contact to start social messaging & gestures</p>
          </div>

          <button
            onClick={() => setActiveTab('chat')}
            className="text-xs text-[var(--color-primary)] hover:underline font-semibold flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              onClick={() => onSelectContact(contact)}
              className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] hover:border-[var(--border-strong)] transition-all cursor-pointer space-y-3 shadow-theme-sm group"
            >
              <div className="flex items-center gap-3">
                <div className="relative flex-shrink-0">
                  <img
                    src={contact.avatar}
                    alt={contact.name}
                    className="w-11 h-11 rounded-xl object-cover border border-[var(--border-default)]"
                  />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[var(--bg-surface)] ${
                      contact.online ? 'bg-[var(--color-success)]' : 'bg-[var(--text-muted)]'
                    }`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--color-primary)] transition-colors truncate">
                      {contact.name}
                    </h3>
                    {contact.unread > 0 && (
                      <span className="w-4 h-4 rounded-full bg-[var(--color-primary)] text-white text-[10px] font-bold flex items-center justify-center">
                        {contact.unread}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-[var(--text-muted)]">{contact.username}</p>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] truncate">
                {contact.lastMessage}
              </div>

              <div className="flex items-center justify-between text-xs pt-0.5">
                <span className={`font-semibold text-[11px] ${contact.online ? 'text-[var(--color-success)]' : 'text-[var(--text-muted)]'}`}>
                  ● {contact.online ? 'Online' : 'Offline'}
                </span>
                <span className="text-[var(--color-primary)] font-semibold group-hover:translate-x-0.5 transition-transform text-xs">
                  Chat & Pay →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Send, label: 'Instant Send', desc: 'Transfer MON in 1 click', colorClass: 'text-[var(--color-primary)]', bgClass: 'bg-[var(--color-primary-subtle)]' },
          { icon: Gift, label: 'Social Gifts', desc: 'Attach celebration badges', colorClass: 'text-[var(--color-pink)]', bgClass: 'bg-[var(--color-pink-subtle)]' },
          { icon: Heart, label: 'Creator Tips', desc: 'Presets for instant reward', colorClass: 'text-[var(--color-pink)]', bgClass: 'bg-[var(--color-pink-subtle)]' },
          { icon: PieChart, label: 'Group Splits', desc: 'Settle dinner bills in chat', colorClass: 'text-[var(--color-warning)]', bgClass: 'bg-[var(--color-warning-subtle)]' },
        ].map((f, i) => {
          const Icon = f.icon
          return (
            <div key={i} className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5 shadow-theme-sm">
              <div className={`p-2 rounded-xl w-fit ${f.bgClass} ${f.colorClass}`}>
                <Icon className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-[var(--text-primary)]">{f.label}</h4>
              <p className="text-[11px] text-[var(--text-muted)]">{f.desc}</p>
            </div>
          )
        })}
      </section>
    </div>
  )
}
