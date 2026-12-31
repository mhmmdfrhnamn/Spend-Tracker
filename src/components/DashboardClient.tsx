"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Filter,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import {
  CATEGORY_BADGE_STYLES,
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
} from "@/lib/constants";
import {
  formatDateID,
  formatMonthYearID,
  formatRupiah,
  getCurrentMonthKey,
  getTodayDateString,
  shiftDateString,
  shiftMonthKey,
  toDateInputValue,
} from "@/lib/format";
import type { SafeUser } from "@/lib/auth";
import type {
  ExpenseItem,
  ExpensesResponse,
  MonthlySummary,
  PeriodMode,
} from "@/types/expense";
import { BrandLogo } from "@/components/BrandLogo";
import { CategoryAvatar } from "@/components/CategoryIcon";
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
  const [periodMode, setPeriodMode] = useState<PeriodMode>("month");
  const [month, setMonth] = useState<string>(getCurrentMonthKey);
  const [date, setDate] = useState<string>(getTodayDateString);
  const [category, setCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [summary, setSummary] = useState<MonthlySummary>(EMPTY_SUMMARY);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(
    null
  );
  const [deletingExpense, setDeletingExpense] = useState<ExpenseItem | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const [isExportMenuOpen, setIsExportMenuOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentMonthKey = getCurrentMonthKey();
  const todayDateStr = getTodayDateString();
  const activeMonthKey = periodMode === "month" ? month : date.slice(0, 7);
  const activeYear = activeMonthKey.slice(0, 4);
  const periodLabel =
    periodMode === "month" ? formatMonthYearID(month) : formatDateID(date);
  const isCurrentPeriod =
    periodMode === "month"
      ? month === currentMonthKey
      : date === todayDateStr;

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleUnauthorized = useCallback(() => {
    router.push("/login");
    router.refresh();
  }, [router]);

  const buildQueryParams = useCallback(() => {
    const params = new URLSearchParams({ period: periodMode });
    if (periodMode === "day") {
      params.set("date", date);
    } else {
      params.set("month", month);
    }
    if (category !== "ALL") {
      params.set("category", category);
    }
    return params;
  }, [periodMode, month, date, category]);

  const fetchExpenses = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const params = buildQueryParams();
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
  }, [buildQueryParams, handleUnauthorized]);

  useEffect(() => {
    let isActive = true;

    async function loadInitial() {
      try {
        const params = buildQueryParams();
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
  }, [buildQueryParams, handleUnauthorized]);

  useEffect(() => {
    if (!isExportMenuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(event.target as Node)
      ) {
        setIsExportMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsExportMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isExportMenuOpen]);

  const visibleExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return expenses;
    return expenses.filter(
      (item) =>
        (item.note ?? "").toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        String(item.amount).includes(q)
    );
  }, [expenses, searchQuery]);

  const groupedByDate = useMemo(() => {
    const map = new Map<
      string,
      { dateKey: string; label: string; subtotal: number; items: ExpenseItem[] }
    >();

    for (const item of visibleExpenses) {
      const dateKey = toDateInputValue(item.date);
      const existing = map.get(dateKey);
      if (existing) {
        existing.subtotal += item.amount;
        existing.items.push(item);
      } else {
        map.set(dateKey, {
          dateKey,
          label: formatDateID(item.date),
          subtotal: item.amount,
          items: [item],
        });
      }
    }

    return Array.from(map.values());
  }, [visibleExpenses]);

  function handleStepPeriod(delta: number) {
    setIsLoading(true);
    if (periodMode === "month") {
      setMonth((prev) => shiftMonthKey(prev, delta));
    } else {
      setDate((prev) => shiftDateString(prev, delta));
    }
  }

  function handleResetToCurrentPeriod() {
    setIsLoading(true);
    if (periodMode === "month") {
      setMonth(getCurrentMonthKey());
    } else {
      setDate(getTodayDateString());
    }
  }

  function handleCategoryChange(nextCategory: string) {
    if (nextCategory === category) return;
    setIsLoading(true);
    setCategory(nextCategory);
  }

  async function handleExport(scope: "month" | "year") {
    setIsExportMenuOpen(false);
    setIsExporting(true);
    setErrorMessage(null);

    try {
      const params = new URLSearchParams({ scope });
      if (scope === "year") {
        params.set("year", activeYear);
      } else {
        params.set("month", activeMonthKey);
      }

      const response = await fetch(`/api/expenses/export?${params.toString()}`, {
        cache: "no-store",
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setErrorMessage(
          errData.error ?? "Gagal mengekspor data Excel. Silakan coba lagi."
        );
        return;
      }

      const blob = await response.blob();
      const filename =
        scope === "year"
          ? `pengeluaran-${activeYear}.xlsx`
          : `pengeluaran-${activeMonthKey}.xlsx`;

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);

      showToast(`File ${filename} berhasil diunduh`);
    } catch {
      setErrorMessage("Tidak dapat terhubung ke server saat mengekspor data.");
    } finally {
      setIsExporting(false);
    }
  }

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

  async function handleSaved(message: string) {
    await fetchExpenses();
    showToast(message);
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
      showToast("Pengeluaran berhasil dihapus");
    } catch {
      setErrorMessage("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  }

  function renderExpenseRow(expense: ExpenseItem, showDateBadge: boolean) {
    const badgeClass =
      CATEGORY_BADGE_STYLES[expense.category as ExpenseCategory] ??
      CATEGORY_BADGE_STYLES.Lainnya;

    return (
      <li
        key={expense.id}
        className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40 sm:px-5"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <CategoryAvatar category={expense.category} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
              >
                {expense.category}
              </span>
              {showDateBadge && (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {formatDateID(expense.date)}
                </span>
              )}
            </div>
            <p className="mt-1 truncate text-sm text-slate-700 dark:text-slate-300">
              {expense.note ? (
                expense.note
              ) : (
                <span className="italic text-slate-400 dark:text-slate-500">
                  Tanpa catatan
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <p className="text-right text-sm font-bold text-slate-900 tabular-nums dark:text-slate-100 sm:text-base">
            {formatRupiah(expense.amount)}
          </p>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => handleOpenEdit(expense)}
              aria-label={`Edit pengeluaran ${expense.category}`}
              title="Edit"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeletingExpense(expense)}
              aria-label={`Hapus pengeluaran ${expense.category}`}
              title="Hapus"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <div className="flex min-h-screen flex-col pb-20 sm:pb-8">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandLogo size="md" subtitle={`Halo, ${user.name}`} />

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500/30 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 cursor-pointer"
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
        {/* Toolbar Filter & Actions */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented Mode Toggle */}
            <div
              role="group"
              aria-label="Mode Periode"
              className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800"
            >
              <button
                type="button"
                onClick={() => {
                  if (periodMode !== "month") {
                    setIsLoading(true);
                    setPeriodMode("month");
                  }
                }}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
                  periodMode === "month"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                Bulanan
              </button>
              <button
                type="button"
                onClick={() => {
                  if (periodMode !== "day") {
                    setIsLoading(true);
                    setPeriodMode("day");
                  }
                }}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
                  periodMode === "day"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                Harian
              </button>
            </div>

            {/* Period Picker + Prev/Next */}
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleStepPeriod(-1)}
                aria-label={
                  periodMode === "month" ? "Bulan sebelumnya" : "Hari sebelumnya"
                }
                title={
                  periodMode === "month" ? "Bulan sebelumnya" : "Hari sebelumnya"
                }
                className="rounded-lg border border-slate-300 bg-white p-2 text-slate-600 shadow-xs transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {periodMode === "month" ? (
                <div className="relative">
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
                    className="rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm font-medium text-slate-900 shadow-xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              ) : (
                <div className="relative">
                  <label htmlFor="filter-date" className="sr-only">
                    Filter Tanggal Harian
                  </label>
                  <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                  <input
                    id="filter-date"
                    type="date"
                    value={date}
                    onChange={(e) => {
                      if (e.target.value) {
                        setIsLoading(true);
                        setDate(e.target.value);
                      }
                    }}
                    className="rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm font-medium text-slate-900 shadow-xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => handleStepPeriod(1)}
                aria-label={
                  periodMode === "month" ? "Bulan berikutnya" : "Hari berikutnya"
                }
                title={
                  periodMode === "month" ? "Bulan berikutnya" : "Hari berikutnya"
                }
                className="rounded-lg border border-slate-300 bg-white p-2 text-slate-600 shadow-xs transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {!isCurrentPeriod && (
                <button
                  type="button"
                  onClick={handleResetToCurrentPeriod}
                  className="ml-0.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-950 cursor-pointer"
                >
                  {periodMode === "month" ? "Bulan Ini" : "Hari Ini"}
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="relative">
              <label htmlFor="filter-category" className="sr-only">
                Filter Kategori
              </label>
              <Filter className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <select
                id="filter-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white py-2 pr-8 pl-9 text-sm font-medium text-slate-900 shadow-xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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

          {/* Export + Add CTA */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div ref={exportMenuRef} className="relative flex-1 sm:flex-initial">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setIsExportMenuOpen((prev) => !prev)}
                aria-expanded={isExportMenuOpen}
                aria-haspopup="menu"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:w-auto cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>{isExporting ? "Mengekspor..." : "Export Excel"}</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {isExportMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-20 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleExport("month")}
                    className="flex w-full flex-col items-start rounded-lg px-3 py-2 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Export Bulanan (.xlsx)
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Periode {formatMonthYearID(activeMonthKey)}
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleExport("year")}
                    className="flex w-full flex-col items-start rounded-lg px-3 py-2 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Export Tahunan (.xlsx)
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Seluruh Tahun {activeYear}
                    </span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="hidden items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:bg-emerald-500 dark:hover:bg-emerald-600 sm:inline-flex cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Tambah Pengeluaran
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
          >
            {errorMessage}
          </div>
        )}

        <SummaryCards
          periodLabel={periodLabel}
          summary={summary}
          isLoading={isLoading}
          selectedCategory={category}
          onSelectCategory={handleCategoryChange}
        />

        {/* Expense List Section */}
        <section
          aria-label="Daftar Pengeluaran"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Daftar Pengeluaran ({periodLabel})
              </h2>
              {!isLoading && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Menampilkan {visibleExpenses.length} dari {expenses.length}{" "}
                  transaksi
                </p>
              )}
            </div>

            {!isLoading && expenses.length > 0 && (
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari catatan atau kategori..."
                  aria-label="Cari pengeluaran"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
                    <div className="space-y-2">
                      <div className="h-3.5 w-28 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                      <div className="h-3 w-44 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    </div>
                  </div>
                  <div className="h-4 w-20 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                <Wallet className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                Belum ada pengeluaran di periode ini
              </p>
              <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                Mulai catat pengeluaran harian Anda agar ringkasan tercatat rapi.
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
          ) : visibleExpenses.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Tidak ada transaksi yang cocok dengan &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-2 text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400 cursor-pointer"
              >
                Tampilkan semua transaksi
              </button>
            </div>
          ) : periodMode === "month" ? (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {groupedByDate.map((group) => (
                <div key={group.dateKey}>
                  <div className="flex items-center justify-between bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600 dark:bg-slate-800/70 dark:text-slate-300 sm:px-5">
                    <span>{group.label}</span>
                    <span className="tabular-nums">
                      Subtotal: {formatRupiah(group.subtotal)}
                    </span>
                  </div>
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {group.items.map((expense) =>
                      renderExpenseRow(expense, false)
                    )}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {visibleExpenses.map((expense) => renderExpenseRow(expense, true))}
            </ul>
          )}
        </section>
      </main>

      {/* Mobile Floating Action Button */}
      <button
        type="button"
        onClick={handleOpenCreate}
        aria-label="Tambah Pengeluaran"
        className="fixed right-5 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 transition hover:bg-emerald-700 active:scale-95 dark:bg-emerald-500 dark:hover:bg-emerald-600 sm:hidden cursor-pointer"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-22 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-emerald-200 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg dark:border-emerald-800/60 dark:bg-slate-800 sm:right-6 sm:bottom-6 sm:left-auto sm:translate-x-0"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {isFormOpen && (
        <ExpenseFormModal
          key={editingExpense?.id ?? "create"}
          editingExpense={editingExpense}
          defaultDate={periodMode === "day" ? date : undefined}
          onClose={() => setIsFormOpen(false)}
          onSaved={handleSaved}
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
