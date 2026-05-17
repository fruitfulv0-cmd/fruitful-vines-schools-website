import nodemailer from "nodemailer";

const SCHOOL_EMAIL = "fvcollege@gmail.com";
const SCHOOL_NAME = "Fruitful Vines Schools";

export interface ReceiptData {
  reference: string;
  productLabel: string;
  amountNaira: number;
  payerName: string;
  payerEmail: string;
  payerPhone: string;
  paidAt: string;
}

function transporter() {
  return nodemailer.createTransport({
    host: "smtp.zoho.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.ZOHO_SMTP_USER,
      pass: process.env.ZOHO_SMTP_PASS,
    },
  });
}

function from() {
  return `${SCHOOL_NAME} <${process.env.ZOHO_SMTP_USER}>`;
}

function formatNaira(n: number) {
  return `₦${n.toLocaleString("en-NG")}`;
}

function userReceiptHtml(d: ReceiptData): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Payment Receipt</title></head>
<body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f7;padding:32px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <!-- Header -->
        <tr><td style="background:#072049;padding:28px 32px;">
          <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">${SCHOOL_NAME}</p>
          <p style="margin:4px 0 0;color:#a0b4d0;font-size:13px;">Payment Confirmed</p>
        </td></tr>
        <!-- Body -->
        <tr><td style="padding:32px;">
          <p style="margin:0 0 8px;font-size:16px;color:#1a1a2e;">Dear <strong>${d.payerName}</strong>,</p>
          <p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.6;">
            Thank you! Your payment for the <strong>${d.productLabel}</strong> has been received and confirmed.
            Please find your receipt details below.
          </p>
          <!-- Receipt table -->
          <table width="100%" cellpadding="12" cellspacing="0" style="border:1px solid #e8e8e8;border-radius:8px;font-size:14px;">
            <tr style="background:#f8f9fc;">
              <td style="color:#888;border-bottom:1px solid #e8e8e8;">Form</td>
              <td style="color:#1a1a2e;font-weight:600;border-bottom:1px solid #e8e8e8;">${d.productLabel}</td>
            </tr>
            <tr>
              <td style="color:#888;border-bottom:1px solid #e8e8e8;">Amount Paid</td>
              <td style="color:#1a1a2e;font-weight:600;border-bottom:1px solid #e8e8e8;">${formatNaira(d.amountNaira)}</td>
            </tr>
            <tr style="background:#f8f9fc;">
              <td style="color:#888;border-bottom:1px solid #e8e8e8;">Reference</td>
              <td style="color:#1a1a2e;font-family:monospace;border-bottom:1px solid #e8e8e8;">${d.reference}</td>
            </tr>
            <tr>
              <td style="color:#888;border-bottom:1px solid #e8e8e8;">Phone</td>
              <td style="color:#1a1a2e;border-bottom:1px solid #e8e8e8;">${d.payerPhone}</td>
            </tr>
            <tr style="background:#f8f9fc;">
              <td style="color:#888;">Date</td>
              <td style="color:#1a1a2e;">${new Date(d.paidAt).toLocaleString("en-NG", { dateStyle: "long", timeStyle: "short" })}</td>
            </tr>
          </table>
          <p style="margin:24px 0 8px;font-size:14px;color:#555;line-height:1.6;">
            Your application form was downloaded automatically. If the download did not start, visit the
            admissions page and use your payment reference to retrieve it.
          </p>
          <p style="margin:0;font-size:14px;color:#555;line-height:1.6;">
            Once completed, return the form to the school via WhatsApp or email at
            <a href="mailto:${SCHOOL_EMAIL}" style="color:#972B7C;">${SCHOOL_EMAIL}</a>.
          </p>
        </td></tr>
        <!-- Footer -->
        <tr><td style="background:#f8f9fc;padding:20px 32px;border-top:1px solid #e8e8e8;">
          <p style="margin:0;font-size:12px;color:#aaa;text-align:center;">
            ${SCHOOL_NAME} &bull; Akobo, Ibadan &bull; ${SCHOOL_EMAIL}
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function schoolNotificationHtml(d: ReceiptData): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>New Application Payment</title></head>
<body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f7;padding:32px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <tr><td style="background:#972B7C;padding:28px 32px;">
          <p style="margin:0;color:#ffffff;font-size:20px;font-weight:700;">New Application Form Payment</p>
          <p style="margin:4px 0 0;color:#f5c6ef;font-size:13px;">A parent/guardian has paid for an application form</p>
        </td></tr>
        <tr><td style="padding:32px;">
          <table width="100%" cellpadding="12" cellspacing="0" style="border:1px solid #e8e8e8;border-radius:8px;font-size:14px;">
            <tr style="background:#f8f9fc;">
              <td style="color:#888;border-bottom:1px solid #e8e8e8;width:40%;">Name</td>
              <td style="color:#1a1a2e;font-weight:600;border-bottom:1px solid #e8e8e8;">${d.payerName}</td>
            </tr>
            <tr>
              <td style="color:#888;border-bottom:1px solid #e8e8e8;">Email</td>
              <td style="color:#1a1a2e;border-bottom:1px solid #e8e8e8;"><a href="mailto:${d.payerEmail}" style="color:#972B7C;">${d.payerEmail}</a></td>
            </tr>
            <tr style="background:#f8f9fc;">
              <td style="color:#888;border-bottom:1px solid #e8e8e8;">Phone</td>
              <td style="color:#1a1a2e;border-bottom:1px solid #e8e8e8;">${d.payerPhone}</td>
            </tr>
            <tr>
              <td style="color:#888;border-bottom:1px solid #e8e8e8;">Form</td>
              <td style="color:#1a1a2e;font-weight:600;border-bottom:1px solid #e8e8e8;">${d.productLabel}</td>
            </tr>
            <tr style="background:#f8f9fc;">
              <td style="color:#888;border-bottom:1px solid #e8e8e8;">Amount</td>
              <td style="color:#1a1a2e;font-weight:600;border-bottom:1px solid #e8e8e8;">${formatNaira(d.amountNaira)}</td>
            </tr>
            <tr>
              <td style="color:#888;border-bottom:1px solid #e8e8e8;">Reference</td>
              <td style="color:#1a1a2e;font-family:monospace;border-bottom:1px solid #e8e8e8;">${d.reference}</td>
            </tr>
            <tr style="background:#f8f9fc;">
              <td style="color:#888;">Date</td>
              <td style="color:#1a1a2e;">${new Date(d.paidAt).toLocaleString("en-NG", { dateStyle: "long", timeStyle: "short" })}</td>
            </tr>
          </table>
        </td></tr>
        <tr><td style="background:#f8f9fc;padding:20px 32px;border-top:1px solid #e8e8e8;">
          <p style="margin:0;font-size:12px;color:#aaa;text-align:center;">${SCHOOL_NAME} Admissions System</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendPaymentReceipt(data: ReceiptData): Promise<void> {
  if (!process.env.ZOHO_SMTP_USER || !process.env.ZOHO_SMTP_PASS) {
    console.warn("[email] ZOHO_SMTP_USER or ZOHO_SMTP_PASS not set — skipping receipt email");
    return;
  }
  const t = transporter();
  await Promise.all([
    t.sendMail({
      from: from(),
      to: data.payerEmail,
      subject: `Payment Receipt — ${data.productLabel} [${data.reference}]`,
      html: userReceiptHtml(data),
    }),
    t.sendMail({
      from: from(),
      to: SCHOOL_EMAIL,
      subject: `New Application Payment — ${data.payerName} (${data.reference})`,
      html: schoolNotificationHtml(data),
    }),
  ]);
}
