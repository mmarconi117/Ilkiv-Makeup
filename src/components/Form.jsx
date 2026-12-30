import { useState } from 'react';
import { sendEmail } from '../../api/api';
import { EMAIL, SERVICES } from '../content';

const EMPTY = { name: '', email: '', phone: '', date: '', place: '', notes: '', website: '' };

const today = () => {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

// "2027-06-12" -> "Saturday, June 12, 2027"
const readableDate = (value) =>
  new Date(`${value}T12:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

// Chosen services live in the page, so the services list can fill them in
export default function Form({ services, onServicesChange }) {
  const [values, setValues] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle, sending, sent
  const [error, setError] = useState('');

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
    if (services.length === 0) {
      setError('Choose at least one service.');
      return;
    }

    setStatus('sending');
    setError('');
    const message = [
      `Services: ${services.join(', ')}`,
      `Date: ${readableDate(values.date)}`,
      `Location: ${values.place}`,
      `Phone: ${values.phone || 'Not given'}`,
      '',
      values.notes || 'No extra notes.',
    ].join('\n');

    try {
      await sendEmail(values.name, values.email, message, values.website);
      setValues(EMPTY);
      onServicesChange([]);
      setStatus('sent');
    } catch (err) {
      console.error('Booking request failed:', err.message);
      setStatus('idle');
      const reason = err.response?.data?.error;
      setError(
        err.response?.status === 429
          ? 'That’s a few requests in a row. Wait a minute, then send it again.'
          : err.response?.status === 400 && reason
            ? reason
            : `Your request didn’t send. Email it to ${EMAIL} instead.`
      );
    }
  };

  if (status === 'sent')
    return (
      <div className="form-sent" role="status">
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
        <input type="date" min={today()} required {...field('date')} />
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
        <label htmlFor="booking-website">Leave this empty</label>
        <input type="text" tabIndex={-1} autoComplete="off" {...field('website')} />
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
