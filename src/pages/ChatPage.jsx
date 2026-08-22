import React, { useState } from 'react'
import ContactCard from '../components/chat/ContactCard'
import ChatWindow from '../components/chat/ChatWindow'
import { MessageSquare, Search } from 'lucide-react'

export default function ChatPage({
  contacts,
  activeContact,
  setActiveContact,
  messagesByContact,
  splitBills,
  onSendMessage,
  onPaySplitShare,
  onOpenSend,
  onOpenGift,
  onOpenTip,
  onOpenSplit,
  web3Wallet,
}) {
  const [showMobileChat, setShowMobileChat] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.username.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSelect = (contact) => {
    setActiveContact(contact)
    setShowMobileChat(true)
  }

  const currentMessages = messagesByContact[activeContact.id] || []

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 h-[calc(100vh-140px)] md:h-[calc(100vh-100px)]">
      {/* Left Contacts Sidebar */}
      <div
        className={`${
          showMobileChat ? 'hidden md:flex' : 'flex'
        } md:col-span-4 lg:col-span-4 flex-col rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] p-4 space-y-4 h-full overflow-hidden shadow-theme-md`}
      >
        {/* Header and Search */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold text-[var(--text-primary)] font-display flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[var(--color-primary)]" />
              <span>Social Chats</span>
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-primary-subtle)] text-[var(--color-primary)] font-bold">
              {contacts.length} Active
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contacts..."
              className="w-full pl-10 pr-4 py-2 rounded-xl theme-input text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* Contacts List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {filteredContacts.map((contact) => (
            <ContactCard
              key={contact.id}
              contact={contact}
              isActive={activeContact.id === contact.id}
              onClick={() => handleSelect(contact)}
            />
          ))}
        </div>
      </div>

      {/* Right Active Chat Window */}
      <div
        className={`${
          showMobileChat ? 'flex' : 'hidden md:flex'
        } md:col-span-8 lg:col-span-8 flex-col h-full`}
      >
        <ChatWindow
          activeContact={activeContact}
          messages={currentMessages}
          splitBills={splitBills}
          onSendMessage={(msg) => onSendMessage(activeContact.id, msg)}
          onPaySplitShare={onPaySplitShare}
          onBack={() => setShowMobileChat(false)}
          onOpenSend={onOpenSend}
          onOpenGift={onOpenGift}
          onOpenTip={onOpenTip}
          onOpenSplit={onOpenSplit}
          web3Wallet={web3Wallet}
        />
      </div>
    </div>
  )
}
