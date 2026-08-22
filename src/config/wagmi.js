import { createConfig, http } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { QueryClient } from '@tanstack/react-query'
import { monadTestnet } from './monad'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5000,
    },
  },
})

export const wagmiConfig = createConfig({
  chains: [monadTestnet],
  connectors: [
    injected({
      shimDisconnect: true,
    }),
  ],
  transports: {
    [monadTestnet.id]: http(monadTestnet.rpcUrls.default.http[0]),
  },
})

export default wagmiConfig
