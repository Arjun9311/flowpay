# FlowPayRegistry — Smart Contract Deployment & Verification Guide

> **Official Monad Testnet Deployment Guide for FlowPay**

This document provides step-by-step instructions to compile, test, deploy, and verify the `FlowPayRegistry` smart contract on **Monad Testnet** (`Chain ID: 10143`).

---

## 📋 Architecture Overview

```
Native MON Settlement (Non-Custodial):
User Wallet (MetaMask) ───────────────► Recipient Wallet
                          (Direct Peer-to-Peer Native Transfer)

On-Chain Metadata Registry (Auditability):
User Wallet / FlowPay ───────────────► FlowPayRegistry.sol
                                        (Records: gesture type, amount, memo, timestamp)
```

- **Non-Custodial**: `FlowPayRegistry.sol` does NOT hold, pool, or custody user funds.
- **Settlement Integrity**: Real payments settle via native MON transfers on Monad.
- **Registry Purpose**: Indexes payment receipts, gesture categories (`send`, `gift`, `tip`, `split`, `qr`), client notes, and block timestamps for decentralized explorer inspection.

---

## ⚠️ Critical Security Warnings

> [!CAUTION]
> **NEVER** commit your `DEPLOYER_PRIVATE_KEY` or 12-word seed phrase to GitHub or any public repository.
>
> - Keep `.env` listed in `.gitignore` at all times.
> - Use a dedicated burner or developer wallet with testnet-only assets.
> - Never use a production wallet holding real Mainnet funds.

---

## 🧰 Prerequisites

1. **Node.js**: v18+ or v20+
2. **MetaMask Wallet**: Configured with Monad Testnet:
   - **Network Name**: Monad Testnet
   - **RPC URL**: `https://testnet-rpc.monad.xyz`
   - **Chain ID**: `10143` (`0x279f`)
   - **Currency Symbol**: `MON`
   - **Block Explorer**: `https://testnet.monadexplorer.com`
3. **Testnet MON**: Obtained from the official Monad faucet for deployment gas fees.

---

## 🚀 Method 1: Automated Hardhat Deployment (Recommended)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Configure Environment Variables

Create your local `.env` file from the template:

```bash
cp .env.example .env
```

Add your deployment credentials to `.env`:

```env
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
DEPLOYER_PRIVATE_KEY=your_private_key_without_0x_prefix_or_with_0x
VITE_MONAD_CHAIN_ID=10143
VITE_MONAD_RPC_URL=https://testnet-rpc.monad.xyz
VITE_MONAD_EXPLORER_URL=https://testnet.monadexplorer.com
```

### Step 3: Compile Smart Contracts

```bash
npm run compile
# Or: npx hardhat compile --config hardhat.config.cjs
```

### Step 4: Run Unit Tests

Execute the 17-point test suite to ensure all security checks, validation rules, and event emissions pass:

```bash
npm test
# Or: npx hardhat test --config hardhat.config.cjs
```

Expected output:
```
  FlowPayRegistry
    Initial State
      √ should initialize with paymentCount of 0
    Recording Payments
      √ 1. should create a payment record successfully
      √ 2. should increment paymentCount upon recording
      √ 3. should store msg.sender as the sender
      √ 4. should store recipient correctly
      √ 5. should store amount correctly
      √ 6. should store payment type correctly (send, gift, tip, split, qr)
      √ 7. should store reference / memo string correctly
      √ 8. should set timestamp correctly to current block timestamp
      √ 9. should emit PaymentRecorded event with indexed topics and args
      √ 10. should reject zero address recipient with InvalidRecipient error
      √ 11. should reject zero amount with InvalidAmount error
      √ 12. should reject empty payment type with EmptyPaymentType error
    Validation & Edge Cases
      √ should reject payment types longer than 32 bytes
      √ should reject reference strings longer than 256 bytes
      √ should revert when querying non-existent payment ID
      √ should correctly return latest payments batch via getLatestPayments

  17 passing
```

### Step 5: Deploy to Monad Testnet

```bash
npm run deploy:monad
```

Expected terminal output:
```
==================================================
  FLOWPAY REGISTRY DEPLOYED SUCCESSFULLY
==================================================

Network:        Monad Testnet
Chain ID:       10143
Contract:       0x<DEPLOYED_CONTRACT_ADDRESS>
Transaction:    0x<DEPLOYMENT_TX_HASH>
Deployer:       0x<YOUR_DEPLOYER_ADDRESS>
Explorer Link:  https://testnet.monadexplorer.com/address/0x<DEPLOYED_CONTRACT_ADDRESS>

📄 Deployment artifact saved to: deployments/monadTestnet.json
==================================================
```

### Step 6: Update Environment & Frontend

1. Copy the deployed contract address.
2. In `.env`, set:
   ```env
   VITE_FLOWPAY_REGISTRY_ADDRESS=0x<DEPLOYED_CONTRACT_ADDRESS>
   ```
3. Update `README.md` with the live deployed contract address and explorer link.
4. For Vercel production deployment, add `VITE_FLOWPAY_REGISTRY_ADDRESS` to your Vercel Project Settings → Environment Variables.

---

## 🌐 Method 2: Manual Remix Deployment

If you prefer deploying via a graphical browser interface:

1. Open [Remix IDE](https://remix.ethereum.org).
2. Create a new file in the `contracts/` directory named `FlowPayRegistry.sol`.
3. Copy the complete source code from `contracts/FlowPayRegistry.sol`.
4. Go to **Solidity Compiler** tab:
   - **Compiler Version**: `0.8.24`
   - **Language**: Solidity
   - **EVM Version**: `cancun`
   - **Enable Optimization**: Checked (`200` runs)
   - Click **Compile FlowPayRegistry.sol**.
5. Go to **Deploy & Run Transactions** tab:
   - **ENVIRONMENT**: Select `Injected Provider - MetaMask`.
   - Ensure MetaMask is connected to **Monad Testnet** (`Chain ID: 10143`).
   - **CONTRACT**: Select `FlowPayRegistry - contracts/FlowPayRegistry.sol`.
   - Click **Deploy** (no constructor arguments required).
6. Confirm the deployment transaction in MetaMask.
7. Copy the deployed contract address from Remix's **Deployed Contracts** pane.

---

## 🔍 Contract Source Verification on MonadExplorer

To verify the contract source code on [MonadExplorer](https://testnet.monadexplorer.com):

1. Navigate to `https://testnet.monadexplorer.com/address/<YOUR_CONTRACT_ADDRESS>`.
2. Click the **Contract** tab and select **Verify and Publish**.
3. Fill in the verification parameters:
   - **Verification Method**: Solidity (Single File or Standard JSON Input)
   - **Compiler Version**: `v0.8.24+commit.e11b9ed9` (or `0.8.24`)
   - **Open Source License Type**: MIT License (MIT)
   - **Optimization**: `Yes` with `200` runs
   - **EVM Version**: `cancun`
   - **Constructor Arguments**: Leave blank (no constructor arguments)
4. Paste the flattened/single source code from `contracts/FlowPayRegistry.sol`.
5. Submit for verification.
6. The contract tab will display a green checkmark indicating successful verification.

---

## 📦 Deployment Parameters Reference

| Parameter | Value |
| :--- | :--- |
| **Contract Name** | `FlowPayRegistry` |
| **Compiler Version** | `0.8.24` |
| **EVM Target** | `cancun` |
| **Optimization** | Enabled (`200` runs) |
| **Constructor Args** | None |
| **Network** | Monad Testnet |
| **Chain ID** | `10143` (`0x279f`) |
| **Currency** | `MON` (18 Decimals) |
| **RPC URL** | `https://testnet-rpc.monad.xyz` |
| **Explorer** | `https://testnet.monadexplorer.com` |

---

## 📄 License

MIT © FlowPay Team — Built natively for the Monad Ecosystem.
