import { ExpenseRow, GroceryRow, formatTaka } from "./types";

export interface SavedReportRow {
  id: string;
  month: string;
  year: string;
  main_expenses: ExpenseRow[];
  grocery_items: GroceryRow[];
  received_from_musnad: number;
  grocery_sub_total: number;
  total: number;
  due: number;
  created_at: string;
}

export interface ReportAnalytics {
  totalReports: number;
  totalSpent: number;
  totalReceived: number;
  totalDue: number;
  totalGrocery: number;
  avgMonthlyTotal: number;
  byPeriod: {
    label: string;
    month: string;
    year: string;
    total: number;
    due: number;
    grocery: number;
    received: number;
  }[];
  topCategories: { name: string; amount: number }[];
}

export function computeAnalytics(reports: SavedReportRow[]): ReportAnalytics {
  const totalReports = reports.length;
  const totalSpent = reports.reduce((sum, r) => sum + Number(r.total), 0);
  const totalReceived = reports.reduce(
    (sum, r) => sum + Number(r.received_from_musnad),
    0
  );
  const totalDue = reports.reduce((sum, r) => sum + Number(r.due), 0);
  const totalGrocery = reports.reduce(
    (sum, r) => sum + Number(r.grocery_sub_total),
    0
  );
  const avgMonthlyTotal = totalReports ? totalSpent / totalReports : 0;

  const byPeriod = reports.map((report) => ({
    label: `${report.month} ${report.year}`,
    month: report.month,
    year: report.year,
    total: Number(report.total),
    due: Number(report.due),
    grocery: Number(report.grocery_sub_total),
    received: Number(report.received_from_musnad),
  }));

  const categoryMap = new Map<string, number>();
  for (const report of reports) {
    for (const expense of report.main_expenses || []) {
      if (expense.description.toLowerCase().includes("grocery bill sub total")) {
        continue;
      }
      const name = expense.description.trim() || "Other";
      categoryMap.set(name, (categoryMap.get(name) || 0) + Number(expense.amount));
    }
  }

  const topCategories = [...categoryMap.entries()]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 8);

  return {
    totalReports,
    totalSpent,
    totalReceived,
    totalDue,
    totalGrocery,
    avgMonthlyTotal,
    byPeriod,
    topCategories,
  };
}

export function formatCurrency(amount: number): string {
  return `৳ ${formatTaka(amount)}`;
}
