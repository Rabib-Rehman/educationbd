import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "accent" | "dark";

const tones: Record<Tone, string> = {
  neutral: "bg-periwinkle-100 text-navy-800",
  accent: "bg-orange-100 text-orange-700",
  dark: "border border-white/25 bg-white/10 text-white",
};

/** A small label, such as a category or "Soon". */
export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentPropsWithoutRef<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-sm font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
