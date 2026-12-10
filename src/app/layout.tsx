import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { HubProvider } from "@/components/hub-context";
import { CommandPalette } from "@/components/shell/CommandPalette";
import { Inspector } from "@/components/shell/Inspector";
import { Sidebar } from "@/components/shell/Sidebar";
import { TabBar } from "@/components/shell/TabBar";
import { HTML_LANG } from "@/lib/i18n";
import { resolveLinks } from "@/lib/links";
import { getLang, getTheme } from "@/lib/server-lang";
import { S } from "@/lib/strings";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "EMJIEM Hub", template: "%s · EMJIEM Hub" },
  description: "One place for every platform the ЭМЖИЕМ group runs — state, connections, automations and access.",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "EMJIEM Hub", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [lang, theme] = await Promise.all([getLang(), getTheme()]);
  const links = resolveLinks();
  return (
    <html lang={HTML_LANG[lang]} data-theme={theme} suppressHydrationWarning>
      <body>
        <HubProvider initialLang={lang} initialTheme={theme} links={links}>
          <a
            href="#main"
            className="sr-only z-[70] rounded-full bg-tint-fill px-4 py-2 text-subhead font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            {S.skip[lang]}
          </a>
          <Sidebar />
          <main id="main" className="min-h-dvh lg:pl-[264px]">
            {children}
          </main>
          <TabBar />
          <Inspector />
          <CommandPalette />
        </HubProvider>
      </body>
    </html>
  );
}
