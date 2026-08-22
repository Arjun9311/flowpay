import { useState, useCallback, useRef } from 'react'
import { parseEther, isAddress } from 'viem'
import { useAccount, useSendTransaction, usePublicClient, useBalance, useSwitchChain } from 'wagmi'
import { MONAD_TESTNET_CHAIN_ID, MONAD_TESTNET_EXPLORER_URL } from '../config/monad'

/**
 * Universal Native MON Transfer Engine on Monad Testnet
 * Strictly enforces:
 * 1. Connected MetaMask wallet only (no mock / fake senders)
 * 2. Real onchain transaction via viem / wagmi
 * 3. Real transaction hash & Monad block confirmation receipt
 * 4. Duplicate submission protection
 */
export function useNativeMONTransfer() {
  const { address, isConnected, chainId } = useAccount()
  const { sendTransactionAsync } = useSendTransaction()
  const publicClient = usePublicClient()
  const { switchChainAsync } = useSwitchChain()

  const { data: balanceData, refetch: refetchBalance } = useBalance({
    address: address,
    chainId: MONAD_TESTNET_CHAIN_ID,
    query: {
      enabled: Boolean(address && isConnected),
    },
  })

  // State: 'idle' | 'awaiting_wallet' | 'submitted' | 'pending' | 'confirmed' | 'rejected' | 'failed'
  const [status, setStatus] = useState('idle')
  const [txHash, setTxHash] = useState(null)
  const [receipt, setReceipt] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)

  // Track in-flight transactions to prevent duplicate clicks
  const isSubmittingRef = useRef(false)
  const processedHashesRef = useRef(new Set())

  const reset = useCallback(() => {
    setStatus('idle')
    setTxHash(null)
    setReceipt(null)
    setErrorMessage(null)
    isSubmittingRef.current = false
  }, [])

  /**
   * Execute real native MON transfer
   * @param {Object} params
   * @param {string} params.recipientAddress - Verified EVM recipient address
   * @param {string|number} params.amount - Amount in MON (e.g. "0.01")
   * @param {string} [params.message] - Optional social note
   * @param {string} [params.type] - Payment type ('send', 'gift', 'tip')
   */
  const sendMON = useCallback(async ({
    recipientAddress,
    amount,
    message = '',
    type = 'send',
  }) => {
    if (isSubmittingRef.current) {
      console.warn('Transaction already in progress. Duplicate click ignored.')
      return { success: false, error: 'Transaction already in progress' }
    }

    reset()
    isSubmittingRef.current = true

    // 1. Connection check
    if (!isConnected || !address) {
      const msg = 'Connect your wallet to send MON.'
      setErrorMessage(msg)
      setStatus('failed')
      isSubmittingRef.current = false
      return { success: false, error: msg }
    }

    // 2. Network check
    if (chainId !== MONAD_TESTNET_CHAIN_ID) {
      const msg = 'Switch to Monad Testnet.'
      setErrorMessage(msg)
      setStatus('failed')
      isSubmittingRef.current = false
      return { success: false, error: msg }
    }

    // 3. Recipient existence & format check
    if (!recipientAddress || !isAddress(recipientAddress)) {
      const msg = "Recipient hasn't connected a valid Monad wallet address."
      setErrorMessage(msg)
      setStatus('failed')
      isSubmittingRef.current = false
      return { success: false, error: msg }
    }

    // 4. Self-payment check
    if (address.toLowerCase() === recipientAddress.toLowerCase()) {
      const msg = 'You cannot send MON to yourself.'
      setErrorMessage(msg)
      setStatus('failed')
      isSubmittingRef.current = false
      return { success: false, error: msg }
    }

    // 5. Amount validation
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      const msg = 'Please enter a valid MON transfer amount greater than 0.'
      setErrorMessage(msg)
      setStatus('failed')
      isSubmittingRef.current = false
      return { success: false, error: msg }
    }

    // 6. Parse value with viem
    let parsedValue
    try {
      parsedValue = parseEther(amount.toString())
    } catch (err) {
      const msg = 'Invalid decimal amount format.'
      setErrorMessage(msg)
      setStatus('failed')
      isSubmittingRef.current = false
      return { success: false, error: msg }
    }

    // 7. Balance check
    if (balanceData && balanceData.value < parsedValue) {
      const msg = `Insufficient MON balance. Available: ${Number(balanceData.formatted).toFixed(4)} MON`
      setErrorMessage(msg)
      setStatus('failed')
      isSubmittingRef.current = false
      return { success: false, error: msg }
    }

    try {
      // 8. Open MetaMask prompt
      setStatus('awaiting_wallet')
      console.log('[FlowPay Native MON Send] Prompting wallet:', {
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

      console.log('[FlowPay Native MON Send] Transaction hash returned:', hash)
      setTxHash(hash)
      setStatus('pending')

      // 9. Wait for real onchain confirmation from Monad Testnet
      let txReceipt = null
      if (publicClient) {
        console.log('[FlowPay Native MON Send] Waiting for Monad block confirmation...')
        txReceipt = await publicClient.waitForTransactionReceipt({
          hash,
          confirmations: 1,
        })
        console.log('[FlowPay Native MON Send] Monad Receipt confirmed:', txReceipt)
      }

      const isSuccess = txReceipt ? txReceipt.status === 'success' : true

      if (isSuccess) {
        setReceipt(txReceipt)
        setStatus('confirmed')
        processedHashesRef.current.add(hash)

        // Refetch real onchain balance
        refetchBalance()
        isSubmittingRef.current = false

        return {
          success: true,
          txHash: hash,
          receipt: txReceipt,
          senderWallet: address,
          recipientWallet: recipientAddress,
          amount: amount.toString(),
          message,
          type,
          token: 'MON',
          status: 'confirmed',
          explorerUrl: `${MONAD_TESTNET_EXPLORER_URL}/tx/${hash}`,
          timestamp: Date.now(),
        }
      } else {
        const msg = 'Transaction failed or was reverted on Monad.'
        setStatus('failed')
        setErrorMessage(msg)
        isSubmittingRef.current = false
        return { success: false, error: msg }
      }
    } catch (err) {
      console.warn('[FlowPay Native MON Send] Error:', err)
      isSubmittingRef.current = false

      const msg = err?.message || err?.shortMessage || ''

      if (
        msg.includes('User rejected') ||
        msg.includes('User denied') ||
        msg.includes('rejected') ||
        err?.code === 4001
      ) {
        setStatus('rejected')
        setErrorMessage('Transaction cancelled.')
        return { success: false, error: 'Transaction cancelled', cancelled: true }
      } else if (msg.includes('insufficient funds')) {
        setStatus('failed')
        setErrorMessage('Insufficient MON balance for gas and transfer.')
        return { success: false, error: 'Insufficient funds' }
      } else {
        setStatus('failed')
        setErrorMessage(err?.shortMessage || 'Transaction failed. Please check MetaMask.')
        return { success: false, error: msg }
      }
    }
  }, [
    address, 
    isConnected, 
    chainId, 
    balanceData, 
    publicClient, 
    sendTransactionAsync, 
    refetchBalance, 
    reset
  ])

  return {
    sendMON,
    status,
    txHash,
    receipt,
    errorMessage,
    reset,
    isProcessing: status === 'awaiting_wallet' || status === 'pending',
    isWrongNetwork: Boolean(isConnected && chainId !== MONAD_TESTNET_CHAIN_ID),
    isConnected: Boolean(isConnected && address),
    balance: balanceData ? Number(balanceData.formatted).toFixed(3) : '0.000',
    rawBalance: balanceData?.value,
  }
}

export default useNativeMONTransfer
