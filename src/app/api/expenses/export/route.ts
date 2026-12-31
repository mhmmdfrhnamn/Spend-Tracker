import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  formatDateID,
  formatMonthYearID,
  getCurrentMonthKey,
} from "@/lib/format";
import { monthQuerySchema, yearQuerySchema } from "@/lib/validations";

const RUPIAH_NUM_FMT = '"Rp "#,##0';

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
    const scope = searchParams.get("scope") === "year" ? "year" : "month";

    let startRange: Date;
    let endRange: Date;
    let periodTitle: string;
    let filename: string;

    if (scope === "year") {
      const defaultYear = String(new Date().getFullYear());
      const rawYear = searchParams.get("year") ?? defaultYear;
      const parsedYear = yearQuerySchema.safeParse(rawYear);
      if (!parsedYear.success) {
        return NextResponse.json(
          { error: "Format parameter tahun harus YYYY" },
          { status: 400 }
        );
      }

      const year = Number(parsedYear.data);
      startRange = new Date(Date.UTC(year, 0, 1, 0, 0, 0));
      endRange = new Date(Date.UTC(year + 1, 0, 1, 0, 0, 0));
      periodTitle = `Tahun ${year}`;
      filename = `pengeluaran-${year}.xlsx`;
    } else {
      const rawMonth = searchParams.get("month") ?? getCurrentMonthKey();
      const parsedMonth = monthQuerySchema.safeParse(rawMonth);
      if (!parsedMonth.success) {
        return NextResponse.json(
          { error: "Format parameter bulan harus YYYY-MM" },
          { status: 400 }
        );
      }

      const [yearStr, monthStr] = parsedMonth.data.split("-");
      const year = Number(yearStr);
      const month = Number(monthStr);
      startRange = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
      endRange = new Date(Date.UTC(year, month, 1, 0, 0, 0));
      periodTitle = formatMonthYearID(parsedMonth.data);
      filename = `pengeluaran-${parsedMonth.data}.xlsx`;
    }

    const expenses = await prisma.expense.findMany({
      where: {
        userId: session.userId,
        date: {
          gte: startRange,
          lt: endRange,
        },
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    const totalAmount = expenses.reduce((acc, item) => acc + item.amount, 0);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Catatan Pengeluaran Pribadi";
    workbook.created = new Date();

    // Sheet 1: Daftar Pengeluaran
    const listSheet = workbook.addWorksheet("Daftar Pengeluaran");
    listSheet.columns = [
      { key: "no", width: 6 },
      { key: "date", width: 16 },
      { key: "category", width: 18 },
      { key: "note", width: 40 },
      { key: "amount", width: 20 },
    ];

    listSheet.mergeCells("A1:E1");
    const titleCell = listSheet.getCell("A1");
    titleCell.value = `Laporan Pengeluaran — ${periodTitle}`;
    titleCell.font = { bold: true, size: 14, color: { argb: "FF0F172A" } };
    titleCell.alignment = { vertical: "middle", horizontal: "left" };
    listSheet.getRow(1).height = 26;

    listSheet.mergeCells("A2:E2");
    const subTitleCell = listSheet.getCell("A2");
    subTitleCell.value = `Pengguna: ${session.name} (${session.email}) | Total Transaksi: ${expenses.length}`;
    subTitleCell.font = { size: 10, color: { argb: "FF475569" } };
    listSheet.getRow(2).height = 18;

    const headerRow = listSheet.addRow([
      "No",
      "Tanggal",
      "Kategori",
      "Catatan",
      "Nominal (Rp)",
    ]);
    headerRow.height = 22;
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF059669" },
      };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "thin", color: { argb: "FF047857" } },
        bottom: { style: "thin", color: { argb: "FF047857" } },
      };
    });

    if (expenses.length === 0) {
      const emptyRow = listSheet.addRow([
        "-",
        "-",
        "-",
        "Belum ada pengeluaran pada periode ini",
        0,
      ]);
      emptyRow.getCell(5).numFmt = RUPIAH_NUM_FMT;
    } else {
      expenses.forEach((item, index) => {
        const row = listSheet.addRow([
          index + 1,
          formatDateID(item.date),
          item.category,
          item.note ?? "-",
          item.amount,
        ]);
        row.getCell(1).alignment = { horizontal: "center" };
        row.getCell(2).alignment = { horizontal: "center" };
        row.getCell(5).numFmt = RUPIAH_NUM_FMT;
        row.getCell(5).alignment = { horizontal: "right" };
      });
    }

    const totalRow = listSheet.addRow(["", "", "", "TOTAL PENGELUARAN", totalAmount]);
    totalRow.height = 22;
    totalRow.getCell(4).font = { bold: true };
    totalRow.getCell(4).alignment = { horizontal: "right" };
    totalRow.getCell(5).font = { bold: true };
    totalRow.getCell(5).numFmt = RUPIAH_NUM_FMT;
    totalRow.getCell(5).alignment = { horizontal: "right" };
    totalRow.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFF1F5F9" },
      };
      cell.border = {
        top: { style: "medium", color: { argb: "FFCBD5E1" } },
        bottom: { style: "double", color: { argb: "FF94A3B8" } },
      };
    });

    // Sheet 2: Ringkasan
    const summarySheet = workbook.addWorksheet("Ringkasan");
    summarySheet.columns = [
      { key: "col1", width: 22 },
      { key: "col2", width: 18 },
      { key: "col3", width: 22 },
      { key: "col4", width: 14 },
    ];

    summarySheet.mergeCells("A1:D1");
    const sumTitle = summarySheet.getCell("A1");
    sumTitle.value = `Ringkasan Pengeluaran — ${periodTitle}`;
    sumTitle.font = { bold: true, size: 14, color: { argb: "FF0F172A" } };
    summarySheet.getRow(1).height = 26;

    const overviewTotal = summarySheet.addRow(["Total Pengeluaran", totalAmount]);
    overviewTotal.getCell(1).font = { bold: true };
    overviewTotal.getCell(2).font = { bold: true };
    overviewTotal.getCell(2).numFmt = RUPIAH_NUM_FMT;

    const overviewCount = summarySheet.addRow([
      "Total Transaksi",
      expenses.length,
    ]);
    overviewCount.getCell(1).font = { bold: true };

    summarySheet.addRow([]);

    const catHeader = summarySheet.addRow([
      "Kategori",
      "Jumlah Transaksi",
      "Total Nominal (Rp)",
      "Persentase",
    ]);
    catHeader.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF059669" },
      };
      cell.alignment = { horizontal: "center", vertical: "middle" };
    });

    const catMap = new Map<string, { count: number; total: number }>();
    for (const item of expenses) {
      const existing = catMap.get(item.category);
      if (existing) {
        existing.count += 1;
        existing.total += item.amount;
      } else {
        catMap.set(item.category, { count: 1, total: item.amount });
      }
    }

    const sortedCategories = Array.from(catMap.entries()).sort(
      (a, b) => b[1].total - a[1].total
    );

    for (const [catName, stats] of sortedCategories) {
      const pct = totalAmount > 0 ? stats.total / totalAmount : 0;
      const row = summarySheet.addRow([catName, stats.count, stats.total, pct]);
      row.getCell(2).alignment = { horizontal: "center" };
      row.getCell(3).numFmt = RUPIAH_NUM_FMT;
      row.getCell(3).alignment = { horizontal: "right" };
      row.getCell(4).numFmt = "0.0%";
      row.getCell(4).alignment = { horizontal: "right" };
    }

    // Jika export Tahunan, tambahkan rincian per bulan
    if (scope === "year") {
      summarySheet.addRow([]);
      const monthHeader = summarySheet.addRow([
        "Bulan",
        "Jumlah Transaksi",
        "Total Nominal (Rp)",
        "Persentase",
      ]);
      monthHeader.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF0284C7" },
        };
        cell.alignment = { horizontal: "center", vertical: "middle" };
      });

      const yearNum = startRange.getUTCFullYear();
      const monthlyStats = Array.from({ length: 12 }, (_, idx) => ({
        monthKey: `${yearNum}-${String(idx + 1).padStart(2, "0")}`,
        count: 0,
        total: 0,
      }));

      for (const item of expenses) {
        const mIdx = item.date.getUTCMonth();
        if (monthlyStats[mIdx]) {
          monthlyStats[mIdx].count += 1;
          monthlyStats[mIdx].total += item.amount;
        }
      }

      for (const m of monthlyStats) {
        const pct = totalAmount > 0 ? m.total / totalAmount : 0;
        const row = summarySheet.addRow([
          formatMonthYearID(m.monthKey),
          m.count,
          m.total,
          pct,
        ]);
        row.getCell(2).alignment = { horizontal: "center" };
        row.getCell(3).numFmt = RUPIAH_NUM_FMT;
        row.getCell(3).alignment = { horizontal: "right" };
        row.getCell(4).numFmt = "0.0%";
        row.getCell(4).alignment = { horizontal: "right" };
      }
    }

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/expenses/export error:", error);
    return NextResponse.json(
      { error: "Gagal membuat file Excel. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
