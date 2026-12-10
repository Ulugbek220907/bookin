export const dynamic = "force-dynamic";

/** Liveness for Render's health check. */
export function GET() {
  return Response.json({ status: "ok", service: "emjiem-hub" });
}
