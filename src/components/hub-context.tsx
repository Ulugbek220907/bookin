"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { HTML_LANG, LANG_COOKIE, THEME_COOKIE, type L, type Lang, type Theme } from "@/lib/i18n";
import type { ResolvedLink } from "@/lib/links";
import { PLATFORMS, type Health, type Platform } from "@/lib/platforms";
import { effectiveHealth, summarize, type StatusPayload, type Summary } from "@/lib/status";

const POLL_MS = 60_000;

interface HubState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (text: L) => string;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  status: StatusPayload | null;
  checking: boolean;
  refresh: () => void;
  health: (platform: Platform) => Health;
  summary: Summary;
  links: Record<string, ResolvedLink[]>;
  inspected: string | null;
  inspect: (platformId: string | null) => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
}

const HubContext = createContext<HubState | null>(null);

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
}

export function HubProvider({
  initialLang,
  initialTheme,
  links,
  children,
}: {
  initialLang: Lang;
  initialTheme: Theme;
  links: Record<string, ResolvedLink[]>;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const [status, setStatus] = useState<StatusPayload | null>(null);
  const [checking, setChecking] = useState(true);
  const [inspected, setInspected] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const inflight = useRef<AbortController | null>(null);

  const load = useCallback(async (fresh: boolean) => {
    inflight.current?.abort();
    const controller = new AbortController();
    inflight.current = controller;
    setChecking(true);
    try {
      const response = await fetch(`/api/status${fresh ? "?fresh=1" : ""}`, { signal: controller.signal, cache: "no-store" });
      if (response.ok) setStatus((await response.json()) as StatusPayload);
    } catch {
      // keep the last good answer; the declared catalog still shows
    } finally {
      if (inflight.current === controller) setChecking(false);
    }
  }, []);

  useEffect(() => {
    // first load after mount, then a quiet poll while the tab is visible
    const first = setTimeout(() => void load(false), 0);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load(false);
    }, POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      inflight.current?.abort();
    };
  }, [load]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    writeCookie(LANG_COOKIE, next);
    document.documentElement.lang = HTML_LANG[next];
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    writeCookie(THEME_COOKIE, next);
    document.documentElement.dataset.theme = next;
  }, []);

  // ⌘K / Ctrl+K opens the palette from anywhere
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo<HubState>(() => {
    const results = status?.results ?? {};
    return {
      lang,
      setLang,
      t: (text: L) => text[lang],
      theme,
      setTheme,
      status,
      checking,
      refresh: () => void load(true),
      health: (platform: Platform) => effectiveHealth(platform.declared, results[platform.id]),
      summary: summarize(results, PLATFORMS),
      links,
      inspected,
      inspect: setInspected,
      paletteOpen,
      setPaletteOpen,
    };
  }, [lang, setLang, theme, setTheme, status, checking, load, links, inspected, paletteOpen]);

  return <HubContext.Provider value={value}>{children}</HubContext.Provider>;
}

export function useHub(): HubState {
  const value = useContext(HubContext);
  if (!value) throw new Error("useHub must be used inside <HubProvider>");
  return value;
}

/** The current time, updated every 30 s — null until mounted, so server and client markup always match. */
export function useNow(intervalMs = 30_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [intervalMs]);
  return now;
}
