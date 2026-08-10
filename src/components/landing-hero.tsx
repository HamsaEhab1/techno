"use client";

import { motion } from "framer-motion";
import { ArrowLeft, GraduationCap, ListOrdered, FileText } from "lucide-react";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: ListOrdered,
    title: "رتب رغباتك الجامعية",
    description: "اختر 75 رغبة بسهولة ورتبها حسب أولوياتك قبل فتح التنسيق الرسمي.",
    chip: "bg-gradient-to-bl from-primary to-purple text-white shadow-glow",
  },
  {
    icon: GraduationCap,
    title: "الحدود الدنيا السابقة",
    description: "اعرف الحد الأدنى للمجموع في العام الماضي لكل جامعة ومعهد لاتخاذ قرار أفضل.",
    chip: "bg-gradient-to-bl from-secondary to-success text-white shadow-glow-teal",
  },
  {
    icon: FileText,
    title: "تصدير PDF عربي",
    description: "صدّر قائمتك النهائية كملف PDF أنيق ومبسّط جاهز للطباعة أو الحفظ.",
    chip: "bg-gradient-to-bl from-accent to-orange text-white shadow-glow-pink",
  },
];

export function LandingHero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-1/4 h-72 w-72 -translate-x-1/2 animate-float-slow rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-32 end-[-4rem] h-64 w-64 animate-float-slower rounded-full bg-accent/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 start-[-5rem] h-64 w-64 animate-float-slow rounded-full bg-secondary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-24 end-1/3 h-56 w-56 animate-float-slower rounded-full bg-purple/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-4xl px-4 pb-16 pt-16 text-center sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft/80 px-4 py-1.5 text-sm font-semibold text-primary shadow-soft">
            <span className="h-2 w-2 animate-pulse rounded-full bg-gradient-to-l from-primary to-purple" />
            منظم رغباتك الجامعية قبل فتح التنسيق
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
            <span className="bg-gradient-to-l from-primary via-purple to-accent bg-clip-text text-transparent">
              {APP_NAME}
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-ink-soft">
            رتّب رغباتك الجامعية بسهولة قبل فتح التنسيق الرسمي، وتابع الحدود الدنيا
            للعام الماضي، وصدّر قائمتك كملف PDF جاهز.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button size="lg" className="w-full sm:w-auto">
            <Link href="/signup" className="flex items-center gap-2">
              ابدأ الآن
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="w-full sm:w-auto">
            <Link href="/login">تسجيل الدخول</Link>
          </Button>
        </motion.div>
      </div>

      <div className="relative mx-auto grid max-w-5xl gap-5 px-4 pb-20 sm:grid-cols-3">
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 + i * 0.1 }}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            className="group relative overflow-hidden rounded-2xl border border-line bg-card p-6 shadow-soft transition-shadow duration-200 hover:shadow-card"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-primary via-purple to-accent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            />
            <div
              className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl shadow-soft transition-transform duration-200 group-hover:scale-110 ${feature.chip}`}
            >
              <feature.icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-ink">{feature.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
