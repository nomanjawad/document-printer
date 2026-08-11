"use client";

import { useMemo, useState } from "react";
import DocumentPreview from "./DocumentPreview";
import {
  computeReport,
  createDefaultReport,
  ExpenseReport,
  ExpenseRow,
  GroceryRow,
} from "@/lib/types";

function newMainRow(): ExpenseRow {
  return { id: crypto.randomUUID(), description: "", amount: 0 };
}

function newGroceryRow(): GroceryRow {
  return {
    id: crypto.randomUUID(),
    date: "",
    description: "Grocery Bill as Per Bill",
    amount: 0,
  };
}

export default function ExpenseForm() {
  const [report, setReport] = useState<ExpenseReport>(createDefaultReport);
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const computed = useMemo(() => computeReport(report), [report]);

  const updateReport = (partial: Partial<ExpenseReport>) => {
    setReport((prev) => ({ ...prev, ...partial }));
  };

  const updateMainExpense = (
    id: string,
    field: keyof ExpenseRow,
    value: string | number
  ) => {
    setReport((prev) => ({
      ...prev,
      mainExpenses: prev.mainExpenses.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  };

  const updateGroceryItem = (
    id: string,
    field: keyof GroceryRow,
    value: string | number
  ) => {
    setReport((prev) => ({
      ...prev,
      groceryItems: prev.groceryItems.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  };

  const handleDownloadPdf = async () => {
    setLoading(true);
    setStatus("");
    try {
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(computed),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "PDF generation failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `expense-report-${report.month}-${report.year}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Report saved and PDF downloaded.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "PDF download failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadDocx = async () => {
    setLoading(true);
    setStatus("");
    try {
      const res = await fetch("/api/generate-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(computed),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "DOCX generation failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `expense-report-${report.month}-${report.year}.docx`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Report saved and DOCX downloaded.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "DOCX download failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="space-y-6">
        <section className="bg-white rounded-xl shadow-sm border p-5 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Report Period</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm text-gray-600">Month</span>
              <input
                className="mt-1 w-full border rounded-lg px-3 py-2"
                value={report.month}
                onChange={(e) => updateReport({ month: e.target.value })}
                placeholder="May"
              />
            </label>
            <label className="block">
              <span className="text-sm text-gray-600">Year</span>
              <input
                className="mt-1 w-full border rounded-lg px-3 py-2"
                value={report.year}
                onChange={(e) => updateReport({ year: e.target.value })}
                placeholder="2026"
              />
            </label>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Main Expenses</h2>
            <button
              type="button"
              onClick={() =>
                updateReport({
                  mainExpenses: [...report.mainExpenses, newMainRow()],
                })
              }
              className="text-sm px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
            >
              + Add Row
            </button>
          </div>
          <div className="space-y-3">
            {report.mainExpenses.map((row, index) => (
              <div key={row.id} className="grid sm:grid-cols-[1fr_120px_40px] gap-2">
                <input
                  className="border rounded-lg px-3 py-2"
                  value={row.description}
                  onChange={(e) =>
                    updateMainExpense(row.id, "description", e.target.value)
                  }
                  placeholder={`Expense ${index + 1}`}
                />
                <input
                  type="number"
                  className="border rounded-lg px-3 py-2"
                  value={row.amount || ""}
                  onChange={(e) =>
                    updateMainExpense(row.id, "amount", Number(e.target.value))
                  }
                  placeholder="Amount"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateReport({
                      mainExpenses: report.mainExpenses.filter((r) => r.id !== row.id),
                    })
                  }
                  className="text-red-600 hover:bg-red-50 rounded-lg"
                  aria-label="Remove row"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Grocery Bill Details</h2>
            <button
              type="button"
              onClick={() =>
                updateReport({
                  groceryItems: [...report.groceryItems, newGroceryRow()],
                })
              }
              className="text-sm px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
            >
              + Add Row
            </button>
          </div>
          <div className="space-y-3">
            {report.groceryItems.map((row) => (
              <div key={row.id} className="grid sm:grid-cols-[110px_1fr_120px_40px] gap-2">
                <input
                  className="border rounded-lg px-3 py-2"
                  value={row.date}
                  onChange={(e) => updateGroceryItem(row.id, "date", e.target.value)}
                  placeholder="2-5-2026"
                />
                <input
                  className="border rounded-lg px-3 py-2"
                  value={row.description}
                  onChange={(e) =>
                    updateGroceryItem(row.id, "description", e.target.value)
                  }
                />
                <input
                  type="number"
                  className="border rounded-lg px-3 py-2"
                  value={row.amount || ""}
                  onChange={(e) =>
                    updateGroceryItem(row.id, "amount", Number(e.target.value))
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    updateReport({
                      groceryItems: report.groceryItems.filter((r) => r.id !== row.id),
                    })
                  }
                  className="text-red-600 hover:bg-red-50 rounded-lg"
                  aria-label="Remove row"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border p-5 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Payment Summary</h2>
          <label className="block">
            <span className="text-sm text-gray-600">Received From Musnad</span>
            <input
              type="number"
              className="mt-1 w-full border rounded-lg px-3 py-2"
              value={report.receivedFromMusnad || ""}
              onChange={(e) =>
                updateReport({ receivedFromMusnad: Number(e.target.value) })
              }
            />
          </label>
          <div className="grid sm:grid-cols-3 gap-3 text-sm">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-gray-500">Grocery Sub Total</div>
              <div className="font-semibold">{computed.grocerySubTotal.toLocaleString()}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-gray-500">Total</div>
              <div className="font-semibold">{computed.total.toLocaleString()}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-gray-500">Due</div>
              <div className="font-semibold">{computed.due.toLocaleString()}</div>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleDownloadPdf}
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            Download PDF
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleDownloadDocx}
            className="px-4 py-2 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
          >
            Download DOCX
          </button>
        </div>

        {status && (
          <p className="text-sm text-gray-700 bg-gray-50 border rounded-lg px-3 py-2">
            {status}
          </p>
        )}
      </div>

      <div className="lg:sticky lg:top-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Live Preview</h2>
          <span className="text-xs text-gray-500">Updates as you type</span>
        </div>
        <div className="overflow-auto max-h-[calc(100vh-2rem)] rounded-xl border bg-gray-100 p-4">
          <DocumentPreview report={computed} />
        </div>
      </div>
    </div>
  );
}
