"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { EXPENSE_CATEGORIES, type ExpenseCategory } from "@/lib/constants";
import { getTodayDateString, toDateInputValue } from "@/lib/format";
import { expenseSchema } from "@/lib/validations";
import type { ExpenseItem } from "@/types/expense";

interface ExpenseFormModalProps {
  editingExpense: ExpenseItem | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onUnauthorized: () => void;
}

interface FieldErrors {
  amount?: string[];
  category?: string[];
  date?: string[];
  note?: string[];
}

export function ExpenseFormModal({
  editingExpense,
  onClose,
  onSaved,
  onUnauthorized,
}: ExpenseFormModalProps) {
  const [amount, setAmount] = useState(() =>
    editingExpense ? String(editingExpense.amount) : ""
  );
  const [category, setCategory] = useState<ExpenseCategory>(() =>
    editingExpense ? editingExpense.category : EXPENSE_CATEGORIES[0]
  );
  const [date, setDate] = useState(() =>
    editingExpense ? toDateInputValue(editingExpense.date) : getTodayDateString()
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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    setFieldErrors({});

    const parsed = expenseSchema.safeParse({
      amount,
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

      await onSaved();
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
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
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
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                Rp
              </span>
              <input
                id="expense-amount"
                name="amount"
                type="text"
                inputMode="numeric"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Contoh: 25000"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
            {fieldErrors.amount?.[0] && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {fieldErrors.amount[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="expense-category"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Kategori
            </label>
            <select
              id="expense-category"
              name="category"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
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
                Catatan <span className="font-normal text-slate-500 dark:text-slate-400">(opsional)</span>
              </label>
              <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {note.length}/150
              </span>
            </div>
            <textarea
              id="expense-note"
              name="note"
              rows={3}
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
