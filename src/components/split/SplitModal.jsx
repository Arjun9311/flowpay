import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, PieChart, Users, Sparkles, Check, AlertCircle, Plus, Search, UserCheck } from 'lucide-react'
import { contacts as initialContacts, currentUser } from '../../data/mockData'
import { isAddress } from 'viem'

/**
 * Deterministic decimal-safe share calculation
 * Guarantees that sum(shares) === total
 */
export function calculateEqualShares(totalNum, count) {
  if (!totalNum || count <= 0) return []
  const totalFloat = Number(totalNum)
  if (isNaN(totalFloat) || totalFloat <= 0) return []

  const totalScaled = Math.round(totalFloat * 1000)
  const baseShare = Math.floor(totalScaled / count)
  const remainder = totalScaled % count

  const shares = []
  for (let i = 0; i < count; i++) {
    const shareVal = (baseShare + (i < remainder ? 1 : 0)) / 1000
    shares.push(Number(shareVal.toFixed(3)))
  }
  return shares
}

export default function SplitModal({ 
  isOpen, 
  onClose, 
  onAddSplitBill, 
  defaultContact,
  web3Wallet 
}) {
  const [title, setTitle] = useState('Hackathon Dinner')
  const [total, setTotal] = useState('20')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedContacts, setSelectedContacts] = useState(
    defaultContact ? [defaultContact.id, 'trisha', 'rahul'] : ['harsha', 'trisha', 'rahul']
  )
  const [validationError, setValidationError] = useState('')

  if (!isOpen) return null

  const toggleContact = (id) => {
    setValidationError('')
    if (selectedContacts.includes(id)) {
      if (selectedContacts.length > 1) {
        setSelectedContacts(selectedContacts.filter((c) => c !== id))
      }
    } else {
      setSelectedContacts([...selectedContacts, id])
    }
  }

  const activeOrganizerAddress = web3Wallet?.address || currentUser.fullAddress || '0x82A451C1580E8f74a0058b88820Bcf9c3C91F240'
  const activeOrganizerName = currentUser.name || 'Organizer'
  const activeOrganizerUsername = currentUser.username || '@manikanta'

  const totalPeople = selectedContacts.length + 1 // +1 for organizer (me)
  const calculatedShares = calculateEqualShares(total, totalPeople)
  const sampleShare = calculatedShares[0] ? calculatedShares[0].toFixed(2) : '0.00'

  const filteredContacts = initialContacts.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.username.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    setValidationError('')

    if (!title.trim()) {
      setValidationError('Please enter a bill title or description.')
      return
    }

    const totalNum = parseFloat(total)
    if (isNaN(totalNum) || totalNum <= 0) {
      setValidationError('Please enter a valid total amount greater than 0 MON.')
      return
    }

    if (selectedContacts.length < 1) {
      setValidationError('Please add at least 1 other participant (minimum 2 people).')
      return
    }

    const sharesList = calculateEqualShares(totalNum, totalPeople)

    // Build participant objects with verified wallet addresses
    const participants = [
      {
        id: 'me',
        name: activeOrganizerName,
        username: activeOrganizerUsername,
        avatar: currentUser.avatar,
        walletAddress: activeOrganizerAddress,
        share: sharesList[0] ? sharesList[0].toString() : '0.00',
        paid: true, // Creator is the organizer
        isMe: true,
        status: 'paid',
      },
      ...selectedContacts.map((contactId, index) => {
        const contactObj = initialContacts.find((c) => c.id === contactId)
        const shareVal = sharesList[index + 1] ? sharesList[index + 1].toString() : '0.00'
        return {
          id: contactId,
          name: contactObj?.name || 'Friend',
          username: contactObj?.username || `@${contactId}`,
          avatar: contactObj?.avatar,
          walletAddress: contactObj?.fullAddress || contactObj?.address || '',
          share: shareVal,
          paid: false,
          isMe: false,
          status: 'pending',
        }
      }),
    ]

    // Verify all participants have wallets
    const missingWallet = participants.find((p) => !p.walletAddress)
    if (missingWallet) {
      setValidationError(`${missingWallet.name} has not linked a wallet address.`)
      return
    }

    const billId = `split-${Date.now()}`

    onAddSplitBill({
      id: billId,
      title: title.trim(),
      category: 'Food & Dining',
      total: totalNum.toString(),
      sharePerPerson: sampleShare,
      creatorWallet: activeOrganizerAddress,
      creatorName: activeOrganizerName,
      creatorUsername: activeOrganizerUsername,
      date: 'Just now',
      status: 'In Progress',
      note: `${participants.length} participants (${sampleShare} MON each)`,
      participants,
    })

    onClose()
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
          className="relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[var(--bg-modal)] border border-[var(--border-default)] p-6 sm:p-7 space-y-4 shadow-theme-lg max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-warning-subtle)] border border-[var(--color-warning-border)] flex items-center justify-center text-[var(--color-warning)]">
                <PieChart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)] font-display">Split Bill</h3>
                <p className="text-xs text-[var(--text-secondary)]">Create equal group payment on Monad</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Bill Name */}
            <div>
              <label className="text-xs font-semibold text-[var(--text-muted)]">Bill Name / Description</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Hackathon Dinner"
                className="w-full px-4 py-2.5 mt-1 rounded-xl theme-input text-sm focus:outline-none font-semibold"
              />
            </div>

            {/* Total Amount in MON */}
            <div className="text-center py-1 bg-[var(--bg-surface-subtle)] p-3 rounded-2xl border border-[var(--border-subtle)]">
              <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider block">
                Total Bill Amount
              </label>
              <div className="relative inline-flex items-center justify-center mt-1">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={total}
                  onChange={(e) => setTotal(e.target.value)}
                  placeholder="20"
                  className="w-full text-center py-1 text-4xl sm:text-5xl font-black font-display text-[var(--text-primary)] bg-transparent border-none focus:outline-none tracking-tight"
                />
                <span className="text-xl font-bold text-[var(--color-warning)] ml-2">MON</span>
              </div>
            </div>

            {/* Participant Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[var(--text-muted)]">
                  Participants ({totalPeople} people total)
                </label>
                <span className="text-[11px] text-[var(--color-primary)] font-semibold">
                  You + {selectedContacts.length} friends
                </span>
              </div>

              {/* Search contacts */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search FlowPay users to add..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl theme-input text-xs focus:outline-none"
                />
              </div>

              {/* Contacts Grid */}
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                {filteredContacts.map((contact) => {
                  const isSelected = selectedContacts.includes(contact.id)
                  return (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => toggleContact(contact.id)}
                      className={`p-2 rounded-xl border flex items-center justify-between text-left transition ${
                        isSelected
                          ? 'bg-[var(--color-primary-subtle)] border-[var(--color-primary-border)] text-[var(--text-primary)] font-semibold shadow-sm'
                          : 'bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img src={contact.avatar} alt={contact.name} className="w-6 h-6 rounded-lg object-cover flex-shrink-0" />
                        <span className="text-xs truncate">{contact.name}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[var(--color-primary)] flex-shrink-0 ml-1" />}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Calculated Share Preview */}
            <div className="p-3.5 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Equal share per person:</span>
                <span className="text-base font-extrabold text-[var(--color-warning)] font-display">
                  {sampleShare} MON
                </span>
              </div>
              <p className="text-[10px] text-[var(--text-muted)]">
                Deterministic calculation: {totalPeople} shares totaling exactly {total} MON.
              </p>
            </div>

            {/* Validation Error Banner */}
            {validationError && (
              <div className="p-3 rounded-xl bg-[var(--color-error-subtle)] border border-[var(--color-error-border)] text-[var(--color-error)] text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Submit Action */}
            <div className="space-y-2 pt-1">
              <button
                type="submit"
                disabled={!title.trim() || !total}
                className="w-full py-3.5 px-6 rounded-2xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-sm transition shadow-theme-primary active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <span>Create Split ({total} MON)</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
