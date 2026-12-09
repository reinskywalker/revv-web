import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Card } from "./card";

export interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string | undefined;
  icon?: ReactNode | undefined;
  tone?: "default" | "primary" | "success" | "warning" | "destructive" | undefined;
  className?: string | undefined;
}

const TONE_TEXT: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-foreground",
  primary: "text-primary",
  success: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  destructive: "text-destructive",
};

export function StatCard({ label, value, sub, icon, tone = "default", className }: StatCardProps) {
  return (
    <Card className={cn("p-4 sm:p-5 space-y-2", className)}>
      <div className="flex items-center justify-between gap-2 text-muted-foreground">
        <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
        {icon && <span className="shrink-0 opacity-80">{icon}</span>}
      </div>
      <div
        className={cn(
          "tabular-nums text-2xl sm:text-3xl font-bold tracking-tight",
          TONE_TEXT[tone],
        )}
      >
        {value}
      </div>
      {sub && <p className="truncate text-xs text-muted-foreground">{sub}</p>}
    </Card>
  );
}
