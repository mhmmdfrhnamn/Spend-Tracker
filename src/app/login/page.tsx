"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { loginSchema } from "@/lib/validations";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";

interface FieldErrors {
  email?: string[];
  password?: string[];
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await response.json()) as {
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setServerError(data.error ?? "Gagal masuk. Silakan coba lagi.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setServerError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-[#161918]/10 bg-[#faf6ee]/80 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-[#080b0a]/80 sm:px-6 lg:hidden">
        <BrandLogo size="sm" subtitle="Catatan Pengeluaran" />
        <ThemeToggle />
      </header>

      <div className="grid flex-1 lg:grid-cols-2">
        {/* Editorial Obsidian Showcase Panel */}
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-[#080b0a] p-12 text-[#f2f1ec] lg:flex xl:p-16">
          <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#4fd1c5]/12 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#8b7cf6]/14 blur-3xl" />

          <div className="relative">
            <BrandLogo size="md" />
          </div>

          <div className="relative my-auto max-w-md space-y-7">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#f2f1ec]/55">
              <span className="inline-block h-px w-4 bg-[#4fd1c5]" />
              CATATAN PENGELUARAN PRIBADI
            </p>
            <h2 className="font-serif text-4xl leading-[1.12] tracking-tight xl:text-5xl">
              Catat setiap rupiah dengan{" "}
              <span className="italic text-[#4fd1c5]">tenang</span>.
            </h2>
            <p className="text-sm leading-relaxed text-[#f2f1ec]/65">
              Pantau pengeluaran harian &amp; bulanan tanpa spreadsheet yang
              ramai, lengkap dengan struk ringkasan dan ekspor Excel siap pakai.
            </p>

            {/* Mini Tactile Receipt Preview */}
            <div className="rounded-2xl border border-white/15 bg-[#f5f4ef] p-5 text-[#161918] shadow-xl">
              <div className="flex items-center justify-between border-b border-dashed border-[#161918]/20 pb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#161918]/55">
                <span>STRUK RINGKASAN</span>
                <span>CONTOH BULANAN</span>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-xs text-[#161918]/65">
                  Total tercatat bulan ini
                </span>
                <span className="font-serif text-3xl text-[#137a6d] tabular-nums">
                  Rp 2.450.000
                </span>
              </div>
              <p className="mt-2 border-t border-dashed border-[#161918]/15 pt-2 font-mono text-[10px] uppercase tracking-wider text-[#161918]/50">
                18 TRANSAKSI • TERISOLASI PER AKUN
              </p>
            </div>
          </div>

          <p className="relative font-mono text-[11px] uppercase tracking-[0.14em] text-[#f2f1ec]/40">
            SakuKu • Privat &amp; Ringkas
          </p>
        </aside>

        <main className="relative flex flex-col items-center justify-center px-4 py-10 sm:px-8">
          <div className="absolute top-6 right-6 hidden lg:block">
            <ThemeToggle />
          </div>

          <div className="w-full max-w-md rounded-2xl border border-[#161918]/10 bg-white/80 p-6 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03] sm:p-8">
            <div className="mb-6">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#137a6d] dark:text-[#4fd1c5]">
                — MASUK AKUN
              </p>
              <h1 className="mt-1.5 font-serif text-3xl tracking-tight text-[#161918] dark:text-[#f2f1ec]">
                Selamat datang{" "}
                <span className="italic text-[#137a6d] dark:text-[#4fd1c5]">
                  kembali
                </span>
                .
              </h1>
              <p className="mt-1 text-sm text-[#161918]/60 dark:text-[#f2f1ec]/60">
                Masuk untuk melihat catatan pengeluaran pribadi Anda.
              </p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#161918]/65 dark:text-[#f2f1ec]/65"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-[#161918]/15 bg-white px-3.5 py-2.5 text-sm text-[#161918] placeholder:text-[#161918]/35 focus:border-[#137a6d] focus:outline-none focus:ring-2 focus:ring-[#137a6d]/25 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec] dark:placeholder:text-white/30 dark:focus:border-[#4fd1c5]"
                />
                {fieldErrors.email?.[0] && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.email[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#161918]/65 dark:text-[#f2f1ec]/65"
                >
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password Anda"
                  className="w-full rounded-xl border border-[#161918]/15 bg-white px-3.5 py-2.5 text-sm text-[#161918] placeholder:text-[#161918]/35 focus:border-[#137a6d] focus:outline-none focus:ring-2 focus:ring-[#137a6d]/25 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec] dark:placeholder:text-white/30 dark:focus:border-[#4fd1c5]"
                />
                {fieldErrors.password?.[0] && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.password[0]}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#7c6cf6] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm shadow-[#7c6cf6]/25 transition hover:bg-[#6b5ae6] focus:outline-none focus:ring-2 focus:ring-[#7c6cf6]/40 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                {isSubmitting ? "Memproses..." : "Masuk"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#161918]/60 dark:text-[#f2f1ec]/60">
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#137a6d] hover:underline dark:text-[#4fd1c5]"
              >
                Daftar sekarang
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
