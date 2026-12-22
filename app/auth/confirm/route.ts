import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { RECOVERY_COOKIE, RECOVERY_MAX_AGE_SECONDS } from "@/lib/auth/recovery";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const allowedTypes: EmailOtpType[] = ["signup", "email", "recovery", "invite"];

/**
 * Where every authentication email link lands.
 *  - `?token_hash=&type=`  custom email templates; works on any device.
 *  - `?code=`              default templates; works in the same browser only.
 * Destinations are fixed here, so a link cannot redirect somewhere else.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const code = params.get("code");
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));

  if (!isSupabaseConfigured()) return to("/auth/error");

  const supabase = await createClient();
  let userId: string | undefined;
  let needsPassword = false;

  if (tokenHash && type && allowedTypes.includes(type)) {
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) {
      userId = data.user?.id;
      needsPassword = type === "recovery" || type === "invite";
    }
  } else if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      userId = data.user?.id;
      needsPassword = "redirectType" in data && data.redirectType === "recovery";
    }
  }

  if (!userId) return to("/auth/error");
  if (!needsPassword) return to("/dashboard");

  const response = to("/update-password");
  response.cookies.set(RECOVERY_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: RECOVERY_MAX_AGE_SECONDS,
  });
  return response;
}
