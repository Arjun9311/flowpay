import React from 'react'
import { motion } from 'framer-motion'
import { 
  Home, 
  MessageSquare, 
  Activity, 
  Wallet, 
  User, 
  Zap,
  Search,
  QrCode,
  AlertTriangle,
  Loader2
} from 'lucide-react'
import ThemeToggle from './ThemeToggle'

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  walletConnected, 
  setWalletConnected, 
  user,
  totalUnreadCount = 0,
  web3Wallet,
  onOpenSearch,
  onOpenScanQR,
  onOpenMyQR,
}) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'chat', label: 'Chats', icon: MessageSquare, badge: totalUnreadCount > 0 ? totalUnreadCount : null },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'profile', label: 'Profile', icon: User },
  ]

  const isConnected = web3Wallet?.isConnected ?? walletConnected
  const isConnecting = web3Wallet?.isConnecting ?? false
  const isWrongNetwork = web3Wallet?.isWrongNetwork ?? false
  const address = web3Wallet?.shortAddress || user?.address || ''
  const balance = isConnected ? (web3Wallet?.balance ?? '0.00') : '0.00'

  const handleConnectClick = () => {
    if (web3Wallet?.connectWallet) {
      web3Wallet.connectWallet()
    } else if (setWalletConnected) {
      setWalletConnected(true)
    }
  }

  const handleDisconnectClick = () => {
    if (web3Wallet?.disconnectWallet) {
      web3Wallet.disconnectWallet()
    } else if (setWalletConnected) {
      setWalletConnected(false)
    }
  }

  return (
    <aside className="hidden md:flex flex-col justify-between w-64 lg:w-72 h-screen fixed left-0 top-0 bg-[var(--bg-surface)] border-r border-[var(--border-default)] p-6 z-30 transition-colors duration-200">
      <div className="space-y-6">
        {/* Brand Logo */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--color-primary)] p-0.5 shadow-theme-primary flex items-center justify-center text-white">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] font-display">FlowPay</h1>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-bold border border-[var(--color-primary-border)]">
                  MONAD
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)] font-medium">Money like a message</p>
            </div>
          </div>
        </div>

        {/* Global Search & QR Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold transition shadow-sm"
            title="Search FlowPay users"
          >
            <Search className="w-3.5 h-3.5 text-[var(--color-primary)]" />
            <span>Search</span>
          </button>

          <button
            type="button"
            onClick={onOpenScanQR}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold transition shadow-sm"
            title="Scan FlowPay QR Code"
          >
            <QrCode className="w-3.5 h-3.5 text-[var(--color-primary)]" />
            <span>Scan QR</span>
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-150 relative ${
                  isActive
                    ? 'text-[var(--color-primary)] bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] border border-transparent'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebarActiveIndicator"
                    className="absolute left-0 top-2 bottom-2 w-1 bg-[var(--color-primary)] rounded-r-full"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[var(--color-primary)]' : 'text-[var(--text-muted)]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[var(--color-primary)] text-white animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Sidebar Footer: Theme Toggle & Real Web3 Status */}
      <div className="space-y-3.5 pt-4 border-t border-[var(--border-subtle)]">
        {/* My QR Quick Trigger */}
        <button
          type="button"
          onClick={onOpenMyQR}
          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] font-semibold transition"
        >
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[var(--color-primary)]" />
            <span>My FlowPay QR</span>
          </div>
          <span className="text-[10px] text-[var(--color-primary)] font-bold">Show →</span>
        </button>

        {/* Theme Toggle Row */}
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Theme</span>
          <ThemeToggle />
        </div>

        {/* Network & Wallet Widget */}
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <span className={`w-2 h-2 rounded-full ${
                !isConnected 
                  ? 'bg-[var(--text-muted)]' 
                  : isWrongNetwork 
                  ? 'bg-[var(--color-warning)] animate-ping' 
                  : 'bg-[var(--color-success)] animate-pulse'
              }`} />
              <span className="font-mono text-[11px]">
                {isWrongNetwork ? 'Wrong Network' : 'Monad Testnet'}
              </span>
            </div>

            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              isConnected
                ? isWrongNetwork
                  ? 'bg-[var(--color-warning-subtle)] text-[var(--color-warning)] border border-[var(--color-warning-border)]'
                  : 'bg-[var(--color-success-subtle)] text-[var(--color-success)] border border-[var(--color-success-border)]' 
                : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-default)]'
            }`}>
              {isConnected ? (isWrongNetwork ? 'Switch' : 'Connected') : 'Disconnected'}
            </span>
          </div>

          {isConnected ? (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono text-[var(--text-primary)] font-semibold">{address}</p>
                  <p className="text-sm font-bold text-[var(--text-primary)] font-display mt-0.5">
                    {balance} <span className="text-[var(--color-primary)] text-xs">MON</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDisconnectClick}
                  className="text-[11px] text-[var(--text-muted)] hover:text-[var(--color-error)] font-medium transition"
                >
                  Disconnect
                </button>
              </div>

              {isWrongNetwork && (
                <button
                  type="button"
                  onClick={() => web3Wallet?.switchToMonad?.()}
                  disabled={web3Wallet?.isSwitchPending}
                  className="w-full py-1.5 px-2 rounded-lg bg-[var(--color-warning)] text-black text-[11px] font-bold transition flex items-center justify-center gap-1 hover:opacity-90"
                >
                  <AlertTriangle className="w-3 h-3" />
                  <span>Switch to Monad</span>
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConnectClick}
              disabled={isConnecting}
              className="w-full py-2 px-3 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-xs font-bold transition shadow-theme-primary active:scale-[0.98] flex items-center justify-center gap-1.5"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : (
                <span>Connect Wallet</span>
              )}
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
