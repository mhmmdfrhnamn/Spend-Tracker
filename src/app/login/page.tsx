"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FileSpreadsheet,
  LogIn,
  PieChart,
  ShieldCheck,
} from "lucide-react";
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
      <header className="flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90 sm:px-6 lg:hidden">
        <BrandLogo size="sm" subtitle="Catatan Pengeluaran" />
        <ThemeToggle />
      </header>

      <div className="grid flex-1 lg:grid-cols-2">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-800 to-slate-900 p-10 text-white lg:flex xl:p-14">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-teal-300/15 blur-3xl" />

          <div className="relative flex items-center gap-3">
            <div className="rounded-xl bg-white/10 p-1.5 backdrop-blur-xs">
              <BrandLogo size="md" />
            </div>
          </div>

          <div className="relative my-auto max-w-md space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-100">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Cepat, privat, dan rapi di HP maupun laptop
            </div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
              Kendalikan pengeluaran harian tanpa ribet spreadsheet.
            </h2>
            <p className="text-sm leading-relaxed text-emerald-100/85">
              Catat transaksi dalam hitungan detik, pantau rincian kategori harian
              atau bulanan, dan unduh rekap Excel kapan saja.
            </p>

            <ul className="space-y-3 pt-2 text-sm text-emerald-50/90">
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <PieChart className="h-4 w-4 text-emerald-300" />
                </span>
                Ringkasan harian &amp; bulanan otomatis per kategori
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-300" />
                </span>
                Export laporan rapi ke Excel (.xlsx) bulanan &amp; tahunan
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                </span>
                Data akun pribadi terisolasi dan tersimpan aman
              </li>
            </ul>
          </div>

          <p className="relative text-xs text-emerald-200/70">
            SakuKu — Catatan Pengeluaran Pribadi
          </p>
        </aside>

        <main className="relative flex flex-col items-center justify-center px-4 py-10 sm:px-8">
          <div className="absolute top-5 right-6 hidden lg:block">
            <ThemeToggle />
          </div>

          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Masuk ke Akun
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Selamat datang kembali di SakuKu.
              </p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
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
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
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
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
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
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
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
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-500 dark:hover:bg-emerald-600 cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                {isSubmitting ? "Memproses..." : "Masuk"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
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
