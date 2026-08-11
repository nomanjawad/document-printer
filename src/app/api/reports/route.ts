import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ComputedReport, computeReport, ExpenseReport } from "@/lib/types";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("expense_reports")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reports: data });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as ComputedReport;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = {
    month: body.month,
    year: body.year,
    main_expenses: body.mainExpenses,
    grocery_items: body.groceryItems,
    received_from_musnad: body.receivedFromMusnad,
    grocery_sub_total: body.grocerySubTotal,
    total: body.total,
    due: body.due,
    created_by: user.id,
  };

  const { data, error } = await supabase
    .from("expense_reports")
    .insert(payload)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ report: data });
}

export async function PUT(request: NextRequest) {
  const body = (await request.json()) as ExpenseReport & { id: string };
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const computed = computeReport(body);

  const { data, error } = await supabase
    .from("expense_reports")
    .update({
      month: computed.month,
      year: computed.year,
      main_expenses: computed.mainExpenses,
      grocery_items: computed.groceryItems,
      received_from_musnad: computed.receivedFromMusnad,
      grocery_sub_total: computed.grocerySubTotal,
      total: computed.total,
      due: computed.due,
    })
    .eq("id", body.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ report: data });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase.from("expense_reports").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
