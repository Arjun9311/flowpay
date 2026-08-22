import { defineChain } from 'viem'

export const MONAD_TESTNET_CHAIN_ID = Number(import.meta.env.VITE_MONAD_CHAIN_ID) || 10143
export const MONAD_TESTNET_RPC_URL = import.meta.env.VITE_MONAD_RPC_URL || 'https://testnet-rpc.monad.xyz'
export const MONAD_TESTNET_EXPLORER_URL = import.meta.env.VITE_MONAD_EXPLORER_URL || 'https://testnet.monadexplorer.com'

/**
 * Monad Testnet Viem / Wagmi Chain Definition
 */
export const monadTestnet = defineChain({
  id: MONAD_TESTNET_CHAIN_ID,
  name: 'Monad Testnet',
  nativeCurrency: {
    name: 'Monad',
    symbol: 'MON',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [MONAD_TESTNET_RPC_URL],
    },
    public: {
      http: [MONAD_TESTNET_RPC_URL],
    },
  },
  blockExplorers: {
    default: {
      name: 'MonadExplorer',
      url: MONAD_TESTNET_EXPLORER_URL,
    },
  },
  testnet: true,
})

export const monadConfig = {
  chainId: MONAD_TESTNET_CHAIN_ID,
  rpcUrl: MONAD_TESTNET_RPC_URL,
  explorerUrl: MONAD_TESTNET_EXPLORER_URL,
  chain: monadTestnet,
  nativeCurrency: {
    name: 'Monad',
    symbol: 'MON',
    decimals: 18,
  },
}

export default monadConfig
