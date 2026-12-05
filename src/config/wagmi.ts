import * as wagmiChains from "wagmi/chains";
import { createConfig, http, cookieStorage, createStorage, fallback, type Transport } from "wagmi";
import { metaMask, coinbaseWallet, walletConnect, injected } from "wagmi/connectors";
import { nyknyc } from "@nyknyc/wagmi-connector";
import { DRPC_NETWORKS } from "./drpc";

// Create a singleton instance of WalletConnect to prevent multiple initializations
let walletConnectInstance: ReturnType<typeof walletConnect> | null = null;
const getWalletConnectConnector = () => {
  if (!walletConnectInstance) {
    const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

    if (!projectId) {
      throw new Error(
        "WalletConnect Project ID is required. Please set NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID in your environment variables."
      );
    }

    walletConnectInstance = walletConnect({
      projectId,
      metadata: {
        name: "CreateDAO",
        description:
          "Create a decentralized organization on any supported blockchain in minutes.",
        url: "https://createdao.org",
        icons: ["https://createdao.org/favicon.png"],
      },
      qrModalOptions: {
        themeMode: "dark",
      },
    });
  }
  return walletConnectInstance;
};

// Create a function to get and validate NYKNYC App ID
const getNyknycAppId = (): string => {
  const appId = process.env.NEXT_PUBLIC_NYKNYC_APP_ID;

  if (!appId) {
    throw new Error(
      "NYKNYC App ID is required. Please set NEXT_PUBLIC_NYKNYC_APP_ID in your environment variables."
    );
  }

  return appId;
};

import type { Chain } from "wagmi/chains";

// Supported network chain IDs
export const SUPPORTED_CHAIN_IDS = {
  SEPOLIA: 11155111,
  ETHEREUM: 1,
  ARBITRUM: 42161,
  HARDHAT: 31337,
} as const;

// Map of supported chain IDs to wagmi chain objects
const chainMap: Record<number, Chain> = {
  [SUPPORTED_CHAIN_IDS.SEPOLIA]: wagmiChains.sepolia,
  [SUPPORTED_CHAIN_IDS.ETHEREUM]: wagmiChains.mainnet,
  [SUPPORTED_CHAIN_IDS.ARBITRUM]: wagmiChains.arbitrum,
  [SUPPORTED_CHAIN_IDS.HARDHAT]: wagmiChains.hardhat,
};

// Public fallback RPC URLs for supported chains
const PUBLIC_RPC_URLS: Record<number, string[]> = {
  [SUPPORTED_CHAIN_IDS.SEPOLIA]: [
    "https://rpc.sepolia.org",
    "https://ethereum-sepolia-rpc.publicnode.com",
  ],
  [SUPPORTED_CHAIN_IDS.ETHEREUM]: [
    "https://eth.llamarpc.com",
    "https://rpc.ankr.com/eth",
  ],
  [SUPPORTED_CHAIN_IDS.ARBITRUM]: [
    "https://arb1.arbitrum.io/rpc",
    "https://rpc.ankr.com/arbitrum",
  ],
};

// Our own RPC proxy (/api/rpc/[chainId]), which forwards to dRPC with a
// server-side key. Browser only: during SSR no RPC calls are made, so the
// public fallbacks below are enough there.
const getProxyRpcUrl = (chainId: number): string | null => {
  if (!DRPC_NETWORKS[chainId] || typeof window === "undefined") return null;
  return `${window.location.origin}/api/rpc/${chainId}`;
};

// Create transport with fallbacks for a chain
const createChainTransport = (chainId: number) => {
  // Special case for local development
  if (chainId === SUPPORTED_CHAIN_IDS.HARDHAT && process.env.NODE_ENV === "development") {
    return http("http://127.0.0.1:8545/");
  }

  const transports: ReturnType<typeof http>[] = [];

  // Add our dRPC proxy as primary if available
  const proxyUrl = getProxyRpcUrl(chainId);
  if (proxyUrl) {
    transports.push(http(proxyUrl));
  }

  // Add public fallback RPCs
  const publicUrls = PUBLIC_RPC_URLS[chainId] || [];
  for (const url of publicUrls) {
    transports.push(http(url));
  }

  // If we have multiple transports, use fallback; otherwise use single transport
  if (transports.length > 1) {
    return fallback(transports);
  }

  return transports[0] || http();
};

// Get supported chains based on environment
const getSupportedChains = (): [Chain, ...Chain[]] => {
  const chains: Chain[] = [
    chainMap[SUPPORTED_CHAIN_IDS.SEPOLIA],
    chainMap[SUPPORTED_CHAIN_IDS.ETHEREUM],
    chainMap[SUPPORTED_CHAIN_IDS.ARBITRUM],
  ];

  // Add Hardhat only in development
  if (process.env.NODE_ENV === "development") {
    chains.push(chainMap[SUPPORTED_CHAIN_IDS.HARDHAT]);
  }

  return chains as [Chain, ...Chain[]];
};

// Create transports for supported chains
const createTransports = (chains: Chain[]): Record<number, Transport> => {
  const transports: Record<number, Transport> = {};

  for (const chain of chains) {
    transports[chain.id] = createChainTransport(chain.id);
  }

  return transports;
};

// Create wagmi config with supported chains - exported as factory function
export function getWagmiConfig() {
  const chains = getSupportedChains();
  const transports = createTransports(chains);

  return createConfig({
    chains,
    connectors: [
      // Only load these connectors on the client side (when indexedDB is available)
      // This prevents "ReferenceError: indexedDB is not defined" during SSR
      ...(typeof indexedDB !== "undefined"
        ? [
          metaMask({
            dappMetadata: {
              name: "CreateDAO",
              url:
                typeof window !== "undefined"
                  ? window.location.origin
                  : "https://createdao.org",
              iconUrl:
                typeof window !== "undefined"
                  ? `${window.location.origin}/favicon.png`
                  : "https://createdao.org/favicon.png",
            },
          }),
          coinbaseWallet({
            appName: "CreateDAO",
          }),
          getWalletConnectConnector(),
        ]
        : []
      ),
      // These connectors work on both server and client
      nyknyc({
        appId: getNyknycAppId(),
      }),
      injected({
        shimDisconnect: true,
      }),
    ],
    ssr: true,
    storage: createStorage({
      storage: cookieStorage,
    }),
    transports,
  });
}
