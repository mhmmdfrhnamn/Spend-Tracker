"use client";

import {
  Car,
  Film,
  MoreHorizontal,
  ShoppingBag,
  Utensils,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ExpenseCategory } from "@/lib/constants";

interface CategoryVisual {
  icon: LucideIcon;
  avatarClass: string;
  chipActiveClass: string;
  chartColor: string;
}

export const CATEGORY_VISUALS: Record<ExpenseCategory, CategoryVisual> = {
  "Makan & Minum": {
    icon: Utensils,
    avatarClass:
      "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    chipActiveClass:
      "border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-400 dark:bg-amber-950/50 dark:text-amber-200",
    chartColor: "#f59e0b",
  },
  Transport: {
    icon: Car,
    avatarClass: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
    chipActiveClass:
      "border-sky-500 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-950/50 dark:text-sky-200",
    chartColor: "#0ea5e9",
  },
  Tagihan: {
    icon: Zap,
    avatarClass:
      "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
    chipActiveClass:
      "border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-400 dark:bg-rose-950/50 dark:text-rose-200",
    chartColor: "#f43f5e",
  },
  Belanja: {
    icon: ShoppingBag,
    avatarClass:
      "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300",
    chipActiveClass:
      "border-purple-500 bg-purple-50 text-purple-900 dark:border-purple-400 dark:bg-purple-950/50 dark:text-purple-200",
    chartColor: "#a855f7",
  },
  Hiburan: {
    icon: Film,
    avatarClass:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    chipActiveClass:
      "border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-950/50 dark:text-emerald-200",
    chartColor: "#10b981",
  },
  Lainnya: {
    icon: MoreHorizontal,
    avatarClass:
      "bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    chipActiveClass:
      "border-slate-500 bg-slate-100 text-slate-900 dark:border-slate-400 dark:bg-slate-800 dark:text-slate-100",
    chartColor: "#64748b",
  },
};

interface CategoryAvatarProps {
  category: ExpenseCategory;
  size?: "sm" | "md";
}

export function CategoryAvatar({
  category,
  size = "md",
}: CategoryAvatarProps) {
  const visual = CATEGORY_VISUALS[category] ?? CATEGORY_VISUALS.Lainnya;
  const Icon = visual.icon;
  const sizeClass = size === "sm" ? "h-7 w-7" : "h-10 w-10";
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-xl ${visual.avatarClass}`}
      aria-hidden="true"
    >
      <Icon className={iconClass} />
    </span>
  );
}
