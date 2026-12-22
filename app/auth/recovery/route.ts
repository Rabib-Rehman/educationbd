import { NextResponse } from "next/server";
import { RECOVERY_COOKIE } from "@/lib/auth/recovery";

/**
 * Removes the recovery marker once the new password is saved. A Route Handler,
 * not a Server Action, so the page is not re-rendered over the success message.
 */
export function DELETE() {
  const response = new NextResponse(null, { status: 204 });
  response.cookies.delete(RECOVERY_COOKIE);
  return response;
}
