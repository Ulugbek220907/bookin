import { connection } from "next/server";

import { AutomationsView } from "@/components/views/AutomationsView";
import { title } from "@/lib/server-lang";
import { S } from "@/lib/strings";

export async function generateMetadata() {
  return title(S.nav.automations);
}

export default async function AutomationsPage() {
  await connection();
  return <AutomationsView serverNow={new Date().toISOString()} />;
}
