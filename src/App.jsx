import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import Form from './components/Form';
import Gallery from './components/Gallery';
import Needed from './components/Needed';
import WeddingVideo from './components/WeddingVideo';
import { logout } from './actions/loginAction';
import { ACCOUNTS_ENABLED } from '../api/api';
import { EMAIL, INSTAGRAM, SERVICES, STEPS } from './content';

import bride from './images/site/bride-bouquet.webp';
import brideSmall from './images/site/bride-bouquet-small.webp';
import inna from './images/site/inna.webp';

import './App.css';

const NAV = [
  ['Services', '#services'],
  ['Gallery', '#gallery'],
  ['Weddings', '#weddings'],
  ['About', '#about'],
];

function AccountLink() {
  const dispatch = useDispatch();
  const loggedIn = useSelector((state) => state.user.loggedIn);

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('token');
  };

  return loggedIn ? (
    <button type="button" className="text-button" onClick={handleLogout}>Log out</button>
  ) : (
    <Link to="/login">Log in</Link>
  );
}

function App() {
  const [services, setServices] = useState([]);
  const [showBar, setShowBar] = useState(false);
  const heroRef = useRef(null);
  const bookRef = useRef(null);

  // On phones, show the Book now bar whenever no other booking button is in view
  useEffect(() => {
    const visible = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => visible.set(entry.target, entry.isIntersecting));
      setShowBar(![...visible.values()].some(Boolean));
    });
    observer.observe(heroRef.current);
    observer.observe(bookRef.current);
    return () => observer.disconnect();
  }, []);

  const chooseService = (name) =>
    setServices((current) => (current.includes(name) ? current : [...current, name]));

  return (
    <div className="site">
      <a className="skip-link" href="#book">Skip to booking</a>

      <header className="top-bar">
        <a className="wordmark" href="#top">Si Beauty Bar</a>
        <nav aria-label="Main">
          {NAV.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          {ACCOUNTS_ENABLED && <AccountLink />}
          <a className="button button-small" href="#book">Book now</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-photo">
            <img
              src={bride}
              srcSet={`${brideSmall} 750w, ${bride} 1125w`}
              sizes="(min-width: 860px) 55vw, 100vw"
              alt="Bride with a tiara, veil and soft makeup behind a bouquet of pink and white peonies"
              fetchpriority="high"
            />
          </div>
          <div className="hero-text">
            <h1>Hair and makeup that comes to you</h1>
            <p>Get ready at home, at your venue, or wherever the day starts.</p>
            <a ref={heroRef} className="button" href="#book">Book now</a>
          </div>
        </section>

        <section id="services" className="section services">
          <h2>Services</h2>
          <ul>
            {SERVICES.map(({ name, text }) => (
              <li key={name}>
                <h3>{name}</h3>
                <p>{text}</p>
                <a href="#book" onClick={() => chooseService(name)} aria-label={`Book ${name.toLowerCase()}`}>Book</a>
              </li>
            ))}
          </ul>
          <Needed>Inna’s OK on these five services and their descriptions, plus prices if she wants them shown.</Needed>
        </section>

        <section id="gallery" className="section">
          <h2>Recent looks</h2>
          <Gallery />
        </section>

        <section id="weddings" className="weddings">
          <div className="weddings-inner">
            <WeddingVideo />
            <div>
              <h2>Your wedding morning, unhurried</h2>
              <p>
                No driving between appointments. Hair, makeup and nails happen in the room
                where you’re getting ready, with your favorite people around you.
              </p>
              <p>Bringing bridesmaids or family? Add how many people when you book.</p>
              <a className="button" href="#book" onClick={() => chooseService('Wedding prep')}>Book wedding prep</a>
            </div>
          </div>
        </section>

        <section id="about" className="section about">
          <img src={inna} alt="Inna, the artist behind Si Beauty Bar" width="751" height="938" loading="lazy" />
          <div>
            <h2>Meet Inna</h2>
            <p>
              Inna is the artist behind Si Beauty Bar. She brings professional hair, makeup and
              beauty services to you, and shapes every look around the features you already have.
            </p>
            <Needed>two or three sentences in Inna’s own words, and the areas she travels to. Is this photo her?</Needed>
          </div>
        </section>

        <section className="section how">
          <h2>How booking works</h2>
          <ol>
            {STEPS.map(({ title, text }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="book" ref={bookRef} className="book">
          <div className="book-inner">
            <h2>Request a booking</h2>
            <p>This sends a request, not a payment. Nothing is final until Inna confirms.</p>
            <Form services={services} onServicesChange={setServices} />
          </div>
        </section>
      </main>

      <footer className="footer">
        <p className="wordmark">Si Beauty Bar</p>
        <ul>
          <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
          <li><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a></li>
        </ul>
        <p>© {new Date().getFullYear()} Si Beauty Bar</p>
      </footer>

      <div className={showBar ? 'book-bar is-visible' : 'book-bar'} inert={showBar ? undefined : ''}>
        <a className="button" href="#book">Book now</a>
      </div>
    </div>
  );
}

export default App;
