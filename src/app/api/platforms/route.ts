import { CATALOG_AS_OF, PLATFORMS } from "@/lib/platforms";

export const dynamic = "force-static";

/** The catalog as JSON, for other services (the Command Center, OMAI) to read the same list. */
export function GET() {
  return Response.json({
    asOf: CATALOG_AS_OF,
    platforms: PLATFORMS.map((platform) => ({ ...platform, links: undefined })),
  });
}
