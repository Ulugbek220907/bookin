import { AccessView } from "@/components/views/AccessView";
import { title } from "@/lib/server-lang";
import { S } from "@/lib/strings";

export async function generateMetadata() {
  return title(S.nav.access);
}

export default function AccessPage() {
  return <AccessView />;
}
