import { connection } from "next/server";

import { OverviewView } from "@/components/views/OverviewView";
import { title } from "@/lib/server-lang";
import { S } from "@/lib/strings";

export async function generateMetadata() {
  return title(S.nav.overview);
}

export default async function OverviewPage() {
  await connection();
  return <OverviewView serverNow={new Date().toISOString()} />;
}
