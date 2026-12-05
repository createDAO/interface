import { NetworkInfo } from "../types/dao";
import { SUPPORTED_CHAIN_IDS } from "./chains";

// Import network icons
import ethereumIcon from "../assets/networks/ethereum.png";
import arbitrumIcon from "../assets/networks/arbitrum.png";


// Define the supported networks for v2.0.0
// Supported networks: Sepolia (testnet), Ethereum (mainnet), and Arbitrum One (L2)
const mainNetworks: NetworkInfo[] = [
  {
    id: SUPPORTED_CHAIN_IDS.SEPOLIA,
    name: "Sepolia",
    isTestnet: true,
    icon: ethereumIcon,
    isAvailable: true,
    nativeCurrency: {
      name: "Sepolia Ether",
      symbol: "ETH",
      decimals: 18,
    },
  },
  {
    id: SUPPORTED_CHAIN_IDS.ETHEREUM,
    name: "Ethereum",
    isTestnet: false,
    icon: ethereumIcon,
    isAvailable: true,
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
  },
  {
    id: SUPPORTED_CHAIN_IDS.ARBITRUM,
    name: "Arbitrum One",
    isTestnet: false,
    icon: arbitrumIcon,
    isAvailable: true,
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
  },
];

// Add Hardhat network only in development environment
export const SUPPORTED_NETWORKS: NetworkInfo[] = [
  ...mainNetworks,
  ...(process.env.NODE_ENV === "development"
    ? [
      {
        id: SUPPORTED_CHAIN_IDS.HARDHAT,
        name: "HardHat",
        isTestnet: true,
        icon: ethereumIcon,
        isAvailable: true,
        nativeCurrency: {
          name: "Ethereum",
          symbol: "eth",
          decimals: 18,
        },
      },
    ]
    : []),
];

export function getExplorerUrl(chainId: number): string {
  switch (chainId) {
    case SUPPORTED_CHAIN_IDS.SEPOLIA:
      return "https://sepolia.etherscan.io";
    case SUPPORTED_CHAIN_IDS.ETHEREUM:
      return "https://etherscan.io";
    case SUPPORTED_CHAIN_IDS.ARBITRUM:
      return "https://arbiscan.io";
    default:
      return "https://etherscan.io";
  }
}

export function getNetworkById(chainId: number): NetworkInfo | undefined {
  return SUPPORTED_NETWORKS.find((network) => network.id === chainId);
}
