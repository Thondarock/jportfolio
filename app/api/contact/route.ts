import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Hard-coded recipient so contact form always reaches the owner
const RECIPIENT = process.env.MAIL_TO ?? "jagadeeshch8712@gmail.com";

export async function POST(req: NextRequest) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email and message are required." },
        { status: 400 }
      );
    }

    // ── Gmail transporter ──────────────────────────────────────────────────
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.MAIL_USER}>`,
      to: RECIPIENT,
      replyTo: email,
      subject: `📩 New message from ${name} — Portfolio`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:0;">
          <!-- Header -->
          <div style="background:linear-gradient(135deg,#1c1c1c 0%,#2d2d2d 100%);padding:32px 40px 28px;border-radius:12px 12px 0 0;">
            <p style="color:#d97706;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;margin:0 0 6px;">
              Cinema Portfolio
            </p>
            <h1 style="color:#ffffff;font-size:24px;font-weight:700;margin:0;line-height:1.3;">
              New Contact Message
            </h1>
          </div>

          <!-- Body -->
          <div style="background:#ffffff;padding:36px 40px;border:1px solid #e5e7eb;border-top:none;">
            <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
              <tr>
                <td style="width:90px;padding:10px 0;vertical-align:top;">
                  <span style="font-size:11px;font-weight:700;letter-spacing:0.10em;text-transform:uppercase;color:#9ca3af;">From</span>
                </td>
                <td style="padding:10px 0;vertical-align:top;">
                  <span style="font-size:15px;font-weight:600;color:#111111;">${name}</span>
                </td>
              </tr>
              <tr style="border-top:1px solid #f3f4f6;">
                <td style="padding:10px 0;vertical-align:top;">
                  <span style="font-size:11px;font-weight:700;letter-spacing:0.10em;text-transform:uppercase;color:#9ca3af;">Email</span>
                </td>
                <td style="padding:10px 0;vertical-align:top;">
                  <a href="mailto:${email}" style="font-size:15px;color:#d97706;text-decoration:none;">${email}</a>
                </td>
              </tr>
            </table>

            <div style="background:#fafaf9;border-left:3px solid #d97706;padding:20px 24px;border-radius:0 8px 8px 0;margin-bottom:28px;">
              <p style="font-size:11px;font-weight:700;letter-spacing:0.10em;text-transform:uppercase;color:#9ca3af;margin:0 0 10px;">Message</p>
              <p style="font-size:15px;color:#374151;line-height:1.75;margin:0;white-space:pre-line;">${message}</p>
            </div>

            <a href="mailto:${email}?subject=Re: Portfolio inquiry"
               style="display:inline-block;background:#111111;color:#ffffff;font-size:13px;font-weight:700;padding:12px 24px;border-radius:10px;text-decoration:none;letter-spacing:0.04em;">
              Reply to ${name} →
            </a>
          </div>

          <!-- Footer -->
          <div style="background:#f9fafb;padding:16px 40px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
            <p style="font-size:12px;color:#9ca3af;margin:0;">
              Sent from your Cinema Portfolio contact form.
            </p>
          </div>
        </div>
      `,
      text: `New contact from ${name} <${email}>\n\n${message}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 }
    );
  }
}
