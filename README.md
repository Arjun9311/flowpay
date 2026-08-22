# FlowPay ⚡ Money Moves Like a Message

> **"FlowPay turns blockchain payments into social gestures."**

FlowPay is a high-throughput social payments application built natively for the **Monad Blockchain** (Monad Testnet). It reimagines peer-to-peer cryptocurrency transfers as seamless, conversational interactions—blending 60% premium fintech UX with 40% expressive social finance.

---

## 🚀 Key Features

* **💬 Social Conversations & Messaging**: Real-time chat powered by Supabase with read receipts and unread status.
* **🔍 Global Profile Search & Directory**: Search verified FlowPay usernames, bios, and onchain wallet addresses.
* **💸 Real Native MON Transfers**: Real-time peer-to-peer native token transfers directly on Monad Testnet (`Chain ID: 10143`).
* **🎁 Curated Social Gifts**: Send MON attached to curated celebratory gestures (`🎁 Thanks`, `🔥 Great Work`, `❤️ Thank You`, `🚀 Congratulations`).
* **❤️ Instant Creator Tips**: Quick tip presets (`1 MON`, `5 MON`, `10 MON`) and custom decimal inputs with personal notes.
* **🍕 Collaborative MON Split Bills**: In-conversation equal group expense splitting with deterministic decimal-safe share calculation ($\sum \text{shares} \equiv \text{total}$) and direct organizer settlement.
* **📱 FlowPay QR Scheme & Smart Scanner**: Standardized `flowpay://pay?address=0x...` URI generation, high-contrast canvas download, Web Share API, and live camera + gallery image scanning.
* **📊 Comprehensive Activity & Transaction Inspection**: Date-grouped history (`Today`, `Yesterday`, `This Week`, `Earlier`), real-time search, filter chips, and interactive Transaction Detail inspection with instant MonadExplorer links.
* **🌓 Dual Theme Architecture**: Curated dark and light modes with persistent user preferences.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | React 18, Vite |
| **Styling & Motion** | Tailwind CSS, Framer Motion, Lucide Icons |
| **Web3 Engine** | Wagmi v2, Viem v2, Injected MetaMask Provider |
| **Blockchain Network** | Monad Testnet (Chain ID `10143`, 10,000 TPS, 1-sec block time) |
| **Social Backend & DB** | Supabase (PostgreSQL, Row Level Security, Realtime Replication) |
| **QR Code Engine** | QRCode Canvas, html5-qrcode |
| **Hosting & Deployment** | Vercel (SPA Rewrites, HTTPS) |

---

## ⚡ Monad Network Configuration

| Parameter | Value |
| :--- | :--- |
| **Network Name** | Monad Testnet |
| **Chain ID** | `10143` (`0x279f`) |
| **Native Currency** | `MON` (18 Decimals) |
| **RPC Endpoint** | `https://testnet-rpc.monad.xyz` |
| **Block Explorer** | `https://testnet.monadexplorer.com` |

---

## 🏁 Judge Quick Start & Demo Walkthrough

1. **Access the Application**: Open the deployed public HTTPS URL or run locally with `npm run dev`.
2. **Connect Wallet**: Click `[Connect Wallet]` in the sidebar or top banner to link MetaMask on Monad Testnet (`10143`).
3. **Explore Profiles**:
   - Tap `[Search Users]` or open the `Chats` tab.
   - Select a verified FlowPay demo contact (e.g. `@harsha`, `@trisha`, `@rahul`).
4. **Perform a Social Payment**:
   - Tap **💸 Send**, **🎁 Gift**, **❤️ Tip**, or **🍕 Split**.
   - Input amount (e.g., `0.01 MON`) and personal message.
   - Confirm transaction in MetaMask.
5. **View Onchain Receipt**:
   - The verified payment card appears inside the conversation upon block confirmation.
   - Click `View transaction →` to inspect the live block receipt on [MonadExplorer](https://testnet.monadexplorer.com).
6. **Inspect Activity**:
   - Switch to the `Activity` tab to view date-grouped transactions, search by hash, and filter by payment type.

---

## 🔐 Security & Non-Custodial Architecture

- **Zero Custody**: FlowPay never stores or requests private keys, seed phrases, or wallet passwords.
- **Client-Side Signing**: All transactions are signed directly by the user's connected MetaMask wallet via Viem/Wagmi.
- **Double-Payment Protection**: Split bill settlements and transactions enforce deterministic status verification to prevent repeat submissions.

---

## 💻 Local Development

```bash
# Clone repository
git clone <repository-url>
cd social-gestures

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Run development server
npm run dev

# Build for production
npm run build
```

---

## 📄 License

MIT © FlowPay Team — Built for the Monad Ecosystem.
