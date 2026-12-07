import "server-only";

import { headers } from "next/headers";
import { isIP } from "node:net";

// Resolve the client IP only from headers we can trust. Returns null when we can't.
//
// Why not just read the first x-forwarded-for entry? Anything a client sends can be
// faked, and `next start` only fills x-forwarded-for from the socket when the client
// did NOT send one — so the header alone can't be trusted.
//
// - On Vercel: Vercel overwrites x-real-ip with the real client address.
// - Behind your own proxies: set TRUSTED_PROXY_HOPS to the number of proxies in front
//   of the app. Each proxy appends the address it received from, so the client IP is
//   the entry that many places from the right; entries further left could be faked.
// - No proxy (TRUSTED_PROXY_HOPS unset/0): there's no trustworthy source, so return null.
const TRUSTED_PROXY_HOPS = Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? "0", 10) || 0;

const validIp = (value: string | null | undefined): string | null => {
  const ip = value?.trim();
  return ip && isIP(ip) ? ip : null;
};

export const getClientIp = async (): Promise<string | null> => {
  const h = await headers();

  if (process.env.VERCEL) {
    return validIp(h.get("x-real-ip"));
  }

  if (TRUSTED_PROXY_HOPS > 0) {
    const chain = (h.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    return validIp(chain[chain.length - TRUSTED_PROXY_HOPS]);
  }

  return null;
};
