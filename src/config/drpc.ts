// dRPC networks the app reads through. The key itself (DRPC_API_KEY) is
// server-only: it is read in API routes and never shipped to the browser.
// Browsers reach dRPC through /api/rpc/[chainId] (see src/pages/api/rpc/[chain].ts).
export const DRPC_NETWORKS: Record<number, string> = {
  1: "ethereum",
  42161: "arbitrum",
  11155111: "sepolia",
};

// Server-side only. Returns undefined when the chain is unknown or no key is set.
export function drpcUrl(chainId: number): string | undefined {
  const key = process.env.DRPC_API_KEY;
  const network = DRPC_NETWORKS[chainId];
  return key && network
    ? `https://lb.drpc.org/ogrpc?network=${network}&dkey=${key}`
    : undefined;
}
