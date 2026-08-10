"use client";

import { motion } from "framer-motion";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { MAX_PREFERENCES } from "@/lib/constants";
import { formatScore } from "@/lib/utils";
import type { Preference } from "@/lib/types";

export function PreferenceList({
  prefs,
  onSelectSlot,
  onEdit,
  onDelete,
}: {
  prefs: Preference[];
  onSelectSlot: (slot: number) => void;
  onEdit: (pref: Preference) => void;
  onDelete: (pref: Preference) => void;
}) {
  const byNumber = new Map(prefs.map((p) => [p.preferenceNumber, p]));

  return (
    <section
      aria-label="قائمة الرغبات"
      className="overflow-hidden rounded-2xl border border-line bg-card shadow-soft"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-gradient-to-l from-primary-soft/70 via-purple-soft/60 to-transparent px-4 py-3">
        <h2 className="text-sm font-bold text-ink">
          قائمة الرغبات ({MAX_PREFERENCES})
        </h2>
        <p className="text-xs text-ink-soft">اضغط على أي رقم لاختيار رغبتك</p>
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: MAX_PREFERENCES }, (_, i) => i + 1).map((num) => {
          const pref = byNumber.get(num);
          return (
            <PreferenceRow
              key={num}
              number={num}
              pref={pref}
              onSelectSlot={onSelectSlot}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          );
        })}
      </div>
    </section>
  );
}

function PreferenceRow({
  number,
  pref,
  onSelectSlot,
  onEdit,
  onDelete,
}: {
  number: number;
  pref: Preference | undefined;
  onSelectSlot: (slot: number) => void;
  onEdit: (pref: Preference) => void;
  onDelete: (pref: Preference) => void;
}) {
  const filled = pref != null;
  const padded = String(number).padStart(2, "0");
  const label = filled
    ? `الرغبة رقم ${padded}: ${pref!.institution.name}. اضغط للتعديل`
    : `الرغبة رقم ${padded}: اختر رغبة`;

  function handleActivate() {
    if (filled && pref) onEdit(pref);
    else onSelectSlot(number);
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleActivate();
        }
      }}
      className="group flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2 transition-all duration-200 ease-in-out hover:-translate-y-0.5 hover:bg-primary-soft/60 hover:shadow-card focus-visible:bg-primary-soft/60 focus-visible:outline-none"
    >
      <span
        className={`w-10 shrink-0 rounded-lg py-1 text-center text-sm font-extrabold transition-all duration-200 ${
          filled
            ? "bg-gradient-to-bl from-primary to-purple text-white shadow-glow"
            : "bg-slate-100 text-ink-mute group-hover:bg-primary/15 group-hover:text-primary group-hover:shadow-glow"
        }`}
      >
        {padded}
      </span>

      <div className="min-w-0 flex-1">
        {filled && pref ? (
          <>
            <p className="truncate text-sm font-semibold text-ink">
              {pref.institution.name}
            </p>
            <p className="text-xs text-ink-soft">
              {formatScore(pref.institution.previousMinimumScore)}%
              {pref.institution.previousMinimumScore > 0
                ? " · تنسيق العام السابق"
                : " · الحد الأدنى غير محدد"}
            </p>
          </>
        ) : (
          <p className="flex items-center gap-1.5 text-sm text-ink-mute">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>اختر رغبة</span>
          </p>
        )}
      </div>

      {filled && pref && (
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={`تعديل الرغبة رقم ${padded}`}
            onClick={(e) => {
              e.stopPropagation();
              onEdit(pref);
            }}
            className="rounded-lg p-2 text-ink-mute transition-all duration-200 hover:bg-primary-soft hover:text-primary"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`حذف الرغبة رقم ${padded}`}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(pref);
            }}
            className="rounded-lg p-2 text-ink-mute transition-all duration-200 hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </motion.div>
  );
}
