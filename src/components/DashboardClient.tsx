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
  ReceiptText,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { EXPENSE_CATEGORIES, type ExpenseCategory } from "@/lib/constants";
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
import { CATEGORY_VISUALS, CategoryAvatar } from "@/components/CategoryIcon";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FloatingNavRail } from "@/components/FloatingNavRail";
import { SummaryCards } from "@/components/SummaryCards";
import { ExpenseFormModal } from "@/components/ExpenseFormModal";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { ReceiptDetailModal } from "@/components/ReceiptDetailModal";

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
  const [selectedReceipt, setSelectedReceipt] = useState<ExpenseItem | null>(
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

  function renderExpenseRow(expense: ExpenseItem, showDateMeta: boolean) {
    const visual =
      CATEGORY_VISUALS[expense.category as ExpenseCategory] ??
      CATEGORY_VISUALS.Lainnya;

    return (
      <li
        key={expense.id}
        className={`group flex items-center justify-between gap-3 border-l-2 px-4 py-3.5 transition hover:bg-[#161918]/[0.025] dark:hover:bg-white/[0.03] sm:px-5 ${visual.leftBorderClass}`}
      >
        <button
          type="button"
          onClick={() => setSelectedReceipt(expense)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
        >
          <CategoryAvatar category={expense.category} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`font-mono text-[11px] font-semibold uppercase tracking-[0.1em] ${visual.textAccentClass}`}
              >
                {expense.category}
              </span>
              {showDateMeta && (
                <span className="font-mono text-[11px] text-[#161918]/45 dark:text-[#f2f1ec]/45">
                  • {formatDateID(expense.date)}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-sm text-[#161918]/85 dark:text-[#f2f1ec]/85">
              {expense.note ? (
                expense.note
              ) : (
                <span className="italic text-[#161918]/40 dark:text-[#f2f1ec]/40">
                  Tanpa catatan
                </span>
              )}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSelectedReceipt(expense)}
            className="text-right font-serif text-xl text-[#161918] tabular-nums transition hover:text-[#137a6d] dark:text-[#f2f1ec] dark:hover:text-[#4fd1c5] sm:text-2xl cursor-pointer"
            title="Lihat struk transaksi"
          >
            {formatRupiah(expense.amount)}
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => handleOpenEdit(expense)}
              aria-label={`Edit pengeluaran ${expense.category}`}
              title="Edit"
              className="rounded-full p-1.5 text-[#161918]/45 transition hover:bg-[#161918]/[0.06] hover:text-[#161918] dark:text-[#f2f1ec]/45 dark:hover:bg-white/[0.08] dark:hover:text-white cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeletingExpense(expense)}
              aria-label={`Hapus pengeluaran ${expense.category}`}
              title="Hapus"
              className="rounded-full p-1.5 text-[#161918]/45 transition hover:bg-rose-500/10 hover:text-rose-600 dark:text-[#f2f1ec]/45 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <div className="flex min-h-screen flex-col pb-24 sm:pb-10">
      {/* Floating Frosted-Glass Left Icon Rail (Desktop XL) */}
      <FloatingNavRail
        onCreateExpense={handleOpenCreate}
        onExportMonth={() => void handleExport("month")}
        onLogout={handleLogout}
        isExporting={isExporting}
        isLoggingOut={isLoggingOut}
      />

      {/* Minimal Calm Header */}
      <header className="sticky top-0 z-30 border-b border-[#161918]/8 bg-[#faf6ee]/80 backdrop-blur-xl transition-colors duration-500 dark:border-white/8 dark:bg-[#080b0a]/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandLogo size="sm" subtitle={`Halo, ${user.name}`} />

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#161918]/12 bg-white/75 px-3 py-1.5 text-xs font-medium text-[#161918]/75 backdrop-blur-md transition hover:border-rose-500/30 hover:bg-rose-500/8 hover:text-rose-700 disabled:opacity-50 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec]/75 dark:hover:border-rose-400/30 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isLoggingOut ? "Keluar..." : "Keluar"}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Minimal Pill Filter & Primary CTA Bar */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented Mode Toggle */}
            <div
              role="group"
              aria-label="Mode Periode"
              className="inline-flex rounded-full border border-[#161918]/12 bg-white/75 p-0.5 backdrop-blur-md dark:border-white/12 dark:bg-white/[0.04]"
            >
              <button
                type="button"
                onClick={() => {
                  if (periodMode !== "month") {
                    setIsLoading(true);
                    setPeriodMode("month");
                  }
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition cursor-pointer ${
                  periodMode === "month"
                    ? "bg-[#161918] text-[#faf6ee] dark:bg-[#f2f1ec] dark:text-[#080b0a]"
                    : "text-[#161918]/65 hover:text-[#161918] dark:text-[#f2f1ec]/65 dark:hover:text-white"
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
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition cursor-pointer ${
                  periodMode === "day"
                    ? "bg-[#161918] text-[#faf6ee] dark:bg-[#f2f1ec] dark:text-[#080b0a]"
                    : "text-[#161918]/65 hover:text-[#161918] dark:text-[#f2f1ec]/65 dark:hover:text-white"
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
                className="rounded-full border border-[#161918]/12 bg-white/75 p-2 text-[#161918]/75 backdrop-blur-md transition hover:border-[#161918]/25 hover:bg-white dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec]/75 dark:hover:bg-white/[0.08] cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              {periodMode === "month" ? (
                <div className="relative">
                  <label htmlFor="filter-month" className="sr-only">
                    Filter Bulan dan Tahun
                  </label>
                  <Calendar className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#161918]/50 dark:text-[#f2f1ec]/50" />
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
                    className="rounded-full border border-[#161918]/12 bg-white/75 py-1.5 pr-3 pl-8.5 text-xs font-medium text-[#161918] backdrop-blur-md focus:border-[#137a6d] focus:outline-none focus:ring-2 focus:ring-[#137a6d]/25 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec] dark:focus:border-[#4fd1c5]"
                  />
                </div>
              ) : (
                <div className="relative">
                  <label htmlFor="filter-date" className="sr-only">
                    Filter Tanggal Harian
                  </label>
                  <Calendar className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#161918]/50 dark:text-[#f2f1ec]/50" />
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
                    className="rounded-full border border-[#161918]/12 bg-white/75 py-1.5 pr-3 pl-8.5 text-xs font-medium text-[#161918] backdrop-blur-md focus:border-[#137a6d] focus:outline-none focus:ring-2 focus:ring-[#137a6d]/25 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec] dark:focus:border-[#4fd1c5]"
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
                className="rounded-full border border-[#161918]/12 bg-white/75 p-2 text-[#161918]/75 backdrop-blur-md transition hover:border-[#161918]/25 hover:bg-white dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec]/75 dark:hover:bg-white/[0.08] cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>

              {!isCurrentPeriod && (
                <button
                  type="button"
                  onClick={handleResetToCurrentPeriod}
                  className="ml-0.5 rounded-full border border-[#137a6d]/30 bg-[#137a6d]/10 px-3 py-1.5 text-xs font-semibold text-[#137a6d] transition hover:bg-[#137a6d]/15 dark:border-[#4fd1c5]/30 dark:bg-[#4fd1c5]/12 dark:text-[#4fd1c5] cursor-pointer"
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
              <Filter className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#161918]/50 dark:text-[#f2f1ec]/50" />
              <select
                id="filter-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="rounded-full border border-[#161918]/12 bg-white/75 py-1.5 pr-7 pl-8.5 text-xs font-medium text-[#161918] backdrop-blur-md focus:border-[#137a6d] focus:outline-none focus:ring-2 focus:ring-[#137a6d]/25 dark:border-white/12 dark:bg-[#121716] dark:text-[#f2f1ec] dark:focus:border-[#4fd1c5]"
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

          {/* Secondary Hairline Pill (Export) + Single Primary Pill CTA */}
          <div className="flex flex-wrap items-center gap-2">
            <div ref={exportMenuRef} className="relative flex-1 sm:flex-initial">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setIsExportMenuOpen((prev) => !prev)}
                aria-expanded={isExportMenuOpen}
                aria-haspopup="menu"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#161918]/15 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#161918]/80 backdrop-blur-md transition hover:border-[#161918]/30 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#f2f1ec]/85 dark:hover:bg-white/[0.08] sm:w-auto cursor-pointer"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#137a6d] dark:text-[#4fd1c5]" />
                <span>{isExporting ? "Mengekspor..." : "Export Excel"}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {isExportMenuOpen && (
                <div
                  role="menu"
                  className="animate-fade-up absolute right-0 z-20 mt-2 w-60 rounded-2xl border border-[#161918]/12 bg-[#faf6ee]/95 p-1.5 shadow-xl backdrop-blur-xl dark:border-white/12 dark:bg-[#121716]/95"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleExport("month")}
                    className="flex w-full flex-col items-start rounded-xl px-3.5 py-2.5 text-left transition hover:bg-[#161918]/[0.05] dark:hover:bg-white/[0.06] cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-[#161918] dark:text-[#f2f1ec]">
                      Export Bulanan (.xlsx)
                    </span>
                    <span className="text-xs text-[#161918]/55 dark:text-[#f2f1ec]/55">
                      Periode {formatMonthYearID(activeMonthKey)}
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleExport("year")}
                    className="flex w-full flex-col items-start rounded-xl px-3.5 py-2.5 text-left transition hover:bg-[#161918]/[0.05] dark:hover:bg-white/[0.06] cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-[#161918] dark:text-[#f2f1ec]">
                      Export Tahunan (.xlsx)
                    </span>
                    <span className="text-xs text-[#161918]/55 dark:text-[#f2f1ec]/55">
                      Seluruh Tahun {activeYear}
                    </span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="hidden items-center justify-center gap-1.5 rounded-full bg-[#7c6cf6] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-sm shadow-[#7c6cf6]/25 transition hover:bg-[#6b5ae6] focus:outline-none focus:ring-2 focus:ring-[#7c6cf6]/40 sm:inline-flex cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Catat Pengeluaran
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
          >
            {errorMessage}
          </div>
        )}

        <SummaryCards
          periodMode={periodMode}
          periodLabel={periodLabel}
          summary={summary}
          isLoading={isLoading}
          selectedCategory={category}
          onSelectCategory={handleCategoryChange}
        />

        {/* Unified Hairline-Divided Expense List */}
        <section
          id="daftar-pengeluaran"
          aria-label="Daftar Pengeluaran"
          className="overflow-hidden rounded-2xl border border-[#161918]/10 bg-white/75 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03]"
        >
          <div className="flex flex-col gap-3 border-b border-[#161918]/10 px-5 py-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#161918]/55 dark:text-[#f2f1ec]/55">
                — DAFTAR TRANSAKSI ({periodLabel})
              </p>
              {!isLoading && (
                <p className="mt-0.5 text-xs text-[#161918]/50 dark:text-[#f2f1ec]/50">
                  Menampilkan {visibleExpenses.length} dari {expenses.length}{" "}
                  transaksi • Klik baris untuk lihat struk
                </p>
              )}
            </div>

            {!isLoading && expenses.length > 0 && (
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#161918]/45 dark:text-[#f2f1ec]/45" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari catatan atau kategori..."
                  aria-label="Cari pengeluaran"
                  className="w-full rounded-full border border-[#161918]/12 bg-[#faf6ee]/80 py-1.5 pr-8 pl-9 text-xs text-[#161918] placeholder:text-[#161918]/40 focus:border-[#137a6d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#137a6d]/25 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec] dark:placeholder:text-[#f2f1ec]/40 dark:focus:border-[#4fd1c5]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-[#161918]/45 hover:text-[#161918] dark:text-[#f2f1ec]/45 dark:hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="divide-y divide-[#161918]/8 dark:divide-white/8">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 animate-pulse rounded-full bg-[#161918]/8 dark:bg-white/8" />
                    <div className="space-y-2">
                      <div className="h-3 w-24 animate-pulse rounded bg-[#161918]/8 dark:bg-white/8" />
                      <div className="h-3 w-44 animate-pulse rounded bg-[#161918]/8 dark:bg-white/8" />
                    </div>
                  </div>
                  <div className="h-5 w-24 animate-pulse rounded bg-[#161918]/8 dark:bg-white/8" />
                </div>
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#137a6d]/20 bg-[#137a6d]/10 text-[#137a6d] dark:border-[#4fd1c5]/20 dark:bg-[#4fd1c5]/10 dark:text-[#4fd1c5]">
                <ReceiptText className="h-5 w-5" />
              </div>
              <p className="mt-4 font-serif text-2xl text-[#161918] dark:text-[#f2f1ec]">
                Belum ada pengeluaran di{" "}
                <span className="italic text-[#137a6d] dark:text-[#4fd1c5]">
                  periode ini
                </span>
                .
              </p>
              <p className="mt-1 max-w-sm text-sm text-[#161918]/60 dark:text-[#f2f1ec]/60">
                Catat transaksi harian Anda agar struk ringkasan tercatat rapi.
              </p>
              <button
                type="button"
                onClick={handleOpenCreate}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#7c6cf6] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#6b5ae6] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Pengeluaran
              </button>
            </div>
          ) : visibleExpenses.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-[#161918]/75 dark:text-[#f2f1ec]/75">
                Tidak ada transaksi yang cocok dengan &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#137a6d] hover:underline dark:text-[#4fd1c5] cursor-pointer"
              >
                Tampilkan semua transaksi
              </button>
            </div>
          ) : periodMode === "month" ? (
            <div className="divide-y divide-[#161918]/10 dark:divide-white/10">
              {groupedByDate.map((group) => (
                <div key={group.dateKey}>
                  <div className="flex items-center justify-between bg-[#faf6ee]/75 px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#161918]/60 dark:bg-white/[0.03] dark:text-[#f2f1ec]/60 sm:px-5">
                    <span>{group.label}</span>
                    <span className="tabular-nums">
                      Subtotal • {formatRupiah(group.subtotal)}
                    </span>
                  </div>
                  <ul className="divide-y divide-[#161918]/8 dark:divide-white/8">
                    {group.items.map((expense) =>
                      renderExpenseRow(expense, false)
                    )}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-[#161918]/8 dark:divide-white/8">
              {visibleExpenses.map((expense) => renderExpenseRow(expense, true))}
            </ul>
          )}
        </section>
      </main>

      {/* Calm Editorial Footer ala Junê */}
      <footer className="mx-auto mt-10 w-full max-w-5xl px-4 pb-6 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-2 border-t border-[#161918]/10 pt-5 text-xs text-[#161918]/50 dark:border-white/10 dark:text-[#f2f1ec]/50 sm:flex-row">
          <p className="font-serif text-lg text-[#161918] dark:text-[#f2f1ec]">
            Saku<span className="italic text-[#137a6d] dark:text-[#4fd1c5]">Ku</span>
            <span className="ml-2 font-sans text-xs text-[#161918]/50 dark:text-[#f2f1ec]/50">
              Catatan Pengeluaran Pribadi
            </span>
          </p>
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-[#137a6d] dark:bg-[#4fd1c5]" />
            Data privat &amp; tersimpan aman
          </p>
        </div>
      </footer>

      {/* Mobile Floating Action Button */}
      <button
        type="button"
        onClick={handleOpenCreate}
        aria-label="Catat Pengeluaran"
        className="fixed right-5 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#7c6cf6] text-white shadow-lg shadow-[#7c6cf6]/35 transition hover:bg-[#6b5ae6] active:scale-95 sm:hidden cursor-pointer"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-up fixed bottom-22 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#161918]/15 bg-[#161918] px-4 py-2 text-xs font-medium text-[#faf6ee] shadow-lg dark:border-white/15 dark:bg-[#f2f1ec] dark:text-[#080b0a] sm:right-6 sm:bottom-6 sm:left-auto sm:translate-x-0"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#4fd1c5] dark:text-[#137a6d]" />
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

      <ReceiptDetailModal
        expense={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        onEdit={handleOpenEdit}
        onDelete={setDeletingExpense}
      />

      <DeleteConfirmModal
        expense={deletingExpense}
        isDeleting={isDeleting}
        onCancel={() => setDeletingExpense(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
