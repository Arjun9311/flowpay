import { useState, useCallback } from 'react'
import { 
  useAccount, 
  useConnect, 
  useDisconnect, 
  useChainId, 
  useSwitchChain 
} from 'wagmi'
import { injected } from 'wagmi/connectors'
import { MONAD_TESTNET_CHAIN_ID, monadTestnet } from '../config/monad'
import { useMONBalance } from './useMONBalance'

export function useWeb3Wallet() {
  const { address, isConnected, isConnecting, chainId: accountChainId } = useAccount()
  const currentChainId = useChainId()
  const activeChainId = accountChainId || currentChainId
  
  const { connectAsync, isPending: isConnectPending } = useConnect()
  const { disconnect } = useDisconnect()
  const { switchChainAsync, isPending: isSwitchPending } = useSwitchChain()

  // Real native MON balance from dedicated hook
  const {
    balance,
    rawBalance,
    formattedBalance,
    isLoading: isBalanceLoading,
    isError: isBalanceError,
    refetch: refetchBalance,
  } = useMONBalance()

  const [errorMessage, setErrorMessage] = useState(null)
  const [copied, setCopied] = useState(false)

  // Format shortened address: 0x82A4...91F2
  const formatShortAddress = (addr) => {
    if (!addr) return ''
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  // Network checks
  const isWrongNetwork = Boolean(isConnected && activeChainId && activeChainId !== MONAD_TESTNET_CHAIN_ID)

  // Clear errors
  const clearError = useCallback(() => {
    setErrorMessage(null)
  }, [])

  // Connect Wallet with Human-Readable Errors
  const connectWallet = useCallback(async () => {
    setErrorMessage(null)
    try {
      if (typeof window !== 'undefined' && !window.ethereum) {
        setErrorMessage('MetaMask not detected. Please install MetaMask to connect your wallet.')
        return
      }

      await connectAsync({ connector: injected() })
    } catch (err) {
      console.warn('Wallet connection error:', err)
      const msg = err?.message || ''
      if (msg.includes('User rejected') || msg.includes('User denied') || err?.code === 4001) {
        setErrorMessage('Connection request rejected in wallet.')
      } else if (msg.includes('Resource unavailable') || msg.includes('already pending')) {
        setErrorMessage('Connection request already pending in your wallet. Please check MetaMask.')
      } else if (msg.includes('Connector not found') || msg.includes('No provider')) {
        setErrorMessage('MetaMask or injected Web3 wallet not found.')
      } else {
        setErrorMessage('Unable to connect wallet. Please try again.')
      }
    }
  }, [connectAsync])

  // Disconnect Wallet
  const disconnectWallet = useCallback(() => {
    setErrorMessage(null)
    try {
      disconnect()
    } catch (err) {
      console.warn('Disconnect error:', err)
    }
  }, [disconnect])

  // Switch to Monad Testnet
  const switchToMonad = useCallback(async () => {
    setErrorMessage(null)
    try {
      await switchChainAsync({ chainId: MONAD_TESTNET_CHAIN_ID })
    } catch (err) {
      console.warn('Network switch error:', err)
      const msg = err?.message || ''
      if (msg.includes('User rejected') || err?.code === 4001) {
        setErrorMessage('Network switch request was rejected.')
      } else {
        setErrorMessage('Failed to switch network. Please add Monad Testnet manually.')
      }
    }
  }, [switchChainAsync])

  // Copy address to clipboard
  const copyAddress = useCallback((customAddress) => {
    const target = customAddress || address
    if (!target) return
    navigator.clipboard.writeText(target)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [address])

  return {
    address: address || '',
    shortAddress: formatShortAddress(address),
    isConnected: Boolean(isConnected && address),
    isConnecting: Boolean(isConnecting || isConnectPending),
    isWrongNetwork,
    chainId: activeChainId,
    chainName: isWrongNetwork ? 'Unsupported Chain' : monadTestnet.name,
    balance: isConnected ? formattedBalance : '0.00',
    rawBalance,
    isBalanceLoading,
    isBalanceError,
    refetchBalance,
    connectWallet,
    disconnectWallet,
    switchToMonad,
    isSwitchPending,
    errorMessage,
    clearError,
    copied,
    copyAddress,
  }
}

export default useWeb3Wallet
