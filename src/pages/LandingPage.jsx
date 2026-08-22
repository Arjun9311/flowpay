import React, { useState, useEffect, useRef } from 'react'
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion'
import {
  Zap,
  MessageSquare,
  QrCode,
  Gift,
  Heart,
  Users,
  ArrowRight,
  CheckCircle2,
  Shield,
  Lock,
  ExternalLink,
  Menu,
  X,
  ChevronRight,
  Wallet,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

/* ─────────────────────────────────────────
   Tiny helpers
───────────────────────────────────────── */

function navigate(hash) {
  window.location.hash = hash
}

function useScrolled(threshold = 16) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > threshold)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [threshold])
  return scrolled
}

/* ─────────────────────────────────────────
   Animation variants
───────────────────────────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
}
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } },
}
const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
}
const scaleIn = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
}

function SectionReveal({ children, className = '', delay = 0 }) {
  const shouldReduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={shouldReduce ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay } } }}
    >
      {children}
    </motion.div>
  )
}

/* ─────────────────────────────────────────
   NAVBAR
───────────────────────────────────────── */

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const scrolled = useScrolled()
  const { resolvedTheme, toggleTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const navLinks = [
    { label: 'Product', href: '#product' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Features', href: '#features' },
  ]

  const handleAnchor = (e, href) => {
    e.preventDefault()
    setMenuOpen(false)
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          transition: 'background 220ms ease, box-shadow 220ms ease, border-color 220ms ease',
          background: scrolled
            ? isDark
              ? 'rgba(11,13,20,0.92)'
              : 'rgba(246,248,252,0.92)'
            : 'transparent',
          backdropFilter: scrolled ? 'blur(16px)' : 'none',
          borderBottom: scrolled ? '1px solid var(--border-subtle)' : '1px solid transparent',
          boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
        }}
      >
        <nav
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 24px',
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-primary)',
              }}
            >
              <Zap size={18} color="#fff" fill="#fff" />
            </div>
            <span
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: 20,
                color: 'var(--text-primary)',
                letterSpacing: '-0.02em',
              }}
            >
              FlowPay
            </span>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 6,
                background: 'var(--color-primary-subtle)',
                color: 'var(--color-primary)',
                border: '1px solid var(--color-primary-border)',
                letterSpacing: '0.05em',
              }}
            >
              MONAD
            </span>
          </div>

          {/* Desktop nav links */}
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 4 }}
            className="hidden md:flex"
          >
            {navLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={(e) => handleAnchor(e, l.href)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  textDecoration: 'none',
                  transition: 'color 150ms, background 150ms',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text-primary)'
                  e.currentTarget.style.background = 'var(--bg-surface-subtle)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-secondary)'
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                {l.label}
              </a>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="hidden md:flex">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                border: '1px solid var(--border-default)',
                background: 'var(--bg-surface-subtle)',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 150ms',
              }}
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              onClick={() => navigate('/app')}
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 700,
                border: '1px solid var(--color-primary-border)',
                background: 'var(--color-primary-subtle)',
                color: 'var(--color-primary)',
                cursor: 'pointer',
                transition: 'all 150ms',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--color-primary)'
                e.currentTarget.style.color = '#fff'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--color-primary-subtle)'
                e.currentTarget.style.color = 'var(--color-primary)'
              }}
            >
              Connect Wallet
            </button>

            <button
              onClick={() => navigate('/app')}
              style={{
                padding: '8px 20px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 700,
                background: 'var(--color-primary)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-primary)',
                transition: 'all 150ms',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--color-primary-hover)'
                e.currentTarget.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--color-primary)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              Launch App <ArrowRight size={13} />
            </button>
          </div>

          {/* Mobile controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="flex md:hidden">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                border: '1px solid var(--border-default)',
                background: 'var(--bg-surface-subtle)',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                border: '1px solid var(--border-default)',
                background: 'var(--bg-surface-subtle)',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            style={{
              position: 'fixed',
              top: 64,
              left: 0,
              right: 0,
              zIndex: 99,
              background: isDark ? 'rgba(11,13,20,0.97)' : 'rgba(246,248,252,0.97)',
              backdropFilter: 'blur(16px)',
              borderBottom: '1px solid var(--border-default)',
              padding: '16px 24px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
            className="md:hidden"
          >
            {navLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={(e) => handleAnchor(e, l.href)}
                style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  fontSize: 15,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  textDecoration: 'none',
                  background: 'var(--bg-surface-subtle)',
                }}
              >
                {l.label}
              </a>
            ))}
            <div style={{ height: 8 }} />
            <button
              onClick={() => { setMenuOpen(false); navigate('/app') }}
              style={{
                padding: '12px',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 700,
                border: '1px solid var(--color-primary-border)',
                background: 'var(--color-primary-subtle)',
                color: 'var(--color-primary)',
                cursor: 'pointer',
              }}
            >
              Connect Wallet
            </button>
            <button
              onClick={() => { setMenuOpen(false); navigate('/app') }}
              style={{
                padding: '12px',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 700,
                background: 'var(--color-primary)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-primary)',
              }}
            >
              Launch App →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/* ─────────────────────────────────────────
   HERO product mockup cards
───────────────────────────────────────── */

function ChatMockupCard() {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const bubbleBg = isDark ? '#181c2b' : '#f1f5fb'
  const meColor = '#7c3aed'

  return (
    <motion.div
      initial={{ opacity: 0, y: 32, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-default)',
        borderRadius: 20,
        padding: '18px 16px',
        width: '100%',
        maxWidth: 320,
        boxShadow: 'var(--shadow-lg)',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      {/* Chat header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid var(--border-subtle)' }}>
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#8b5cf6,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff' }}>H</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Harsha</div>
          <div style={{ fontSize: 11, color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-success)', display: 'inline-block' }} />
            Online
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Incoming */}
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <div style={{ background: bubbleBg, borderRadius: '14px 14px 14px 4px', padding: '8px 12px', maxWidth: '75%' }}>
            <p style={{ fontSize: 13, color: 'var(--text-primary)', margin: 0 }}>Hey, thanks for helping with the project 🔥</p>
            <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: '3px 0 0', textAlign: 'right' }}>2:30 PM</p>
          </div>
        </div>

        {/* Gift card */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <div
            style={{
              background: meColor,
              borderRadius: '14px 14px 4px 14px',
              padding: '10px 12px',
              maxWidth: '80%',
              boxShadow: 'var(--shadow-primary)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <span style={{ fontSize: 16 }}>🎁</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.05em' }}>GIFT SENT</span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#fff', fontFamily: "'Space Grotesk', sans-serif", lineHeight: 1 }}>0.1 <span style={{ fontSize: 14 }}>MON</span></div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 3 }}>"Thanks bro!"</div>
            <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={11} color="#4ade80" />
              <span style={{ fontSize: 10, color: '#4ade80', fontWeight: 600 }}>Confirmed on Monad</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function SplitMockupCard() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.65, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-default)',
        borderRadius: 16,
        padding: '14px 14px',
        width: 180,
        boxShadow: 'var(--shadow-md)',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
        <span style={{ fontSize: 16 }}>🍕</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>Split Bill</span>
      </div>
      <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-primary)', fontFamily: "'Space Grotesk', sans-serif", marginBottom: 2 }}>20 MON</div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>4 people · 5 MON each</div>
      {[
        { name: 'You', paid: true },
        { name: 'Harsha', paid: true },
        { name: 'Trisha', paid: false },
        { name: 'Rahul', paid: false },
      ].map((p) => (
        <div key={p.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>{p.name}</span>
          <span style={{ fontSize: 10, fontWeight: 700, color: p.paid ? 'var(--color-success)' : 'var(--text-muted)' }}>
            {p.paid ? '✓ Paid' : '⏳'}
          </span>
        </div>
      ))}
      <div style={{ fontSize: 10, marginTop: 8, textAlign: 'center', color: 'var(--text-muted)' }}>2 / 4 paid</div>
    </motion.div>
  )
}

/* ─────────────────────────────────────────
   HERO SECTION
───────────────────────────────────────── */

function Hero() {
  const shouldReduce = useReducedMotion()

  return (
    <section
      id="product"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        paddingTop: 80,
        paddingBottom: 80,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle background glow */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 600,
          height: 400,
          background: 'radial-gradient(ellipse, rgba(124,58,237,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px',
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 48,
          alignItems: 'center',
        }}
      >
        {/* Text */}
        <div>
          {/* Monad badge */}
          <motion.div
            initial={shouldReduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20 }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 12px',
                borderRadius: 100,
                fontSize: 12,
                fontWeight: 700,
                background: 'var(--color-primary-subtle)',
                color: 'var(--color-primary)',
                border: '1px solid var(--color-primary-border)',
                letterSpacing: '0.04em',
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-primary)', display: 'inline-block', animation: 'pulse 2s infinite' }} />
              Built on Monad · Testnet
            </span>
          </motion.div>

          <motion.h1
            initial={shouldReduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 'clamp(36px, 5vw, 62px)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
              color: 'var(--text-primary)',
              marginBottom: 20,
            }}
          >
            Money moves like<br />
            <span style={{ color: 'var(--color-primary)' }}>a message.</span>
          </motion.h1>

          <motion.p
            initial={shouldReduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontSize: 'clamp(15px, 2vw, 18px)',
              color: 'var(--text-secondary)',
              lineHeight: 1.7,
              maxWidth: 480,
              marginBottom: 36,
            }}
          >
            FlowPay brings social payments to Monad — send MON, split bills, gift friends, tip creators, and pay by QR without leaving the conversation.
          </motion.p>

          <motion.div
            initial={shouldReduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.44 }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}
          >
            <button
              id="hero-launch-btn"
              onClick={() => navigate('/app')}
              style={{
                padding: '13px 28px',
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 700,
                background: 'var(--color-primary)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transition: 'all 180ms ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--color-primary-hover)'
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 12px 30px -6px rgba(124,58,237,0.5)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--color-primary)'
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'var(--shadow-primary)'
              }}
            >
              Launch FlowPay <Zap size={15} fill="#fff" />
            </button>

            <button
              id="hero-explore-btn"
              onClick={() => {
                const el = document.querySelector('#how-it-works')
                if (el) el.scrollIntoView({ behavior: 'smooth' })
              }}
              style={{
                padding: '13px 24px',
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 700,
                background: 'transparent',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-strong)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transition: 'all 180ms ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-primary)'
                e.currentTarget.style.color = 'var(--color-primary)'
                e.currentTarget.style.background = 'var(--color-primary-subtle)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-strong)'
                e.currentTarget.style.color = 'var(--text-secondary)'
                e.currentTarget.style.background = 'transparent'
              }}
            >
              Explore How It Works <ChevronRight size={15} />
            </button>
          </motion.div>

          {/* Trust micro-indicators */}
          <motion.div
            initial={shouldReduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.65 }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 28 }}
          >
            {['Non-custodial', 'MetaMask signing', 'On-chain settlement'].map((t) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <CheckCircle2 size={13} color="var(--color-success)" />
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{t}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Visuals */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
            position: 'relative',
          }}
        >
          <ChatMockupCard />
          <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', maxWidth: 320, marginTop: -8 }}>
            <SplitMockupCard />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────
   VALUE PROPOSITION
───────────────────────────────────────── */

const valueCards = [
  {
    icon: MessageSquare,
    title: 'Pay in conversation',
    desc: 'Send MON without leaving the chat. Payment bubbles appear right inside the conversation.',
    color: '#7c3aed',
  },
  {
    icon: QrCode,
    title: 'Scan and pay',
    desc: 'Scan a FlowPay QR, confirm in your wallet, and pay in seconds.',
    color: '#6366f1',
  },
  {
    icon: Gift,
    title: 'Social gestures',
    desc: 'Gift friends, tip contributors, and reward people naturally — directly through chat.',
    color: '#ec4899',
  },
  {
    icon: Users,
    title: 'Split together',
    desc: 'Turn shared expenses into simple social payment requests — dinner, trips, subscriptions.',
    color: '#10b981',
  },
]

function ValueProposition() {
  return (
    <section id="features" style={{ padding: '100px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <SectionReveal>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 'clamp(28px, 4vw, 42px)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
                marginBottom: 14,
              }}
            >
              Payments, without the payment friction.
            </h2>
            <p style={{ fontSize: 17, color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}>
              Everything you need to move money socially on Monad.
            </p>
          </div>
        </SectionReveal>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          variants={stagger}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 20,
          }}
        >
          {valueCards.map((card) => {
            const Icon = card.icon
            return (
              <motion.div
                key={card.title}
                variants={scaleIn}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-default)',
                  borderRadius: 18,
                  padding: '28px 24px',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'all 220ms ease',
                  cursor: 'default',
                }}
                whileHover={{ y: -4, boxShadow: 'var(--shadow-md)' }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: `${card.color}18`,
                    border: `1px solid ${card.color}30`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16,
                  }}
                >
                  <Icon size={20} color={card.color} />
                </div>
                <h3
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 16,
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    marginBottom: 8,
                  }}
                >
                  {card.title}
                </h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65, margin: 0 }}>
                  {card.desc}
                </p>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────
   HOW IT WORKS
───────────────────────────────────────── */

const steps = [
  {
    num: '01',
    title: 'Find someone',
    desc: 'Search a FlowPay user by username or scan their personal QR code.',
    icon: QrCode,
  },
  {
    num: '02',
    title: 'Choose a gesture',
    desc: 'Send MON, gift a friend, tip a creator, or start a split bill.',
    icon: Gift,
  },
  {
    num: '03',
    title: 'Confirm in your wallet',
    desc: 'MetaMask signs the native MON transaction — no wrapping, no bridges.',
    icon: Wallet,
  },
  {
    num: '04',
    title: 'Settled on Monad',
    desc: 'Your payment is confirmed on-chain and appears in the conversation.',
    icon: CheckCircle2,
  },
]

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      style={{
        padding: '100px 0',
        background: 'var(--bg-surface-subtle)',
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <SectionReveal>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 'clamp(28px, 4vw, 42px)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
                marginBottom: 12,
              }}
            >
              One flow. Every payment.
            </h2>
            <p style={{ fontSize: 17, color: 'var(--text-secondary)' }}>
              From hello to settled — in four simple steps.
            </p>
          </div>
        </SectionReveal>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          variants={stagger}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 0,
            position: 'relative',
          }}
        >
          {steps.map((step, i) => {
            const Icon = step.icon
            return (
              <motion.div
                key={step.num}
                variants={fadeUp}
                style={{
                  padding: '32px 24px',
                  position: 'relative',
                  textAlign: 'center',
                }}
              >
                {/* Connector line */}
                {i < steps.length - 1 && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: 52,
                      right: 0,
                      width: '50%',
                      height: 1,
                      background: 'linear-gradient(90deg, var(--color-primary-border), transparent)',
                      display: 'none',
                    }}
                    className="hidden md:block"
                  />
                )}

                {/* Step circle */}
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    background: 'var(--color-primary-subtle)',
                    border: '2px solid var(--color-primary-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                    position: 'relative',
                  }}
                >
                  <Icon size={22} color="var(--color-primary)" />
                  <div
                    style={{
                      position: 'absolute',
                      top: -10,
                      right: -10,
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      fontWeight: 800,
                      color: '#fff',
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                  >
                    {step.num.replace('0', '')}
                  </div>
                </div>

                <div
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--color-primary)',
                    letterSpacing: '0.08em',
                    marginBottom: 6,
                  }}
                >
                  {step.num}
                </div>
                <h3
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 16,
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    marginBottom: 8,
                  }}
                >
                  {step.title}
                </h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65, margin: 0 }}>
                  {step.desc}
                </p>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────
   CHAT-FIRST SHOWCASE
───────────────────────────────────────── */

function ChatShowcase() {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const bubbleBg = isDark ? '#181c2b' : '#f1f5fb'

  return (
    <section style={{ padding: '100px 0' }}>
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 56,
          alignItems: 'center',
        }}
      >
        {/* Text */}
        <SectionReveal>
          <div>
            <h2
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 'clamp(26px, 3.5vw, 40px)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
                marginBottom: 16,
                lineHeight: 1.15,
              }}
            >
              Payments belong in the conversation.
            </h2>
            <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 28 }}>
              FlowPay turns every chat into a payment-ready channel. No context switching, no external apps — just people and money moving together.
            </p>
            <button
              id="chat-showcase-launch-btn"
              onClick={() => navigate('/app')}
              style={{
                padding: '11px 22px',
                borderRadius: 11,
                fontSize: 14,
                fontWeight: 700,
                background: 'var(--color-primary)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-primary)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                transition: 'all 180ms',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--color-primary-hover)'
                e.currentTarget.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--color-primary)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              Try FlowPay <ArrowRight size={14} />
            </button>
          </div>
        </SectionReveal>

        {/* Full chat mockup */}
        <SectionReveal delay={0.1}>
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-default)',
              borderRadius: 24,
              overflow: 'hidden',
              boxShadow: 'var(--shadow-lg)',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            {/* Chat header */}
            <div
              style={{
                padding: '14px 18px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'var(--bg-surface-elevated)',
              }}
            >
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#8b5cf6,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff' }}>H</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Harsha</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>@harsha · Monad Testnet</div>
              </div>
            </div>

            {/* Messages */}
            <div style={{ padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Incoming */}
              <div style={{ display: 'flex', justifyContent: 'flex-start', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#8b5cf6,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0, marginTop: 2 }}>H</div>
                <div style={{ background: bubbleBg, borderRadius: '14px 14px 14px 4px', padding: '8px 12px', maxWidth: '72%' }}>
                  <p style={{ fontSize: 13, color: 'var(--text-primary)', margin: 0 }}>Can you send me your part for dinner?</p>
                  <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: '3px 0 0', textAlign: 'right' }}>7:45 PM</p>
                </div>
              </div>

              {/* Outgoing text */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ background: '#7c3aed', borderRadius: '14px 14px 4px 14px', padding: '8px 12px' }}>
                  <p style={{ fontSize: 13, color: '#fff', margin: 0 }}>Sure! Sending now.</p>
                  <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', margin: '3px 0 0', textAlign: 'right' }}>7:45 PM</p>
                </div>
              </div>

              {/* Split card */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div
                  style={{
                    background: '#7c3aed',
                    borderRadius: '14px 14px 4px 14px',
                    padding: '12px 14px',
                    maxWidth: '85%',
                    boxShadow: 'var(--shadow-primary)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <span style={{ fontSize: 16 }}>🍕</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.05em' }}>SPLIT BILL</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 6 }}>Hackathon Dinner</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#fff', fontFamily: "'Space Grotesk',sans-serif", lineHeight: 1 }}>20 <span style={{ fontSize: 13 }}>MON</span></div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', marginBottom: 10, marginTop: 2 }}>4 people · 5 MON each</div>
                  {[
                    { name: 'You', status: '5 MON ✓', color: '#4ade80' },
                    { name: 'Harsha', status: '5 MON ⏳', color: 'rgba(255,255,255,0.5)' },
                    { name: 'Trisha', status: '5 MON ⏳', color: 'rgba(255,255,255,0.5)' },
                    { name: 'Rahul', status: '5 MON ⏳', color: 'rgba(255,255,255,0.5)' },
                  ].map((p) => (
                    <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)' }}>{p.name}</span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: p.color }}>{p.status}</span>
                    </div>
                  ))}
                  <button
                    aria-label="Pay my share (demo)"
                    style={{
                      marginTop: 10,
                      width: '100%',
                      padding: '7px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      background: 'rgba(255,255,255,0.15)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.3)',
                      cursor: 'pointer',
                    }}
                    onClick={() => navigate('/app')}
                  >
                    Pay My 5 MON →
                  </button>
                </div>
              </div>

              {/* Gift outgoing */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div
                  style={{
                    background: '#7c3aed',
                    borderRadius: '14px 14px 4px 14px',
                    padding: '10px 14px',
                    maxWidth: '80%',
                    boxShadow: 'var(--shadow-primary)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <span style={{ fontSize: 16 }}>🎁</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.05em' }}>GIFT SENT</span>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: '#fff', fontFamily: "'Space Grotesk',sans-serif", lineHeight: 1, marginBottom: 4 }}>0.1 <span style={{ fontSize: 13 }}>MON</span></div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>"Thanks for helping me ship this! 🚀"</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle2 size={11} color="#4ade80" />
                    <span style={{ fontSize: 10, color: '#4ade80', fontWeight: 600 }}>Confirmed on Monad</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────
   QR PAYMENT SECTION
───────────────────────────────────────── */

const qrSteps = [
  { icon: QrCode, label: 'Scan QR' },
  { icon: Users, label: 'Recipient identified' },
  { icon: Wallet, label: 'Enter MON amount' },
  { icon: Zap, label: 'MetaMask signs' },
  { icon: CheckCircle2, label: 'Confirmed on Monad' },
]

function QRSection() {
  return (
    <section
      style={{
        padding: '100px 0',
        background: 'var(--bg-surface-subtle)',
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <SectionReveal>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 'clamp(28px, 4vw, 42px)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
                marginBottom: 14,
              }}
            >
              Scan. Confirm. Done.
            </h2>
            <p
              style={{
                fontSize: 16,
                color: 'var(--text-secondary)',
                maxWidth: 560,
                margin: '0 auto',
                lineHeight: 1.65,
              }}
            >
              Your QR identifies your FlowPay profile and connected wallet. Payment is only sent after you review the recipient and approve the transaction.
            </p>
          </div>
        </SectionReveal>

        <SectionReveal delay={0.1}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0,
              maxWidth: 800,
              margin: '0 auto',
            }}
          >
            {qrSteps.map((step, i) => {
              const Icon = step.icon
              return (
                <React.Fragment key={step.label}>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 10,
                      padding: '16px 12px',
                    }}
                  >
                    <motion.div
                      whileHover={{ scale: 1.06 }}
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: '50%',
                        background: 'var(--color-primary-subtle)',
                        border: '2px solid var(--color-primary-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={20} color="var(--color-primary)" />
                    </motion.div>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'var(--text-secondary)',
                        textAlign: 'center',
                        maxWidth: 80,
                        lineHeight: 1.3,
                      }}
                    >
                      {step.label}
                    </span>
                  </div>
                  {i < qrSteps.length - 1 && (
                    <div
                      aria-hidden="true"
                      style={{
                        flex: 1,
                        height: 1,
                        minWidth: 20,
                        background: 'linear-gradient(90deg, var(--color-primary-border), var(--color-primary-border))',
                        marginBottom: 28,
                        maxWidth: 40,
                      }}
                    />
                  )}
                </React.Fragment>
              )
            })}
          </div>
        </SectionReveal>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────
   WEB3 / MONAD SECTION
───────────────────────────────────────── */

function Web3Section() {
  const indicators = [
    { label: 'Real wallet signatures', icon: Lock },
    { label: 'Real blockchain transactions', icon: Zap },
    { label: 'Real transaction receipts', icon: CheckCircle2 },
    { label: 'Monad Explorer verification', icon: ExternalLink },
  ]

  const techs = [
    { label: 'Monad', sub: 'L1 Blockchain' },
    { label: 'Native MON', sub: 'Settlement token' },
    { label: 'MetaMask', sub: 'Wallet signing' },
  ]

  return (
    <section style={{ padding: '100px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 56,
            alignItems: 'center',
          }}
        >
          <SectionReveal>
            <div>
              <h2
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 'clamp(26px, 3.5vw, 40px)',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: 'var(--text-primary)',
                  marginBottom: 16,
                  lineHeight: 1.15,
                }}
              >
                Web3 underneath.<br />Simple on top.
              </h2>
              <p
                style={{
                  fontSize: 16,
                  color: 'var(--text-secondary)',
                  lineHeight: 1.7,
                  marginBottom: 28,
                }}
              >
                FlowPay uses native MON on Monad for settlement while keeping the payment experience familiar. No bridges, no wrapped tokens, no complexity.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {indicators.map((ind) => {
                  const Icon = ind.icon
                  return (
                    <div key={ind.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          background: 'var(--color-primary-subtle)',
                          border: '1px solid var(--color-primary-border)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={13} color="var(--color-primary)" />
                      </div>
                      <span style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500 }}>{ind.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </SectionReveal>

          <SectionReveal delay={0.1}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {techs.map((tech) => (
                <div
                  key={tech.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '20px 22px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 16,
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontSize: 16,
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        marginBottom: 2,
                      }}
                    >
                      {tech.label}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tech.sub}</div>
                  </div>
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: 'var(--color-success)',
                      boxShadow: '0 0 8px var(--color-success)',
                    }}
                  />
                </div>
              ))}
            </div>
          </SectionReveal>
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────
   TRUST SECTION
───────────────────────────────────────── */

const trustItems = [
  {
    icon: Lock,
    title: 'Non-custodial',
    desc: 'FlowPay never holds your private keys. Your wallet, your keys, your funds.',
    color: '#7c3aed',
  },
  {
    icon: Shield,
    title: 'User-approved',
    desc: 'Every transaction requires your explicit wallet approval. Nothing moves without you.',
    color: '#6366f1',
  },
  {
    icon: CheckCircle2,
    title: 'On-chain',
    desc: 'Payments settle on Monad and can be independently verified on Monad Explorer.',
    color: '#10b981',
  },
]

function TrustSection() {
  return (
    <section
      style={{
        padding: '100px 0',
        background: 'var(--bg-surface-subtle)',
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <SectionReveal>
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <h2
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 'clamp(28px, 4vw, 42px)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
                marginBottom: 12,
              }}
            >
              Your wallet stays yours.
            </h2>
            <p style={{ fontSize: 17, color: 'var(--text-secondary)' }}>
              Simple commitments. No fine print.
            </p>
          </div>
        </SectionReveal>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          variants={stagger}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 20,
          }}
        >
          {trustItems.map((item) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.title}
                variants={scaleIn}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-default)',
                  borderRadius: 18,
                  padding: '28px 24px',
                  boxShadow: 'var(--shadow-sm)',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: `${item.color}15`,
                    border: `2px solid ${item.color}25`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                  }}
                >
                  <Icon size={22} color={item.color} />
                </div>
                <h3
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 17,
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    marginBottom: 8,
                  }}
                >
                  {item.title}
                </h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65, margin: 0 }}>
                  {item.desc}
                </p>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────
   FEATURE SUMMARY
───────────────────────────────────────── */

const featureList = [
  { emoji: '💸', label: 'Send MON' },
  { emoji: '🎁', label: 'Gift MON' },
  { emoji: '❤️', label: 'Tip creators' },
  { emoji: '🍕', label: 'Split bills' },
  { emoji: '📱', label: 'Scan QR' },
  { emoji: '💬', label: 'Chat in real time' },
  { emoji: '🔍', label: 'Search users' },
  { emoji: '📋', label: 'Transaction history' },
]

function FeatureSummary() {
  return (
    <section id="features-list" style={{ padding: '80px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
        <SectionReveal>
          <h2
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 'clamp(24px, 3.5vw, 36px)',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
              marginBottom: 36,
            }}
          >
            Everything you need. Nothing you don't.
          </h2>
        </SectionReveal>
        <SectionReveal delay={0.05}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'center',
            }}
          >
            {featureList.map((f) => (
              <motion.div
                key={f.label}
                whileHover={{ scale: 1.04 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '9px 18px',
                  borderRadius: 100,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-default)',
                  boxShadow: 'var(--shadow-sm)',
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  cursor: 'default',
                }}
              >
                <span>{f.emoji}</span>
                {f.label}
              </motion.div>
            ))}
          </div>
        </SectionReveal>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────
   FINAL CTA
───────────────────────────────────────── */

function FinalCTA() {
  return (
    <section style={{ padding: '100px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <SectionReveal>
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--color-primary-border)',
              borderRadius: 28,
              padding: 'clamp(40px, 6vw, 80px) clamp(24px, 5vw, 80px)',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            {/* BG glow */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '60%',
                height: '50%',
                background: 'radial-gradient(ellipse, rgba(124,58,237,0.1) 0%, transparent 70%)',
                pointerEvents: 'none',
              }}
            />

            <div style={{ position: 'relative' }}>
              <div style={{ marginBottom: 20 }}>
                <Sparkles size={32} color="var(--color-primary)" style={{ margin: '0 auto' }} />
              </div>
              <h2
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 'clamp(28px, 4vw, 48px)',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: 'var(--text-primary)',
                  marginBottom: 16,
                  lineHeight: 1.15,
                }}
              >
                Ready to make money feel social?
              </h2>
              <p
                style={{
                  fontSize: 17,
                  color: 'var(--text-secondary)',
                  maxWidth: 480,
                  margin: '0 auto 36px',
                  lineHeight: 1.65,
                }}
              >
                Connect your wallet and start sending MON like a message.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
                <button
                  id="cta-launch-btn"
                  onClick={() => navigate('/app')}
                  style={{
                    padding: '14px 32px',
                    borderRadius: 14,
                    fontSize: 16,
                    fontWeight: 700,
                    background: 'var(--color-primary)',
                    color: '#fff',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    transition: 'all 180ms',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--color-primary-hover)'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 14px 32px -6px rgba(124,58,237,0.5)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--color-primary)'
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'var(--shadow-primary)'
                  }}
                >
                  Launch FlowPay <Zap size={16} fill="#fff" />
                </button>

                <button
                  id="cta-qr-btn"
                  onClick={() => navigate('/app')}
                  style={{
                    padding: '14px 28px',
                    borderRadius: 14,
                    fontSize: 16,
                    fontWeight: 700,
                    background: 'transparent',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-strong)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    transition: 'all 180ms',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-primary)'
                    e.currentTarget.style.color = 'var(--color-primary)'
                    e.currentTarget.style.background = 'var(--color-primary-subtle)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-strong)'
                    e.currentTarget.style.color = 'var(--text-secondary)'
                    e.currentTarget.style.background = 'transparent'
                  }}
                >
                  <QrCode size={16} /> Scan a QR
                </button>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────
   FOOTER
───────────────────────────────────────── */

function Footer() {
  const footerLinks = [
    { label: 'Product', href: '#product' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Features', href: '#features' },
    { label: 'Launch App', href: null, onClick: () => navigate('/app') },
  ]
  const web3Links = [
    { label: 'Monad', href: 'https://monad.xyz', external: true },
    { label: 'Monad Explorer', href: 'https://testnet.monadexplorer.com', external: true },
  ]

  const handleAnchor = (e, href) => {
    e.preventDefault()
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-default)',
        padding: '48px 0 32px',
        background: 'var(--bg-surface)',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 40,
            marginBottom: 40,
          }}
        >
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Zap size={16} color="#fff" fill="#fff" />
              </div>
              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18, color: 'var(--text-primary)' }}>
                FlowPay
              </span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: 220, margin: 0 }}>
              Money moves like a message.
            </p>
            <div style={{ marginTop: 14 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '3px 9px',
                  borderRadius: 100,
                  background: 'var(--color-primary-subtle)',
                  color: 'var(--color-primary)',
                  border: '1px solid var(--color-primary-border)',
                }}
              >
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--color-primary)', display: 'inline-block' }} />
                Monad Testnet
              </span>
            </div>
          </div>

          {/* Product links */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: 16, textTransform: 'uppercase' }}>Product</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {footerLinks.map((l) => (
                <a
                  key={l.label}
                  href={l.href || '#'}
                  onClick={(e) => {
                    if (l.onClick) { e.preventDefault(); l.onClick() }
                    else if (l.href?.startsWith('#')) handleAnchor(e, l.href)
                  }}
                  style={{ fontSize: 14, color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'color 150ms' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--color-primary)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)' }}
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>

          {/* Web3 links */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: 16, textTransform: 'uppercase' }}>Web3</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {web3Links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: 14, color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 5, transition: 'color 150ms' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--color-primary)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)' }}
                >
                  {l.label}
                  {l.external && <ExternalLink size={11} />}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            paddingTop: 24,
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
            © 2025 FlowPay · Built on Monad Testnet
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
            Social payments powered by Monad
          </p>
        </div>
      </div>
    </footer>
  )
}

/* ─────────────────────────────────────────
   PAGE ASSEMBLY
───────────────────────────────────────── */

export default function LandingPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-app)',
        color: 'var(--text-primary)',
      }}
    >
      <Navbar />
      <Hero />
      <ValueProposition />
      <HowItWorks />
      <ChatShowcase />
      <QRSection />
      <Web3Section />
      <TrustSection />
      <FeatureSummary />
      <FinalCTA />
      <Footer />
    </div>
  )
}
