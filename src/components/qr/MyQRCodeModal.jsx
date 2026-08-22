import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, QrCode, Copy, Check, Share2, Download, Sparkles, ShieldCheck } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'

export default function MyQRCodeModal({ isOpen, onClose, user, isConnected, onConnectWallet }) {
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const qrRef = useRef(null)

  if (!isOpen || !user) return null

  // Ensure real connected wallet address is used
  const activeAddress = user.fullAddress || user.address || ''
  const hasValidAddress = Boolean(activeAddress && activeAddress.startsWith('0x') && activeAddress.length === 42 && isConnected)

  const rawUsername = (user.username || '@user').replace(/^@/, '')
  const qrPayload = hasValidAddress 
    ? `flowpay://pay?address=${activeAddress}&username=${rawUsername}&name=${encodeURIComponent(user.name || 'FlowPay User')}`
    : ''

  const handleCopyPayload = () => {
    if (!qrPayload) return
    navigator.clipboard.writeText(qrPayload)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleShare = async () => {
    if (!qrPayload) return
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Pay @${rawUsername} on FlowPay`,
          text: `Scan my FlowPay QR to pay me on Monad Testnet!`,
          url: qrPayload,
        })
      } catch (err) {
        console.log('Share canceled or failed', err)
      }
    } else {
      handleCopyPayload()
    }
  }

  const handleDownloadQR = () => {
    try {
      setDownloading(true)
      const svgElement = qrRef.current?.querySelector('svg')
      if (!svgElement) return

      const svgData = new XMLSerializer().serializeToString(svgElement)
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()

      canvas.width = 300
      canvas.height = 300

      img.onload = () => {
        if (!ctx) return
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 20, 20, 260, 260)
        
        const pngFile = canvas.toDataURL('image/png')
        const downloadLink = document.createElement('a')
        downloadLink.download = `flowpay-${rawUsername}-qr.png`
        downloadLink.href = pngFile
        downloadLink.click()
        setDownloading(false)
      }

      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)))
    } catch (err) {
      console.warn('Failed to download QR code image:', err)
      setDownloading(false)
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm">
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative z-10 w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-[var(--bg-modal)] border border-[var(--border-default)] p-6 sm:p-7 space-y-5 shadow-theme-lg text-center"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-left">
              <div className="w-8 h-8 rounded-xl bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] flex items-center justify-center text-[var(--color-primary)]">
                <QrCode className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-bold text-[var(--text-primary)] font-display">FLOWPAY</h3>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-bold">
                    MY QR
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">Instant social payment on Monad</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* QR Container */}
          {hasValidAddress ? (
            <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3.5">
              <div ref={qrRef} className="p-3.5 bg-white rounded-2xl shadow-md">
                <QRCodeSVG
                  value={qrPayload}
                  size={190}
                  level="H"
                  includeMargin={false}
                  fgColor="#0f172a"
                  bgColor="#ffffff"
                />
              </div>

              <div>
                <div className="flex items-center justify-center gap-1.5 font-bold text-sm text-[var(--text-primary)]">
                  <span>{user.name}</span>
                  <span className="text-[var(--color-primary)] font-mono text-xs">@{rawUsername}</span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">Scan to pay me in MON</p>
              </div>

              <div className="w-full flex items-center justify-between p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--text-secondary)]">
                <span className="truncate">{activeAddress.slice(0, 8)}...{activeAddress.slice(-6)}</span>
                <button
                  type="button"
                  onClick={handleCopyPayload}
                  className="text-[var(--color-primary)] hover:underline font-sans font-semibold text-xs ml-2"
                >
                  {copied ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-3 text-center">
              <QrCode className="w-12 h-12 text-[var(--text-muted)] mx-auto opacity-40" />
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Connect your wallet to create your payment QR.
              </p>
              <button
                type="button"
                onClick={() => onConnectWallet?.()}
                className="py-2.5 px-5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold transition shadow-theme-sm"
              >
                Connect Wallet
              </button>
            </div>
          )}

          {/* Action Buttons: Share & Download */}
          {hasValidAddress && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleShare}
                className="py-3 px-4 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-xs transition shadow-theme-sm active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadQR}
                disabled={downloading}
                className="py-3 px-4 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] font-semibold text-xs transition active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4 text-[var(--color-primary)]" />
                <span>{downloading ? 'Saving...' : 'Download'}</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium transition"
          >
            Close
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
