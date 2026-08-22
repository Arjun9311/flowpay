import React from 'react'
import { PieChart, CheckCircle2, Clock, Users, ArrowRight } from 'lucide-react'

export default function SplitCard({ bill, onPayShare }) {
  const participants = bill.participants || []
  const paidCount = participants.filter((p) => p.paid).length
  const totalCount = participants.length || 4
  const percentPaid = Math.round((paidCount / totalCount) * 100)

  const myParticipant = participants.find((p) => p.isMe)
  const isMySharePaid = myParticipant?.paid

  return (
    <div className="rounded-3xl p-5 sm:p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] hover:border-[var(--border-strong)] transition-all duration-200 space-y-5 shadow-theme-md">
      {/* Title and Category */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[var(--color-warning-subtle)] border border-[var(--color-warning-border)] flex items-center justify-center text-[var(--color-warning)]">
            <PieChart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)] font-display">
              {bill.title}
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-[var(--text-muted)]">{bill.category}</span>
              <span className="text-[var(--text-muted)]">•</span>
              <span className="text-xs text-[var(--text-muted)]">{bill.date}</span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-[var(--text-muted)]">Total Bill</p>
          <p className="text-xl font-extrabold text-[var(--text-primary)] font-display">
            {bill.total} <span className="text-xs text-[var(--color-primary)]">MON</span>
          </p>
        </div>
      </div>

      {/* Progress and Share summary */}
      <div className="p-4 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[var(--color-primary)]" />
            <span>{paidCount} of {totalCount} settled</span>
          </span>
          <span className="font-bold text-[var(--text-primary)] font-display">
            {bill.sharePerPerson} MON each
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-[var(--bg-surface)] overflow-hidden">
          <div
            className="h-full bg-[var(--color-primary)] transition-all duration-300 rounded-full"
            style={{ width: `${percentPaid}%` }}
          />
        </div>
      </div>

      {/* Participants Checklist */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Participants ({participants.length})
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {participants.map((person) => (
            <div
              key={person.username}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                person.paid
                  ? 'bg-[var(--color-success-subtle)] border-[var(--color-success-border)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <img
                  src={person.avatar}
                  alt={person.name}
                  className="w-7 h-7 rounded-full object-cover border border-[var(--border-default)]"
                />
                <div>
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {person.name} {person.isMe && <span className="text-[10px] text-[var(--color-primary)] font-normal">(You)</span>}
                  </span>
                  <p className="text-[10px] font-mono text-[var(--text-muted)]">{person.username}</p>
                </div>
              </div>

              <div>
                {person.paid ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-success)]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Paid</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-warning)] bg-[var(--color-warning-subtle)] px-2 py-0.5 rounded-full border border-[var(--color-warning-border)]">
                    <Clock className="w-3 h-3" />
                    <span>Pending</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pay My Share Action Button */}
      {!isMySharePaid ? (
        <button
          onClick={() => onPayShare && onPayShare(bill.id)}
          className="w-full py-3 px-5 rounded-2xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-bold text-sm transition shadow-theme-sm active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <span>Pay My Share ({bill.sharePerPerson} MON)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <div className="w-full py-2.5 px-4 rounded-2xl bg-[var(--color-success-subtle)] border border-[var(--color-success-border)] text-[var(--color-success)] text-xs font-semibold flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Your share ({bill.sharePerPerson} MON) is paid!</span>
        </div>
      )}
    </div>
  )
}
