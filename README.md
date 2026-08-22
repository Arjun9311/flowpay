# FlowPay ⚡ Money Moves Like a Message

> **"FlowPay turns blockchain payments into social gestures."**

FlowPay is a high-throughput social payments application built natively for the **Monad Blockchain** (Monad Testnet). It reimagines peer-to-peer cryptocurrency transfers as seamless, conversational interactions—blending 60% premium fintech UX with 40% expressive social finance.

---

## 🌐 Live Demo & Deployment

| Resource | Link / Value |
| :--- | :--- |
| **Live Demo Application** | `YOUR_VERCEL_URL` *(Configure upon Vercel deployment)* |
| **Blockchain Network** | Monad Testnet |
| **Chain ID** | `10143` (`0x279f`) |
| **Smart Contract** | `FlowPayRegistry` (`contracts/FlowPayRegistry.sol`) |
| **Contract Address** | `TBD_AFTER_DEPLOYMENT` *(Deploy via `npm run deploy:monad`)* |
| **Contract Explorer** | `TBD_AFTER_DEPLOYMENT` *(Inspectable on MonadExplorer)* |

---

## 📜 Smart Contract Purpose & Architecture

**FlowPay uses native MON transfers for settlement. `FlowPayRegistry` provides an on-chain registry for FlowPay payment metadata.**

```
Native MON Settlement (Non-Custodial):
User Wallet (MetaMask) ───────────────► Recipient Wallet
                          (Direct Peer-to-Peer Native Value Transfer)

On-Chain Metadata Registry (Auditability):
User Wallet / FlowPay ───────────────► FlowPayRegistry.sol
                                        (Records: gesture type, amount, memo, timestamp)
```

- **Non-Custodial Guarantee**: `FlowPayRegistry` does NOT custody, pool, or intermediate user funds. Native MON payment settlement remains strictly non-custodial and is executed directly by the user's connected wallet.
- **Auditability & Social Indexing**: The registry stores metadata about FlowPay payment activities (send, gift, tip, split, qr), memo notes, and timestamps for transparent verification on [MonadExplorer](https://testnet.monadexplorer.com).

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
| **Frontend Framework** | React 19, Vite |
| **Styling & Motion** | Tailwind CSS v4, Framer Motion, Lucide Icons |
| **Web3 Engine** | Wagmi v3, Viem v2, Injected MetaMask Provider |
| **Smart Contracts** | Solidity `^0.8.24` (Cancun EVM), Hardhat, Ethers.js v6 |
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
2. **Connect Wallet**: Click `[Connect Wallet]` in the navbar or sidebar to link MetaMask on Monad Testnet (`10143`).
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

## 💻 Local Development & Testing

```bash
# 1. Clone repository
git clone https://github.com/navaneeshvemulawada-sudo/PayFlow.git
cd PayFlow

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Compile smart contracts
npm run compile

# 5. Run smart contract unit tests (17 passing tests)
npm test

# 6. Run development server (Landing page at /, App at /#/app)
npm run dev

# 7. Build for production
npm run build
```

---

## 🚀 Smart Contract Deployment & Verification

For comprehensive deployment instructions (Hardhat automated deployment and Remix manual deployment), please see:

👉 [**docs/CONTRACT_DEPLOYMENT.md**](docs/CONTRACT_DEPLOYMENT.md)

### Quick Hardhat Deployment:
```bash
# 1. Add funded DEPLOYER_PRIVATE_KEY to .env
# 2. Deploy to Monad Testnet
npm run deploy:monad
```

---

## 🔐 Security & Non-Custodial Architecture

- **Zero Custody**: FlowPay never stores or requests private keys, seed phrases, or wallet passwords.
- **Client-Side Signing**: All transactions are signed directly by the user's connected MetaMask wallet via Viem/Wagmi.
- **Double-Payment Protection**: Split bill settlements and transactions enforce deterministic status verification to prevent repeat submissions.
- **Audited Contract Design**: `FlowPayRegistry.sol` enforces input validations, zero-address rejection, string bounds, and emits indexed topics for real-time indexing.

---

## 📄 License

MIT © FlowPay Team — Built for the Monad Ecosystem.
