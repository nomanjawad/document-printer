export interface ExpenseRow {
  id: string;
  description: string;
  amount: number;
}

export interface GroceryRow {
  id: string;
  date: string;
  description: string;
  amount: number;
}

export interface ExpenseReport {
  id?: string;
  month: string;
  year: string;
  mainExpenses: ExpenseRow[];
  groceryItems: GroceryRow[];
  receivedFromMusnad: number;
  created_at?: string;
  created_by?: string;
}

export interface ComputedReport extends ExpenseReport {
  grocerySubTotal: number;
  total: number;
  due: number;
}

export function formatTaka(amount: number): string {
  return amount.toLocaleString("en-US");
}

export function computeReport(report: ExpenseReport): ComputedReport {
  const grocerySubTotal = report.groceryItems.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  const mainWithGrocery = report.mainExpenses.map((row) => {
    if (row.description.toLowerCase().includes("grocery bill sub total")) {
      return { ...row, amount: grocerySubTotal };
    }
    return row;
  });

  const total = mainWithGrocery.reduce(
    (sum, row) => sum + (Number(row.amount) || 0),
    0
  );

  const received = Number(report.receivedFromMusnad) || 0;
  const due = total - received;

  return {
    ...report,
    mainExpenses: mainWithGrocery,
    grocerySubTotal,
    total,
    due,
  };
}

export function createDefaultReport(): ExpenseReport {
  return {
    month: "May",
    year: "2026",
    mainExpenses: [
      { id: crypto.randomUUID(), description: "Crockeries as per bill", amount: 8157 },
      { id: crypto.randomUUID(), description: "Gift to student", amount: 1188 },
      { id: crypto.randomUUID(), description: "Utility Bill (Home)", amount: 283 },
      { id: crypto.randomUUID(), description: "Net Bill", amount: 500 },
      { id: crypto.randomUUID(), description: "Utility Bill", amount: 3898 },
      { id: crypto.randomUUID(), description: "Grocery Bill Sub Total", amount: 0 },
    ],
    groceryItems: [
      {
        id: crypto.randomUUID(),
        date: "2-5-2026",
        description: "Grocery Bill as Per Bill",
        amount: 7160,
      },
      {
        id: crypto.randomUUID(),
        date: "2-5-2026",
        description: "Grocery Bill as Per Bill",
        amount: 16790,
      },
      {
        id: crypto.randomUUID(),
        date: "10-5-2026",
        description: "Grocery Bill as Per Bill",
        amount: 10445,
      },
    ],
    receivedFromMusnad: 30000,
  };
}
