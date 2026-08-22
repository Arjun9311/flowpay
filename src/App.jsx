import React, { useState, useEffect } from 'react'
import { WagmiProvider } from 'wagmi'
import { QueryClientProvider } from '@tanstack/react-query'
import { wagmiConfig, queryClient } from './config/wagmi'
import { ThemeProvider } from './context/ThemeContext'
import { useWeb3Wallet } from './hooks/useWeb3Wallet'

import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import ChatPage from './pages/ChatPage'
import ActivityPage from './pages/ActivityPage'
import SplitPage from './pages/SplitPage'
import WalletPage from './pages/WalletPage'
import ProfilePage from './pages/ProfilePage'
import LandingPage from './pages/LandingPage'

import SendModal from './components/payment/SendModal'
import GiftModal from './components/payment/GiftModal'
import TipModal from './components/payment/TipModal'
import SplitModal from './components/split/SplitModal'
import ReceiveModal from './components/wallet/ReceiveModal'
import MyQRCodeModal from './components/qr/MyQRCodeModal'
import QRScanner from './components/qr/QRScanner'
import GlobalSearchModal from './components/search/GlobalSearchModal'

import { 
  currentUser, 
  contacts as initialContacts, 
  initialMessages, 
  initialSplitBills, 
  initialTransactions 
} from './data/mockData'

function FlowPayApp() {
  const web3Wallet = useWeb3Wallet()

  const [activeTab, setActiveTab] = useState('home')
  const [contacts, setContacts] = useState(initialContacts)
  const [activeContact, setActiveContact] = useState(initialContacts[0])

  const [messagesByContact, setMessagesByContact] = useState(initialMessages)
  const [splitBills, setSplitBills] = useState(initialSplitBills)
  const [transactions, setTransactions] = useState(initialTransactions)

  // Read receipts state (conversation_id -> lastReadTimestamp)
  const [conversationReads, setConversationReads] = useState(() => {
    try {
      const saved = localStorage.getItem('flowpay_reads')
      if (saved) return JSON.parse(saved)
    } catch (e) {
      console.warn('Error reading flowpay_reads from localStorage', e)
    }
    return {
      harsha: Date.now(),
      trisha: Date.now() - 3600000 * 2,
      rahul: Date.now(),
      priya: Date.now(),
    }
  })

  // Modals state
  const [isSendOpen, setIsSendOpen] = useState(false)
  const [isGiftOpen, setIsGiftOpen] = useState(false)
  const [isTipOpen, setIsTipOpen] = useState(false)
  const [isSplitOpen, setIsSplitOpen] = useState(false)
  const [isReceiveOpen, setIsReceiveOpen] = useState(false)
  const [isMyQROpen, setIsMyQROpen] = useState(false)
  const [isScanQROpen, setIsScanQROpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  // Target recipient for payment modals
  const [modalRecipient, setModalRecipient] = useState(initialContacts[0])

  // Derive dynamic current user from real connected Web3 wallet
  const dynamicUser = {
    ...currentUser,
    address: web3Wallet.isConnected && web3Wallet.shortAddress ? web3Wallet.shortAddress : currentUser.address,
    fullAddress: web3Wallet.isConnected && web3Wallet.address ? web3Wallet.address : currentUser.fullAddress,
    balance: web3Wallet.isConnected ? web3Wallet.balance : currentUser.balance,
  }

  // Mark conversation as read
  const markConversationAsRead = (contactId) => {
    const updated = { ...conversationReads, [contactId]: Date.now() }
    setConversationReads(updated)
    try {
      localStorage.setItem('flowpay_reads', JSON.stringify(updated))
    } catch (e) {
      console.warn('Failed to save flowpay_reads', e)
    }
  }

  // Auto-mark active conversation as read when on Chat tab
  useEffect(() => {
    if (activeTab === 'chat' && activeContact?.id) {
      markConversationAsRead(activeContact.id)
    }
  }, [activeTab, activeContact])

  // Compute unread counts per contact & total global unread count
  const contactsWithUnread = contacts.map((contact) => {
    const msgs = messagesByContact[contact.id] || []
    const lastRead = conversationReads[contact.id] || 0
    
    const unreadMessages = msgs.filter((m) => {
      if (m.sender === 'me') return false
      return m.timeTimestamp ? m.timeTimestamp > lastRead : false
    })

    const isTrishaUnread = contact.id === 'trisha' && lastRead < Date.now() - 60000
    const unreadCount = unreadMessages.length > 0 ? unreadMessages.length : (isTrishaUnread ? 1 : 0)

    return {
      ...contact,
      unread: unreadCount,
    }
  })

  const totalUnreadCount = contactsWithUnread.reduce((sum, c) => sum + (c.unread > 0 ? 1 : 0), 0)

  // Send a regular text message
  const handleSendMessage = (contactId, messageObj) => {
    const newMsg = {
      ...messageObj,
      id: `msg-${Date.now()}`,
      timeTimestamp: Date.now(),
    }
    setMessagesByContact((prev) => ({
      ...prev,
      [contactId]: [...(prev[contactId] || []), newMsg],
    }))

    setContacts((prev) =>
      prev.map((c) => (c.id === contactId ? { ...c, lastMessage: messageObj.text, lastTime: 'Just now' } : c))
    )
  }

  // Execute a payment / gift / tip action ONLY AFTER REAL ONCHAIN RECEIPT CONFIRMATION
  const handleSendPayment = (paymentData) => {
    if (!paymentData.txHash) {
      console.error('Cannot create payment message without real onchain txHash')
      return
    }

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const targetRecipient = modalRecipient || activeContact
    const contactId = targetRecipient.id

    // 1. Add verified payment bubble into target chat with real txHash and onchain confirmation
    const paymentMsg = {
      id: `pay-${Date.now()}`,
      sender: 'me',
      type: 'payment',
      paymentType: paymentData.type,
      amount: paymentData.amount,
      title: paymentData.title,
      badge: paymentData.badge,
      message: paymentData.message,
      status: 'Confirmed',
      time: timeStr,
      timeTimestamp: Date.now(),
      txHash: paymentData.txHash,
      senderWallet: paymentData.senderWallet || web3Wallet.address,
      recipientWallet: paymentData.recipientWallet || targetRecipient.fullAddress || targetRecipient.address,
    }

    setMessagesByContact((prev) => ({
      ...prev,
      [contactId]: [...(prev[contactId] || []), paymentMsg],
    }))

    // 2. Add to real transactions log
    const newTx = {
      id: `tx-${Date.now()}`,
      type: paymentData.type,
      giftType: paymentData.giftType || null,
      badge: paymentData.badge || (paymentData.type === 'gift' ? '🎁 Gift' : (paymentData.type === 'tip' ? '❤️ Tip' : '💸 Transfer')),
      title: paymentData.title || `Sent to @${targetRecipient.username.replace('@','')}`,
      recipient: targetRecipient.name,
      amount: paymentData.amount,
      isPositive: false,
      date: 'Just now',
      note: paymentData.message,
      status: 'Confirmed',
      txHash: paymentData.txHash,
    }

    setTransactions((prev) => [newTx, ...prev])

    setContacts((prev) =>
      prev.map((c) => (c.id === contactId ? { ...c, lastMessage: `${paymentData.badge || 'Payment'} (${paymentData.amount} MON)`, lastTime: 'Just now' } : c))
    )
  }

  // Create a new split bill - ADDS DIRECTLY INSIDE RELEVANT CHAT CONVERSATION
  const handleAddSplitBill = (newBill) => {
    setSplitBills((prev) => [newBill, ...prev])
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const contactId = activeContact.id

    const splitPaymentMsg = {
      id: `split-msg-${Date.now()}`,
      sender: 'me',
      type: 'payment',
      paymentType: 'split',
      splitBillId: newBill.id,
      amount: newBill.total,
      shareAmount: newBill.sharePerPerson,
      title: newBill.title,
      creatorWallet: newBill.creatorWallet,
      message: `${newBill.title} (${newBill.participants.length} people)`,
      status: 'In Progress',
      time: timeStr,
      timeTimestamp: Date.now(),
      txHash: null,
    }

    setMessagesByContact((prev) => ({
      ...prev,
      [contactId]: [...(prev[contactId] || []), splitPaymentMsg],
    }))

    const newTx = {
      id: `tx-${Date.now()}`,
      type: 'split',
      badge: '🍕 Split',
      title: `Created Split: ${newBill.title}`,
      recipient: 'Group',
      amount: newBill.total,
      isPositive: false,
      date: 'Just now',
      note: `${newBill.participants.length} participants (${newBill.sharePerPerson} MON each)`,
      status: 'In Progress',
      txHash: null,
    }

    setTransactions((prev) => [newTx, ...prev])
  }

  // Pay share for a split bill (settle onchain from inside chat or split page)
  const handlePaySplitShare = (billId, paymentDetails) => {
    const targetBill = splitBills.find((b) => b.id === billId)
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const contactId = activeContact?.id || 'harsha'

    setSplitBills((prev) =>
      prev.map((bill) => {
        if (bill.id === billId) {
          const updated = bill.participants.map((p) => (p.isMe ? { 
            ...p, 
            paid: true, 
            status: 'paid',
            txHash: paymentDetails?.txHash || null,
            paidAt: Date.now()
          } : p))
          const allPaid = updated.every((p) => p.paid)
          return {
            ...bill,
            participants: updated,
            status: allPaid ? 'Completed' : 'In Progress',
          }
        }
        return bill
      })
    )

    if (targetBill) {
      const shareAmount = paymentDetails?.amount || targetBill.sharePerPerson

      // 1. Add confirmed settlement message bubble to chat
      if (paymentDetails?.txHash) {
        const splitReceiptMsg = {
          id: `split-receipt-${Date.now()}`,
          sender: 'me',
          type: 'payment',
          paymentType: 'split',
          amount: shareAmount,
          title: `Split Share Settled`,
          badge: `🍕 Split Paid`,
          message: `${dynamicUser.name} paid ${shareAmount} MON toward ${targetBill.title}.`,
          status: 'Confirmed',
          time: timeStr,
          timeTimestamp: Date.now(),
          txHash: paymentDetails.txHash,
          senderWallet: paymentDetails.senderWallet || web3Wallet.address,
          recipientWallet: targetBill.creatorWallet || '0x82A451C1580E8f74a0058b88820Bcf9c3C91F240',
        }

        setMessagesByContact((prev) => ({
          ...prev,
          [contactId]: [...(prev[contactId] || []), splitReceiptMsg],
        }))
      }

      // 2. Add to transaction log
      const settleTx = {
        id: `tx-${Date.now()}`,
        type: 'split',
        badge: '🍕 Paid Share',
        title: `Settled Share for ${targetBill.title}`,
        recipient: targetBill.creatorName || 'Group',
        amount: shareAmount,
        isPositive: false,
        date: 'Just now',
        note: `Paid ${shareAmount} MON share (${targetBill.title})`,
        status: 'Confirmed',
        txHash: paymentDetails?.txHash || null,
      }
      setTransactions((prev) => [settleTx, ...prev])
    }
  }

  // Open chat with a user found via Search or QR scanner
  const handleOpenChatWithUser = (userProfile) => {
    let existing = contacts.find(
      (c) => c.id === userProfile.id || c.username.toLowerCase() === userProfile.username.toLowerCase()
    )

    if (!existing) {
      const newContact = {
        id: userProfile.id || userProfile.username.replace('@','').toLowerCase(),
        name: userProfile.name,
        username: userProfile.username,
        avatar: userProfile.avatar,
        address: userProfile.address,
        fullAddress: userProfile.fullAddress,
        online: true,
        lastMessage: 'Conversation started',
        lastTime: 'Just now',
        unread: 0,
      }
      setContacts((prev) => [newContact, ...prev])
      existing = newContact

      if (!messagesByContact[newContact.id]) {
        setMessagesByContact((prev) => ({
          ...prev,
          [newContact.id]: [
            {
              id: `welcome-${Date.now()}`,
              sender: 'them',
              text: `Connected with ${userProfile.name} on FlowPay! 👋`,
              time: 'Just now',
              type: 'text',
            }
          ]
        }))
      }
    }

    setActiveContact(existing)
    markConversationAsRead(existing.id)
    setActiveTab('chat')
  }

  // Open send modal directly with user
  const handleOpenSendToUser = (userProfile) => {
    setModalRecipient(userProfile)
    setIsSendOpen(true)
  }

  // Select contact & navigate to chat
  const handleSelectContact = (contact) => {
    setActiveContact(contact)
    markConversationAsRead(contact.id)
    setActiveTab('chat')
  }

  return (
    <Layout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      user={dynamicUser}
      totalUnreadCount={totalUnreadCount}
      web3Wallet={web3Wallet}
      onOpenSearch={() => setIsSearchOpen(true)}
      onOpenScanQR={() => setIsScanQROpen(true)}
      onOpenMyQR={() => setIsMyQROpen(true)}
    >
      {/* Page Views */}
      {activeTab === 'home' && (
        <HomePage
          user={dynamicUser}
          contacts={contactsWithUnread}
          web3Wallet={web3Wallet}
          transactions={transactions}
          onSelectContact={handleSelectContact}
          setActiveTab={setActiveTab}
          onOpenSend={() => {
            setModalRecipient(activeContact)
            setIsSendOpen(true)
          }}
          onOpenReceive={() => setIsReceiveOpen(true)}
          onOpenGift={() => {
            setModalRecipient(activeContact)
            setIsGiftOpen(true)
          }}
          onOpenTip={() => {
            setModalRecipient(activeContact)
            setIsTipOpen(true)
          }}
          onOpenSplit={() => setIsSplitOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenScanQR={() => setIsScanQROpen(true)}
        />
      )}

      {activeTab === 'chat' && (
        <ChatPage
          contacts={contactsWithUnread}
          activeContact={activeContact}
          setActiveContact={handleSelectContact}
          messagesByContact={messagesByContact}
          splitBills={splitBills}
          onSendMessage={handleSendMessage}
          onPaySplitShare={handlePaySplitShare}
          onOpenSend={() => {
            setModalRecipient(activeContact)
            setIsSendOpen(true)
          }}
          onOpenGift={() => {
            setModalRecipient(activeContact)
            setIsGiftOpen(true)
          }}
          onOpenTip={() => {
            setModalRecipient(activeContact)
            setIsTipOpen(true)
          }}
          onOpenSplit={() => setIsSplitOpen(true)}
          web3Wallet={web3Wallet}
        />
      )}

      {activeTab === 'activity' && (
        <ActivityPage
          transactions={transactions}
          onOpenSend={() => {
            setModalRecipient(activeContact)
            setIsSendOpen(true)
          }}
          onOpenScanQR={() => setIsScanQROpen(true)}
        />
      )}

      {activeTab === 'split' && (
        <SplitPage
          splitBills={splitBills}
          onOpenNewSplit={() => setIsSplitOpen(true)}
          onPayShare={handlePaySplitShare}
        />
      )}

      {activeTab === 'wallet' && (
        <WalletPage
          user={dynamicUser}
          web3Wallet={web3Wallet}
          transactions={transactions}
          onOpenSend={() => {
            setModalRecipient(activeContact)
            setIsSendOpen(true)
          }}
          onOpenReceive={() => setIsReceiveOpen(true)}
          onOpenGift={() => {
            setModalRecipient(activeContact)
            setIsGiftOpen(true)
          }}
          onOpenTip={() => {
            setModalRecipient(activeContact)
            setIsTipOpen(true)
          }}
          onOpenSplit={() => setIsSplitOpen(true)}
          onViewActivity={() => setActiveTab('activity')}
        />
      )}

      {activeTab === 'profile' && (
        <ProfilePage
          user={dynamicUser}
          web3Wallet={web3Wallet}
          onOpenMyQR={() => setIsMyQROpen(true)}
          onOpenScanQR={() => setIsScanQROpen(true)}
        />
      )}

      {/* Modals & Bottom Sheets with strict real Web3 wallet execution */}
      <SendModal
        isOpen={isSendOpen}
        onClose={() => setIsSendOpen(false)}
        recipient={modalRecipient || activeContact}
        onSendPayment={handleSendPayment}
        web3Wallet={web3Wallet}
      />

      <GiftModal
        isOpen={isGiftOpen}
        onClose={() => setIsGiftOpen(false)}
        recipient={modalRecipient || activeContact}
        onSendPayment={handleSendPayment}
        web3Wallet={web3Wallet}
      />

      <TipModal
        isOpen={isTipOpen}
        onClose={() => setIsTipOpen(false)}
        recipient={modalRecipient || activeContact}
        onSendPayment={handleSendPayment}
        web3Wallet={web3Wallet}
      />

      <SplitModal
        isOpen={isSplitOpen}
        onClose={() => setIsSplitOpen(false)}
        onAddSplitBill={handleAddSplitBill}
        defaultContact={activeContact}
        web3Wallet={web3Wallet}
      />

      <ReceiveModal
        isOpen={isReceiveOpen}
        onClose={() => setIsReceiveOpen(false)}
        user={dynamicUser}
      />

      <MyQRCodeModal
        isOpen={isMyQROpen}
        onClose={() => setIsMyQROpen(false)}
        user={dynamicUser}
        isConnected={web3Wallet.isConnected}
        onConnectWallet={web3Wallet.connectWallet}
      />

      <QRScanner
        isOpen={isScanQROpen}
        onClose={() => setIsScanQROpen(false)}
        onOpenChatWithUser={handleOpenChatWithUser}
        onOpenSendToUser={handleOpenSendToUser}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onOpenChatWithUser={handleOpenChatWithUser}
        onOpenSendToUser={handleOpenSendToUser}
      />
    </Layout>
  )
}

// Lightweight hash-based router — no new dependencies
function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const handler = () => setHash(window.location.hash)
    window.addEventListener('hashchange', handler)
    return () => window.removeEventListener('hashchange', handler)
  }, [])
  return hash
}

export default function App() {
  const hash = useHashRoute()
  // #/app or #/app/* → existing application
  const isApp = hash === '#/app' || hash.startsWith('#/app/')

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          {isApp ? <FlowPayApp /> : <LandingPage />}
        </ThemeProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
