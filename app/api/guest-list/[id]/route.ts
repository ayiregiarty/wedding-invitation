import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { normalizeGuestName } from "@/lib/guest-normalize";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const fullName = String(body.fullName ?? "").trim();
    const emailRaw = String(body.email ?? "").trim().toLowerCase();
    const maxGuestsRaw = Number(body.maxGuests ?? 1);

    if (!id || !fullName) {
      return NextResponse.json(
        { error: "Guest ID and full name are required." },
        { status: 400 }
      );
    }

    const normalizedName = normalizeGuestName(fullName);
    const maxGuests = Math.min(Math.max(Number.isFinite(maxGuestsRaw) ? maxGuestsRaw : 1, 1), 10);

    const supabase = createAdminSupabaseClient();

    // Check if another guest row already uses this normalized_name
    const { data: conflict, error: conflictError } = await supabase
      .from("guest_list")
      .select("id, full_name")
      .eq("normalized_name", normalizedName)
      .neq("id", id)
      .maybeSingle();

    if (conflictError) throw conflictError;

    if (conflict) {
      return NextResponse.json(
        { error: `Another entry ("${conflict.full_name}") already matches this name.` },
        { status: 409 }
      );
    }

    const { data: updated, error: updateError } = await supabase
      .from("guest_list")
      .update({
        full_name: fullName,
        normalized_name: normalizedName,
        email: emailRaw || null,
        max_guests: maxGuests,
      })
      .eq("id", id)
      .select("id, full_name, normalized_name, email, max_guests, created_at")
      .single();

    if (updateError) throw updateError;

    return NextResponse.json({ guest: updated });
  } catch (err) {
    console.error("Update guest_list error:", err);
    return NextResponse.json(
      { error: "Failed to update guest." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: "Guest ID is required." }, { status: 400 });
    }

    const supabase = createAdminSupabaseClient();
    const { error } = await supabase.from("guest_list").delete().eq("id", id);

    if (error) throw error;

    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    console.error("Delete guest_list error:", err);
    return NextResponse.json(
      { error: "Failed to delete guest from list." },
      { status: 500 }
    );
  }
}
