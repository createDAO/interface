import { createDaoCafeNodeHandler } from "daocafe-sdk/server";
import { drpcUrl } from "../../config/drpc";

// Serves the daocafe-sdk hooks (e.g. useDAOs on /daos) by reading the
// CreateDAO contracts directly over RPC, with an in-memory cache.
// DRPC_API_KEY is server-only and never reaches the browser.
export default createDaoCafeNodeHandler({
  rpcUrls: {
    1: drpcUrl(1),
    42161: drpcUrl(42161),
    11155111: drpcUrl(11155111),
  },
  // Persist synced events across restarts (mounted as a volume in docker-compose)
  cacheDir: process.env.DAOCAFE_CACHE_DIR,
});
