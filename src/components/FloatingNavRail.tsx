"use client";

import {
  FileSpreadsheet,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Plus,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface FloatingNavRailProps {
  onCreateExpense: () => void;
  onExportMonth: () => void;
  onLogout: () => void;
  isExporting: boolean;
  isLoggingOut: boolean;
}

interface RailButtonProps {
  label: string;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  accent?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}

function RailItem({
  label,
  onClick,
  href,
  disabled,
  accent,
  danger,
  children,
}: RailButtonProps) {
  const baseClass = `group relative flex h-9 w-9 items-center justify-center rounded-full transition cursor-pointer ${
    accent
      ? "bg-[#7c6cf6] text-white shadow-xs hover:bg-[#6b5ae6]"
      : danger
        ? "text-[#161918]/65 hover:bg-rose-500/12 hover:text-rose-600 dark:text-[#f2f1ec]/65 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
        : "text-[#161918]/70 hover:bg-[#161918]/[0.06] hover:text-[#161918] dark:text-[#f2f1ec]/70 dark:hover:bg-white/[0.08] dark:hover:text-white"
  } disabled:cursor-not-allowed disabled:opacity-50`;

  const tooltip = (
    <span className="pointer-events-none absolute left-12 z-40 whitespace-nowrap rounded-full border border-[#161918]/12 bg-[#faf6ee]/95 px-3 py-1 text-xs font-medium text-[#161918] opacity-0 shadow-md backdrop-blur-md transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100 dark:border-white/12 dark:bg-[#121716]/95 dark:text-[#f2f1ec]">
      {label}
    </span>
  );

  if (href) {
    return (
      <a href={href} aria-label={label} className={baseClass}>
        {children}
        {tooltip}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={baseClass}
    >
      {children}
      {tooltip}
    </button>
  );
}

export function FloatingNavRail({
  onCreateExpense,
  onExportMonth,
  onLogout,
  isExporting,
  isLoggingOut,
}: FloatingNavRailProps) {
  return (
    <nav
      aria-label="Navigasi Cepat"
      className="fixed top-1/2 left-4 z-30 hidden -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-[#161918]/10 bg-white/75 p-1.5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] xl:flex"
    >
      <RailItem label="Ringkasan" href="#ringkasan">
        <LayoutDashboard className="h-4 w-4" />
      </RailItem>
      <RailItem label="Daftar Pengeluaran" href="#daftar-pengeluaran">
        <ListOrdered className="h-4 w-4" />
      </RailItem>

      <div className="my-1 h-px w-5 bg-[#161918]/10 dark:bg-white/10" />

      <RailItem label="Catat Pengeluaran" onClick={onCreateExpense} accent>
        <Plus className="h-4 w-4" />
      </RailItem>
      <RailItem
        label={isExporting ? "Mengekspor..." : "Export Bulanan (.xlsx)"}
        onClick={onExportMonth}
        disabled={isExporting}
      >
        <FileSpreadsheet className="h-4 w-4" />
      </RailItem>

      <div className="my-1 h-px w-5 bg-[#161918]/10 dark:bg-white/10" />

      <div className="group relative">
        <ThemeToggle compact />
        <span className="pointer-events-none absolute top-1/2 left-12 z-40 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#161918]/12 bg-[#faf6ee]/95 px-3 py-1 text-xs font-medium text-[#161918] opacity-0 shadow-md backdrop-blur-md transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100 dark:border-white/12 dark:bg-[#121716]/95 dark:text-[#f2f1ec]">
          Ganti Tema
        </span>
      </div>

      <RailItem
        label={isLoggingOut ? "Keluar..." : "Keluar"}
        onClick={onLogout}
        disabled={isLoggingOut}
        danger
      >
        <LogOut className="h-4 w-4" />
      </RailItem>
    </nav>
  );
}
