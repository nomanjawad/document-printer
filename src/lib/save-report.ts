import { createClient } from "@/lib/supabase/server";
import { ComputedReport } from "@/lib/types";

export async function saveReport(report: ComputedReport) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const payload = {
    month: report.month,
    year: report.year,
    main_expenses: report.mainExpenses,
    grocery_items: report.groceryItems,
    received_from_musnad: report.receivedFromMusnad,
    grocery_sub_total: report.grocerySubTotal,
    total: report.total,
    due: report.due,
    created_by: user.id,
  };

  const { data, error } = await supabase
    .from("expense_reports")
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return { supabase, user };
}
