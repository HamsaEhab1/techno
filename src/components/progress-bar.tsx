"use client";

import { motion } from "framer-motion";

export function ProgressBar({
  filled,
  total,
}: {
  filled: number;
  total: number;
}) {
  const percent = Math.min(100, Math.round((filled / total) * 100));

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-ink">الرغبات المكتملة</span>
        <span className="font-extrabold text-primary">
          {filled} / {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={filled}
        aria-label="نسبة إكمال الرغبات"
        className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100 shadow-soft"
      >
        <motion.div
          className="relative h-full rounded-full bg-gradient-to-l from-primary via-purple to-secondary shadow-glow-teal"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-shimmer rounded-full bg-gradient-to-l from-transparent via-white/40 to-transparent"
            style={{ backgroundSize: "200% 100%" }}
          />
        </motion.div>
      </div>
    </div>
  );
}
