import { PlatformsView } from "@/components/views/PlatformsView";
import { parseFilter } from "@/lib/filters";
import { title } from "@/lib/server-lang";
import { S } from "@/lib/strings";

export async function generateMetadata() {
  return title(S.nav.platforms);
}

export default async function PlatformsPage({ searchParams }: { searchParams: Promise<{ filter?: string | string[] }> }) {
  const filter = parseFilter((await searchParams).filter);
  return <PlatformsView initialFilter={filter} />;
}
