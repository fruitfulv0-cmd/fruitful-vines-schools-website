import { auth } from "@/lib/auth/config";
import { NextResponse } from "next/server";

export default auth((req) => {
    const isLoggedIn = !!req.auth;
    const userRole = req.auth?.user?.role;
    const { nextUrl } = req;

    if (nextUrl.pathname === "/admin" || nextUrl.pathname.startsWith("/admin/")) {
        const targetPath = nextUrl.pathname === "/admin/login"
            ? "/portal/login"
            : nextUrl.pathname === "/admin"
                ? "/portal/admin"
                : nextUrl.pathname.replace(/^\/admin/, "/portal/admin");
        return NextResponse.redirect(new URL(targetPath + nextUrl.search, nextUrl));
    }

    const isPortalRoute = nextUrl.pathname.startsWith("/portal");
    const isAuthRoute =
        nextUrl.pathname.startsWith("/portal/login");

    // 1. Redirect logged-in users away from login pages
    if (isAuthRoute) {
        if (isLoggedIn) {
            if (userRole === "admin") {
                return NextResponse.redirect(new URL("/portal/admin", nextUrl));
            } else if (userRole === "teacher") {
                return NextResponse.redirect(new URL("/portal/teacher", nextUrl));
            } else if (userRole === "student") {
                return NextResponse.redirect(new URL("/portal/student", nextUrl));
            } else {
                return NextResponse.redirect(new URL("/portal", nextUrl));
            }
        }
        return null;
    }

    // 2. Protect Portal Routes
    if (isPortalRoute && !nextUrl.pathname.startsWith("/portal/login")) {
        if (!isLoggedIn) {
            return NextResponse.redirect(new URL("/portal/login", nextUrl));
        }

        // Role-based sub-route protection
        if (nextUrl.pathname.startsWith("/portal/teacher") && userRole !== "teacher") {
            return NextResponse.redirect(new URL("/portal", nextUrl));
        }
        if (nextUrl.pathname.startsWith("/portal/student") && userRole !== "student") {
            // Allow parents to see student pages? For now strict lock.
            return NextResponse.redirect(new URL("/portal", nextUrl));
        }

        if (nextUrl.pathname.startsWith("/portal/admin") && userRole !== "admin") {
            return NextResponse.redirect(new URL("/portal/unauthorized", nextUrl));
        }

        return null;
    }

    return null;
});

// Optionally, don't invoke Middleware on some paths
export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
