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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between gap-2">
          <h2
            id="expense-modal-title"
            className="text-lg font-bold text-slate-900 dark:text-slate-100"
          >
            {editingExpense ? "Edit Pengeluaran" : "Tambah Pengeluaran"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="expense-amount"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Nominal (Rp)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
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
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-base font-semibold text-slate-900 tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleQuickAddAmount(preset)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300 cursor-pointer"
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
            <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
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
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700/70"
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
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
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
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Catatan{" "}
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  (opsional)
                </span>
              </label>
              <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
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
              className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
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
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-500 dark:hover:bg-emerald-600 cursor-pointer"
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
