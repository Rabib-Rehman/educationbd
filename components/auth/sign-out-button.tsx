"use client";

import { useState } from "react";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

/** Reusable logout action. Signs out this device only. */
export function SignOutButton({ className }: { className?: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signOut() {
    setPending(true);
    setError(null);
    try {
      const { error } = await createClient().auth.signOut({ scope: "local" });
      if (!error) {
        // A full page load clears anything cached for the signed-in user.
        // Deliberately a full load, to drop the client router cache.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/login");
        return;
      }
    } catch {
      // Handled below.
    }
    setError("Could not sign out. Check your connection and try again.");
    setPending(false);
  }

  return (
    <div className="space-y-3">
      <FormAlert message={error} />
      <Button variant="secondary" className={className} disabled={pending} onClick={signOut}>
        {pending ? "Signing out…" : "Sign out"}
      </Button>
    </div>
  );
}
