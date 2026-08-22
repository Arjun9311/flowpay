import { useState, useCallback } from 'react'
import { parseEther } from 'viem'
import { useAccount, useSendTransaction, usePublicClient, useBalance, useSwitchChain } from 'wagmi'
import { MONAD_TESTNET_CHAIN_ID, MONAD_TESTNET_EXPLORER_URL } from '../config/monad'

/**
 * Real Web3 Payment Hook for Monad Testnet
 * Strictly enforces: No connected wallet = No payment.
 * State machine: idle -> awaiting_wallet -> submitted/pending -> confirmed | rejected | failed
 */
export function useSendMonPayment() {
  const { address, isConnected, chainId } = useAccount()
  const { sendTransactionAsync } = useSendTransaction()
  const publicClient = usePublicClient()
  const { switchChainAsync } = useSwitchChain()

  const { data: balanceData, refetch: refetchBalance } = useBalance({
    address: address,
    chainId: MONAD_TESTNET_CHAIN_ID,
  })

  // Payment states: 'idle' | 'awaiting_wallet' | 'submitted' | 'pending' | 'confirmed' | 'rejected' | 'failed'
  const [paymentStatus, setPaymentStatus] = useState('idle')
  const [txHash, setTxHash] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)

  const resetPayment = useCallback(() => {
    setPaymentStatus('idle')
    setTxHash(null)
    setErrorMessage(null)
  }, [])

  /**
   * Execute real onchain MON transfer on Monad Testnet
   */
  const executePayment = useCallback(async ({ recipientAddress, amount, metadata = {} }) => {
    resetPayment()

    // 1. Connection check
    if (!isConnected || !address) {
      setErrorMessage('Please connect your MetaMask wallet first.')
      setPaymentStatus('failed')
      return { success: false, error: 'Wallet not connected' }
    }

    // 2. Network check
    if (chainId !== MONAD_TESTNET_CHAIN_ID) {
      setErrorMessage('Wrong network. FlowPay requires Monad Testnet (Chain ID: 10143).')
      setPaymentStatus('failed')
      return { success: false, error: 'Wrong network' }
    }

    // 3. Recipient validation
    if (!recipientAddress || !recipientAddress.startsWith('0x') || recipientAddress.length !== 42) {
      setErrorMessage('Invalid recipient wallet address.')
      setPaymentStatus('failed')
      return { success: false, error: 'Invalid recipient address' }
    }

    // 4. Self-payment prevention
    if (address.toLowerCase() === recipientAddress.toLowerCase()) {
      setErrorMessage('You cannot send MON to yourself.')
      setPaymentStatus('failed')
      return { success: false, error: 'Self payment not allowed' }
    }

    // 5. Amount validation
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setErrorMessage('Please enter a valid MON transfer amount.')
      setPaymentStatus('failed')
      return { success: false, error: 'Invalid amount' }
    }

    // 6. Balance check
    let parsedValue
    try {
      parsedValue = parseEther(amount.toString())
    } catch (e) {
      setErrorMessage('Invalid amount format.')
      setPaymentStatus('failed')
      return { success: false, error: 'Amount parsing error' }
    }

    if (balanceData && balanceData.value < parsedValue) {
      setErrorMessage(`Insufficient MON balance. Available: ${balanceData.formatted} MON`)
      setPaymentStatus('failed')
      return { success: false, error: 'Insufficient balance' }
    }

    try {
      // 7. Awaiting wallet signature
      setPaymentStatus('awaiting_wallet')
      console.log('Initiating Monad payment:', {
        from: address,
        to: recipientAddress,
        amount: `${amount} MON`,
        chainId: MONAD_TESTNET_CHAIN_ID,
      })

      const hash = await sendTransactionAsync({
        to: recipientAddress,
        value: parsedValue,
        chainId: MONAD_TESTNET_CHAIN_ID,
      })

      console.log('Transaction submitted with hash:', hash)
      setTxHash(hash)
      setPaymentStatus('pending')

      // 8. Wait for actual Monad block confirmation receipt
      if (publicClient) {
        const receipt = await publicClient.waitForTransactionReceipt({
          hash,
          confirmations: 1,
        })

        console.log('Transaction receipt confirmed:', receipt)
        if (receipt.status === 'success') {
          setPaymentStatus('confirmed')
          refetchBalance()
          return {
            success: true,
            txHash: hash,
            receipt,
            sender: address,
            recipient: recipientAddress,
            amount,
            explorerUrl: `${MONAD_TESTNET_EXPLORER_URL}/tx/${hash}`,
          }
        } else {
          setPaymentStatus('failed')
          setErrorMessage('Transaction failed / reverted on Monad.')
          return { success: false, error: 'Transaction reverted' }
        }
      } else {
        // Fallback confirmation if publicClient receipt wait is not attached
        setPaymentStatus('confirmed')
        refetchBalance()
        return {
          success: true,
          txHash: hash,
          sender: address,
          recipient: recipientAddress,
          amount,
          explorerUrl: `${MONAD_TESTNET_EXPLORER_URL}/tx/${hash}`,
        }
      }
    } catch (err) {
      console.warn('Payment execution error:', err)
      const msg = err?.message || err?.shortMessage || ''

      if (
        msg.includes('User rejected') || 
        msg.includes('User denied') || 
        msg.includes('rejected') || 
        err?.code === 4001
      ) {
        setPaymentStatus('rejected')
        setErrorMessage('Transaction cancelled.')
        return { success: false, error: 'User rejected transaction', cancelled: true }
      } else if (msg.includes('insufficient funds')) {
        setPaymentStatus('failed')
        setErrorMessage('Insufficient MON funds for gas + transfer.')
        return { success: false, error: 'Insufficient funds' }
      } else {
        setPaymentStatus('failed')
        setErrorMessage(err?.shortMessage || 'Transaction failed. Please check MetaMask.')
        return { success: false, error: msg }
      }
    }
  }, [address, isConnected, chainId, balanceData, publicClient, sendTransactionAsync, refetchBalance, resetPayment])

  return {
    executePayment,
    paymentStatus,
    txHash,
    errorMessage,
    resetPayment,
    isWrongNetwork: isConnected && chainId !== MONAD_TESTNET_CHAIN_ID,
    isConnected,
    balance: balanceData ? Number(balanceData.formatted).toFixed(3) : '0.000',
  }
}

export default useSendMonPayment
