"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { APP_NAME } from "@/lib/constants";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-1/4 h-72 w-72 -translate-x-1/2 animate-float-slow rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 end-[-5rem] h-64 w-64 animate-float-slower rounded-full bg-secondary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 end-[-4rem] h-56 w-56 animate-float-slow rounded-full bg-accent/15 blur-3xl"
      />

      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative border-b border-line bg-white/70 backdrop-blur"
      >
        <div className="mx-auto flex h-16 max-w-md items-center px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-bl from-primary to-purple text-sm font-extrabold text-white shadow-glow">
              ر
            </span>
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-l from-primary to-purple bg-clip-text text-transparent">
              {APP_NAME}
            </span>
          </Link>
        </div>
      </motion.header>

      <div className="relative flex flex-1 items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative w-full max-w-md overflow-hidden rounded-2xl border border-line bg-card p-6 shadow-card sm:p-8"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-primary via-purple to-accent"
          />
          {children}
        </motion.div>
      </div>

      <footer className="relative pb-6 text-center text-xs text-ink-mute">
        {APP_NAME} · رتب رغباتك الجامعية بسهولة
      </footer>
    </main>
  );
}
