// Emails each waitlist sign-up to the site owner through Resend.
// Needs two Vercel environment variables: RESEND_API_KEY and WAITLIST_TO.
// WAITLIST_FROM is optional. Resend's test sender, used by default, can only
// deliver to the email address the Resend account was opened with.

const EMAIL_PATTERN = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body;
  try {
    // Vercel throws here if the request body isn't valid JSON.
    body = req.body || {};
  } catch {
    return res.status(400).json({ error: "Invalid request" });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: "Invalid email address" });
  }

  const { RESEND_API_KEY, WAITLIST_TO, WAITLIST_FROM } = process.env;
  if (!RESEND_API_KEY || !WAITLIST_TO) {
    console.error("Waitlist: RESEND_API_KEY or WAITLIST_TO is not set");
    return res.status(503).json({ error: "Waitlist is not available" });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: WAITLIST_FROM || "TradeConnectAI <onboarding@resend.dev>",
        to: [WAITLIST_TO],
        reply_to: email,
        subject: "New TradeConnectAI waitlist sign-up",
        text: `${email} joined the TradeConnectAI waitlist on ${new Date().toISOString()}.`,
      }),
    });

    if (!response.ok) {
      console.error("Waitlist: Resend returned", response.status, await response.text());
      return res.status(502).json({ error: "Could not save sign-up" });
    }
  } catch (error) {
    console.error("Waitlist: could not reach Resend", error);
    return res.status(502).json({ error: "Could not save sign-up" });
  }

  return res.status(200).json({ ok: true });
};
