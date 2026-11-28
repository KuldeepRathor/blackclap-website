import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// UX guard only: send visitors without an admin session cookie to the login
// page. The backend validates the token on every request, so this is not the
// security boundary.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  if (!request.cookies.has("admin_token")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
