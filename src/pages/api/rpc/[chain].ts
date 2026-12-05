import type { NextApiRequest, NextApiResponse } from "next";
import { drpcUrl } from "../../../config/drpc";

// JSON-RPC proxy to dRPC, so the API key stays on the server.
//
// Only the read methods the app itself needs are forwarded: anything else is
// refused, so the endpoint is no use as a general-purpose RPC. Sending
// transactions goes through the user's own wallet, never through here.
// Per-IP rate limiting is done in nginx (see nginx.conf, location /api/rpc/).

const ALLOWED_METHODS = new Set([
  "eth_chainId",
  "net_version",
  "eth_blockNumber",
  "eth_call",
  "eth_estimateGas",
  "eth_gasPrice",
  "eth_maxPriorityFeePerGas",
  "eth_feeHistory",
  "eth_getBalance",
  "eth_getCode",
  "eth_getTransactionCount",
  "eth_getTransactionByHash",
  "eth_getTransactionReceipt",
  "eth_getBlockByNumber",
  "eth_getBlockByHash",
]);

const MAX_BATCH = 20;
const UPSTREAM_TIMEOUT_MS = 15_000;

export const config = {
  api: { bodyParser: { sizeLimit: "32kb" } },
};

type RpcRequest = { jsonrpc?: unknown; id?: unknown; method?: unknown };

const rpcError = (id: unknown, code: number, message: string) => ({
  jsonrpc: "2.0",
  id: id ?? null,
  error: { code, message },
});

// Browsers send Origin on every POST. A request from another site's page is
// refused here; scripts can fake the header, which the rate limit covers.
function isForeignOrigin(req: NextApiRequest): boolean {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host !== req.headers.host;
  } catch {
    return true;
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json(rpcError(null, -32600, "Method not allowed"));
  }

  if (isForeignOrigin(req)) {
    return res.status(403).json(rpcError(null, -32600, "Forbidden"));
  }

  const upstream = drpcUrl(Number(req.query.chain));
  if (!upstream) {
    // Unknown chain or no key configured: the client falls back to public RPCs.
    return res.status(404).json(rpcError(null, -32600, "Unsupported chain"));
  }

  const body: unknown = req.body;
  const isBatch = Array.isArray(body);
  const calls = (isBatch ? body : [body]) as RpcRequest[];

  if (calls.length === 0 || calls.length > MAX_BATCH) {
    return res.status(400).json(rpcError(null, -32600, `Batch must hold 1-${MAX_BATCH} calls`));
  }

  const invalid = calls.some(
    (c) => typeof c !== "object" || c === null || c.jsonrpc !== "2.0" || typeof c.method !== "string"
  );
  if (invalid) {
    return res.status(400).json(rpcError(null, -32600, "Invalid JSON-RPC request"));
  }

  const denied = calls.find((c) => !ALLOWED_METHODS.has(c.method as string));
  if (denied) {
    const errors = calls.map((c) =>
      rpcError(c.id, -32601, `Method ${String(denied.method)} is not available on this endpoint`)
    );
    return res.status(200).json(isBatch ? errors : errors[0]);
  }

  try {
    const upstreamRes = await fetch(upstream, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });

    if (!upstreamRes.ok) {
      // Don't relay upstream error bodies: keep the response free of upstream details.
      return res.status(502).json(rpcError(null, -32603, `Upstream error (${upstreamRes.status})`));
    }

    res.setHeader("Content-Type", "application/json");
    return res.status(200).send(await upstreamRes.text());
  } catch {
    return res.status(502).json(rpcError(null, -32603, "Upstream unavailable"));
  }
}
