"use client";

import { useEffect, useMemo, useState } from "react";
import AppHeader from "@/components/AppHeader";
import {
  computeAnalytics,
  formatCurrency,
  SavedReportRow,
} from "@/lib/analytics";
import { formatTaka } from "@/lib/types";

export default function ReportsPage() {
  const [reports, setReports] = useState<SavedReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const analytics = useMemo(() => computeAnalytics(reports), [reports]);
  const maxPeriodTotal = Math.max(...analytics.byPeriod.map((p) => p.total), 1);
  const maxCategoryAmount = Math.max(
    ...analytics.topCategories.map((c) => c.amount),
    1
  );

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/reports");
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to load reports");
        setLoading(false);
        return;
      }

      setReports(data.reports || []);
      setLoading(false);
    };

    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this report?")) return;

    const res = await fetch(`/api/reports?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setReports((prev) => prev.filter((r) => r.id !== id));
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen">
        <AppHeader />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-gray-500">
          Loading reports...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <AppHeader />

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
          <p className="text-sm text-gray-500">
            Overview of all saved expense statements
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <section className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[
            { label: "Total Reports", value: analytics.totalReports.toString() },
            { label: "Total Spent", value: formatCurrency(analytics.totalSpent) },
            { label: "Total Received", value: formatCurrency(analytics.totalReceived) },
            { label: "Total Due", value: formatCurrency(analytics.totalDue) },
            { label: "Grocery Spend", value: formatCurrency(analytics.totalGrocery) },
            {
              label: "Avg Monthly Total",
              value: formatCurrency(Math.round(analytics.avgMonthlyTotal)),
            },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border p-4">
              <div className="text-xs text-gray-500 uppercase tracking-wide">
                {stat.label}
              </div>
              <div className="text-lg font-bold text-gray-900 mt-1">{stat.value}</div>
            </div>
          ))}
        </section>

        {reports.length > 0 && (
          <div className="grid lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-xl border p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Monthly Totals</h3>
              <div className="space-y-3">
                {analytics.byPeriod.map((period) => (
                  <div key={period.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{period.label}</span>
                      <span className="font-medium">{formatTaka(period.total)}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{
                          width: `${(period.total / maxPeriodTotal) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white rounded-xl border p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Top Expense Categories</h3>
              {analytics.topCategories.length === 0 ? (
                <p className="text-sm text-gray-500">No category data yet.</p>
              ) : (
                <div className="space-y-3">
                  {analytics.topCategories.map((category) => (
                    <div key={category.name}>
                      <div className="flex justify-between text-sm mb-1 gap-2">
                        <span className="truncate">{category.name}</span>
                        <span className="font-medium shrink-0">
                          {formatTaka(category.amount)}
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{
                            width: `${(category.amount / maxCategoryAmount) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        <section className="bg-white rounded-xl border overflow-hidden">
          <div className="px-5 py-4 border-b">
            <h3 className="font-semibold text-gray-900">All Saved Reports</h3>
          </div>

          {reports.length === 0 ? (
            <p className="p-5 text-gray-500 text-sm">
              No reports yet. Download a document from the New Report page to save one
              automatically.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left p-3">Period</th>
                    <th className="text-right p-3">Total</th>
                    <th className="text-right p-3">Received</th>
                    <th className="text-right p-3">Due</th>
                    <th className="text-right p-3">Grocery</th>
                    <th className="text-left p-3">Saved</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr key={report.id} className="border-b last:border-0">
                      <td className="p-3">
                        {report.month} {report.year}
                      </td>
                      <td className="p-3 text-right">
                        {formatTaka(Number(report.total))}
                      </td>
                      <td className="p-3 text-right">
                        {formatTaka(Number(report.received_from_musnad))}
                      </td>
                      <td className="p-3 text-right">
                        {formatTaka(Number(report.due))}
                      </td>
                      <td className="p-3 text-right">
                        {formatTaka(Number(report.grocery_sub_total))}
                      </td>
                      <td className="p-3">
                        {new Date(report.created_at).toLocaleString()}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDelete(report.id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
