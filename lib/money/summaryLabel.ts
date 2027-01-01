import { formatThaiDate } from "@/lib/money/format";
import type { MoneyBudgetPeriod } from "@/lib/money/types";

export function formatSummaryRange(start: string, end: string, period: MoneyBudgetPeriod): string {
  return `${period === "weekly" ? "สัปดาห์" : "เดือน"} ${formatThaiDate(start)} – ${formatThaiDate(end)}`;
}
