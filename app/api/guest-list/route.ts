import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { normalizeGuestName } from "@/lib/guest-normalize";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim().toLowerCase();

    const supabase = createAdminSupabaseClient();
    const { data, error } = await supabase
      .from("guest_list")
      .select("id, full_name, normalized_name, email, max_guests, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const guests = (data ?? []).filter((guest) => {
      if (!q) return true;
      const nameMatch = (guest.full_name ?? "").toLowerCase().includes(q);
      const emailMatch = (guest.email ?? "").toLowerCase().includes(q);
      return nameMatch || emailMatch;
    });

    return NextResponse.json({ guests });
  } catch (err) {
    console.error("Fetch guest_list error:", err);
    return NextResponse.json(
      { error: "Failed to load guest list." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const emailRaw = String(body.email ?? "").trim().toLowerCase();
    const maxGuestsRaw = Number(body.maxGuests ?? 1);

    if (!fullName) {
      return NextResponse.json(
        { error: "Guest full name is required." },
        { status: 400 }
      );
    }

    const normalizedName = normalizeGuestName(fullName);
    const maxGuests = Math.min(Math.max(Number.isFinite(maxGuestsRaw) ? maxGuestsRaw : 1, 1), 10);

    const supabase = createAdminSupabaseClient();

    // Prevent duplicate normalized names
    const { data: existing, error: dupError } = await supabase
      .from("guest_list")
      .select("id, full_name")
      .eq("normalized_name", normalizedName)
      .maybeSingle();

    if (dupError) throw dupError;

    if (existing) {
      return NextResponse.json(
        { error: `"${existing.full_name}" is already on the guest list.` },
        { status: 409 }
      );
    }

    const { data: created, error: insertError } = await supabase
      .from("guest_list")
      .insert({
        full_name: fullName,
        normalized_name: normalizedName,
        email: emailRaw || null,
        max_guests: maxGuests,
      })
      .select("id, full_name, normalized_name, email, max_guests, created_at")
      .single();

    if (insertError) throw insertError;

    return NextResponse.json({ guest: created }, { status: 201 });
  } catch (err) {
    console.error("Create guest_list error:", err);
    return NextResponse.json(
      { error: "Failed to add guest to list." },
      { status: 500 }
    );
  }
}
