import React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  trend?: "up" | "down" | "neutral";
  color?: "emerald" | "blue" | "amber" | "purple" | "rose";
}

export function StatCard({ title, value, subtext, icon, color = "emerald" }: StatCardProps) {
  const colorMap = {
    emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/40",
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border-blue-100 dark:border-blue-900/40",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border-amber-100 dark:border-amber-900/40",
    purple: "bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400 border-purple-100 dark:border-purple-900/40",
    rose: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border-rose-100 dark:border-rose-900/40",
  };

  return (
    <Card className="p-5 flex items-center justify-between border shadow-sm hover:shadow-md transition-shadow">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</p>
        <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{value}</p>
        {subtext && <p className="text-xs text-slate-500 dark:text-slate-400">{subtext}</p>}
      </div>
      <div className={cn("p-3.5 rounded-xl border flex items-center justify-center", colorMap[color])}>
        {icon}
      </div>
    </Card>
  );
}
