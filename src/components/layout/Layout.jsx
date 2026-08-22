import React from 'react'
import Sidebar from './Sidebar'
import MobileNav from './MobileNav'
import ThemeToggle from './ThemeToggle'
import NetworkBanner from '../wallet/NetworkBanner'
import { Zap, Search, QrCode, AlertTriangle } from 'lucide-react'

export default function Layout({ 
  children, 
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
  const isConnected = web3Wallet?.isConnected ?? walletConnected
  const isWrongNetwork = web3Wallet?.isWrongNetwork ?? false
  const address = web3Wallet?.shortAddress || user?.address || '0x82A4...91F2'

  const handleMobileWalletToggle = () => {
    if (isWrongNetwork) {
      web3Wallet?.switchToMonad?.()
    } else if (isConnected) {
      if (web3Wallet?.disconnectWallet) web3Wallet.disconnectWallet()
      else setWalletConnected(false)
    } else {
      if (web3Wallet?.connectWallet) web3Wallet.connectWallet()
      else setWalletConnected(true)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] flex flex-col md:flex-row relative transition-colors duration-200">
      {/* Desktop Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        walletConnected={walletConnected}
        setWalletConnected={setWalletConnected}
        user={user}
        totalUnreadCount={totalUnreadCount}
        web3Wallet={web3Wallet}
        onOpenSearch={onOpenSearch}
        onOpenScanQR={onOpenScanQR}
        onOpenMyQR={onOpenMyQR}
      />

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 lg:pl-72 flex flex-col min-h-screen pb-20 md:pb-6">
        {/* Mobile Top Header */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-[var(--border-default)] bg-[var(--bg-surface-elevated)] sticky top-0 z-30 shadow-theme-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[var(--color-primary)] p-0.5 shadow-sm flex items-center justify-center text-white">
              <Zap className="w-4 h-4 fill-white" />
            </div>
            <span className="font-bold text-lg text-[var(--text-primary)] font-display">FlowPay</span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Quick search & scan triggers on mobile */}
            <button
              onClick={onOpenSearch}
              className="p-2 rounded-xl bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
              title="Search FlowPay"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenScanQR}
              className="p-2 rounded-xl bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
              title="Scan QR"
            >
              <QrCode className="w-4 h-4" />
            </button>

            <ThemeToggle />

            <button 
              onClick={handleMobileWalletToggle}
              className={`text-xs px-2.5 py-1.5 rounded-xl font-semibold transition flex items-center gap-1 ${
                isWrongNetwork
                  ? 'bg-[var(--color-warning-subtle)] text-[var(--color-warning)] border border-[var(--color-warning-border)]'
                  : isConnected
                  ? 'bg-[var(--color-success-subtle)] text-[var(--color-success)] border border-[var(--color-success-border)]'
                  : 'bg-[var(--color-primary)] text-white shadow-theme-sm'
              }`}
            >
              {isWrongNetwork ? (
                <>
                  <AlertTriangle className="w-3 h-3" />
                  <span>Switch</span>
                </>
              ) : isConnected ? (
                address
              ) : (
                'Connect'
              )}
            </button>
          </div>
        </header>

        {/* Page View Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col">
          {/* Wrong Network Global Banner */}
          <NetworkBanner
            isWrongNetwork={isWrongNetwork}
            onSwitchNetwork={() => web3Wallet?.switchToMonad?.()}
            isSwitching={web3Wallet?.isSwitchPending}
          />

          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalUnreadCount={totalUnreadCount}
      />
    </div>
  )
}
