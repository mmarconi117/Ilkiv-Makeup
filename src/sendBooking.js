import { EMAIL } from './content';

// The live site handles bookings at its own address (worker/index.js).
// Set VITE_API_BASE_URL to send them to a different server while testing.
const API_URL = `${import.meta.env.VITE_API_BASE_URL ?? ''}/api/send-email`;
const TIMEOUT_MS = 20000;

const FALLBACK = `Your request didn’t send. Try again, or email it to ${EMAIL} instead.`;

// Resolves once the request is sent. Otherwise throws an Error whose message is safe to show.
export async function sendBooking(booking) {
  const timer = new AbortController();
  const timeout = setTimeout(() => timer.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
      signal: timer.signal,
    });
  } catch {
    throw new Error(navigator.onLine ? FALLBACK : 'You’re offline. Reconnect, then send it again.');
  } finally {
    clearTimeout(timeout);
  }

  if (response.ok) return;
  if (response.status === 429)
    throw new Error('That’s a few requests in a row. Wait a minute, then send it again.');

  const body = await response.json().catch(() => null);
  throw new Error(response.status === 400 && body?.error ? body.error : FALLBACK);
}
