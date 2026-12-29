import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { parseISODateSafe } from "@/lib/format";
import { expenseSchema } from "@/lib/validations";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Sesi tidak valid atau telah berakhir" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { error: "ID pengeluaran tidak valid" },
        { status: 400 }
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

    const existing = await prisma.expense.findFirst({
      where: {
        id,
        userId: session.userId,
      },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Pengeluaran tidak ditemukan" },
        { status: 404 }
      );
    }

    const { amount, category, date, note } = parsed.data;
    const updated = await prisma.expense.update({
      where: { id: existing.id },
      data: {
        amount,
        category,
        date: parseISODateSafe(date),
        note,
      },
    });

    return NextResponse.json(
      {
        expense: {
          id: updated.id,
          amount: updated.amount,
          category: updated.category,
          date: updated.date.toISOString(),
          note: updated.note,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/expenses/[id] error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Silakan coba lagi." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Sesi tidak valid atau telah berakhir" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { error: "ID pengeluaran tidak valid" },
        { status: 400 }
      );
    }

    const result = await prisma.expense.deleteMany({
      where: {
        id,
        userId: session.userId,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Pengeluaran tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Pengeluaran berhasil dihapus" },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/expenses/[id] error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
