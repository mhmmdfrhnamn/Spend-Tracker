"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Filter,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  Wallet,
} from "lucide-react";
import {
  CATEGORY_BADGE_STYLES,
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
} from "@/lib/constants";
import {
  formatDateID,
  formatRupiah,
  getCurrentMonthKey,
} from "@/lib/format";
import type { SafeUser } from "@/lib/auth";
import type {
  ExpenseItem,
  ExpensesResponse,
  MonthlySummary,
} from "@/types/expense";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SummaryCards } from "@/components/SummaryCards";
import { ExpenseFormModal } from "@/components/ExpenseFormModal";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";

interface DashboardClientProps {
  user: SafeUser;
}

const EMPTY_SUMMARY: MonthlySummary = {
  totalAmount: 0,
  totalCount: 0,
  byCategory: [],
};

export function DashboardClient({ user }: DashboardClientProps) {
  const router = useRouter();
  const [month, setMonth] = useState<string>(getCurrentMonthKey);
  const [category, setCategory] = useState<string>("ALL");
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [summary, setSummary] = useState<MonthlySummary>(EMPTY_SUMMARY);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<ExpenseItem | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const handleUnauthorized = useCallback(() => {
    router.push("/login");
    router.refresh();
  }, [router]);

  const fetchExpenses = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const params = new URLSearchParams({ month });
      if (category !== "ALL") {
        params.set("category", category);
      }

      const response = await fetch(`/api/expenses?${params.toString()}`, {
        cache: "no-store",
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = (await response.json()) as ExpensesResponse & {
        error?: string;
      };

      if (!response.ok) {
        setErrorMessage(
          data.error ?? "Gagal memuat data pengeluaran. Silakan coba lagi."
        );
        return;
      }

      setExpenses(data.expenses);
      setSummary(data.summary);
    } catch {
      setErrorMessage("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }, [month, category, handleUnauthorized]);

  useEffect(() => {
    let isActive = true;

    async function loadInitial() {
      try {
        const params = new URLSearchParams({ month });
        if (category !== "ALL") {
          params.set("category", category);
        }

        const response = await fetch(`/api/expenses?${params.toString()}`, {
          cache: "no-store",
        });

        if (!isActive) return;

        if (response.status === 401) {
          handleUnauthorized();
          return;
        }

        const data = (await response.json()) as ExpensesResponse & {
          error?: string;
        };

        if (!isActive) return;

        if (!response.ok) {
          setErrorMessage(
            data.error ?? "Gagal memuat data pengeluaran. Silakan coba lagi."
          );
          return;
        }

        setErrorMessage(null);
        setExpenses(data.expenses);
        setSummary(data.summary);
      } catch {
        if (isActive) {
          setErrorMessage(
            "Tidak dapat terhubung ke server. Silakan coba lagi."
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadInitial();

    return () => {
      isActive = false;
    };
  }, [month, category, handleUnauthorized]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      setErrorMessage("Gagal keluar dari sesi. Silakan coba lagi.");
      setIsLoggingOut(false);
    }
  }

  function handleOpenCreate() {
    setEditingExpense(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(expense: ExpenseItem) {
    setEditingExpense(expense);
    setIsFormOpen(true);
  }

  async function handleConfirmDelete() {
    if (!deletingExpense) return;

    setIsDeleting(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/expenses/${deletingExpense.id}`, {
        method: "DELETE",
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setErrorMessage(
          data.error ?? "Gagal menghapus pengeluaran. Silakan coba lagi."
        );
        return;
      }

      setDeletingExpense(null);
      await fetchExpenses();
    } catch {
      setErrorMessage("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white dark:bg-emerald-500">
              <Wallet className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-slate-900 dark:text-slate-100">
                Catatan Pengeluaran
              </h1>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                Halo, {user.name}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-500/30 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">
                {isLoggingOut ? "Keluar..." : "Keluar"}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-initial">
              <label htmlFor="filter-month" className="sr-only">
                Filter Bulan dan Tahun
              </label>
              <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <input
                id="filter-month"
                type="month"
                value={month}
                onChange={(e) => {
                  if (e.target.value) {
                    setIsLoading(true);
                    setMonth(e.target.value);
                  }
                }}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm font-medium text-slate-900 shadow-xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 sm:w-auto"
              />
            </div>

            <div className="relative flex-1 sm:flex-initial">
              <label htmlFor="filter-category" className="sr-only">
                Filter Kategori
              </label>
              <Filter className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <select
                id="filter-category"
                value={category}
                onChange={(e) => {
                  setIsLoading(true);
                  setCategory(e.target.value);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-8 pl-9 text-sm font-medium text-slate-900 shadow-xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 sm:w-auto"
              >
                <option value="ALL">Semua Kategori</option>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:bg-emerald-500 dark:hover:bg-emerald-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Tambah Pengeluaran
          </button>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
          >
            {errorMessage}
          </div>
        )}

        <SummaryCards month={month} summary={summary} isLoading={isLoading} />

        <section
          aria-label="Daftar Pengeluaran"
          className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Daftar Pengeluaran
            </h2>
            {!isLoading && (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Menampilkan {expenses.length} transaksi
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                <Wallet className="h-6 w-6" />
              </div>
              <p className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                Belum ada pengeluaran di periode ini
              </p>
              <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                Mulai catat pengeluaran harian Anda agar ringkasan bulanan tercatat rapi.
              </p>
              <button
                type="button"
                onClick={handleOpenCreate}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:bg-emerald-500 dark:hover:bg-emerald-600 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Tambah Pengeluaran
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {expenses.map((expense) => {
                const badgeClass =
                  CATEGORY_BADGE_STYLES[expense.category as ExpenseCategory] ??
                  CATEGORY_BADGE_STYLES.Lainnya;

                return (
                  <li
                    key={expense.id}
                    className="flex flex-col gap-3 px-5 py-4 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
                        >
                          {expense.category}
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {formatDateID(expense.date)}
                        </span>
                      </div>
                      {expense.note && (
                        <p className="break-words text-sm text-slate-700 dark:text-slate-300">
                          {expense.note}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <p className="break-words text-base font-bold text-slate-900 tabular-nums dark:text-slate-100">
                        {formatRupiah(expense.amount)}
                      </p>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(expense)}
                          aria-label={`Edit pengeluaran ${expense.category}`}
                          title="Edit"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingExpense(expense)}
                          aria-label={`Hapus pengeluaran ${expense.category}`}
                          title="Hapus"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>

      {isFormOpen && (
        <ExpenseFormModal
          key={editingExpense?.id ?? "create"}
          editingExpense={editingExpense}
          onClose={() => setIsFormOpen(false)}
          onSaved={fetchExpenses}
          onUnauthorized={handleUnauthorized}
        />
      )}

      <DeleteConfirmModal
        expense={deletingExpense}
        isDeleting={isDeleting}
        onCancel={() => setDeletingExpense(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
