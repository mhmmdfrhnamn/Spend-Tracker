"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { EXPENSE_CATEGORIES, type ExpenseCategory } from "@/lib/constants";
import {
  formatDigitsWithDots,
  getTodayDateString,
  toDateInputValue,
} from "@/lib/format";
import { expenseSchema } from "@/lib/validations";
import type { ExpenseItem } from "@/types/expense";
import { CATEGORY_VISUALS } from "@/components/CategoryIcon";

interface ExpenseFormModalProps {
  editingExpense: ExpenseItem | null;
  defaultDate?: string;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
  onUnauthorized: () => void;
}

interface FieldErrors {
  amount?: string[];
  category?: string[];
  date?: string[];
  note?: string[];
}

const QUICK_AMOUNTS = [10000, 25000, 50000, 100000] as const;

export function ExpenseFormModal({
  editingExpense,
  defaultDate,
  onClose,
  onSaved,
  onUnauthorized,
}: ExpenseFormModalProps) {
  const [amountRaw, setAmountRaw] = useState(() =>
    editingExpense ? String(editingExpense.amount) : ""
  );
  const [category, setCategory] = useState<ExpenseCategory>(() =>
    editingExpense ? editingExpense.category : EXPENSE_CATEGORIES[0]
  );
  const [date, setDate] = useState(() =>
    editingExpense
      ? toDateInputValue(editingExpense.date)
      : defaultDate ?? getTodayDateString()
  );
  const [note, setNote] = useState(() => editingExpense?.note ?? "");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSubmitting, onClose]);

  function handleAmountChange(value: string) {
    const digitsOnly = value.replace(/\D/g, "");
    setAmountRaw(digitsOnly);
  }

  function handleQuickAddAmount(delta: number) {
    const current = Number(amountRaw || "0");
    const next = current + delta;
    setAmountRaw(String(next));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    setFieldErrors({});

    const parsed = expenseSchema.safeParse({
      amount: amountRaw,
      category,
      date,
      note,
    });

    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = editingExpense
        ? `/api/expenses/${editingExpense.id}`
        : "/api/expenses";
      const method = editingExpense ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parsed.data.amount,
          category: parsed.data.category,
          date: parsed.data.date,
          note: parsed.data.note ?? "",
        }),
      });

      if (response.status === 401) {
        onUnauthorized();
        return;
      }

      const data = (await response.json()) as {
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setServerError(
          data.error ?? "Gagal menyimpan pengeluaran. Silakan coba lagi."
        );
        return;
      }

      await onSaved(
        editingExpense
          ? "Perubahan pengeluaran berhasil disimpan"
          : "Pengeluaran baru berhasil ditambahkan"
      );
      onClose();
    } catch {
      setServerError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b0a]/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="animate-fade-up max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#161918]/12 bg-[#faf6ee] p-6 shadow-2xl dark:border-white/12 dark:bg-[#111514]">
        <div className="mb-5 flex items-center justify-between gap-2 border-b border-[#161918]/10 pb-3 dark:border-white/10">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#137a6d] dark:text-[#4fd1c5]">
              {editingExpense ? "— UBAH CATATAN" : "— CATATAN BARU"}
            </p>
            <h2
              id="expense-modal-title"
              className="mt-0.5 font-serif text-2xl text-[#161918] dark:text-[#f2f1ec]"
            >
              {editingExpense ? "Edit Pengeluaran" : "Tambah Pengeluaran"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Tutup modal"
            className="rounded-full p-1.5 text-[#161918]/55 transition hover:bg-[#161918]/8 hover:text-[#161918] dark:text-[#f2f1ec]/55 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="expense-amount"
              className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#161918]/65 dark:text-[#f2f1ec]/65"
            >
              Nominal (Rp)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 font-serif text-xl text-[#161918]/50 dark:text-[#f2f1ec]/50">
                Rp
              </span>
              <input
                id="expense-amount"
                name="amount"
                type="text"
                inputMode="numeric"
                required
                value={formatDigitsWithDots(amountRaw)}
                onChange={(e) => handleAmountChange(e.target.value)}
                placeholder="25.000"
                className="w-full rounded-xl border border-[#161918]/15 bg-white py-2.5 pr-4 pl-12 font-serif text-2xl text-[#161918] tabular-nums placeholder:text-[#161918]/30 focus:border-[#137a6d] focus:outline-none focus:ring-2 focus:ring-[#137a6d]/25 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec] dark:placeholder:text-white/25 dark:focus:border-[#4fd1c5]"
              />
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleQuickAddAmount(preset)}
                  className="rounded-full border border-[#161918]/12 bg-white/75 px-3 py-1 font-mono text-[11px] font-medium text-[#161918]/75 transition hover:border-[#137a6d]/40 hover:bg-[#137a6d]/10 hover:text-[#137a6d] dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec]/75 dark:hover:border-[#4fd1c5]/40 dark:hover:bg-[#4fd1c5]/10 dark:hover:text-[#4fd1c5] cursor-pointer"
                >
                  +{preset / 1000}rb
                </button>
              ))}
            </div>

            {fieldErrors.amount?.[0] && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {fieldErrors.amount[0]}
              </p>
            )}
          </div>

          <div>
            <span className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#161918]/65 dark:text-[#f2f1ec]/65">
              Kategori
            </span>
            <div
              role="radiogroup"
              aria-label="Pilih kategori pengeluaran"
              className="grid grid-cols-2 gap-2 sm:grid-cols-3"
            >
              {EXPENSE_CATEGORIES.map((cat) => {
                const visual = CATEGORY_VISUALS[cat];
                const Icon = visual.icon;
                const isActive = category === cat;

                return (
                  <button
                    key={cat}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => setCategory(cat)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                      isActive
                        ? visual.chipActiveClass
                        : "border-[#161918]/12 bg-white/75 text-[#161918]/75 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-[#f2f1ec]/75 dark:hover:bg-white/[0.08]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{cat}</span>
                  </button>
                );
              })}
            </div>
            {fieldErrors.category?.[0] && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {fieldErrors.category[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="expense-date"
              className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#161918]/65 dark:text-[#f2f1ec]/65"
            >
              Tanggal
            </label>
            <input
              id="expense-date"
              name="date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-[#161918]/15 bg-white px-3.5 py-2.5 text-sm text-[#161918] focus:border-[#137a6d] focus:outline-none focus:ring-2 focus:ring-[#137a6d]/25 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec] dark:focus:border-[#4fd1c5]"
            />
            {fieldErrors.date?.[0] && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {fieldErrors.date[0]}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="expense-note"
                className="block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#161918]/65 dark:text-[#f2f1ec]/65"
              >
                Catatan{" "}
                <span className="normal-case tracking-normal opacity-70">
                  (opsional)
                </span>
              </label>
              <span className="font-mono text-[11px] text-[#161918]/45 tabular-nums dark:text-[#f2f1ec]/45">
                {note.length}/150
              </span>
            </div>
            <textarea
              id="expense-note"
              name="note"
              rows={2}
              maxLength={150}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Kopi susu & roti"
              className="w-full resize-none rounded-xl border border-[#161918]/15 bg-white px-3.5 py-2.5 text-sm text-[#161918] placeholder:text-[#161918]/35 focus:border-[#137a6d] focus:outline-none focus:ring-2 focus:ring-[#137a6d]/25 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec] dark:placeholder:text-white/30 dark:focus:border-[#4fd1c5]"
            />
            {fieldErrors.note?.[0] && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {fieldErrors.note[0]}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-full border border-[#161918]/15 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#161918]/75 transition hover:bg-white dark:border-white/15 dark:bg-white/[0.04] dark:text-[#f2f1ec]/80 dark:hover:bg-white/[0.08] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-[#7c6cf6] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#6b5ae6] focus:outline-none focus:ring-2 focus:ring-[#7c6cf6]/40 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting
                ? "Menyimpan..."
                : editingExpense
                  ? "Simpan Perubahan"
                  : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
