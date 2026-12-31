"use client";

import { PieChart, Receipt, Sparkles, TrendingDown } from "lucide-react";
import type { ExpenseCategory } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import type { MonthlySummary } from "@/types/expense";
import { CATEGORY_VISUALS, CategoryAvatar } from "@/components/CategoryIcon";

interface SummaryCardsProps {
  periodLabel: string;
  summary: MonthlySummary;
  isLoading: boolean;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const DONUT_RADIUS = 56;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function SummaryCards({
  periodLabel,
  summary,
  isLoading,
  selectedCategory,
  onSelectCategory,
}: SummaryCardsProps) {
  const topCategory = summary.byCategory[0] ?? null;

  const segments = summary.byCategory.reduce<
    Array<{
      category: ExpenseCategory;
      total: number;
      count: number;
      percentage: number;
      dashLength: number;
      dashOffset: number;
      color: string;
    }>
  >((acc, item) => {
    const ratio = summary.totalAmount > 0 ? item.total / summary.totalAmount : 0;
    const dashLength = ratio * DONUT_CIRCUMFERENCE;
    const previousLength = acc.reduce((sum, seg) => sum + seg.dashLength, 0);

    acc.push({
      category: item.category,
      total: item.total,
      count: item.count,
      percentage: Math.round(ratio * 100),
      dashLength,
      dashOffset: -previousLength,
      color: CATEGORY_VISUALS[item.category]?.chartColor ?? "#64748b",
    });
    return acc;
  }, []);

  return (
    <section aria-label="Ringkasan Pengeluaran" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Hero Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-6 text-white shadow-sm dark:from-emerald-700 dark:via-emerald-800 dark:to-slate-900 lg:col-span-2">
          <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-100/85">
                Total Pengeluaran • {periodLabel}
              </p>
              <p className="mt-2 break-words text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                {isLoading ? "Memuat..." : formatRupiah(summary.totalAmount)}
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
              <TrendingDown className="h-5 w-5 text-white" />
            </span>
          </div>

          <div className="relative mt-5 flex flex-wrap items-center gap-3 border-t border-white/15 pt-4 text-xs text-emerald-50/90">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-medium">
              <Receipt className="h-3.5 w-3.5" />
              {isLoading ? "..." : `${summary.totalCount} transaksi`}
            </span>
            {!isLoading && topCategory && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-medium">
                <Sparkles className="h-3.5 w-3.5" />
                Terbesar: {topCategory.category} ({formatRupiah(topCategory.total)})
              </span>
            )}
          </div>
        </div>

        {/* Interactive Donut Chart Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Proporsi Kategori
              </h2>
            </div>
            {selectedCategory !== "ALL" && (
              <button
                type="button"
                onClick={() => onSelectCategory("ALL")}
                className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="my-4 flex items-center justify-center">
              <div className="h-32 w-32 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
            </div>
          ) : segments.length === 0 ? (
            <div className="my-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Belum ada data untuk ditampilkan
            </div>
          ) : (
            <div className="mt-3 flex items-center justify-center">
              <div className="relative h-36 w-36">
                <svg
                  viewBox="0 0 140 140"
                  className="h-full w-full -rotate-90"
                  role="img"
                  aria-label="Grafik proporsi pengeluaran per kategori"
                >
                  <circle
                    cx="70"
                    cy="70"
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="16"
                    className="text-slate-100 dark:text-slate-800"
                  />
                  {segments.map((seg) => {
                    const isSelected = selectedCategory === seg.category;
                    const isDimmed =
                      selectedCategory !== "ALL" && !isSelected;

                    return (
                      <circle
                        key={seg.category}
                        cx="70"
                        cy="70"
                        r={DONUT_RADIUS}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={isSelected ? "19" : "16"}
                        strokeDasharray={`${Math.max(seg.dashLength - 2, 1)} ${DONUT_CIRCUMFERENCE}`}
                        strokeDashoffset={seg.dashOffset}
                        strokeLinecap="butt"
                        opacity={isDimmed ? 0.3 : 1}
                        className="transition-all duration-200 cursor-pointer"
                        onClick={() =>
                          onSelectCategory(
                            isSelected ? "ALL" : seg.category
                          )
                        }
                      >
                        <title>
                          {`${seg.category}: ${formatRupiah(seg.total)} (${seg.percentage}%)`}
                        </title>
                      </circle>
                    );
                  })}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {segments.length} kategori
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    Klik filter
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Clickable Category Breakdown Cards */}
      {!isLoading && segments.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Rincian per Kategori ({periodLabel})
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Klik kartu untuk menyaring daftar
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {segments.map((item) => {
              const isSelected = selectedCategory === item.category;

              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() =>
                    onSelectCategory(isSelected ? "ALL" : item.category)
                  }
                  className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20 dark:border-emerald-500 dark:bg-emerald-950/30"
                      : "border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-slate-700 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <CategoryAvatar category={item.category} size="sm" />
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.category}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                      {item.count}x ({item.percentage}%)
                    </span>
                  </div>
                  <p className="mt-2.5 break-words text-base font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {formatRupiah(item.total)}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, Math.max(3, item.percentage))}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
