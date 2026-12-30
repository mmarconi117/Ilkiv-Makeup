// Runs on Cloudflare. Handles the booking form; everything else is the built site.

const reply = (status, body) => Response.json(body, { status });
const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max + 1) : '');

async function sendBooking(request, env) {
  if (request.method !== 'POST') return reply(405, { error: 'Not allowed.' });

  // Only accept the form from our own site
  if (request.headers.get('Origin') !== new URL(request.url).origin)
    return reply(403, { error: 'Not allowed.' });

  const visitor = request.headers.get('CF-Connecting-IP') || 'unknown';
  const { success } = await env.BOOKING_LIMIT.limit({ key: visitor });
  if (!success) return reply(429, { error: 'Too many attempts. Please wait a minute and try again.' });

  if (Number(request.headers.get('Content-Length')) > 20000)
    return reply(413, { error: 'Message is too long.' });

  let body;
  try {
    body = await request.json();
  } catch {
    return reply(400, { error: 'Invalid request.' });
  }

  // Hidden field that people never see. Bots fill it in, so quietly drop those.
  if (body?.extra) return reply(200, { message: 'Sent' });

  const name = clean(body?.name, 100).replace(/[\r\n]+/g, ' ');
  const email = clean(body?.email, 254);
  const message = clean(body?.message, 5000);
  if (!name || !email || !message)
    return reply(400, { error: 'Name, email and message are required.' });
  if (name.length > 100 || message.length > 5000)
    return reply(400, { error: 'Message is too long.' });
  if (email.length > 254 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email))
    return reply(400, { error: 'Please check your email address.' });

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.BOOKING_FROM,
      to: [env.BOOKING_TO],
      reply_to: email, // so hitting Reply answers the customer
      subject: `New booking request from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}\n\n--\nSent from the booking form. Reply to this email to answer ${name}.`,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    console.error('Resend refused the email:', response.status, await response.text());
    return reply(502, { error: 'Error sending message.' });
  }
  return reply(200, { message: 'Sent' });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/send-email') {
      try {
        return await sendBooking(request, env);
      } catch (error) {
        console.error('Booking form error:', error);
        return reply(500, { error: 'Error sending message.' });
      }
    }
    if (pathname.startsWith('/api/')) return reply(404, { error: 'Not found.' });
    return env.ASSETS.fetch(request);
  },
};
