"use client";

import { motion } from "framer-motion";
import { ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({ onAddFirst }: { onAddFirst: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center shadow-soft transition-all duration-200 hover:border-primary/40 hover:shadow-card"
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-bl from-primary to-purple text-white shadow-glow">
        <ListChecks className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-extrabold text-ink">ابدأ بإضافة رغباتك</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">
        اختر الجامعات والمعاهد التي تفضّلها من القائمة ورتّبها حسب أولوياتك.
      </p>
      <Button className="mt-5" onClick={onAddFirst}>
        إضافة أول رغبة
      </Button>
    </motion.div>
  );
}
