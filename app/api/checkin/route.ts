import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const qrToken = String(body.qrToken ?? "").trim();
    const checkedInBy = String(body.checkedInBy ?? "Receptionist").trim();

    if (!qrToken) {
      return NextResponse.json(
        { valid: false, reason: "missing_token", message: "No QR token provided." },
        { status: 400 }
      );
    }

    const supabase = createAdminSupabaseClient();

    const { data: reservation, error } = await supabase
      .from("reservations")
      .select("id, full_name, email, guests_count, status, checked_in_at, checked_in_by")
      .eq("qr_token", qrToken)
      .maybeSingle();

    if (error) throw error;

    if (!reservation) {
      return NextResponse.json({
        valid: false,
        reason: "not_found",
        message: "No reservation matches this QR pass.",
      });
    }

    if (reservation.status === "pending_review" || reservation.status === "declined") {
      return NextResponse.json({
        valid: false,
        reason: "not_confirmed",
        message: `Reservation for ${reservation.full_name} is currently ${reservation.status}.`,
        reservation,
      });
    }

    if (reservation.status === "checked_in" || reservation.checked_in_at) {
      return NextResponse.json({
        valid: false,
        reason: "already_checked_in",
        message: `${reservation.full_name} has already checked in.`,
        reservation,
      });
    }

    const checkedInAt = new Date().toISOString();

    const { error: updateError } = await supabase
      .from("reservations")
      .update({
        status: "checked_in",
        checked_in_at: checkedInAt,
        checked_in_by: checkedInBy || "Receptionist",
        updated_at: checkedInAt,
      })
      .eq("id", reservation.id);

    if (updateError) throw updateError;

    return NextResponse.json({
      valid: true,
      reason: "checked_in",
      message: `Welcome, ${reservation.full_name}! Checked in (${reservation.guests_count} pax).`,
      reservation: {
        ...reservation,
        status: "checked_in",
        checked_in_at: checkedInAt,
        checked_in_by: checkedInBy || "Receptionist",
      },
    });
  } catch (err) {
    console.error("Check-in error:", err);
    return NextResponse.json(
      { valid: false, reason: "server_error", message: "Failed to verify QR code." },
      { status: 500 }
    );
  }
}
