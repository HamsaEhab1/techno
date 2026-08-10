"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/toast";
import { API } from "@/lib/constants";

type FieldErrors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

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

export function SignupForm() {
  const router = useRouter();
  const toast = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  function validate(): boolean {
    const next: FieldErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) next.fullName = "يرجى إدخال الاسم بالكامل.";
    if (!trimmedEmail) next.email = "يرجى إدخال البريد الإلكتروني.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail))
      next.email = "البريد الإلكتروني غير صحيح.";
    if (!password) next.password = "يرجى إدخال كلمة المرور.";
    else if (password.length < 8)
      next.password = "كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل.";
    if (!confirmPassword) next.confirmPassword = "يرجى تأكيد كلمة المرور.";
    else if (confirmPassword !== password)
      next.confirmPassword = "كلمتا المرور غير متطابقتين.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch(API.signup, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error ?? "تعذر إنشاء الحساب. حاول مرة أخرى.");
        return;
      }
      toast.success("تم إنشاء حسابك بنجاح.");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("تعذر إنشاء الحساب. تحقق من اتصالك وحاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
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
        <h1 className="text-xl font-extrabold text-ink">إنشاء حساب</h1>
        <p className="mt-1 text-sm text-ink-soft">
          أنشئ حسابك المجاني وابدأ في إعداد رغباتك الجامعية.
        </p>
      </motion.div>

      <motion.div variants={itemVariants} className="mt-6 space-y-4">
        <Input
          label="الاسم بالكامل"
          placeholder="مثال: أحمد محمد"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
        />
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
          placeholder="8 أحرف على الأقل"
          autoComplete="new-password"
          hint="8 أحرف على الأقل."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <Input
          type="password"
          label="تأكيد كلمة المرور"
          placeholder="أعد إدخال كلمة المرور"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
        />
      </motion.div>

      <motion.div variants={itemVariants} className="mt-6">
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          إنشاء الحساب
        </Button>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="mt-6 text-center text-sm text-ink-soft"
      >
        لديك حساب بالفعل؟{" "}
        <Link href="/login" className="font-semibold text-primary hover:text-primary-dark">
          تسجيل الدخول
        </Link>
      </motion.div>
    </motion.form>
  );
}
