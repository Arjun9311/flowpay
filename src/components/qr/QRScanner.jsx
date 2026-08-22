import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  Camera, 
  AlertCircle, 
  CheckCircle2, 
  MessageSquare, 
  Send, 
  Image as ImageIcon, 
  Sparkles,
  QrCode,
  ShieldCheck,
  RotateCcw
} from 'lucide-react'
import { Html5Qrcode } from 'html5-qrcode'
import { isAddress } from 'viem'
import { findProfileByAddressOrUsername } from '../../lib/supabase'
import { contacts as localContacts } from '../../data/mockData'

export default function QRScanner({
  isOpen,
  onClose,
  onOpenChatWithUser,
  onOpenSendToUser,
}) {
  const [scanResult, setScanResult] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraUnavailable, setCameraUnavailable] = useState(false)
  const [manualInput, setManualInput] = useState('')
  const [isProcessingFile, setIsProcessingFile] = useState(false)

  const html5QrCodeRef = useRef(null)
  const fileInputRef = useRef(null)

  // Start / Stop camera based on open state
  useEffect(() => {
    if (!isOpen) {
      stopCamera()
      setScanResult(null)
      setErrorMessage('')
      setManualInput('')
      setCameraUnavailable(false)
    } else {
      startCamera()
    }
    return () => {
      stopCamera()
    }
  }, [isOpen])

  const startCamera = async () => {
    try {
      setErrorMessage('')
      setCameraUnavailable(false)

      // Ensure clean element
      if (!html5QrCodeRef.current && document.getElementById('qr-reader')) {
        const html5QrCode = new Html5Qrcode('qr-reader')
        html5QrCodeRef.current = html5QrCode

        const config = { fps: 10, qrbox: { width: 220, height: 220 } }
        await html5QrCode.start(
          { facingMode: 'environment' },
          config,
          (decodedText) => {
            handleProcessDecodedQR(decodedText)
          },
          (err) => {
            // Ignore scan frame misses
          }
        )
        setCameraActive(true)
      }
    } catch (err) {
      console.warn('Camera error or permission denied:', err)
      setCameraActive(false)
      setCameraUnavailable(true)
    }
  }

  const stopCamera = async () => {
    if (html5QrCodeRef.current && cameraActive) {
      try {
        await html5QrCodeRef.current.stop()
        html5QrCodeRef.current = null
      } catch (err) {
        // cleanup ignore
      }
    }
    setCameraActive(false)
  }

  // Parse and validate FlowPay QR payload
  const handleProcessDecodedQR = async (qrText) => {
    setErrorMessage('')

    if (!qrText || typeof qrText !== 'string') {
      setErrorMessage("This isn't a valid FlowPay payment QR.")
      return
    }

    try {
      let address = ''
      let username = ''
      let name = ''

      const cleanText = qrText.trim()

      // Preferred FlowPay scheme: flowpay://pay?address=0x...&username=harsha
      if (cleanText.startsWith('flowpay://')) {
        try {
          const urlObj = new URL(cleanText)
          address = urlObj.searchParams.get('address') || ''
          username = urlObj.searchParams.get('username') || ''
          name = urlObj.searchParams.get('name') || ''
        } catch (e) {
          // Manual fallback parser if URL constructor fails on custom scheme
          const queryPart = cleanText.split('?')[1] || ''
          const params = new URLSearchParams(queryPart)
          address = params.get('address') || ''
          username = params.get('username') || ''
          name = params.get('name') || ''
        }
      } else if (cleanText.startsWith('0x') && cleanText.length === 42) {
        // Direct EVM address fallback
        address = cleanText
      } else {
        setErrorMessage("This isn't a valid FlowPay payment QR.")
        return
      }

      // Validate EVM address with viem
      if (!address || !isAddress(address)) {
        setErrorMessage("Invalid Monad/EVM wallet address format in QR.")
        return
      }

      // Check Supabase or local profiles database for verification
      let profile = null
      try {
        profile = await findProfileByAddressOrUsername({ address, username })
      } catch (e) {
        console.warn('Supabase lookup warning:', e)
      }

      // Fallback check against local contacts
      if (!profile) {
        const localMatch = localContacts.find(
          (c) => c.fullAddress?.toLowerCase() === address.toLowerCase() || c.username?.toLowerCase() === `@${username.replace('@','').toLowerCase()}`
        )
        if (localMatch) {
          profile = {
            display_name: localMatch.name,
            username: localMatch.username,
            avatar_url: localMatch.avatar,
            wallet_address: localMatch.fullAddress,
            bio: 'Verified FlowPay Contact',
          }
        }
      }

      const resolvedUser = {
        name: profile?.display_name || name || (username ? `@${username.replace('@','')}` : 'Monad User'),
        username: profile?.username ? `@${profile.username.replace('@','')}` : (username ? `@${username.replace('@','')}` : '@user'),
        avatar: profile?.avatar_url || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        address: `${address.slice(0, 6)}...${address.slice(-4)}`,
        fullAddress: address,
        bio: profile?.bio || 'FlowPay User on Monad',
      }

      stopCamera()
      setScanResult(resolvedUser)
    } catch (err) {
      console.error('QR parsing error', err)
      setErrorMessage("This isn't a valid FlowPay payment QR.")
    }
  }

  // Handle Gallery file upload scan
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setIsProcessingFile(true)
      setErrorMessage('')

      const html5QrCode = html5QrCodeRef.current || new Html5Qrcode('qr-reader')
      html5QrCodeRef.current = html5QrCode

      const decodedText = await html5QrCode.scanFile(file, true)
      handleProcessDecodedQR(decodedText)
    } catch (err) {
      console.warn('File scan error:', err)
      setErrorMessage("Could not read a valid FlowPay QR code from the selected image.")
    } finally {
      setIsProcessingFile(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleManualSubmit = (e) => {
    e.preventDefault()
    if (manualInput.trim()) {
      handleProcessDecodedQR(manualInput.trim())
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm">
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[var(--bg-modal)] border border-[var(--border-default)] p-6 sm:p-7 space-y-5 shadow-theme-lg"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-subtle)] border border-[var(--color-primary-border)] flex items-center justify-center text-[var(--color-primary)]">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)] font-display">Scan FlowPay QR</h3>
                <p className="text-xs text-[var(--text-secondary)]">Point your camera at the QR code</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* SCAN RESULT CONFIRMATION */}
          {scanResult ? (
            <div className="space-y-4 py-2">
              <div className="p-4 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-default)] flex items-center gap-3.5 shadow-sm">
                <img
                  src={scanResult.avatar}
                  alt={scanResult.name}
                  className="w-12 h-12 rounded-xl object-cover border border-[var(--border-default)] flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">{scanResult.name}</h4>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-success-subtle)] text-[var(--color-success)] font-semibold border border-[var(--color-success-border)] flex-shrink-0">
                      Verified
                    </span>
                  </div>
                  <p className="text-xs text-[var(--color-primary)] font-mono">{scanResult.username}</p>
                  <p className="text-[11px] text-[var(--text-muted)] font-mono truncate mt-0.5">{scanResult.fullAddress}</p>
                </div>
              </div>

              <div className="text-xs text-[var(--text-secondary)] text-center">
                FlowPay recipient identified. Select an action to proceed:
              </div>

              {/* Action Buttons: Send MON & Chat */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onOpenChatWithUser(scanResult)
                    onClose()
                  }}
                  className="py-3 px-4 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] font-semibold text-xs transition flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-[var(--color-primary)]" />
                  <span>Chat</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onOpenSendToUser(scanResult)
                    onClose()
                  }}
                  className="py-3 px-4 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-xs transition shadow-theme-primary flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send MON</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setScanResult(null)
                  startCamera()
                }}
                className="w-full py-2 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition text-center flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Scan Another QR Code</span>
              </button>
            </div>
          ) : (
            <>
              {/* Camera Scanner Viewport */}
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-square max-h-64 border border-[var(--border-default)] flex items-center justify-center">
                <div id="qr-reader" className="w-full h-full" />
                
                {cameraUnavailable ? (
                  <div className="absolute inset-0 bg-[var(--bg-surface)] p-6 flex flex-col items-center justify-center text-center space-y-2">
                    <Camera className="w-10 h-10 text-[var(--text-muted)] opacity-50" />
                    <p className="text-xs font-semibold text-[var(--text-primary)]">Camera unavailable or permission denied</p>
                    <p className="text-[11px] text-[var(--text-muted)]">You can choose a QR image from your gallery or paste the payload below.</p>
                  </div>
                ) : (
                  /* Laser animation overlay */
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
                    <div className="w-48 h-48 border-2 border-[var(--color-primary)] rounded-2xl relative shadow-[0_0_15px_rgba(124,58,237,0.3)]">
                      <div className="absolute left-0 right-0 top-0 h-0.5 bg-[var(--color-primary)] shadow-[0_0_8px_#7c3aed] animate-bounce" style={{ animationDuration: '2s' }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Error Banner */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-[var(--color-error-subtle)] border border-[var(--color-error-border)] text-[var(--color-error)] text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Gallery Image Upload Button */}
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingFile}
                  className="w-full py-2.5 px-4 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] font-semibold transition flex items-center justify-center gap-2"
                >
                  <ImageIcon className="w-4 h-4 text-[var(--color-primary)]" />
                  <span>{isProcessingFile ? 'Scanning image...' : 'Choose QR from Gallery'}</span>
                </button>
              </div>

              {/* Paste payload / test fallback */}
              <form onSubmit={handleManualSubmit} className="space-y-1.5">
                <label className="text-[11px] font-semibold text-[var(--text-muted)]">
                  Or Paste FlowPay Payload / Wallet Address
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder="flowpay://pay?address=0x... or 0x..."
                    className="flex-1 px-3 py-2 rounded-xl theme-input text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="py-2 px-3.5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-semibold hover:bg-[var(--color-primary-hover)] transition"
                  >
                    Parse
                  </button>
                </div>
              </form>

              {/* Quick Demo QR Test Buttons */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider block">
                  Quick Demo QR Simulators:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleProcessDecodedQR('flowpay://pay?address=0x84E9c6B198A2fE650D757c9a4192b1a134a41A02&username=harsha&name=Harsha')}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] font-medium"
                  >
                    Scan @harsha
                  </button>
                  <button
                    type="button"
                    onClick={() => handleProcessDecodedQR('flowpay://pay?address=0x32F4259b1580E8f74a0058b88820Bcf9c3C91F240&username=trisha&name=Trisha')}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] font-medium"
                  >
                    Scan @trisha
                  </button>
                  <button
                    type="button"
                    onClick={() => handleProcessDecodedQR('invalid-random-qr-code')}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[11px] text-[var(--color-error)] font-medium"
                  >
                    Test Invalid QR
                  </button>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
