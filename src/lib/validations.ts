import { z } from "zod";
import { EXPENSE_CATEGORIES } from "@/lib/constants";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi")
    .max(100, "Nama maksimal 100 karakter"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(128, "Password maksimal 128 karakter"),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const expenseSchema = z.object({
  amount: z
    .union([z.number(), z.string()])
    .transform((val, ctx) => {
      if (typeof val === "number") {
        if (!Number.isInteger(val) || val <= 0) {
          ctx.addIssue({
            code: "custom",
            message: "Nominal harus berupa angka bulat lebih dari 0",
          });
          return z.NEVER;
        }
        return val;
      }

      const trimmed = val.trim();
      if (!/^\d+$/.test(trimmed)) {
        ctx.addIssue({
          code: "custom",
          message: "Nominal hanya boleh berisi angka bulat",
        });
        return z.NEVER;
      }

      const parsed = Number(trimmed);
      if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        ctx.addIssue({
          code: "custom",
          message: "Nominal harus lebih dari 0",
        });
        return z.NEVER;
      }
      return parsed;
    }),
  category: z.enum(EXPENSE_CATEGORIES, {
    error: "Kategori wajib dipilih dari daftar yang tersedia",
  }),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid")
    .refine((val) => {
      const [y, m, d] = val.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      return (
        dt.getUTCFullYear() === y &&
        dt.getUTCMonth() === m - 1 &&
        dt.getUTCDate() === d
      );
    }, "Tanggal tidak valid"),
  note: z
    .string()
    .trim()
    .max(150, "Catatan maksimal 150 karakter")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export const monthQuerySchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Format bulan harus YYYY-MM");

export const dateQuerySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
  .refine((val) => {
    const [y, m, d] = val.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }, "Tanggal tidak valid");

export const yearQuerySchema = z
  .string()
  .regex(/^\d{4}$/, "Format tahun harus YYYY");

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
