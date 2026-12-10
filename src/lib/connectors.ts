import "server-only";

import { PLATFORMS, type Platform, type Probe } from "./platforms";
import type { ConnectorInfo, LiveResult, StatusPayload } from "./status";

/**
 * Live checks. Rules, the same as the Command Center's own:
 * - read-only: only GET, never a body, never a write;
 * - only addresses from the server's own settings (no user input reaches a URL);
 * - every check has a time limit and can never throw;
 * - no keys: the services checked expose public health endpoints.
 */

export const CHECK_TIMEOUT_MS = 4000;
const MAX_BODY_BYTES = 64 * 1024;

type Env = Record<string, string | undefined>;
type Fetch = typeof fetch;

/** A configured base URL, or null. Only http(s); trailing slashes removed. */
export function baseUrl(env: Env, name: string): string | null {
  const raw = env[name]?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    url.hash = "";
    url.search = "";
    return url.toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}

interface Fetched {
  ok: boolean;
  status: number;
  json: unknown;
  latencyMs: number;
  error?: string;
}

async function getJson(url: string, fetchImpl: Fetch, now: () => number): Promise<Fetched> {
  const started = now();
  try {
    const response = await fetchImpl(url, {
      method: "GET",
      headers: { accept: "application/json", "user-agent": "emjiem-hub/1.0 (+health-check)" },
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    const text = (await response.text()).slice(0, MAX_BODY_BYTES);
    let json: unknown = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return { ok: response.ok, status: response.status, json, latencyMs: Math.round(now() - started) };
  } catch (error) {
    const name = error instanceof Error ? error.name : "Error";
    return {
      ok: false,
      status: 0,
      json: null,
      latencyMs: Math.round(now() - started),
      error: name === "TimeoutError" || name === "AbortError" ? "timeout" : "unreachable",
    };
  }
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

/** Interpret a service's /health answer (MGMG: {status, database}; OMAI and the SAP gateway: {ok}). */
export function readHealth(fetched: Fetched, checkedAt: string): LiveResult {
  const base = { checkedAt, latencyMs: fetched.latencyMs, authoritative: false };
  if (fetched.error) return { ...base, state: "down", detail: fetched.error };
  if (!fetched.ok) return { ...base, state: "down", detail: `HTTP ${fetched.status}` };
  const body = record(fetched.json);
  if (!body) return { ...base, state: "degraded", detail: "not JSON" };
  if (body.status === "degraded" || body.database === false) {
    return { ...base, state: "degraded", detail: body.database === false ? "database unreachable" : "degraded" };
  }
  if (body.status === "ok" || body.ok === true) return { ...base, state: "up" };
  return { ...base, state: "degraded", detail: "unexpected answer" };
}

/** OMAI /health → `sources: [{source, age_minutes, stale, last_error}]`. */
export function readOmaiSource(fetched: Fetched, source: string, checkedAt: string): LiveResult {
  const base = { checkedAt, authoritative: true };
  if (fetched.error || !fetched.ok) return { ...base, state: "unknown", detail: "OMAI not reachable" };
  const sources = record(fetched.json)?.sources;
  if (!Array.isArray(sources)) return { ...base, state: "unknown", detail: "no sources" };
  const row = sources.map(record).find((r) => r?.source === source);
  if (!row) return { ...base, state: "unknown", detail: "source not listed" };
  const age = typeof row.age_minutes === "number" ? row.age_minutes : undefined;
  if (age === undefined) return { ...base, state: "degraded", detail: "never synced" };
  return { ...base, state: row.stale === true ? "degraded" : "up", ageMinutes: age, detail: row.stale ? "stale" : undefined };
}

/** Atlassian Statuspage: status.indicator none | minor | major | critical. */
export function readStatuspage(fetched: Fetched, checkedAt: string): LiveResult {
  const base = { checkedAt, latencyMs: fetched.latencyMs, authoritative: true };
  if (fetched.error || !fetched.ok) return { ...base, state: "unknown", detail: "status page not reachable" };
  const status = record(record(fetched.json)?.status);
  const indicator = status?.indicator;
  const detail = typeof status?.description === "string" ? status.description : undefined;
  if (indicator === "none") return { ...base, state: "up", detail };
  if (indicator === "minor" || indicator === "maintenance") return { ...base, state: "degraded", detail };
  if (indicator === "major" || indicator === "critical") return { ...base, state: "down", detail };
  return { ...base, state: "unknown", detail: "unexpected answer" };
}

function probeUrl(probe: Probe, env: Env): string | null {
  if (probe.kind === "health") {
    const base = baseUrl(env, probe.env);
    return base ? `${base}${probe.path}` : null;
  }
  if (probe.kind === "omai-source") {
    const base = baseUrl(env, "OMAI_API_URL");
    return base ? `${base}/health` : null;
  }
  return env.HUB_PUBLIC_STATUS === "off" ? null : probe.url;
}

/** Which connectors exist and whether each is configured (names only — values never leave the server). */
export function connectorInfo(env: Env, platforms: Platform[] = PLATFORMS): ConnectorInfo[] {
  const byKey = new Map<string, ConnectorInfo>();
  for (const platform of platforms) {
    const probe = platform.probe;
    if (!probe) continue;
    const key = probe.kind === "health" ? probe.env : probe.kind === "omai-source" ? "OMAI_API_URL" : "public-status";
    const env_ = probe.kind === "statuspage" ? null : key;
    const info = byKey.get(key) ?? {
      id: key,
      env: env_,
      configured: probeUrl(probe, env) !== null,
      platformIds: [],
    };
    info.platformIds.push(platform.id);
    byKey.set(key, info);
  }
  return [...byKey.values()];
}

/** Run every configured check in parallel. Each URL is fetched once even when several platforms read it. */
export async function runChecks(
  env: Env = process.env,
  fetchImpl: Fetch = fetch,
  now: () => number = () => performance.now(),
  clock: () => Date = () => new Date(),
  platforms: Platform[] = PLATFORMS,
): Promise<StatusPayload> {
  const checkedAt = clock().toISOString();
  const unique = new Map<string, Promise<Fetched>>();
  const plans: { platform: Platform; probe: Probe; url: string }[] = [];

  for (const platform of platforms) {
    if (!platform.probe) continue;
    const url = probeUrl(platform.probe, env);
    if (!url) continue;
    if (!unique.has(url)) unique.set(url, getJson(url, fetchImpl, now));
    plans.push({ platform, probe: platform.probe, url });
  }

  const results: Record<string, LiveResult> = {};
  await Promise.all(
    plans.map(async ({ platform, probe, url }) => {
      const fetched = await unique.get(url)!;
      results[platform.id] =
        probe.kind === "health"
          ? readHealth(fetched, checkedAt)
          : probe.kind === "omai-source"
            ? readOmaiSource(fetched, probe.source, checkedAt)
            : readStatuspage(fetched, checkedAt);
    }),
  );

  return { checkedAt, results, connectors: connectorInfo(env, platforms) };
}
