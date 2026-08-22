import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  User, 
  Copy, 
  Check, 
  Zap, 
  Award, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Gift, 
  Heart, 
  Sparkles,
  QrCode,
  Scan,
  Link as LinkIcon,
  AlertTriangle
} from 'lucide-react'
import ThemeToggle from '../components/layout/ThemeToggle'
import { useTheme } from '../context/ThemeContext'
import { MONAD_TESTNET_EXPLORER_URL } from '../config/monad'

export default function ProfilePage({ 
  user, 
  walletConnected, 
  setWalletConnected,
  web3Wallet,
  onOpenMyQR,
  onOpenScanQR
}) {
  const [copied, setCopied] = useState(false)
  const [linked, setLinked] = useState(false)
  const { theme, setTheme } = useTheme()

  const isConnected = web3Wallet?.isConnected ?? walletConnected
  const isWrongNetwork = web3Wallet?.isWrongNetwork ?? false
  const address = web3Wallet?.address || user?.fullAddress || ''
  const shortAddress = web3Wallet?.shortAddress || user?.address || ''
  const balance = isConnected ? (web3Wallet?.balance ?? '0.00') : '0.00'

  const handleCopy = () => {
    if (web3Wallet?.copyAddress) {
      web3Wallet.copyAddress(address)
    } else {
      navigator.clipboard.writeText(address)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleLinkWallet = () => {
    setLinked(true)
    setTimeout(() => setLinked(false), 3000)
  }

  return (
    <div className="space-y-6 pb-10 max-w-4xl mx-auto">
      {/* Profile Header Card */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-7 bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-theme-md">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-[var(--color-primary)] shadow-sm"
            />
            <div className="absolute -bottom-1.5 -right-1.5 p-1.5 rounded-xl bg-[var(--color-primary)] text-white shadow-md">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Profile Info */}
          <div className="flex-1 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[var(--text-primary)] font-display">
                  {user.name}
                </h1>
                <p className="text-xs font-mono text-[var(--color-primary)] font-semibold">{user.username}</p>
              </div>

              <div className="flex items-center gap-2 mx-auto sm:mx-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-primary-subtle)] text-[var(--color-primary)] text-xs font-bold border border-[var(--color-primary-border)]">
                  <Zap className="w-3.5 h-3.5" />
                  <span>{isWrongNetwork ? 'Wrong Network' : 'Monad Testnet'}</span>
                </span>

                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                  isConnected
                    ? 'bg-[var(--color-success-subtle)] text-[var(--color-success)] border border-[var(--color-success-border)]'
                    : 'bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] border border-[var(--border-default)]'
                }`}>
                  {isConnected ? 'Wallet Connected' : 'Disconnected'}
                </span>
              </div>
            </div>

            {/* Wallet Address Chip & Actions */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              {isConnected ? (
                <>
                  <div className="flex items-center gap-1.5 bg-[var(--bg-surface-subtle)] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] font-mono text-xs text-[var(--text-secondary)]">
                    <span>{shortAddress}</span>
                    <button
                      onClick={handleCopy}
                      className="p-1 rounded hover:bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
                      title="Copy full address"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-[var(--color-success)]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleLinkWallet}
                    className="py-1.5 px-3 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] transition flex items-center gap-1.5"
                  >
                    <LinkIcon className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                    <span>{linked ? 'Wallet Linked ✓' : 'Link Wallet'}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => web3Wallet?.connectWallet?.()}
                  className="py-1.5 px-3 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold transition shadow-sm"
                >
                  Connect Wallet
                </button>
              )}

              <button
                type="button"
                onClick={onOpenMyQR}
                className="py-1.5 px-3 rounded-xl bg-[var(--color-primary-subtle)] hover:bg-[var(--color-primary)] hover:text-white border border-[var(--color-primary-border)] text-[var(--color-primary)] text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>My FlowPay QR</span>
              </button>

              <button
                type="button"
                onClick={onOpenScanQR}
                className="py-1.5 px-3 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] text-xs font-semibold transition flex items-center gap-1.5"
              >
                <Scan className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                <span>Scan QR</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Theme & Preferences Card */}
      <section className="p-5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-theme-sm space-y-3">
        <h2 className="text-xs font-bold text-[var(--text-primary)] font-display uppercase tracking-wider">
          Appearance & Theme
        </h2>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">Interface Theme</p>
            <p className="text-[11px] text-[var(--text-muted)]">Choose your preferred FlowPay color theme</p>
          </div>
          <ThemeToggle showLabel={true} />
        </div>
      </section>

      {/* Statistics Section (4 Key Metrics) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--text-primary)] font-display">Social Payment Statistics</h2>
          <span className="text-xs text-[var(--color-primary)] font-bold font-mono">
            Balance: {balance} MON
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-theme-sm space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)] font-medium">Total Sent</span>
              <ArrowUpRight className="w-4 h-4 text-[var(--color-primary)]" />
            </div>
            <p className="text-xl font-black text-[var(--text-primary)] font-display">{user.stats.sent}</p>
            <p className="text-[10px] text-[var(--text-muted)]">Social transactions</p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-theme-sm space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)] font-medium">Total Received</span>
              <ArrowDownLeft className="w-4 h-4 text-[var(--color-success)]" />
            </div>
            <p className="text-xl font-black text-[var(--text-primary)] font-display">{user.stats.received}</p>
            <p className="text-[10px] text-[var(--text-muted)]">Incoming transfers</p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-theme-sm space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)] font-medium">Gifts Sent</span>
              <Gift className="w-4 h-4 text-[var(--color-pink)]" />
            </div>
            <p className="text-xl font-black text-[var(--text-primary)] font-display">{user.stats.gifts}</p>
            <p className="text-[10px] text-[var(--text-muted)]">Celebration gestures</p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-theme-sm space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)] font-medium">Tips Sent</span>
              <Heart className="w-4 h-4 text-[var(--color-pink)]" />
            </div>
            <p className="text-xl font-black text-[var(--text-primary)] font-display">{user.stats.tips}</p>
            <p className="text-[10px] text-[var(--text-muted)]">Creator rewards</p>
          </div>
        </div>
      </section>

      {/* Badges & Reputation */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[var(--color-warning)]" />
          <h2 className="text-base font-bold text-[var(--text-primary)] font-display">Badges & Social Reputation</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {user.badges.map((badge, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-theme-sm group"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${badge.color} flex items-center justify-center text-lg shadow-sm text-white flex-shrink-0`}>
                {badge.icon}
              </div>
              <div>
                <h3 className="text-xs font-bold text-[var(--text-primary)]">
                  {badge.name}
                </h3>
                <span className="text-[10px] text-[var(--text-muted)]">Verified on Monad Testnet</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
