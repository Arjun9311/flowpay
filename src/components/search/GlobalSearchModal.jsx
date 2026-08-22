import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, MessageSquare, Send, User, Sparkles, Loader2, AlertCircle } from 'lucide-react'
import { searchProfiles } from '../../lib/supabase'

export default function GlobalSearchModal({
  isOpen,
  onClose,
  onOpenChatWithUser,
  onOpenSendToUser,
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  // Debounced search query
  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      setResults([])
      setError('')
      setIsLoading(false)
      return
    }

    if (!query.trim()) {
      setResults([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')

    const timer = setTimeout(async () => {
      try {
        const data = await searchProfiles(query)
        setResults(data || [])
      } catch (err) {
        console.error('Search error:', err)
        setError('Failed to search profiles. Please try again.')
      } finally {
        setIsLoading(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query, isOpen])

  if (!isOpen) return null

  const handleSelectMessage = (profile) => {
    const contactObj = {
      id: profile.username.toLowerCase(),
      name: profile.display_name,
      username: `@${profile.username.replace('@','')}`,
      avatar: profile.avatar_url,
      address: `${profile.wallet_address.slice(0, 6)}...${profile.wallet_address.slice(-4)}`,
      fullAddress: profile.wallet_address,
      online: true,
      bio: profile.bio,
    }
    onOpenChatWithUser(contactObj)
    onClose()
  }

  const handleSelectSend = (profile) => {
    const contactObj = {
      id: profile.username.toLowerCase(),
      name: profile.display_name,
      username: `@${profile.username.replace('@','')}`,
      avatar: profile.avatar_url,
      address: `${profile.wallet_address.slice(0, 6)}...${profile.wallet_address.slice(-4)}`,
      fullAddress: profile.wallet_address,
      online: true,
      bio: profile.bio,
    }
    onOpenSendToUser(contactObj)
    onClose()
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm pt-12 sm:pt-4">
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -10 }}
          transition={{ duration: 0.2 }}
          className="relative z-10 w-full max-w-lg rounded-3xl bg-[var(--bg-modal)] border border-[var(--border-default)] shadow-theme-lg overflow-hidden flex flex-col max-h-[85vh]"
        >
          {/* Search Input Bar */}
          <div className="p-4 sm:p-5 border-b border-[var(--border-default)] flex items-center gap-3 bg-[var(--bg-surface-elevated)]">
            <Search className="w-5 h-5 text-[var(--color-primary)] flex-shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search FlowPay by @username, name, or 0x address..."
              className="flex-1 bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm focus:outline-none"
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Results Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            {/* Loading state */}
            {isLoading && (
              <div className="flex items-center justify-center py-10 text-[var(--text-muted)] text-xs gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[var(--color-primary)]" />
                <span>Searching FlowPay directory...</span>
              </div>
            )}

            {/* Error state */}
            {error && (
              <div className="p-3 rounded-xl bg-[var(--color-error-subtle)] border border-[var(--color-error-border)] text-[var(--color-error)] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Idle state */}
            {!isLoading && !query && (
              <div className="text-center py-8 text-xs text-[var(--text-muted)] space-y-2">
                <Search className="w-8 h-8 text-[var(--color-primary)] mx-auto opacity-50" />
                <p className="font-semibold text-[var(--text-primary)]">Find anyone on FlowPay</p>
                <p>Try searching for <span className="text-[var(--color-primary)] font-mono">@harsha</span>, <span className="text-[var(--color-primary)] font-mono">@trisha</span>, or paste a Monad wallet address.</p>
              </div>
            )}

            {/* No results state */}
            {!isLoading && query && results.length === 0 && !error && (
              <div className="text-center py-8 text-xs text-[var(--text-muted)] space-y-1">
                <p className="font-semibold text-[var(--text-primary)] text-sm">No profiles found</p>
                <p>No user matched "{query}". Check spelling or verify the wallet address.</p>
              </div>
            )}

            {/* Results list */}
            {!isLoading && results.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider px-1">
                  Profiles ({results.length})
                </p>

                {results.map((profile) => (
                  <div
                    key={profile.id || profile.username}
                    className="p-3.5 rounded-2xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-theme-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={profile.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                        alt={profile.display_name}
                        className="w-11 h-11 rounded-xl object-cover border border-[var(--border-default)]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                            {profile.display_name}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-[var(--color-primary)] font-medium">
                          @{profile.username.replace('@','')}
                        </p>
                        {profile.bio && (
                          <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">{profile.bio}</p>
                        )}
                        <p className="text-[10px] font-mono text-[var(--text-muted)] truncate mt-0.5">
                          {profile.wallet_address}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 flex-shrink-0 pt-1 sm:pt-0">
                      <button
                        type="button"
                        onClick={() => handleSelectMessage(profile)}
                        className="flex-1 sm:flex-initial py-2 px-3 rounded-xl bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-primary)] text-xs font-semibold transition flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                        <span>Message</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectSend(profile)}
                        className="flex-1 sm:flex-initial py-2 px-3 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-xs font-bold transition shadow-theme-sm flex items-center justify-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send MON</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
