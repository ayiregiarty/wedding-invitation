import { NextResponse } from "next/server";
import { connection } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  await connection();

  try {
    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("greetings")
      .select("id, name, relation, message, created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) throw error;

    return NextResponse.json({ greetings: data ?? [] });
  } catch (err) {
    console.error("Fetch greetings error:", err);
    return NextResponse.json(
      { error: "Failed to load greetings." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  await connection();

  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const relation = String(body.relation ?? "").trim() || "Wedding Guest";
    const message = String(body.message ?? "").trim();

    if (!name || !message) {
      return NextResponse.json(
        { error: "Name and greeting message are required." },
        { status: 400 }
      );
    }

    const supabase = createAdminSupabaseClient();
    const { data: created, error } = await supabase
      .from("greetings")
      .insert({
        name,
        relation,
        message,
      })
      .select("id, name, relation, message, created_at")
      .single();

    if (error) throw error;

    return NextResponse.json({ greeting: created }, { status: 201 });
  } catch (err) {
    console.error("Create greeting error:", err);
    return NextResponse.json(
      { error: "Failed to submit greeting." },
      { status: 500 }
    );
  }
}
