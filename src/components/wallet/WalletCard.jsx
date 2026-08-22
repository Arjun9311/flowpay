import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Copy, 
  Check, 
  Send, 
  Download, 
  Gift, 
  Heart, 
  PieChart, 
  Zap, 
  ExternalLink,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Sparkles,
  RotateCcw
} from 'lucide-react'
import { MONAD_TESTNET_EXPLORER_URL } from '../../config/monad'

export default function WalletCard({
  user,
  walletConnected,
  setWalletConnected,
  web3Wallet,
  onOpenSend,
  onOpenReceive,
  onOpenGift,
  onOpenTip,
  onOpenSplit,
}) {
  const [copied, setCopied] = useState(false)

  // Use real web3 wallet
  const isConnected = web3Wallet?.isConnected ?? walletConnected
  const isConnecting = web3Wallet?.isConnecting ?? false
  const isWrongNetwork = web3Wallet?.isWrongNetwork ?? false
  const address = web3Wallet?.address || user?.fullAddress || ''
  const shortAddress = web3Wallet?.shortAddress || user?.address || ''
  const balance = isConnected ? (web3Wallet?.balance ?? '0.00') : '0.00'
  const isBalanceLoading = web3Wallet?.isBalanceLoading ?? false
  const isBalanceError = web3Wallet?.isBalanceError ?? false

  const handleCopy = () => {
    if (web3Wallet?.copyAddress) {
      web3Wallet.copyAddress(address)
    } else {
      navigator.clipboard.writeText(address)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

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
    <div className="relative overflow-hidden rounded-3xl p-6 sm:p-7 bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-theme-md transition-colors duration-200 space-y-6">
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] flex items-center justify-center text-[var(--color-primary)]">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[var(--text-muted)] block leading-none">Network</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-2 h-2 rounded-full ${
                !isConnected 
                  ? 'bg-[var(--text-muted)]' 
                  : isWrongNetwork 
                  ? 'bg-[var(--color-warning)] animate-ping' 
                  : 'bg-[var(--color-success)] animate-pulse'
              }`} />
              <span className="text-xs font-bold text-[var(--text-primary)]">
                {isWrongNetwork ? 'Wrong Network' : 'Monad Testnet'}
              </span>
            </div>
          </div>
        </div>

        {/* Address Chip / Connect Status */}
        {isConnected ? (
          <div className="flex items-center gap-2 bg-[var(--bg-surface-subtle)] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)]">
            <span className="font-mono text-xs text-[var(--text-secondary)]">{shortAddress}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
              title="Copy full address"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[var(--color-success)]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <a
              href={`${MONAD_TESTNET_EXPLORER_URL}/address/${address}`}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--text-muted)] hover:text-[var(--color-primary)] transition"
              title="View on MonadExplorer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          <span className="text-xs text-[var(--text-muted)] font-medium">Wallet Disconnected</span>
        )}
      </div>

      {/* Balance Display / Connect State */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--text-muted)]">Available Balance</span>
          {isConnected && (
            <button
              type="button"
              onClick={() => web3Wallet?.refetchBalance?.()}
              className="text-[11px] text-[var(--text-muted)] hover:text-[var(--color-primary)] flex items-center gap-1 font-medium transition"
            >
              <RefreshCw className={`w-3 h-3 ${isBalanceLoading ? 'animate-spin' : ''}`} />
              <span>{isBalanceLoading ? 'Updating...' : 'Refresh'}</span>
            </button>
          )}
        </div>

        {isConnected ? (
          <div className="space-y-1">
            {isBalanceError ? (
              <div className="flex items-center gap-2 py-1 text-xs text-[var(--color-warning)]">
                <span>MON balance unavailable</span>
                <button
                  type="button"
                  onClick={() => web3Wallet?.refetchBalance?.()}
                  className="underline flex items-center gap-1 font-semibold"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Retry</span>
                </button>
              </div>
            ) : isBalanceLoading && balance === '0.00' ? (
              <div className="flex items-baseline gap-2">
                <div className="h-10 w-36 bg-[var(--bg-surface-subtle)] rounded-xl animate-pulse" />
                <span className="text-sm font-bold text-[var(--text-muted)] font-mono">MON</span>
              </div>
            ) : (
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] font-display tracking-tight">
                  {balance}
                </h3>
                <span className="text-lg font-bold text-[var(--color-primary)] font-display">MON</span>
              </div>
            )}
          </div>
        ) : (
          <div className="py-2">
            <h3 className="text-2xl font-bold text-[var(--text-secondary)] font-display">
              Connect your Web3 wallet
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Connect MetaMask to view your real native MON balance and execute onchain transactions on Monad Testnet.
            </p>
          </div>
        )}
      </div>

      {/* Copy Toast Feedback */}
      {copied && (
        <div className="p-2 rounded-xl bg-[var(--color-success-subtle)] border border-[var(--color-success-border)] text-[var(--color-success)] text-xs font-semibold flex items-center gap-2">
          <Check className="w-3.5 h-3.5" />
          <span>Wallet address copied to clipboard!</span>
        </div>
      )}

      {/* Error Message Display */}
      {web3Wallet?.errorMessage && (
        <div className="p-3 rounded-xl bg-[var(--color-error-subtle)] border border-[var(--color-error-border)] text-[var(--color-error)] text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{web3Wallet.errorMessage}</span>
          </div>
          <button
            onClick={() => web3Wallet.clearError()}
            className="text-[10px] text-[var(--color-error)] underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Connect / Switch Button or Action Grid */}
      {!isConnected ? (
        <button
          type="button"
          onClick={handleConnectClick}
          disabled={isConnecting}
          className="w-full py-3.5 px-4 rounded-2xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-sm transition shadow-theme-primary active:scale-[0.98] flex items-center justify-center gap-2"
        >
          {isConnecting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Connecting wallet...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Connect Wallet (MetaMask)</span>
            </>
          )}
        </button>
      ) : isWrongNetwork ? (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => web3Wallet?.switchToMonad?.()}
            disabled={web3Wallet?.isSwitchPending}
            className="w-full py-3.5 px-4 rounded-2xl bg-[var(--color-warning)] text-black font-bold text-sm transition shadow-md hover:opacity-90 active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {web3Wallet?.isSwitchPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Switching to Monad...</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4" />
                <span>Switch to Monad Testnet</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDisconnectClick}
            className="w-full text-center text-xs text-[var(--text-muted)] hover:text-[var(--color-error)] py-1 font-medium transition"
          >
            Disconnect Wallet
          </button>
        </div>
      ) : (
        /* Action Buttons Grid */
        <div className="grid grid-cols-5 gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenSend}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] transition-all group"
          >
            <div className="p-2 rounded-xl bg-[var(--color-primary-subtle)] text-[var(--color-primary)] group-hover:scale-105 transition-transform">
              <Send className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-semibold text-[var(--text-primary)] mt-1.5">Send</span>
          </button>

          <button
            type="button"
            onClick={onOpenReceive}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] transition-all group"
          >
            <div className="p-2 rounded-xl bg-[var(--color-success-subtle)] text-[var(--color-success)] group-hover:scale-105 transition-transform">
              <Download className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-semibold text-[var(--text-primary)] mt-1.5">Receive</span>
          </button>

          <button
            type="button"
            onClick={onOpenGift}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] transition-all group"
          >
            <div className="p-2 rounded-xl bg-[var(--color-pink-subtle)] text-[var(--color-pink)] group-hover:scale-105 transition-transform">
              <Gift className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-semibold text-[var(--text-primary)] mt-1.5">Gift</span>
          </button>

          <button
            type="button"
            onClick={onOpenTip}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] transition-all group"
          >
            <div className="p-2 rounded-xl bg-[var(--color-pink-subtle)] text-[var(--color-pink)] group-hover:scale-105 transition-transform">
              <Heart className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-semibold text-[var(--text-primary)] mt-1.5">Tip</span>
          </button>

          <button
            type="button"
            onClick={onOpenSplit}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] transition-all group"
          >
            <div className="p-2 rounded-xl bg-[var(--color-warning-subtle)] text-[var(--color-warning)] group-hover:scale-105 transition-transform">
              <PieChart className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-semibold text-[var(--text-primary)] mt-1.5">Split</span>
          </button>
        </div>
      )}
    </div>
  )
}
