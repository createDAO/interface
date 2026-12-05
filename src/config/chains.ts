// Supported network chain IDs. Kept apart from config/wagmi so pages can use them
// without pulling wagmi and the wallet connectors into their bundle.
export const SUPPORTED_CHAIN_IDS = {
  SEPOLIA: 11155111,
  ETHEREUM: 1,
  ARBITRUM: 42161,
  HARDHAT: 31337,
} as const;
