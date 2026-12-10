import { MapView } from "@/components/views/MapView";
import { title } from "@/lib/server-lang";
import { S } from "@/lib/strings";

export async function generateMetadata() {
  return title(S.nav.map);
}

export default function MapPage() {
  return <MapView />;
}
