import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { LandingHero } from "@/components/landing-hero";

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-line bg-white/70 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-bl from-primary to-purple text-sm font-extrabold text-white shadow-glow">
              ر
            </span>
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-l from-primary to-purple bg-clip-text text-transparent">
              {APP_NAME}
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium text-ink-soft">
            <Link href="/login" className="transition-colors hover:text-primary">
              تسجيل الدخول
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-gradient-to-l from-primary to-purple px-4 py-2 font-semibold text-white shadow-glow transition-all duration-200 ease-in-out hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-[0.98]"
            >
              إنشاء حساب
            </Link>
          </nav>
        </div>
      </header>

      <LandingHero />

      <footer className="border-t border-line bg-card py-8">
        <div className="mx-auto max-w-5xl px-4 text-center text-xs text-ink-mute">
          <p>
            {APP_NAME} — أداة مساعدة لتنظيم رغباتك الجامعية. البيانات المعروضة عن
            الحدود الدنيا للعام الماضي هي للتوجيه فقط وقد تختلف في كل عام.
          </p>
        </div>
      </footer>
    </main>
  );
}
