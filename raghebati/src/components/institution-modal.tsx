"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Check, Search, X } from "lucide-react";
import { formatScore } from "@/lib/utils";
import type { Institution } from "@/lib/types";
import { InstitutionListSkeleton } from "@/components/ui/skeleton";

export function InstitutionModal({
  open,
  slot,
  institutions,
  selectedByInstitution,
  loading,
  onSelect,
  onClose,
}: {
  open: boolean;
  slot: number | null;
  institutions: Institution[];
  selectedByInstitution: Map<string, number>;
  loading: boolean;
  onSelect: (institution: Institution) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setQuery("");
    }
  }

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => searchRef.current?.focus(), 50);
      return () => window.clearTimeout(t);
    }
  }, [open, slot]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return institutions;
    return institutions.filter((inst) => inst.name.includes(q));
  }, [institutions, query]);

  const selectedSlot = slot;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 grid items-end justify-items-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="institution-modal-title"
            className="relative flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-card shadow-card sm:max-h-[80vh] sm:rounded-2xl"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-primary via-purple to-accent"
            />
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <div>
                <h2 id="institution-modal-title" className="text-base font-bold text-ink">
                  اختر رغبتك
                </h2>
                <p className="text-xs text-ink-soft">
                  {selectedSlot != null
                    ? `الرغبة رقم ${String(selectedSlot).padStart(2, "0")} من ${institutions.length} مؤسسة`
                    : "اختر مؤسسة من القائمة"}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق نافذة الاختيار"
                className="rounded-lg p-2 text-ink-mute transition-all duration-200 hover:bg-slate-100 hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-line px-4 py-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-ink-mute"
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث عن جامعة أو معهد..."
                  aria-label="ابحث عن مؤسسة"
                  className="h-11 w-full rounded-xl border border-line bg-surface ps-10 pe-4 text-sm text-ink placeholder:text-ink-mute transition-all duration-200 hover:border-primary/30 focus:border-primary focus:shadow-glow focus:outline-none focus:ring-4 focus:ring-primary/15"
                />
              </div>
            </div>

            <div className="scrollbar-thin flex-1 overflow-y-auto p-2">
              {loading ? (
                <InstitutionListSkeleton />
              ) : filtered.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <p className="text-sm font-medium text-ink">لم يتم العثور على مؤسسة</p>
                  <p className="mt-1 text-xs text-ink-mute">
                    جرّب البحث باسم آخر أو أزل فلتر المجموع.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {filtered.map((inst) => {
                    const selectedInSlot = selectedByInstitution.get(inst.id);
                    const isHere = selectedInSlot === selectedSlot;
                    const isElsewhere = selectedInSlot != null && !isHere;
                    return (
                      <li key={inst.id}>
                        <button
                          type="button"
                          disabled={isHere}
                          onClick={() => onSelect(inst)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-start transition-all duration-200 ${
                            isHere
                              ? "cursor-default bg-gradient-to-l from-secondary-soft to-success-soft shadow-soft"
                              : "hover:-translate-y-0.5 hover:bg-primary-soft/60 hover:shadow-card"
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${
                              isHere ? "bg-secondary" : "bg-primary-soft text-primary"
                            }`}
                          >
                            {isHere || isElsewhere ? (
                              <Check className="h-5 w-5" aria-hidden="true" />
                            ) : (
                              <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-ink">
                              {inst.name}
                            </span>
                            <span className="mt-0.5 block text-xs text-ink-soft">
                              {inst.previousMinimumScore > 0
                                ? `تنسيق العام السابق: ${formatScore(inst.previousMinimumScore)}%`
                                : "الحد الأدنى غير محدد"}
                            </span>
                          </span>
                          <span className="shrink-0">
                            {isHere ? (
                              <span className="rounded-full bg-gradient-to-l from-secondary to-success px-2.5 py-1 text-xs font-semibold text-white shadow-glow-teal">
                                مختارة هنا
                              </span>
                            ) : isElsewhere ? (
                              <span className="text-xs font-medium text-primary">
                                موجودة في الرغبة {String(selectedInSlot).padStart(2, "0")}
                              </span>
                            ) : (
                              <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
                                اختيار
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
