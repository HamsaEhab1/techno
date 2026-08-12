"use client";

import { useState } from "react";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { MAX_PREFERENCES } from "@/lib/constants";
import { formatScore } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Preference } from "@/lib/types";

type DragState = { fromSlot: number; overSlot: number | null } | null;

type DragHandlers = {
  drag: DragState;
  onDragStart: (e: React.DragEvent<HTMLElement>, slot: number) => void;
  onDragOver: (e: React.DragEvent<HTMLElement>, slot: number) => void;
  onDrop: (e: React.DragEvent<HTMLElement>, slot: number) => void;
  onDragEnd: () => void;
};

export function PreferenceList({
  prefs,
  onSelectSlot,
  onEdit,
  onDelete,
  onReorder,
}: {
  prefs: Preference[];
  onSelectSlot: (slot: number) => void;
  onEdit: (pref: Preference) => void;
  onDelete: (pref: Preference) => void;
  onReorder: (fromSlot: number, toSlot: number) => void;
}) {
  const byNumber = new Map(prefs.map((p) => [p.preferenceNumber, p]));
  const [drag, setDrag] = useState<DragState>(null);

  function handleDragStart(e: React.DragEvent<HTMLElement>, slot: number) {
    if (!byNumber.has(slot)) {
      e.preventDefault();
      return;
    }
    setDrag({ fromSlot: slot, overSlot: null });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(slot));
  }

  function handleDragOver(e: React.DragEvent<HTMLElement>, slot: number) {
    e.preventDefault();
    if (!drag) return;
    setDrag((prev) =>
      prev && prev.overSlot !== slot ? { ...prev, overSlot: slot } : prev,
    );
    const threshold = 80;
    if (e.clientY < threshold) {
      window.scrollBy(0, -14);
    } else if (e.clientY > window.innerHeight - threshold) {
      window.scrollBy(0, 14);
    }
  }

  function handleDrop(e: React.DragEvent<HTMLElement>, slot: number) {
    e.preventDefault();
    e.stopPropagation();
    if (drag && drag.fromSlot !== slot) onReorder(drag.fromSlot, slot);
    setDrag(null);
  }

  function handleContainerDrop(e: React.DragEvent<HTMLElement>) {
    e.preventDefault();
    setDrag(null);
  }

  const handlers: DragHandlers = {
    drag,
    onDragStart: handleDragStart,
    onDragOver: handleDragOver,
    onDrop: handleDrop,
    onDragEnd: () => setDrag(null),
  };

  return (
    <section
      aria-label="قائمة الرغبات"
      className="overflow-hidden rounded-2xl border border-line bg-card shadow-soft"
      onDrop={handleContainerDrop}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-gradient-to-l from-primary-soft/70 via-purple-soft/60 to-transparent px-4 py-3">
        <h2 className="text-sm font-bold text-ink">
          قائمة الرغبات ({MAX_PREFERENCES})
        </h2>
        <p className="text-xs text-ink-soft">
          اضغط على أي رقم لاختيار رغبتك، واسحب أي رغبة لتغيير مكانها
        </p>
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: MAX_PREFERENCES }, (_, i) => i + 1).map((num) => {
          const pref = byNumber.get(num);
          return (
            <PreferenceRow
              key={num}
              number={num}
              pref={pref}
              handlers={handlers}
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
  handlers,
  onSelectSlot,
  onEdit,
  onDelete,
}: {
  number: number;
  pref: Preference | undefined;
  handlers: DragHandlers;
  onSelectSlot: (slot: number) => void;
  onEdit: (pref: Preference) => void;
  onDelete: (pref: Preference) => void;
}) {
  const filled = pref != null;
  const padded = String(number).padStart(2, "0");
  const label = filled
    ? `الرغبة رقم ${padded}: ${pref!.institution.name}. اضغط للتعديل`
    : `الرغبة رقم ${padded}: اختر رغبة`;
  const isSource = handlers.drag?.fromSlot === number;
  const isDropTarget = handlers.drag?.overSlot === number;

  function handleActivate() {
    if (filled && pref) onEdit(pref);
    else onSelectSlot(number);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      draggable={filled}
      onDragStart={(e) => handlers.onDragStart(e, number)}
      onDragOver={(e) => handlers.onDragOver(e, number)}
      onDrop={(e) => handlers.onDrop(e, number)}
      onDragEnd={handlers.onDragEnd}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleActivate();
        }
      }}
      className={cn(
        "group flex min-h-14 select-none items-center gap-3 px-3 py-2 transition-all duration-200 ease-in-out",
        filled ? "cursor-grab" : "cursor-pointer",
        isSource && "opacity-40",
        isDropTarget && "bg-primary-soft/70 ring-2 ring-inset ring-primary/70",
        !isSource && "hover:-translate-y-0.5 hover:bg-primary-soft/60 hover:shadow-card",
        "focus-visible:bg-primary-soft/60 focus-visible:outline-none",
      )}
    >
      <span
        className={cn(
          "w-10 shrink-0 rounded-lg py-1 text-center text-sm font-extrabold transition-all duration-200",
          filled
            ? "bg-gradient-to-bl from-primary to-purple text-white shadow-glow"
            : "bg-slate-100 text-ink-mute group-hover:bg-primary/15 group-hover:text-primary group-hover:shadow-glow",
          isDropTarget && "ring-2 ring-primary",
        )}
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
            <span>{isDropTarget ? "أفلتها هنا" : "اختر رغبة"}</span>
          </p>
        )}
      </div>

      {filled && pref && (
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            draggable={false}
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
            draggable={false}
            aria-label={`حذف الرغبة رقم ${padded}`}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(pref);
            }}
            className="rounded-lg p-2 text-ink-mute transition-all duration-200 hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            aria-hidden="true"
            className="text-ink-mute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          >
            <GripVertical className="h-4 w-4" />
          </span>
        </div>
      )}
    </div>
  );
}
