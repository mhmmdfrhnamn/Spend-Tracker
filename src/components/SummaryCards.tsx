"use client";

import { Receipt, TrendingDown, PieChart } from "lucide-react";
import { CATEGORY_BADGE_STYLES } from "@/lib/constants";
import { formatMonthYearID, formatRupiah } from "@/lib/format";
import type { MonthlySummary } from "@/types/expense";

interface SummaryCardsProps {
  month: string;
  summary: MonthlySummary;
  isLoading: boolean;
}

export function SummaryCards({ month, summary, isLoading }: SummaryCardsProps) {
  const monthLabel = formatMonthYearID(month);

  return (
    <section aria-label="Ringkasan Pengeluaran Bulanan" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Total Pengeluaran ({monthLabel})
            </span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <TrendingDown className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100 sm:text-3xl">
            {isLoading ? "Memuat..." : formatRupiah(summary.totalAmount)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Jumlah Transaksi ({monthLabel})
            </span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400">
              <Receipt className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100 sm:text-3xl">
            {isLoading ? "Memuat..." : `${summary.totalCount} transaksi`}
          </p>
        </div>
      </div>

      {!isLoading && summary.byCategory.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center gap-2">
            <PieChart className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Rincian per Kategori ({monthLabel})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {summary.byCategory.map((item) => {
              const percentage =
                summary.totalAmount > 0
                  ? Math.round((item.total / summary.totalAmount) * 100)
                  : 0;

              return (
                <div
                  key={item.category}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${CATEGORY_BADGE_STYLES[item.category]}`}
                    >
                      {item.category}
                    </span>
                    <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                      {item.count}x ({percentage}%)
                    </span>
                  </div>
                  <p className="mt-2.5 break-words text-base font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {formatRupiah(item.total)}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                      style={{ width: `${Math.min(100, Math.max(2, percentage))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
