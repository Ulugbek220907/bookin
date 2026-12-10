import { describe, expect, it } from "vitest";

import { baseUrl, connectorInfo, readHealth, readOmaiSource, readStatuspage, runChecks } from "@/lib/connectors";
import { resolveLinks } from "@/lib/links";
import { PLATFORMS } from "@/lib/platforms";

const AT = "2026-12-10T08:00:00.000Z";
const fetched = (json: unknown, status = 200) => ({ ok: status >= 200 && status < 300, status, json, latencyMs: 42 });

describe("baseUrl", () => {
  it("accepts http(s) and trims slashes, query and hash", () => {
    expect(baseUrl({ X: "https://mgmg-api.example.com/?a=1#x" }, "X")).toBe("https://mgmg-api.example.com");
    expect(baseUrl({ X: " https://h.example.com/base/ " }, "X")).toBe("https://h.example.com/base");
  });
  it("refuses other schemes, garbage and empty values", () => {
    expect(baseUrl({ X: "javascript:alert(1)" }, "X")).toBeNull();
    expect(baseUrl({ X: "file:///etc/passwd" }, "X")).toBeNull();
    expect(baseUrl({ X: "not a url" }, "X")).toBeNull();
    expect(baseUrl({}, "X")).toBeNull();
  });
});

describe("readHealth", () => {
  it("reads the Command Center's {status, database}", () => {
    expect(readHealth(fetched({ status: "ok", database: true }), AT).state).toBe("up");
    const degraded = readHealth(fetched({ status: "degraded", database: false }), AT);
    expect(degraded.state).toBe("degraded");
    expect(degraded.detail).toBe("database unreachable");
  });
  it("reads OMAI's and the gateway's {ok}", () => {
    expect(readHealth(fetched({ ok: true }), AT).state).toBe("up");
  });
  it("treats HTTP errors and network failures as down", () => {
    expect(readHealth(fetched(null, 503), AT)).toMatchObject({ state: "down", detail: "HTTP 503" });
    expect(readHealth({ ok: false, status: 0, json: null, latencyMs: 4000, error: "timeout" }, AT)).toMatchObject({
      state: "down",
      detail: "timeout",
    });
  });
  it("is never authoritative", () => {
    expect(readHealth(fetched({ status: "ok" }), AT).authoritative).toBe(false);
  });
});

describe("readOmaiSource", () => {
  const body = {
    ok: true,
    sources: [
      { source: "sap", age_minutes: 18_720, stale: true, last_error: null },
      { source: "1c", age_minutes: 12, stale: false, last_error: null },
      { source: "billz", age_minutes: null, stale: true, last_error: "not connected" },
    ],
  };
  it("marks stale data as degraded with its age", () => {
    expect(readOmaiSource(fetched(body), "sap", AT)).toMatchObject({ state: "degraded", ageMinutes: 18_720 });
    expect(readOmaiSource(fetched(body), "1c", AT)).toMatchObject({ state: "up", ageMinutes: 12 });
  });
  it("calls a source that never synced degraded", () => {
    expect(readOmaiSource(fetched(body), "billz", AT).state).toBe("degraded");
  });
  it("says unknown — not down — when OMAI itself cannot be read", () => {
    expect(readOmaiSource(fetched(null, 502), "sap", AT).state).toBe("unknown");
    expect(readOmaiSource(fetched({ ok: true }), "sap", AT).state).toBe("unknown");
  });
});

describe("readStatuspage", () => {
  it("maps indicators", () => {
    expect(readStatuspage(fetched({ status: { indicator: "none", description: "All Systems Operational" } }), AT)).toMatchObject({
      state: "up",
      detail: "All Systems Operational",
    });
    expect(readStatuspage(fetched({ status: { indicator: "minor" } }), AT).state).toBe("degraded");
    expect(readStatuspage(fetched({ status: { indicator: "critical" } }), AT).state).toBe("down");
  });
  it("never blames the vendor for our own network", () => {
    expect(readStatuspage({ ok: false, status: 0, json: null, latencyMs: 1, error: "unreachable" }, AT).state).toBe("unknown");
  });
});

describe("runChecks", () => {
  it("runs only configured checks and fetches each URL once", async () => {
    const calls: string[] = [];
    const fakeFetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      calls.push(url);
      const body = url.includes("omai")
        ? { ok: true, sources: [{ source: "sap", age_minutes: 5, stale: false }] }
        : { status: "ok", database: true };
      return new Response(JSON.stringify(body), { status: 200 });
    }) as typeof fetch;

    const payload = await runChecks(
      { MGMG_API_URL: "https://mgmg.example.com", OMAI_API_URL: "https://omai.example.com/", HUB_PUBLIC_STATUS: "off" },
      fakeFetch,
      () => 0,
      () => new Date(AT),
    );

    expect(calls.sort()).toEqual(["https://mgmg.example.com/health", "https://omai.example.com/health"]);
    expect(payload.results.mgmg?.state).toBe("up");
    expect(payload.results.omai?.state).toBe("up");
    expect(payload.results.sap).toMatchObject({ state: "up", ageMinutes: 5, authoritative: true });
    expect(payload.results.onec?.state).toBe("unknown"); // listed nowhere in OMAI's answer
    expect(payload.results.aipro).toBeUndefined(); // AIPRO_API_URL not set
    expect(payload.results.github).toBeUndefined(); // public status pages switched off
    expect(payload.checkedAt).toBe(AT);
  });

  it("never throws when a service is down", async () => {
    const failing = (async () => {
      throw new TypeError("fetch failed");
    }) as typeof fetch;
    const payload = await runChecks({ MGMG_API_URL: "https://mgmg.example.com" }, failing, () => 0, () => new Date(AT));
    expect(payload.results.mgmg).toMatchObject({ state: "down", detail: "unreachable" });
    expect(payload.results.github?.state).toBe("unknown");
  });
});

describe("connectorInfo", () => {
  it("lists env names and whether each is set — never values", () => {
    const info = connectorInfo({ MGMG_API_URL: "https://secret.example.com" });
    const mgmg = info.find((c) => c.id === "MGMG_API_URL");
    expect(mgmg).toMatchObject({ env: "MGMG_API_URL", configured: true });
    expect(JSON.stringify(info)).not.toContain("secret.example.com");
    expect(info.find((c) => c.id === "OMAI_API_URL")?.platformIds).toEqual(["omai", "sap", "onec", "billz"]);
  });
});

describe("resolveLinks", () => {
  it("builds product links from settings and validates Telegram usernames", () => {
    const links = resolveLinks({ MGMG_API_URL: "https://mgmg.example.com/", OPS_BOT_USERNAME: "@mgmg_ops_bot", ADMIN_BOT_USERNAME: "bad name!" });
    expect(links.pulse?.[0]?.href).toBe("https://mgmg.example.com/pulse");
    expect(links["ops-bot"]?.[0]?.href).toBe("https://t.me/mgmg_ops_bot");
    expect(links["admin-bot"]?.map((l) => l.href)).toEqual(["https://github.com/emjiemai/mgmg-agents"]);
  });
});

describe("catalog", () => {
  it("has unique ids and complete translations", () => {
    const ids = PLATFORMS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PLATFORMS) {
      for (const text of [p.name, p.purpose, p.note, p.cadence, p.access]) {
        if (!text) continue;
        expect(text.uz.trim(), p.id).not.toBe("");
        expect(text.en.trim(), p.id).not.toBe("");
        expect(text.ru.trim(), p.id).not.toBe("");
      }
    }
  });
  it("gives every non-operational platform a note", () => {
    for (const p of PLATFORMS) if (p.declared !== "operational") expect(p.note, p.id).toBeDefined();
  });
});
