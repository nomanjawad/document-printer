import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

/**
 * Keep-alive endpoint to prevent Supabase free tier from pausing
 * after 7 days of inactivity. Called daily by Vercel Cron.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  const { error: pingError } = await supabase
    .from("db_heartbeat")
    .select("id")
    .limit(1);

  if (pingError) {
    return NextResponse.json(
      { error: pingError.message, ok: false },
      { status: 500 }
    );
  }

  const { error: insertError } = await supabase.from("db_heartbeat").insert({
    source: "vercel-cron",
    note: "scheduled keep-alive ping",
  });

  if (insertError) {
    return NextResponse.json(
      { error: insertError.message, ok: false },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Supabase keep-alive successful",
    timestamp: new Date().toISOString(),
  });
}
