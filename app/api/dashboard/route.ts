import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = createAdminSupabaseClient();

    const [{ data: reservations, error: resError }, { data: greetings, error: greetError }] =
      await Promise.all([
        supabase
          .from("reservations")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("greetings")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

    if (resError) throw resError;
    if (greetError) throw greetError;

    return NextResponse.json({
      reservations: reservations ?? [],
      greetings: greetings ?? [],
    });
  } catch (err) {
    console.error("Dashboard load error:", err);
    return NextResponse.json(
      { error: "Failed to load dashboard data." },
      { status: 500 }
    );
  }
}
