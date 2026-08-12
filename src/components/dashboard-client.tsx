"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navbar } from "@/components/navbar";
import { DisclaimerBanner } from "@/components/ui/disclaimer-banner";
import { ScoreFilter } from "@/components/score-filter";
import { ProgressBar } from "@/components/progress-bar";
import { PreferenceList } from "@/components/preference-list";
import { InstitutionModal } from "@/components/institution-modal";
import { ConfirmationDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/toast";
import { API, MAX_PREFERENCES } from "@/lib/constants";
import type { Institution, Preference, SessionUser } from "@/lib/types";

type SavingState = "idle" | "saving" | "saved";

type ModalState = { slot: number; editingId?: string } | null;

type MoveCandidate = {
  institution: Institution;
  fromSlot: number;
  toSlot: number;
};

const SAVED_MESSAGE_TIMEOUT = 2500;

export function DashboardClient({ user }: { user: SessionUser }) {
  const toast = useToast();
  const [prefs, setPrefs] = useState<Preference[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [appliedScore, setAppliedScore] = useState<number | null>(null);
  const [modal, setModal] = useState<ModalState>(null);
  const [deleteTarget, setDeleteTarget] = useState<Preference | null>(null);
  const [moveCandidate, setMoveCandidate] = useState<MoveCandidate | null>(null);
  const [saving, setSaving] = useState<SavingState>("idle");
  const savedTimer = useRef<number | null>(null);

  const markSaved = useCallback(() => {
    setSaving("saved");
    if (savedTimer.current) window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaving("idle"), SAVED_MESSAGE_TIMEOUT);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [prefsRes, instRes] = await Promise.all([
          fetch(API.preferences),
          fetch(API.institutions),
        ]);
        if (!prefsRes.ok || !instRes.ok) throw new Error("load failed");
        const [prefsData, instData] = await Promise.all([
          prefsRes.json(),
          instRes.json(),
        ]);
        if (cancelled) return;
        setPrefs(prefsData.preferences ?? []);
        setInstitutions(instData.institutions ?? []);
      } catch {
        if (!cancelled) {
          toast.error("تعذر تحميل بياناتك. تحقق من اتصالك وحاول إعادة تحميل الصفحة.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [toast]);

  const selectedByInstitution = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of prefs) map.set(p.institutionId, p.preferenceNumber);
    return map;
  }, [prefs]);

  const filteredInstitutions = useMemo(() => {
    if (appliedScore == null) return institutions;
    return institutions.filter((i) => i.previousMinimumScore <= appliedScore);
  }, [institutions, appliedScore]);

  function openAddModal(slot: number) {
    setModal({ slot });
  }

  function openEditModal(pref: Preference) {
    setModal({ slot: pref.preferenceNumber, editingId: pref.id });
  }

  function requestDelete(pref: Preference) {
    setDeleteTarget(pref);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setPrefs((prev) => prev.filter((p) => p.id !== target.id));
    setSaving("saving");
    try {
      const res = await fetch(`${API.preferences}/${target.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "تعذر حفظ التغييرات. حاول مرة أخرى.");
      }
      setPrefs((prev) => prev.filter((p) => p.id !== target.id));
      toast.success("تم حذف الرغبة بنجاح.");
      markSaved();
    } catch (err) {
      setPrefs((prev) => [...prev, target].sort((a, b) => a.preferenceNumber - b.preferenceNumber));
      toast.error(err instanceof Error ? err.message : "تعذر حفظ التغييرات. حاول مرة أخرى.");
      setSaving("idle");
    }
  }

  async function handleSelectInstitution(institution: Institution) {
    if (!modal) return;
    const { slot, editingId } = modal;

    if (editingId) {
      await replaceInstitution(editingId, institution, slot);
      return;
    }

    const existingSlot = selectedByInstitution.get(institution.id);
    if (existingSlot != null && existingSlot !== slot) {
      setMoveCandidate({ institution, fromSlot: existingSlot, toSlot: slot });
      setModal(null);
      return;
    }
    if (existingSlot === slot) {
      setModal(null);
      return;
    }

    await createPreference(institution, slot);
  }

  async function createPreference(institution: Institution, slot: number) {
    const temp: Preference = {
      id: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      preferenceNumber: slot,
      institutionId: institution.id,
      institution,
    };
    setPrefs((prev) => [...prev, temp].sort((a, b) => a.preferenceNumber - b.preferenceNumber));
    setModal(null);
    setSaving("saving");
    try {
      const res = await fetch(API.preferences, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ institutionId: institution.id, preferenceNumber: slot }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? "تعذر حفظ التغييرات. حاول مرة أخرى.");
      }
      setPrefs((prev) =>
        prev.filter((p) => p.id !== temp.id).concat(data.preference).sort((a, b) => a.preferenceNumber - b.preferenceNumber),
      );
      toast.success("تمت إضافة الرغبة بنجاح.");
      markSaved();
    } catch (err) {
      setPrefs((prev) => prev.filter((p) => p.id !== temp.id));
      toast.error(err instanceof Error ? err.message : "تعذر حفظ التغييرات. حاول مرة أخرى.");
      setSaving("idle");
    }
  }

  async function replaceInstitution(prefId: string, institution: Institution, slot: number) {
    const original = prefs.find((p) => p.id === prefId);
    if (!original) return;

    const existingSlot = selectedByInstitution.get(institution.id);
    if (existingSlot != null && existingSlot !== slot) {
      toast.info(`هذه المؤسسة موجودة بالفعل في الرغبة رقم ${existingSlot}.`);
      return;
    }

    setPrefs((prev) =>
      prev.map((p) =>
        p.id === prefId ? { ...p, institutionId: institution.id, institution } : p,
      ),
    );
    setModal(null);
    setSaving("saving");
    try {
      const res = await fetch(`${API.preferences}/${prefId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ institutionId: institution.id }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? "تعذر حفظ التغييرات. حاول مرة أخرى.");
      }
      setPrefs((prev) =>
        prev
          .filter((p) => p.id !== prefId)
          .concat(data.preference)
          .sort((a, b) => a.preferenceNumber - b.preferenceNumber),
      );
      toast.success("تم تعديل الرغبة بنجاح.");
      markSaved();
    } catch (err) {
      setPrefs((prev) => prev.map((p) => (p.id === prefId ? original : p)));
      toast.error(err instanceof Error ? err.message : "تعذر حفظ التغييرات. حاول مرة أخرى.");
      setSaving("idle");
    }
  }

  async function handleReorder(fromSlot: number, toSlot: number) {
    const source = prefs.find((p) => p.preferenceNumber === fromSlot);
    if (!source) return;
    const target = prefs.find((p) => p.preferenceNumber === toSlot);

    const swapInState = (sourceSlot: number, targetSlot: number) =>
      setPrefs((prev) =>
        prev
          .map((p) => {
            if (p.id === source.id) return { ...p, preferenceNumber: targetSlot };
            if (target && p.id === target.id) {
              return { ...p, preferenceNumber: sourceSlot };
            }
            return p;
          })
          .sort((a, b) => a.preferenceNumber - b.preferenceNumber),
      );

    swapInState(fromSlot, toSlot);
    setSaving("saving");
    try {
      const res = await fetch(`${API.preferences}/reorder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: source.id, targetPreferenceNumber: toSlot }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? "تعذر حفظ التغييرات. حاول مرة أخرى.");
      }
      setPrefs((prev) =>
        prev
          .filter((p) => p.id !== source.id)
          .concat(data.preferences)
          .sort((a, b) => a.preferenceNumber - b.preferenceNumber),
      );
      toast.success(target ? "تم تبديل الرغبتين بنجاح." : "تم نقل الرغبة بنجاح.");
      markSaved();
    } catch (err) {
      swapInState(toSlot, fromSlot);
      toast.error(err instanceof Error ? err.message : "تعذر حفظ التغييرات. حاول مرة أخرى.");
      setSaving("idle");
    }
  }

  async function handleConfirmMove() {
    if (!moveCandidate) return;
    const candidate = moveCandidate;
    setMoveCandidate(null);

    const target = prefs.find((p) => p.preferenceNumber === candidate.fromSlot);
    if (!target) return;

    setPrefs((prev) =>
      prev.map((p) =>
        p.id === target.id ? { ...p, preferenceNumber: candidate.toSlot } : p,
      ),
    );
    setSaving("saving");
    try {
      const res = await fetch(`${API.preferences}/${target.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferenceNumber: candidate.toSlot }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? "تعذر حفظ التغييرات. حاول مرة أخرى.");
      }
      setPrefs((prev) =>
        prev
          .filter((p) => p.id !== target.id)
          .concat(data.preference)
          .sort((a, b) => a.preferenceNumber - b.preferenceNumber),
      );
      toast.success("تم نقل الرغبة إلى الخانة الجديدة بنجاح.");
      markSaved();
    } catch (err) {
      setPrefs((prev) =>
        prev.map((p) => (p.id === target.id ? { ...p, preferenceNumber: candidate.fromSlot } : p)),
      );
      toast.error(err instanceof Error ? err.message : "تعذر حفظ التغييرات. حاول مرة أخرى.");
      setSaving("idle");
    }
  }

  return (
    <div className="min-h-screen bg-surface">
      <Navbar user={user} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold sm:text-3xl">
                  <span className="bg-gradient-to-l from-primary via-purple to-accent bg-clip-text text-transparent">
                    رتب رغباتك بسهولة
                  </span>
                </h1>
                <p className="mt-1 text-sm text-ink-soft">
                  جهّز قائمتك قبل فتح التنسيق الرسمي، واحفظ رغباتك تلقائيًا.
                </p>
              </div>
              <div className="flex h-8 items-center" aria-live="polite">
                <AnimatePresence mode="wait">
                  {saving === "saving" && (
                    <motion.span
                      key="saving"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="text-xs font-medium text-ink-mute"
                    >
                      جارٍ الحفظ...
                    </motion.span>
                  )}
                  {saving === "saved" && (
                    <motion.span
                      key="saved"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="text-xs font-semibold text-success"
                    >
                      تم الحفظ تلقائيًا
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </header>

            <DisclaimerBanner />

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <ScoreFilter appliedScore={appliedScore} onApply={setAppliedScore} onClear={() => setAppliedScore(null)} />
              </div>
              <div className="rounded-2xl border border-line bg-card p-5 shadow-soft transition-all duration-200 hover:shadow-card lg:col-span-2">
                <ProgressBar filled={prefs.length} total={MAX_PREFERENCES} />
              </div>
            </div>

            {prefs.length === 0 && (
              <div className="mt-6">
                <EmptyState onAddFirst={() => openAddModal(1)} />
              </div>
            )}

            <div className="mt-6">
              <PreferenceList
                prefs={prefs}
                onSelectSlot={openAddModal}
                onEdit={openEditModal}
                onDelete={requestDelete}
                onReorder={handleReorder}
              />
            </div>
          </motion.div>
        )}
      </main>

      <InstitutionModal
        open={modal != null}
        slot={modal?.slot ?? null}
        institutions={filteredInstitutions}
        selectedByInstitution={selectedByInstitution}
        loading={loading}
        onSelect={handleSelectInstitution}
        onClose={() => setModal(null)}
      />

      <ConfirmationDialog
        open={deleteTarget != null}
        title="حذف الرغبة؟"
        description={
          deleteTarget ? (
            <>
              سيتم حذف <strong>{deleteTarget.institution.name}</strong> من الرغبة رقم{" "}
              {String(deleteTarget.preferenceNumber).padStart(2, "0")} من قائمتك.
            </>
          ) : null
        }
        confirmLabel="حذف"
        cancelLabel="إلغاء"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmationDialog
        open={moveCandidate != null}
        title="نقل الرغبة؟"
        description={
          moveCandidate ? (
            <>
              تم اختيار <strong>{moveCandidate.institution.name}</strong> بالفعل في الخانة رقم{" "}
              {String(moveCandidate.fromSlot).padStart(2, "0")}. هل تريد نقلها إلى الخانة رقم{" "}
              {String(moveCandidate.toSlot).padStart(2, "0")}؟
            </>
          ) : null
        }
        confirmLabel="نقل"
        cancelLabel="إلغاء"
        onConfirm={handleConfirmMove}
        onCancel={() => setMoveCandidate(null)}
      />
    </div>
  );
}
