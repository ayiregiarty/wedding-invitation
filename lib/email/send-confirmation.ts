import "server-only";
import QRCode from "qrcode";
import { Resend } from "resend";

interface SendConfirmationEmailParams {
  to: string;
  fullName: string;
  guestsCount: number;
  qrToken: string;
}

export async function generateQrPngBuffer(qrToken: string): Promise<Buffer> {
  return QRCode.toBuffer(qrToken, {
    type: "png",
    width: 320,
    margin: 2,
    color: {
      dark: "#08101e",
      light: "#ffffff",
    },
  });
}

export async function sendConfirmationEmail({
  to,
  fullName,
  guestsCount,
  qrToken,
}: SendConfirmationEmailParams): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  const resend = new Resend(apiKey);
  const qrPngBuffer = await generateQrPngBuffer(qrToken);
  const fromAddress =
    process.env.INVITATION_EMAIL_FROM || "Eninta & Lukas <onboarding@resend.dev>";

  const { error } = await resend.emails.send({
    from: fromAddress,
    to,
    subject: "RSVP Confirmed — The Wedding of Eninta & Lukas",
    attachments: [
      {
        filename: "wedding-entry-qr.png",
        content: qrPngBuffer,
        contentId: "wedding-qr",
      },
    ],
    html: `
      <div style="background:#08101e;color:#ffffff;font-family:Georgia,serif;padding:32px 20px;text-align:center;">
        <div style="max-width:440px;margin:0 auto;background:#0e1d36;border:1px solid rgba(255,255,255,0.15);border-radius:16px;padding:32px 24px;">
          <p style="font-size:10px;letter-spacing:0.35em;text-transform:uppercase;color:rgba(255,255,255,0.65);margin:0 0 8px;">
            RSVP Confirmed
          </p>
          <h1 style="font-size:28px;font-weight:normal;margin:0 0 16px;">
            Eninta &amp; Lukas
          </h1>
          <p style="font-family:sans-serif;font-size:14px;line-height:1.6;color:rgba(255,255,255,0.85);margin:0 0 20px;">
            Dear <strong>${fullName}</strong>,<br/>
            Thank you for confirming your attendance (${guestsCount} ${
              guestsCount > 1 ? "guests" : "guest"
            }). Please present this QR pass to our receptionist upon arrival.
          </p>
          <div style="background:#ffffff;display:inline-block;padding:14px;border-radius:12px;margin:8px 0 16px;">
            <img src="cid:wedding-qr" alt="Wedding Entry QR Code" width="220" height="220" style="display:block;" />
          </div>
          <p style="font-family:monospace;font-size:11px;letter-spacing:0.12em;color:rgba(255,255,255,0.55);margin:0 0 20px;">
            PASS ID: ${qrToken}
          </p>
          <div style="border-top:1px solid rgba(255,255,255,0.12);padding-top:16px;font-family:sans-serif;font-size:12px;color:rgba(255,255,255,0.7);line-height:1.6;">
            <strong>Saturday, January 23, 2027</strong><br/>
            Remaja Kuring, Serpong — Tangerang Selatan
          </div>
        </div>
      </div>
    `,
  });

  if (error) {
    throw new Error(error.message);
  }

  return { sent: true };
}
