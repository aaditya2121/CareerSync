const EMAIL_WEBHOOK_URL = process.env.EMAIL_WEBHOOK_URL || '';

const sendEmailViaHook = async ({ to, subject, text, html, metadata = {} }) => {
  if (!to || !subject) {
    return { ok: false, skipped: true, reason: 'Missing recipient or subject' };
  }

  if (!EMAIL_WEBHOOK_URL) {
    console.log(`[EmailHook:dry-run] ${to} | ${subject}`);
    return { ok: true, skipped: true, reason: 'EMAIL_WEBHOOK_URL not configured' };
  }

  try {
    const response = await fetch(EMAIL_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, text, html, metadata }),
    });

    if (!response.ok) {
      const body = await response.text();
      return { ok: false, skipped: false, reason: `Webhook ${response.status}: ${body}` };
    }

    return { ok: true, skipped: false };
  } catch (error) {
    return { ok: false, skipped: false, reason: error.message };
  }
};

module.exports = { sendEmailViaHook };
