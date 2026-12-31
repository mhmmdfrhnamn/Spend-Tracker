"use client";

import type { ExpenseCategory } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import type { MonthlySummary, PeriodMode } from "@/types/expense";
import { AnimatedRupiah } from "@/components/AnimatedRupiah";
import { CATEGORY_VISUALS, CategoryAvatar } from "@/components/CategoryIcon";

interface SummaryCardsProps {
  periodMode: PeriodMode;
  periodLabel: string;
  summary: MonthlySummary;
  isLoading: boolean;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const DONUT_RADIUS = 50;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function SummaryCards({
  periodMode,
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

  const insightText = isLoading
    ? "Menghitung ringkasan periode terpilih..."
    : summary.totalCount === 0
      ? `Belum ada catatan pengeluaran pada ${periodLabel}. Mulai catat transaksi pertama Anda.`
      : topCategory
        ? `Kategori terbesar pada ${periodLabel} adalah ${topCategory.category} (${Math.round((topCategory.total / Math.max(summary.totalAmount, 1)) * 100)}% dari total pengeluaran).`
        : `Tercatat ${summary.totalCount} transaksi pada ${periodLabel}.`;

  return (
    <section
      id="ringkasan"
      aria-label="Ringkasan Pengeluaran"
      className="space-y-6"
    >
      {/* Editorial Hero + Tactile Receipt Card */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Editorial Headline, Animated Serif Total & Smart Insight Bubble */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#161918]/10 bg-white/75 p-6 backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-white/[0.03] sm:p-7 lg:col-span-7">
          <div>
            <p className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#161918]/55 dark:text-[#f2f1ec]/55">
              <span className="inline-block h-px w-4 bg-[#137a6d] dark:bg-[#4fd1c5]" />
              {periodMode === "month" ? "RINGKASAN BULANAN" : "RINGKASAN HARIAN"}
            </p>

            <h2 className="mt-2.5 font-serif text-3xl leading-tight tracking-tight text-[#161918] dark:text-[#f2f1ec] sm:text-4xl">
              Pengeluaran{" "}
              <span className="italic text-[#137a6d] dark:text-[#4fd1c5]">
                {periodLabel}
              </span>
              .
            </h2>

            <div className="mt-5">
              <p className="text-xs font-medium text-[#161918]/55 dark:text-[#f2f1ec]/55">
                Total tercatat
              </p>
              <div className="mt-1 break-words font-serif text-4xl tracking-tight text-[#161918] tabular-nums dark:text-[#f2f1ec] sm:text-5xl">
                {isLoading ? (
                  <span className="opacity-45">Memuat...</span>
                ) : (
                  <AnimatedRupiah value={summary.totalAmount} />
                )}
              </div>
            </div>
          </div>

          {/* Smart Glassmorphic Insight Bubble ala Doro */}
          <div
            key={insightText}
            className="animate-fade-up mt-6 flex items-start gap-3 rounded-2xl border border-[#161918]/10 bg-[#faf6ee]/85 px-4 py-3 text-sm text-[#161918]/80 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] dark:text-[#f2f1ec]/80"
          >
            <span className="relative mt-1.5 flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#137a6d]/60 opacity-75 dark:bg-[#4fd1c5]/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#137a6d] dark:bg-[#4fd1c5]" />
            </span>
            <p className="leading-relaxed">{insightText}</p>
          </div>
        </div>

        {/* Right: Tactile Paper Receipt Card ala Junê Chapter 4 */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#161918]/12 bg-[#f5f4ef] p-6 text-[#161918] shadow-sm dark:border-white/15 dark:bg-[#f5f4ef] dark:text-[#161918] lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-dashed border-[#161918]/20 pb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#161918]/60">
              <span>STRUK RINGKASAN</span>
              <span>{periodLabel}</span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs text-[#161918]/60">Total transaksi</p>
                <p className="font-serif text-3xl leading-none text-[#161918] tabular-nums">
                  {isLoading ? "—" : summary.totalCount}
                  <span className="ml-1.5 font-sans text-xs font-medium text-[#161918]/55">
                    entri
                  </span>
                </p>
                {topCategory && !isLoading && (
                  <p className="pt-1 text-xs text-[#161918]/70">
                    Dominan:{" "}
                    <span className="font-semibold text-[#137a6d]">
                      {topCategory.category}
                    </span>
                  </p>
                )}
              </div>

              {/* Mini Interactive Donut inside Receipt */}
              {!isLoading && segments.length > 0 && (
                <div className="relative h-28 w-28 shrink-0">
                  <svg
                    viewBox="0 0 128 128"
                    className="h-full w-full -rotate-90"
                    role="img"
                    aria-label="Grafik proporsi pengeluaran per kategori"
                  >
                    <circle
                      cx="64"
                      cy="64"
                      r={DONUT_RADIUS}
                      fill="none"
                      stroke="rgba(22,25,24,0.08)"
                      strokeWidth="14"
                    />
                    {segments.map((seg) => {
                      const isSelected = selectedCategory === seg.category;
                      const isDimmed =
                        selectedCategory !== "ALL" && !isSelected;

                      return (
                        <circle
                          key={seg.category}
                          cx="64"
                          cy="64"
                          r={DONUT_RADIUS}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth={isSelected ? "17" : "14"}
                          strokeDasharray={`${Math.max(seg.dashLength - 2, 1)} ${DONUT_CIRCUMFERENCE}`}
                          strokeDashoffset={seg.dashOffset}
                          strokeLinecap="butt"
                          opacity={isDimmed ? 0.25 : 1}
                          className="transition-all duration-200 cursor-pointer"
                          onClick={() =>
                            onSelectCategory(isSelected ? "ALL" : seg.category)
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
                    <span className="font-serif text-lg leading-none text-[#161918]">
                      {segments.length}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-[#161918]/55">
                      kategori
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 border-t border-dashed border-[#161918]/20 pt-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#161918]/55">
                TOTAL AKTUAL
              </span>
              <span className="font-serif text-2xl text-[#137a6d] tabular-nums">
                {isLoading ? "—" : formatRupiah(summary.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Hairline-Divided Category Breakdown (2px Left Accent) */}
      {!isLoading && segments.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#161918]/10 bg-white/75 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between border-b border-[#161918]/10 px-5 py-3.5 dark:border-white/10">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#161918]/60 dark:text-[#f2f1ec]/60">
              — RINCIAN KATEGORI ({periodLabel})
            </span>
            {selectedCategory !== "ALL" ? (
              <button
                type="button"
                onClick={() => onSelectCategory("ALL")}
                className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#137a6d] hover:underline dark:text-[#4fd1c5] cursor-pointer"
              >
                Reset Filter
              </button>
            ) : (
              <span className="hidden text-xs text-[#161918]/45 dark:text-[#f2f1ec]/45 sm:inline">
                Klik baris untuk menyaring daftar
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 divide-y divide-[#161918]/8 dark:divide-white/8 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
            {segments.map((item) => {
              const isSelected = selectedCategory === item.category;
              const visual =
                CATEGORY_VISUALS[item.category] ?? CATEGORY_VISUALS.Lainnya;

              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() =>
                    onSelectCategory(isSelected ? "ALL" : item.category)
                  }
                  className={`flex items-center justify-between gap-3 border-l-2 px-4 py-3.5 text-left transition sm:border-b sm:border-r sm:border-b-[#161918]/8 sm:border-r-[#161918]/8 dark:sm:border-b-white/8 dark:sm:border-r-white/8 cursor-pointer ${visual.leftBorderClass} ${
                    isSelected
                      ? "bg-[#137a6d]/[0.08] dark:bg-[#4fd1c5]/[0.10]"
                      : "hover:bg-[#161918]/[0.03] dark:hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <CategoryAvatar category={item.category} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#161918] dark:text-[#f2f1ec]">
                        {item.category}
                      </p>
                      <p className="font-mono text-[11px] text-[#161918]/50 tabular-nums dark:text-[#f2f1ec]/50">
                        {item.count}x • {item.percentage}%
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-serif text-xl text-[#161918] tabular-nums dark:text-[#f2f1ec]">
                    {formatRupiah(item.total)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
