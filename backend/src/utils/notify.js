import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

// Server-only. Never send credentials, tokens, IP addresses or feedback to the mail service.
export async function notify(event, studentName = '') {
  const key = process.env.RESEND_API_KEY?.trim();
  const recipient = process.env.PORTAL_ALERT_TO?.trim();
  if (!key || !recipient) return;

  const when = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'medium',
  });
  const name = studentName.replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, ' ').slice(0, 60);
  const body = JSON.stringify({
    from: process.env.PORTAL_ALERT_FROM?.trim() || 'Student Portal <onboarding@resend.dev>',
    to: [recipient],
    subject: 'Student Portal • ' + event,
    text: [event, when + ' IST', name && 'Student name entered: ' + name].filter(Boolean).join('\n'),
  });
  const headers = {
    Authorization: 'Bearer ' + key,
    'Content-Type': 'application/json',
    'Idempotency-Key': randomUUID(),
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers, body, signal: AbortSignal.timeout(6000),
      });
      await response.body?.cancel();
      if (response.ok) return;
      if (attempt === 2 || (response.status < 500 && response.status !== 429)) {
        console.warn('Portal email rejected. Check Resend settings and quota. HTTP', response.status);
        return;
      }
    } catch {
      if (attempt === 2) return console.warn('Portal email failed after three attempts.');
    }
    await delay(1500 * (attempt + 1));
  }
}
