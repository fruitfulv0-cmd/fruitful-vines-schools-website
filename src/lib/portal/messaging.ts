type EmailProvider = "none" | "resend" | "postmark";
type SmsProvider = "none" | "termii";

function getEmailProvider(): EmailProvider {
  const provider = (process.env.EMAIL_PROVIDER ?? "none").toLowerCase();
  if (provider === "resend" || provider === "postmark") return provider;
  return "none";
}

function getSmsProvider(): SmsProvider {
  const provider = (process.env.SMS_PROVIDER ?? "none").toLowerCase();
  if (provider === "termii") return provider;
  return "none";
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
}) {
  const provider = getEmailProvider();
  if (provider === "none") return { sent: false };

  if (provider === "resend") {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    if (!apiKey || !from) return { sent: false };

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        text: params.text,
      }),
    });
    return { sent: response.ok };
  }

  if (provider === "postmark") {
    const serverToken = process.env.POSTMARK_SERVER_TOKEN;
    const from = process.env.EMAIL_FROM;
    if (!serverToken || !from) return { sent: false };

    const response = await fetch("https://api.postmarkapp.com/email", {
      method: "POST",
      headers: {
        "X-Postmark-Server-Token": serverToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        From: from,
        To: params.to,
        Subject: params.subject,
        TextBody: params.text,
      }),
    });
    return { sent: response.ok };
  }

  return { sent: false };
}

export async function sendSms(params: { to: string; text: string }) {
  const provider = getSmsProvider();
  if (provider === "none") return { sent: false };

  if (provider === "termii") {
    const apiKey = process.env.TERMII_API_KEY;
    const from = process.env.TERMII_SENDER_ID ?? "FRUITFUL";
    if (!apiKey) return { sent: false };

    const response = await fetch("https://api.ng.termii.com/api/sms/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        to: params.to,
        from,
        sms: params.text,
        type: "plain",
        channel: "generic",
      }),
    });
    return { sent: response.ok };
  }

  return { sent: false };
}
