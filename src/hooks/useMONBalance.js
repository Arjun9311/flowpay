import { useState, useEffect, useCallback } from 'react'
import { formatEther } from 'viem'
import { useAccount, useBalance, usePublicClient, useChainId } from 'wagmi'
import { MONAD_TESTNET_CHAIN_ID } from '../config/monad'

/**
 * Universal Native MON Balance Hook for Monad Testnet
 * Reads the real onchain native MON balance of the currently connected wallet.
 * Automatically updates on account switch, network change, transaction confirmation, and refetch.
 */
export function useMONBalance() {
  const { address, isConnected, chainId: accountChainId } = useAccount()
  const activeChainId = useChainId() || accountChainId
  const publicClient = usePublicClient({ chainId: MONAD_TESTNET_CHAIN_ID })

  const [rawBalance, setRawBalance] = useState(null)
  const [formattedBalance, setFormattedBalance] = useState('0.00')
  const [isLoading, setIsLoading] = useState(false)
  const [isError, setIsError] = useState(false)
  const [error, setError] = useState(null)

  // 1. Wagmi reactive balance hook
  const {
    data: wagmiBalance,
    isLoading: isWagmiLoading,
    isError: isWagmiError,
    error: wagmiError,
    refetch: wagmiRefetch,
  } = useBalance({
    address: address,
    chainId: MONAD_TESTNET_CHAIN_ID,
    query: {
      enabled: Boolean(address && isConnected),
      staleTime: 4000,
      refetchInterval: 8000,
    },
  })

  // Format helper: formats bigint wei to clean human-readable MON string (e.g. "12.483")
  const formatMON = (valueBigInt) => {
    if (valueBigInt === null || valueBigInt === undefined) return '0.00'
    try {
      const etherStr = formatEther(valueBigInt)
      const num = Number(etherStr)
      if (isNaN(num)) return '0.00'
      if (num === 0) return '0.00'
      if (num < 0.001) return '< 0.001'
      // Display up to 3 decimal places without trailing unnecessary zeros if round, minimum 2 decimals
      return num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 3,
      })
    } catch (err) {
      console.warn('Error formatting MON balance:', err)
      return '0.00'
    }
  }

  // 2. Direct viem RPC fetcher (guarantees balance even if wagmi cache is cold)
  const fetchDirectBalance = useCallback(async () => {
    if (!address || !isConnected) {
      setRawBalance(null)
      setFormattedBalance('0.00')
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setIsError(false)
      setError(null)

      let balanceWei = null
      if (publicClient) {
        balanceWei = await publicClient.getBalance({
          address: address,
          blockTag: 'latest',
        })
      }

      if (balanceWei !== null && balanceWei !== undefined) {
        setRawBalance(balanceWei)
        const formatted = formatMON(balanceWei)
        setFormattedBalance(formatted)
        
        // Development debug logging
        if (import.meta.env.DEV) {
          console.log('[FlowPay Native MON Balance]', {
            walletAddress: address,
            chainId: activeChainId,
            rawWei: balanceWei.toString(),
            formattedBalance: `${formatted} MON`,
          })
        }
      }
    } catch (err) {
      console.warn('[FlowPay Native MON Balance] RPC query error:', err)
      setIsError(true)
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }, [address, isConnected, publicClient, activeChainId])

  // Sync when wagmi balance hook updates
  useEffect(() => {
    if (wagmiBalance) {
      setRawBalance(wagmiBalance.value)
      setFormattedBalance(formatMON(wagmiBalance.value))
      setIsLoading(false)
    } else if (address && isConnected) {
      fetchDirectBalance()
    } else {
      setRawBalance(null)
      setFormattedBalance('0.00')
    }
  }, [wagmiBalance, address, isConnected, fetchDirectBalance])

  // Manual refetch
  const refetch = useCallback(async () => {
    setIsLoading(true)
    try {
      if (wagmiRefetch) await wagmiRefetch()
      await fetchDirectBalance()
    } catch (err) {
      console.warn('Refetch balance error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [wagmiRefetch, fetchDirectBalance])

  return {
    balance: formattedBalance,
    rawBalance,
    formattedBalance,
    isLoading: isLoading || (isWagmiLoading && !rawBalance),
    isError: isError || isWagmiError,
    error: error || wagmiError,
    refetch,
    isConnected: Boolean(address && isConnected),
    isWrongNetwork: Boolean(isConnected && activeChainId && activeChainId !== MONAD_TESTNET_CHAIN_ID),
  }
}

export default useMONBalance
