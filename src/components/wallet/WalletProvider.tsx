import React, { useState } from 'react';
import { WagmiProvider, cookieToInitialState, type Config } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getWagmiConfig } from '../../config/wagmi';

// Wallet state (wagmi + react-query) for the pages that talk to a wallet.
// Load it with next/dynamic and `ssr: false`: then wagmi and the wallet SDKs are
// split out of the shared bundle and never run on the server.
//
// The config and query client live at module level, so leaving /create and coming
// back reuses the same connectors instead of setting the wallet SDKs up again.
let wagmiConfig: Config | undefined;
let queryClient: QueryClient | undefined;

function getClients() {
  wagmiConfig ??= getWagmiConfig();
  queryClient ??= new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
  return { wagmiConfig, queryClient };
}

export default function WalletProvider({ children }: { children: React.ReactNode }) {
  const [{ wagmiConfig: config, queryClient: client }] = useState(getClients);
  const [initialState] = useState(() => cookieToInitialState(config, document.cookie));

  return (
    <WagmiProvider config={config} initialState={initialState}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
