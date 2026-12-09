import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { normalizeGuestName } from "@/lib/guest-normalize";
import { sendConfirmationEmail } from "@/lib/email/send-confirmation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const attending = Boolean(body.attending ?? true);
    const requestedGuests = Number(body.guestsCount ?? 1);
    const greetingMessage = String(body.message ?? "").trim();
    const relation = String(body.relation ?? "Wedding Guest").trim();

    if (!fullName || !email) {
      return NextResponse.json(
        { error: "Full name and email are required." },
        { status: 400 }
      );
    }

    const guestsCount = Math.min(Math.max(requestedGuests || 1, 1), 10);
    const normalizedName = normalizeGuestName(fullName);
    const supabase = createAdminSupabaseClient();

    // 1. Check fixed guest_list by normalized_name first, then fallback to email
    let { data: matchedGuest } = await supabase
      .from("guest_list")
      .select("id, full_name, email, max_guests")
      .eq("normalized_name", normalizedName)
      .maybeSingle();

    if (!matchedGuest) {
      const { data: emailMatch } = await supabase
        .from("guest_list")
        .select("id, full_name, email, max_guests")
        .ilike("email", email)
        .maybeSingle();

      matchedGuest = emailMatch;
    }

    // 2. Branch A: Guest IS on the fixed list -> confirm immediately
    if (matchedGuest) {
      const approvedGuestsCount = Math.min(guestsCount, matchedGuest.max_guests);
      const qrToken = crypto.randomUUID();

      const { data: reservation, error: insertError } = await supabase
        .from("reservations")
        .insert({
          guest_list_id: matchedGuest.id,
          full_name: fullName,
          email,
          guests_count: attending ? approvedGuestsCount : 0,
          attending,
          status: attending ? "confirmed" : "declined",
          qr_token: attending ? qrToken : null,
        })
        .select("id")
        .single();

      if (insertError) throw insertError;

      if (greetingMessage) {
        await supabase.from("greetings").insert({
          reservation_id: reservation.id,
          name: fullName,
          relation: relation || "Wedding Guest",
          message: greetingMessage,
          is_approved: true,
        });
      }

      let emailSent = false;
      if (attending) {
        const emailResult = await sendConfirmationEmail({
          to: email,
          fullName,
          guestsCount: approvedGuestsCount,
          qrToken,
        });
        emailSent = emailResult.sent;

        if (emailSent) {
          await supabase
            .from("reservations")
            .update({ email_sent_at: new Date().toISOString() })
            .eq("id", reservation.id);
        }
      }

      return NextResponse.json({
        matched: true,
        attending,
        approvedGuestsCount,
        emailSent,
        qrToken: attending ? qrToken : null,
        message: attending
          ? emailSent
            ? "Confirmation with your QR pass has been sent to your email."
            : "Your RSVP is confirmed and your entry QR pass has been generated."
          : "Thank you for letting us know.",
      });
    }

    // 3. Branch B: Guest is NOT on the fixed list -> queue for bride approval
    const { data: pendingReservation, error: pendingError } = await supabase
      .from("reservations")
      .insert({
        guest_list_id: null,
        full_name: fullName,
        email,
        guests_count: attending ? guestsCount : 0,
        attending,
        status: "pending_review",
        qr_token: null,
      })
      .select("id")
      .single();

    if (pendingError) throw pendingError;

    if (greetingMessage) {
      await supabase.from("greetings").insert({
        reservation_id: pendingReservation.id,
        name: fullName,
        relation: relation || "Wedding Guest",
        message: greetingMessage,
        is_approved: true,
      });
    }

    return NextResponse.json({
      matched: false,
      pendingApproval: true,
      message:
        "Your reservation has been received and is pending verification by the bride.",
    });
  } catch (err) {
    console.error("RSVP submission error:", err);
    return NextResponse.json(
      { error: "Failed to process RSVP. Please try again." },
      { status: 500 }
    );
  }
}
