import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COOKIE_ACCESS, verifyAccessToken } from "@/lib/jwt";

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get(COOKIE_ACCESS)?.value;

    // 1. Resolve active cryptographic security session context
    const session = token ? await verifyAccessToken(token) : null;

    // 2. Gateway Guard Rule: If unauthenticated, prohibit interior app folder pathways
    if (!session) {
        if (pathname.startsWith("/admin") || pathname.startsWith("/employee")) {
            return NextResponse.redirect(new URL("/login", request.url));
        }
        return NextResponse.next();
    }

    // 3. Isolated Onboarding Status Rule: Redirect PENDING/REJECTED staff out of workspaces
    if (session.status !== "ACTIVE" && (pathname.startsWith("/admin") || pathname.startsWith("/employee"))) {
        // Admins are bypass-exempt from the standard active profile checks
        if (session.role !== "ADMIN") {
            // Clear access parameters and boot to login safely
            const response = NextResponse.redirect(new URL("/login?error=onboarding_pending", request.url));
            response.cookies.delete(COOKIE_ACCESS);
            return response;
        }
    }

    // 4. Role Isolation Rule: Redirect cross-scoped panel violations
    if (pathname.startsWith("/admin") && session.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/employee/dashboard", request.url));
    }

    if (pathname.startsWith("/employee") && session.role !== "EMPLOYEE") {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }

    // 5. Authenticated Loop Protection: Prevent active accounts from viewing authentication options
    if (session && (pathname === "/login" || pathname === "/register")) {
        const destination = session.role === "ADMIN" ? "/admin/dashboard" : "/employee/dashboard";
        return NextResponse.redirect(new URL(destination, request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*", "/employee/:path*", "/login", "/register"],
};
