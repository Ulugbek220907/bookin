import "server-only";

import { baseUrl } from "./connectors";
import type { L } from "./i18n";
import { PLATFORMS, type Platform } from "./platforms";

export interface ResolvedLink {
  label: L;
  href: string;
}

const TELEGRAM_USERNAME = /^[A-Za-z][A-Za-z0-9_]{3,31}$/;

/** Turn each platform's link specs into real URLs from the server's settings. Unconfigured links are left out. */
export function resolveLinks(
  env: Record<string, string | undefined> = process.env,
  platforms: Platform[] = PLATFORMS,
): Record<string, ResolvedLink[]> {
  const out: Record<string, ResolvedLink[]> = {};
  for (const platform of platforms) {
    const links: ResolvedLink[] = [];
    for (const spec of platform.links ?? []) {
      if (spec.kind === "static") {
        links.push({ label: spec.label, href: spec.href });
      } else if (spec.kind === "env-url") {
        const base = baseUrl(env, spec.env);
        if (base) links.push({ label: spec.label, href: spec.path === "/" ? `${base}/` : `${base}${spec.path}` });
      } else {
        const username = env[spec.env]?.trim().replace(/^@/, "");
        if (username && TELEGRAM_USERNAME.test(username)) {
          links.push({ label: spec.label, href: `https://t.me/${username}` });
        }
      }
    }
    if (platform.repo) {
      links.push({
        label: { uz: "Дастур коди", en: "Source code", ru: "Исходный код" },
        href: `https://github.com/${platform.repo}`,
      });
    }
    if (links.length) out[platform.id] = links;
  }
  return out;
}
