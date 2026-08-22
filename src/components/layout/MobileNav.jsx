import React from 'react'
import { motion } from 'framer-motion'
import { Home, MessageSquare, Activity, Wallet, User } from 'lucide-react'

export default function MobileNav({ activeTab, setActiveTab, totalUnreadCount = 0 }) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'chat', label: 'Chats', icon: MessageSquare, badge: totalUnreadCount > 0 ? totalUnreadCount : null },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'profile', label: 'Profile', icon: User },
  ]

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-surface-elevated)] border-t border-[var(--border-default)] px-3 py-1.5 shadow-theme-lg">
      <nav className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="flex flex-col items-center justify-center py-1 px-3 relative group"
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-all duration-150 ${
                    isActive ? 'text-[var(--color-primary)] scale-110' : 'text-[var(--text-muted)]'
                  }`}
                />
                {item.badge && (
                  <span className="absolute -top-1 -right-2.5 w-4 h-4 bg-[var(--color-primary)] text-[10px] font-bold text-white rounded-full flex items-center justify-center animate-pulse">
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] mt-1 font-semibold transition-colors ${
                  isActive ? 'text-[var(--color-primary)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="mobileActiveIndicator"
                  className="w-1 h-1 rounded-full bg-[var(--color-primary)] mt-0.5"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
