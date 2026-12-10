import { SettingsView } from "@/components/views/SettingsView";
import { title } from "@/lib/server-lang";
import { S } from "@/lib/strings";

export async function generateMetadata() {
  return title(S.nav.settings);
}

export default function SettingsPage() {
  return <SettingsView />;
}
