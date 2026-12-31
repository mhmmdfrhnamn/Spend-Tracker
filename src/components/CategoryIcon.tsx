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
  leftBorderClass: string;
  textAccentClass: string;
  chartColor: string;
}

export const CATEGORY_VISUALS: Record<ExpenseCategory, CategoryVisual> = {
  "Makan & Minum": {
    icon: Utensils,
    avatarClass:
      "bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300",
    chipActiveClass:
      "border-amber-500 bg-amber-500/10 text-amber-900 dark:border-amber-400 dark:bg-amber-400/15 dark:text-amber-200",
    leftBorderClass: "border-l-amber-500 dark:border-l-amber-400",
    textAccentClass: "text-amber-700 dark:text-amber-300",
    chartColor: "#f59e0b",
  },
  Transport: {
    icon: Car,
    avatarClass:
      "bg-sky-500/12 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300",
    chipActiveClass:
      "border-sky-500 bg-sky-500/10 text-sky-900 dark:border-sky-400 dark:bg-sky-400/15 dark:text-sky-200",
    leftBorderClass: "border-l-sky-500 dark:border-l-sky-400",
    textAccentClass: "text-sky-700 dark:text-sky-300",
    chartColor: "#38bdf8",
  },
  Tagihan: {
    icon: Zap,
    avatarClass:
      "bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300",
    chipActiveClass:
      "border-rose-500 bg-rose-500/10 text-rose-900 dark:border-rose-400 dark:bg-rose-400/15 dark:text-rose-200",
    leftBorderClass: "border-l-rose-500 dark:border-l-rose-400",
    textAccentClass: "text-rose-700 dark:text-rose-300",
    chartColor: "#fb7185",
  },
  Belanja: {
    icon: ShoppingBag,
    avatarClass:
      "bg-[#8b7cf6]/15 text-[#5b4bc4] dark:bg-[#8b7cf6]/20 dark:text-[#b7adff]",
    chipActiveClass:
      "border-[#8b7cf6] bg-[#8b7cf6]/12 text-[#4c3db5] dark:border-[#a295ff] dark:bg-[#8b7cf6]/20 dark:text-[#dcd6ff]",
    leftBorderClass: "border-l-[#8b7cf6] dark:border-l-[#a295ff]",
    textAccentClass: "text-[#5b4bc4] dark:text-[#b7adff]",
    chartColor: "#8b7cf6",
  },
  Hiburan: {
    icon: Film,
    avatarClass:
      "bg-[#137a6d]/12 text-[#137a6d] dark:bg-[#4fd1c5]/15 dark:text-[#4fd1c5]",
    chipActiveClass:
      "border-[#137a6d] bg-[#137a6d]/10 text-[#0d5a50] dark:border-[#4fd1c5] dark:bg-[#4fd1c5]/15 dark:text-[#99f6e4]",
    leftBorderClass: "border-l-[#137a6d] dark:border-l-[#4fd1c5]",
    textAccentClass: "text-[#137a6d] dark:text-[#4fd1c5]",
    chartColor: "#4fd1c5",
  },
  Lainnya: {
    icon: MoreHorizontal,
    avatarClass:
      "bg-[#161918]/8 text-[#161918]/70 dark:bg-white/10 dark:text-[#f2f1ec]/75",
    chipActiveClass:
      "border-[#161918]/40 bg-[#161918]/8 text-[#161918] dark:border-white/40 dark:bg-white/12 dark:text-white",
    leftBorderClass: "border-l-[#161918]/35 dark:border-l-white/35",
    textAccentClass: "text-[#161918]/70 dark:text-[#f2f1ec]/70",
    chartColor: "#94a3b8",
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
  const sizeClass = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full ${visual.avatarClass}`}
      aria-hidden="true"
    >
      <Icon className={iconClass} />
    </span>
  );
}
