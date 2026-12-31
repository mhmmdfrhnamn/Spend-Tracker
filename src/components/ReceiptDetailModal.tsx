"use client";

import { useEffect } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";
import type { ExpenseItem } from "@/types/expense";
import { CategoryAvatar } from "@/components/CategoryIcon";

interface ReceiptDetailModalProps {
  expense: ExpenseItem | null;
  onClose: () => void;
  onEdit: (expense: ExpenseItem) => void;
  onDelete: (expense: ExpenseItem) => void;
}

export function ReceiptDetailModal({
  expense,
  onClose,
  onEdit,
  onDelete,
}: ReceiptDetailModalProps) {
  useEffect(() => {
    if (!expense) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expense, onClose]);

  if (!expense) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b0a]/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-fade-up w-full max-w-sm rounded-2xl border border-[#161918]/12 bg-[#f5f4ef] p-6 text-[#161918] shadow-2xl dark:border-white/15 dark:bg-[#f5f4ef] dark:text-[#161918]">
        <div className="flex items-center justify-between border-b border-dashed border-[#161918]/20 pb-3">
          <span
            id="receipt-modal-title"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#161918]/65"
          >
            STRUK TRANSAKSI
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#161918]/50">
              {formatDateID(expense.date)}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup struk"
              className="rounded-full p-1 text-[#161918]/55 transition hover:bg-[#161918]/10 hover:text-[#161918] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="py-5 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#161918]/55">
            NOMINAL PENGELUARAN
          </p>
          <p className="mt-1 font-serif text-4xl tracking-tight text-[#137a6d] tabular-nums">
            {formatRupiah(expense.amount)}
          </p>
        </div>

        <div className="space-y-3 border-y border-dashed border-[#161918]/20 py-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#161918]/60">Kategori</span>
            <span className="inline-flex items-center gap-2 font-medium text-[#161918]">
              <CategoryAvatar category={expense.category} size="sm" />
              {expense.category}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#161918]/60">Tanggal</span>
            <span className="font-medium text-[#161918]">
              {formatDateID(expense.date)}
            </span>
          </div>
          <div className="flex flex-col gap-1 pt-1">
            <span className="text-[#161918]/60">Catatan</span>
            <p className="rounded-xl bg-[#161918]/[0.04] px-3 py-2 text-sm text-[#161918]/90">
              {expense.note ? (
                expense.note
              ) : (
                <span className="italic text-[#161918]/45">Tanpa catatan</span>
              )}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(expense);
            }}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-rose-600/25 bg-rose-500/8 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-rose-700 transition hover:bg-rose-500/15 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Hapus
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(expense);
            }}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#161918] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#faf6ee] transition hover:bg-[#161918]/85 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}
