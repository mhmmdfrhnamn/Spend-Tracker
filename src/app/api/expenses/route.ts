import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { EXPENSE_CATEGORIES, type ExpenseCategory } from "@/lib/constants";
import {
  getCurrentMonthKey,
  getTodayDateString,
  parseISODateSafe,
} from "@/lib/format";
import {
  dateQuerySchema,
  expenseSchema,
  monthQuerySchema,
} from "@/lib/validations";
import type { CategorySummary, ExpenseItem, PeriodMode } from "@/types/expense";

function isValidCategory(value: string): value is ExpenseCategory {
  return (EXPENSE_CATEGORIES as readonly string[]).includes(value);
}

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Sesi tidak valid atau telah berakhir" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const rawPeriod = searchParams.get("period");
    const rawDate = searchParams.get("date");

    const period: PeriodMode =
      rawPeriod === "day" || (!rawPeriod && rawDate) ? "day" : "month";

    let startRange: Date;
    let endRange: Date;
    let selectedMonth: string | undefined;
    let selectedDate: string | undefined;

    if (period === "day") {
      const dateInput = rawDate ?? getTodayDateString();
      const parsedDate = dateQuerySchema.safeParse(dateInput);
      if (!parsedDate.success) {
        return NextResponse.json(
          { error: "Format parameter tanggal harus YYYY-MM-DD" },
          { status: 400 }
        );
      }

      selectedDate = parsedDate.data;
      const [yearStr, monthStr, dayStr] = parsedDate.data.split("-");
      const year = Number(yearStr);
      const month = Number(monthStr);
      const day = Number(dayStr);
      startRange = new Date(Date.UTC(year, month - 1, day, 0, 0, 0));
      endRange = new Date(Date.UTC(year, month - 1, day + 1, 0, 0, 0));
    } else {
      const monthInput = searchParams.get("month") ?? getCurrentMonthKey();
      const parsedMonth = monthQuerySchema.safeParse(monthInput);
      if (!parsedMonth.success) {
        return NextResponse.json(
          { error: "Format parameter bulan harus YYYY-MM" },
          { status: 400 }
        );
      }

      selectedMonth = parsedMonth.data;
      const [yearStr, monthStr] = parsedMonth.data.split("-");
      const year = Number(yearStr);
      const month = Number(monthStr);
      startRange = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
      endRange = new Date(Date.UTC(year, month, 1, 0, 0, 0));
    }

    const rawCategory = searchParams.get("category")?.trim() ?? "";
    let selectedCategory: ExpenseCategory | null = null;
    if (rawCategory && rawCategory !== "ALL") {
      if (!isValidCategory(rawCategory)) {
        return NextResponse.json(
          { error: "Kategori tidak valid" },
          { status: 400 }
        );
      }
      selectedCategory = rawCategory;
    }

    const periodExpenses = await prisma.expense.findMany({
      where: {
        userId: session.userId,
        date: {
          gte: startRange,
          lt: endRange,
        },
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    const categoryMap = new Map<
      ExpenseCategory,
      { total: number; count: number }
    >();
    let totalAmount = 0;

    for (const item of periodExpenses) {
      totalAmount += item.amount;
      const cat = isValidCategory(item.category) ? item.category : "Lainnya";
      const existing = categoryMap.get(cat);
      if (existing) {
        existing.total += item.amount;
        existing.count += 1;
      } else {
        categoryMap.set(cat, { total: item.amount, count: 1 });
      }
    }

    const byCategory: CategorySummary[] = Array.from(categoryMap.entries())
      .map(([category, stats]) => ({
        category,
        total: stats.total,
        count: stats.count,
      }))
      .sort((a, b) => b.total - a.total);

    const filteredExpenses: ExpenseItem[] = periodExpenses
      .filter((item) =>
        selectedCategory ? item.category === selectedCategory : true
      )
      .map((item) => ({
        id: item.id,
        amount: item.amount,
        category: isValidCategory(item.category) ? item.category : "Lainnya",
        date: item.date.toISOString(),
        note: item.note,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      }));

    return NextResponse.json(
      {
        period,
        ...(selectedMonth ? { month: selectedMonth } : {}),
        ...(selectedDate ? { date: selectedDate } : {}),
        category: selectedCategory,
        expenses: filteredExpenses,
        summary: {
          totalAmount,
          totalCount: periodExpenses.length,
          byCategory,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/expenses error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Silakan coba lagi." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Sesi tidak valid atau telah berakhir" },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const parsed = expenseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data pengeluaran tidak valid",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { amount, category, date, note } = parsed.data;

    const expense = await prisma.expense.create({
      data: {
        userId: session.userId,
        amount,
        category,
        date: parseISODateSafe(date),
        note,
      },
    });

    return NextResponse.json(
      {
        expense: {
          id: expense.id,
          amount: expense.amount,
          category: expense.category,
          date: expense.date.toISOString(),
          note: expense.note,
          createdAt: expense.createdAt.toISOString(),
          updatedAt: expense.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/expenses error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
