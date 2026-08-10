"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { PDFExportButton } from "@/components/pdf-export-button";
import { useToast } from "@/components/toast";
import { API, APP_NAME } from "@/lib/constants";
import type { SessionUser } from "@/lib/types";

export function Navbar({ user }: { user: SessionUser }) {
  const router = useRouter();
  const toast = useToast();

  async function handleLogout() {
    try {
      const res = await fetch(API.logout, { method: "POST" });
      if (!res.ok) throw new Error("logout failed");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("تعذر تسجيل الخروج. حاول مرة أخرى.");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-bl from-primary to-purple text-sm font-extrabold text-white shadow-glow">
            ر
          </span>
          <span className="text-lg font-extrabold tracking-tight bg-gradient-to-l from-primary to-purple bg-clip-text text-transparent">
            {APP_NAME}
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm font-medium text-ink-soft sm:block">
            {user.fullName}
          </span>
          <PDFExportButton />
          <button
            type="button"
            onClick={handleLogout}
            aria-label="تسجيل الخروج"
            title="تسجيل الخروج"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-mute transition-all duration-200 hover:bg-danger-soft hover:text-danger hover:shadow-glow-pink"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
