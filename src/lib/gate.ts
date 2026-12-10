import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Optional sign-in gate. When HUB_USERNAME and HUB_PASSWORD are both set, every page and API asks for them
 * (HTTP Basic over HTTPS). /api/health stays open so the host can check the service.
 */
export function gateConfigured(env: Record<string, string | undefined>): boolean {
  return Boolean(env.HUB_USERNAME && env.HUB_PASSWORD);
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Constant-time check of an `Authorization: Basic …` header. */
export function credentialsMatch(header: string | null, username: string, password: string): boolean {
  if (!header?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  } catch {
    return false;
  }
  const split = decoded.indexOf(":");
  if (split < 0) return false;
  const userOk = timingSafeEqual(digest(decoded.slice(0, split)), digest(username));
  const passOk = timingSafeEqual(digest(decoded.slice(split + 1)), digest(password));
  return userOk && passOk;
}
