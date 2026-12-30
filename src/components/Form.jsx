import { useEffect, useRef, useState } from 'react';
import { SERVICES } from '../content';
import { sendBooking } from '../sendBooking';

// "extra" is the hidden bot field. Its name is vague on purpose, so browsers don't autofill it.
const EMPTY = { name: '', email: '', phone: '', date: '', place: '', notes: '', extra: '' };

// Today's date plus some years, as YYYY-MM-DD in the visitor's own time zone
const dateFromToday = (years) => {
  const date = new Date();
  date.setFullYear(date.getFullYear() + years);
  return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

// "2027-06-12" -> "Saturday, June 12, 2027"
const readableDate = (value) =>
  new Date(`${value}T12:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

// Chosen services live in the page, so the services list can fill them in
export default function Form({ services, onServicesChange }) {
  const [values, setValues] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle, sending, sent
  const [error, setError] = useState('');
  const sending = useRef(false); // stops a fast double tap from sending twice
  const sentRef = useRef(null);

  // The thank-you is much shorter than the form, so bring it into view
  useEffect(() => {
    if (status !== 'sent') return;
    sentRef.current.focus({ preventScroll: true });
    sentRef.current.scrollIntoView({ block: 'center' });
  }, [status]);

  // Clear "choose a service" as soon as one is chosen
  useEffect(() => {
    if (services.length > 0) setError('');
  }, [services]);

  const field = (name) => ({
    id: `booking-${name}`,
    name,
    value: values[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  });

  const toggleService = (name) =>
    onServicesChange(services.includes(name) ? services.filter((s) => s !== name) : [...services, name]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending.current) return;

    const name = values.name.trim();
    const place = values.place.trim();
    if (services.length === 0) return setError('Choose at least one service.');
    if (!place) return setError('Add the city or venue.');
    if (!name) return setError('Add your name.');

    sending.current = true;
    setStatus('sending');
    setError('');
    const message = [
      `Services: ${services.join(', ')}`,
      `Date: ${readableDate(values.date)}`,
      `Location: ${place}`,
      `Phone: ${values.phone.trim() || 'Not given'}`,
      '',
      values.notes.trim() || 'No extra notes.',
    ].join('\n');

    try {
      await sendBooking({ name, email: values.email.trim(), message, extra: values.extra });
      setValues(EMPTY);
      onServicesChange([]);
      setStatus('sent');
    } catch (err) {
      setStatus('idle');
      setError(err.message);
    } finally {
      sending.current = false;
    }
  };

  if (status === 'sent')
    return (
      <div className="form-sent" role="status" tabIndex={-1} ref={sentRef}>
        <h3>Request sent</h3>
        <p>Inna will reply by email to confirm the details. Check your spam folder if you don’t see it.</p>
        <button type="button" className="text-button" onClick={() => setStatus('idle')}>Send another request</button>
      </div>
    );

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <fieldset>
        <legend>What would you like?</legend>
        <div className="choices">
          {SERVICES.map(({ name }) => (
            <label key={name} className="choice">
              <input type="checkbox" checked={services.includes(name)} onChange={() => toggleService(name)} />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="field">
        <label htmlFor="booking-date">Date</label>
        <input type="date" min={dateFromToday(0)} max={dateFromToday(3)} required {...field('date')} />
      </div>
      <div className="field">
        <label htmlFor="booking-place">City or venue</label>
        <input type="text" maxLength={200} required {...field('place')} />
      </div>
      <div className="field">
        <label htmlFor="booking-name">Your name</label>
        <input type="text" autoComplete="name" maxLength={100} required {...field('name')} />
      </div>
      <div className="field">
        <label htmlFor="booking-email">Email</label>
        <input type="email" autoComplete="email" maxLength={254} required {...field('email')} />
      </div>
      <div className="field wide">
        <label htmlFor="booking-phone">Phone (optional)</label>
        <input type="tel" autoComplete="tel" maxLength={40} {...field('phone')} />
      </div>
      <div className="field wide">
        <label htmlFor="booking-notes">Anything else? (optional)</label>
        <textarea rows="4" maxLength={3000} placeholder="Start time, number of people, a look you love" {...field('notes')} />
      </div>

      {/* People never see this. Bots fill it in, which gives them away. */}
      <div className="trap" aria-hidden="true">
        <label htmlFor="booking-extra">Leave this empty</label>
        <input type="text" tabIndex={-1} autoComplete="off" {...field('extra')} />
      </div>

      <div className="wide">
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="button" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send request'}
        </button>
      </div>
    </form>
  );
}
