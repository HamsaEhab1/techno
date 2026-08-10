"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/toast";
import { API } from "@/lib/constants";

type FieldErrors = { email?: string; password?: string };

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" as const },
  },
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  function validate(): boolean {
    const next: FieldErrors = {};
    const trimmed = email.trim();
    if (!trimmed) next.email = "يرجى إدخال البريد الإلكتروني.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) next.email = "البريد الإلكتروني غير صحيح.";
    if (!password) next.password = "يرجى إدخال كلمة المرور.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch(API.login, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, rememberMe }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error ?? "تعذر تسجيل الدخول. حاول مرة أخرى.");
        return;
      }
      toast.success("تم تسجيل الدخول بنجاح.");
      const from = searchParams.get("from");
      router.push(from && from.startsWith("/dashboard") ? from : "/dashboard");
      router.refresh();
    } catch {
      toast.error("تعذر تسجيل الدخول. تحقق من اتصالك وحاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  function handleForgot() {
    toast.info("خاصية استعادة كلمة المرور غير متاحة بعد. تواصل معنا لحل المشكلة.");
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      noValidate
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-xl font-extrabold text-ink">تسجيل الدخول</h1>
        <p className="mt-1 text-sm text-ink-soft">أهلاً بعودتك! سجّل دخولك للمتابعة.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="mt-6 space-y-4">
        <Input
          type="email"
          label="البريد الإلكتروني"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Input
          type="password"
          label="كلمة المرور"
          placeholder="••••••••"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="mt-4 flex items-center justify-between gap-2 text-sm"
      >
        <label className="flex items-center gap-2 text-ink-soft">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-line accent-primary"
          />
          تذكرني
        </label>
        <button
          type="button"
          onClick={handleForgot}
          className="font-medium text-primary transition-colors hover:text-primary-dark"
        >
          نسيت كلمة المرور؟
        </button>
      </motion.div>

      <motion.div variants={itemVariants} className="mt-6">
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          تسجيل الدخول
        </Button>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="mt-6 text-center text-sm text-ink-soft"
      >
        ليس لديك حساب؟{" "}
        <Link href="/signup" className="font-semibold text-primary hover:text-primary-dark">
          إنشاء حساب
        </Link>
      </motion.div>
    </motion.form>
  );
}
