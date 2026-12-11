
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = (
  process.env.BACKEND_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const secureCookie = process.env.NODE_ENV === "production";

function clearAuthCookies(response: NextResponse) {
  response.cookies.set("geotrack_access", "", {
    httpOnly: true,
    secure: secureCookie,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  response.cookies.set("geotrack_refresh", "", {
    httpOnly: true,
    secure: secureCookie,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}

export async function POST(request: NextRequest) {
  // Protect the cookie-authenticated logout endpoint against cross-origin requests.
  const origin = request.headers.get("origin");

  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json(
      { detail: "Invalid request origin." },
      { status: 403 }
    );
  }

  const refreshToken =
    request.cookies.get("geotrack_refresh")?.value;

  let refreshTokenRevoked = false;

  // Ask Django to blacklist the refresh token.
  if (refreshToken) {
    try {
      const backendResponse = await fetch(
        `${BACKEND_URL}/api/token/logout/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            refresh: refreshToken,
          }),
          cache: "no-store",
        }
      );

      refreshTokenRevoked = backendResponse.ok;
    } catch {
      // Local logout must still happen if Django is unavailable.
      refreshTokenRevoked = false;
    }
  }

  const response = NextResponse.json({
    authenticated: false,
    refreshTokenRevoked,
    message: refreshTokenRevoked
      ? "Logged out. Refresh token revoked successfully."
      : "Local session cleared. Server-side token revocation could not be confirmed.",
  });

  return clearAuthCookies(response);
}
