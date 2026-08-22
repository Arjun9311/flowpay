import React from 'react'

export default function ContactCard({ contact, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition-all duration-150 text-left border ${
        isActive
          ? 'bg-[var(--color-primary-subtle)] border-[var(--color-primary-border)] shadow-theme-sm'
          : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border-[var(--border-subtle)]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* Avatar with status indicator */}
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

        {/* Name, Handle, and Last message */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[var(--text-primary)] truncate">{contact.name}</span>
            <span className="text-[10px] text-[var(--text-muted)] font-mono">{contact.lastTime}</span>
          </div>
          <p className="text-xs text-[var(--color-primary)] font-mono font-medium">{contact.username}</p>
          <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">{contact.lastMessage}</p>
        </div>
      </div>

      {contact.unread > 0 && (
        <span className="ml-2 px-2 py-0.5 text-xs font-bold rounded-full bg-[var(--color-primary)] text-white shadow-theme-sm">
          {contact.unread}
        </span>
      )}
    </button>
  )
}
