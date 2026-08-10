"use client";

import { useState } from "react";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/toast";

export function ScoreFilter({
  appliedScore,
  onApply,
  onClear,
}: {
  appliedScore: number | null;
  onApply: (score: number) => void;
  onClear: () => void;
}) {
  const [value, setValue] = useState(appliedScore != null ? String(appliedScore) : "");
  const [error, setError] = useState<string | undefined>();
  const toast = useToast();

  function handleApply() {
    const trimmed = value.trim();
    if (!trimmed) {
      setError("يرجى إدخال مجموعك.");
      return;
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0 || num > 100) {
      setError("يرجى إدخال مجموع صحيح بين 0 و100.");
      return;
    }
    setError(undefined);
    onApply(num);
    toast.success("تم تطبيق المجموع بنجاح.");
  }

  return (
    <div className="rounded-2xl border border-line bg-card p-5 shadow-soft transition-all duration-200 hover:shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2.5 text-sm font-extrabold text-ink">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-bl from-primary to-purple text-white shadow-glow">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </span>
          مجموعك في الثانوية
        </h2>
        {appliedScore != null && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 rounded-full bg-gradient-to-l from-secondary to-success px-2.5 py-1 text-xs font-semibold text-white shadow-glow-teal transition-all duration-200 hover:brightness-105"
            aria-label="إزالة فلتر المجموع"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {appliedScore}
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
        أدخل مجموعك لنعرض لك المؤسسات المتوقعة لك بناءً على تنسيق العام السابق.
      </p>
      <div className="mt-3 flex items-end gap-2">
        <div className="flex-1">
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step="0.01"
            placeholder="مثال: 75.50"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(undefined);
            }}
            error={error}
            aria-label="أدخل مجموعك"
          />
        </div>
        <Button onClick={handleApply}>تطبيق</Button>
      </div>
    </div>
  );
}
