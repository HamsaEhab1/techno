import { Info } from "lucide-react";
import { DISCLAIMER } from "@/lib/constants";

export function DisclaimerBanner() {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-xl border border-orange/30 bg-gradient-to-l from-orange-soft to-accent-soft px-4 py-3 text-sm leading-relaxed text-ink-soft shadow-soft"
    >
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-bl from-orange to-accent text-white shadow-glow-pink">
        <Info className="h-4 w-4" aria-hidden="true" />
      </span>
      <p>{DISCLAIMER}</p>
    </div>
  );
}
