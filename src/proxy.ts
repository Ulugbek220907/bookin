import { NextResponse, type NextRequest } from "next/server";

import { credentialsMatch, gateConfigured } from "@/lib/gate";

export function proxy(request: NextRequest) {
  const env = process.env;
  if (!gateConfigured(env)) return NextResponse.next();
  if (credentialsMatch(request.headers.get("authorization"), env.HUB_USERNAME!, env.HUB_PASSWORD!)) {
    return NextResponse.next();
  }
  return new NextResponse("Sign in to EMJIEM Hub", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="EMJIEM Hub", charset="UTF-8"', "cache-control": "no-store" },
  });
}

export const config = {
  matcher: ["/((?!api/health|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
