-- ==========================================================================
-- FlowPay Minimal Supabase Database Schema
-- Run this in the Supabase SQL Editor to initialize all tables & policies
-- ==========================================================================

-- 1. PROFILES (Directory of FlowPay Users by Username and Wallet Address)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  wallet_address TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for instant username / wallet search
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_wallet ON public.profiles(wallet_address);
CREATE INDEX IF NOT EXISTS idx_profiles_display_name ON public.profiles(display_name);

-- 2. CONVERSATIONS
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. CONVERSATION MEMBERS (Maps Profiles to Conversations)
CREATE TABLE IF NOT EXISTS public.conversation_members (
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (conversation_id, profile_id)
);

CREATE INDEX IF NOT EXISTS idx_members_profile ON public.conversation_members(profile_id);
CREATE INDEX IF NOT EXISTS idx_members_conversation ON public.conversation_members(conversation_id);

-- 4. MESSAGES (Social Messages, Payments, Gifts, Tips, Splits)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'payment', 'gift', 'tip', 'split')),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON public.messages(conversation_id, created_at ASC);

-- 5. CONVERSATION READS (Tracks Last Read Timestamp per User for Unread Badges)
CREATE TABLE IF NOT EXISTS public.conversation_reads (
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  last_read_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (conversation_id, profile_id)
);

-- 6. SPLIT BILLS (Group payments & bill splits on Monad)
CREATE TABLE IF NOT EXISTS public.split_bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
  creator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  creator_wallet TEXT NOT NULL,
  title TEXT NOT NULL,
  total_amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'MON' NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'complete', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. SPLIT PARTICIPANTS (Individual shares & onchain settlement records)
CREATE TABLE IF NOT EXISTS public.split_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  split_bill_id UUID NOT NULL REFERENCES public.split_bills(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  username TEXT NOT NULL,
  avatar_url TEXT,
  wallet_address TEXT NOT NULL,
  share_amount NUMERIC NOT NULL,
  paid_amount NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed')),
  tx_hash TEXT,
  paid_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_split_bill_participants ON public.split_participants(split_bill_id);

-- ==========================================================================
-- REALTIME ENABLEMENT
-- ==========================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_reads;
ALTER PUBLICATION supabase_realtime ADD TABLE public.split_bills;
ALTER PUBLICATION supabase_realtime ADD TABLE public.split_participants;

-- ==========================================================================
-- INITIAL HACKATHON DEMO PROFILES (Seed Data)
-- ==========================================================================
INSERT INTO public.profiles (id, username, display_name, avatar_url, bio, wallet_address)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'manikanta', 'Manikanta', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', 'Web3 Builder & Social Payments Enthusiast', '0x82A451C1580E8f74a0058b88820Bcf9c3C91F240'),
  ('a0000000-0000-0000-0000-000000000002', 'harsha', 'Harsha', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80', 'Web3 Developer building on Monad', '0x84E9c6B198A2fE650D757c9a4192b1a134a41A02'),
  ('a0000000-0000-0000-0000-000000000003', 'trisha', 'Trisha', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', 'Smart Contract Auditor & Researcher', '0x32F4259b1580E8f74a0058b88820Bcf9c3C49C14'),
  ('a0000000-0000-0000-0000-000000000004', 'rahul', 'Rahul', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', 'Frontend Dev & DeFi Explorer', '0x99B141A5C1580E8f74a0058b88820Bcf9c3C77E1'),
  ('a0000000-0000-0000-0000-000000000005', 'priya', 'Priya', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', 'Product Designer & Crypto Native', '0x16Ac81A5C1580E8f74a0058b88820Bcf9c3C38F9')
ON CONFLICT (username) DO NOTHING;
