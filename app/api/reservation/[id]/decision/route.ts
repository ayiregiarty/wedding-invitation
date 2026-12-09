import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { sendConfirmationEmail } from "@/lib/email/send-confirmation";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const action = body.action as "approve" | "decline";

    if (!id || (action !== "approve" && action !== "decline")) {
      return NextResponse.json(
        { error: "Valid reservation ID and action ('approve' or 'decline') are required." },
        { status: 400 }
      );
    }

    const supabase = createAdminSupabaseClient();

    const { data: reservation, error: fetchError } = await supabase
      .from("reservations")
      .select("id, full_name, email, guests_count, attending, status, qr_token")
      .eq("id", id)
      .single();

    if (fetchError || !reservation) {
      return NextResponse.json(
        { error: "Reservation not found." },
        { status: 404 }
      );
    }

    if (action === "decline") {
      const { error: updateError } = await supabase
        .from("reservations")
        .update({
          status: "declined",
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (updateError) throw updateError;

      return NextResponse.json({
        status: "declined",
        message: `Reservation for ${reservation.full_name} has been declined.`,
      });
    }

    // Approve action
    const qrToken = reservation.qr_token || crypto.randomUUID();
    const approvedPax = Math.max(reservation.guests_count || 1, 1);

    const { error: approveError } = await supabase
      .from("reservations")
      .update({
        attending: true,
        guests_count: approvedPax,
        status: "confirmed",
        qr_token: qrToken,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (approveError) throw approveError;

    const emailResult = await sendConfirmationEmail({
      to: reservation.email,
      fullName: reservation.full_name,
      guestsCount: approvedPax,
      qrToken,
    });

    if (emailResult.sent) {
      await supabase
        .from("reservations")
        .update({ email_sent_at: new Date().toISOString() })
        .eq("id", id);
    }

    return NextResponse.json({
      status: "confirmed",
      qrToken,
      emailSent: emailResult.sent,
      message: emailResult.sent
        ? `Approved ${reservation.full_name} and sent QR confirmation email.`
        : `Approved ${reservation.full_name}. QR pass generated.`,
    });
  } catch (err) {
    console.error("Approval error:", err);
    return NextResponse.json(
      { error: "Failed to update reservation status." },
      { status: 500 }
    );
  }
}
