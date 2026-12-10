import { runChecks } from "@/lib/connectors";
import type { StatusPayload } from "@/lib/status";

export const dynamic = "force-dynamic";

const TTL_MS = 30_000;
let cache: { at: number; payload: Promise<StatusPayload> } | null = null;

/** Live status of every platform with a check. Cached for 30 s so many open tabs never hammer the services. */
export async function GET(request: Request) {
  const force = new URL(request.url).searchParams.get("fresh") === "1";
  const now = Date.now();
  if (!cache || force || now - cache.at > TTL_MS) {
    cache = { at: now, payload: runChecks() };
  }
  try {
    const payload = await cache.payload;
    return Response.json(payload, { headers: { "cache-control": "no-store" } });
  } catch {
    cache = null;
    return Response.json({ error: "checks failed" }, { status: 500 });
  }
}
