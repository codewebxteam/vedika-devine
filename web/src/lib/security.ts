import { NextRequest } from "next/server";
import { getAdminAuth } from "./firebaseAdmin";

const ALLOWED_ORIGINS = new Set<string>([
  "https://www.vedikadivine.com",
  "https://vedikadivine.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:8081",
  "http://127.0.0.1:8081",
]);

function isAllowedOrigin(origin: string): boolean {
  if (ALLOWED_ORIGINS.has(origin)) return true;
  // Allow Vercel preview deployments for this project
  if (/^https:\/\/vedika-[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
    return true;
  }
  return false;
}

export function getCorsHeaders(req: NextRequest): Record<string, string> {
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    Vary: "Origin",
  };

  if (origin && isAllowedOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

export class ApiAuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export interface VerifiedRequestUser {
  uid: string;
  email: string | null;
}

/**
 * Verifies the Firebase ID token passed in the Authorization Bearer header.
 * Guarantees the caller is a real authenticated Firebase user.
 */
export async function verifyRequestUser(
  req: NextRequest
): Promise<VerifiedRequestUser> {
  const authHeader = req.headers.get("authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const idToken = match?.[1]?.trim();

  if (!idToken) {
    throw new ApiAuthError(
      "Authentication required. Please sign in and retry.",
      401
    );
  }

  const auth = (() => {
    try {
      return getAdminAuth();
    } catch (err: any) {
      throw new ApiAuthError(
        err?.message || "Server Firebase Admin credentials are not configured.",
        500
      );
    }
  })();

  try {
    const decoded = await auth.verifyIdToken(idToken, true);
    return {
      uid: decoded.uid,
      email: decoded.email || null,
    };
  } catch (err: any) {
    throw new ApiAuthError(
      err?.code === "auth/id-token-revoked"
        ? "Session expired. Please sign in again."
        : "Invalid or expired authentication token. Please sign in again.",
      401
    );
  }
}
