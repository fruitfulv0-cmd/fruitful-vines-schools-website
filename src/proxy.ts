import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function hasSessionCookie(req: NextRequest) {
  return Boolean(
    req.cookies.get("authjs.session-token")?.value ||
    req.cookies.get("__Secure-authjs.session-token")?.value
  );
}

export default function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;

  if (!path.startsWith("/portal")) return NextResponse.next();
  if (path === "/portal/login") return NextResponse.next();

  if (!hasSessionCookie(req)) {
    return NextResponse.redirect(new URL("/portal/login", req.nextUrl.origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/portal/:path*"],
};
