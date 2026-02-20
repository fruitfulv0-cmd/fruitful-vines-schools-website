import { auth } from "@/lib/auth/config";
import { NextResponse } from "next/server";

export default auth((req) => {
    const isLoggedIn = !!req.auth;
    const userRole = req.auth?.user?.role;
    const { nextUrl } = req;

    const isPortalRoute = nextUrl.pathname.startsWith("/portal");
    const isAuthRoute =
        nextUrl.pathname.startsWith("/portal/login");

    // 1. Redirect logged-in users away from login pages
    if (isAuthRoute) {
        if (isLoggedIn) {
            if (userRole === "super_admin") {
                return NextResponse.redirect(new URL("/portal/superadmin", nextUrl));
            } else if (userRole === "admin") {
                return NextResponse.redirect(new URL("/portal/admin", nextUrl));
            } else if (userRole === "hod") {
                return NextResponse.redirect(new URL("/portal/hod", nextUrl));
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

        if (nextUrl.pathname.startsWith("/portal/admin") && !["admin", "super_admin"].includes(userRole ?? "")) {
            return NextResponse.redirect(new URL("/portal/unauthorized", nextUrl));
        }

        if (nextUrl.pathname.startsWith("/portal/superadmin") && userRole !== "super_admin") {
            return NextResponse.redirect(new URL("/portal/unauthorized", nextUrl));
        }

        if (nextUrl.pathname.startsWith("/portal/hod") && userRole !== "hod") {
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
