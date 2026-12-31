"use client";

import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";
import type { ExpenseItem } from "@/types/expense";

interface DeleteConfirmModalProps {
  expense: ExpenseItem | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  expense,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!expense) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isDeleting) {
        onCancel();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expense, isDeleting, onCancel]);

  if (!expense) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b0a]/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onCancel();
      }}
    >
      <div className="animate-fade-up w-full max-w-sm rounded-2xl border border-[#161918]/12 bg-[#faf6ee] p-6 shadow-2xl dark:border-white/12 dark:bg-[#111514]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-500/12 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <h2
              id="delete-modal-title"
              className="font-serif text-2xl text-[#161918] dark:text-[#f2f1ec]"
            >
              Hapus Pengeluaran?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Tutup dialog"
            className="rounded-full p-1 text-[#161918]/50 transition hover:bg-[#161918]/8 hover:text-[#161918] dark:text-[#f2f1ec]/50 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#161918]/65 dark:text-[#f2f1ec]/65">
          Transaksi berikut akan dihapus secara permanen dari catatan Anda:
        </p>

        <div className="mt-3 rounded-xl border border-dashed border-[#161918]/20 bg-[#f5f4ef] p-3.5 text-sm text-[#161918] dark:border-white/15 dark:bg-white/[0.04] dark:text-[#f2f1ec]">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#137a6d] dark:text-[#4fd1c5]">
              {expense.category}
            </span>
            <span className="font-serif text-xl tabular-nums">
              {formatRupiah(expense.amount)}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#161918]/60 dark:text-[#f2f1ec]/60">
            {formatDateID(expense.date)}
            {expense.note ? ` • ${expense.note}` : ""}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-full border border-[#161918]/15 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#161918]/75 transition hover:bg-white dark:border-white/15 dark:bg-white/[0.04] dark:text-[#f2f1ec]/80 dark:hover:bg-white/[0.08] cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500/40 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {isDeleting ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
