/**
 * FlowPayRegistry Contract Configuration and ABI
 *
 * ARCHITECTURE NOTICE:
 * Real payment settlement in FlowPay is executed as native MON peer-to-peer transfers
 * via user wallet signatures (useNativeMONTransfer).
 *
 * FlowPayRegistry is an on-chain metadata registry deployed on Monad Testnet (Chain ID 10143)
 * used for indexing payment receipts and verifiable social gesture metadata.
 */

export const FLOWPAY_REGISTRY_ADDRESS =
  import.meta.env.VITE_FLOWPAY_REGISTRY_ADDRESS || '0x0000000000000000000000000000000000000000'

export const FLOWPAY_REGISTRY_ABI = [
  // --- Structs & Read Functions ---
  {
    inputs: [{ internalType: 'uint256', name: 'paymentId', type: 'uint256' }],
    name: 'getPayment',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'sender', type: 'address' },
          { internalType: 'address', name: 'recipient', type: 'address' },
          { internalType: 'uint256', name: 'amount', type: 'uint256' },
          { internalType: 'string', name: 'paymentType', type: 'string' },
          { internalType: 'string', name: 'memo', type: 'string' },
          { internalType: 'uint256', name: 'timestamp', type: 'uint256' },
        ],
        internalType: 'struct FlowPayRegistry.PaymentRecord',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getPaymentCount',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'limit', type: 'uint256' }],
    name: 'getLatestPayments',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'sender', type: 'address' },
          { internalType: 'address', name: 'recipient', type: 'address' },
          { internalType: 'uint256', name: 'amount', type: 'uint256' },
          { internalType: 'string', name: 'paymentType', type: 'string' },
          { internalType: 'string', name: 'memo', type: 'string' },
          { internalType: 'uint256', name: 'timestamp', type: 'uint256' },
        ],
        internalType: 'struct FlowPayRegistry.PaymentRecord[]',
        name: 'batch',
        type: 'tuple[]',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  // --- Write Function ---
  {
    inputs: [
      { internalType: 'address', name: 'recipient', type: 'address' },
      { internalType: 'uint256', name: 'amount', type: 'uint256' },
      { internalType: 'string', name: 'paymentType', type: 'string' },
      { internalType: 'string', name: 'memo', type: 'string' },
    ],
    name: 'recordPayment',
    outputs: [{ internalType: 'uint256', name: 'paymentId', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // --- Events ---
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'uint256', name: 'paymentId', type: 'uint256' },
      { indexed: true, internalType: 'address', name: 'sender', type: 'address' },
      { indexed: true, internalType: 'address', name: 'recipient', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'amount', type: 'uint256' },
      { indexed: false, internalType: 'string', name: 'paymentType', type: 'string' },
      { indexed: false, internalType: 'string', name: 'memo', type: 'string' },
    ],
    name: 'PaymentRecorded',
    type: 'event',
  },
  // --- Custom Errors ---
  { inputs: [], name: 'EmptyPaymentType', type: 'error' },
  { inputs: [], name: 'InvalidAmount', type: 'error' },
  { inputs: [], name: 'InvalidRecipient', type: 'error' },
  { inputs: [], name: 'PaymentNotFound', type: 'error' },
  { inputs: [], name: 'PaymentTypeTooLong', type: 'error' },
  { inputs: [], name: 'ReferenceTooLong', type: 'error' },
]

export const contractConfig = {
  address: FLOWPAY_REGISTRY_ADDRESS,
  abi: FLOWPAY_REGISTRY_ABI,
  chainId: 10143,
}

export default contractConfig
