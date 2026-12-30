import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import Header from './components/Header';
import Form from './components/Form';
import Footer from './components/Footer';

import fielddressImage from './images/fielddress.jpg';
import gypImage from './images/gyp.jpg';
import shorthair from './images/shorthair.jpg';
import greendress from './images/greendress.jpg';
import longhairblonde from './images/longhairblonde.jpg';
import undermiddle from './images/undermiddle.jpg';
import weddingvid from './images/wedding.mp4';
import weddingPoster from './images/wedding-poster.jpg';

import { setCurrentImageIndex } from './actions/currentAction';
import { showForm, hideForm } from './actions/formAction';
import { logout } from './actions/loginAction';

import { ACCOUNTS_ENABLED } from '../api/api';

import './App.css';

const images = [
  fielddressImage,
  gypImage,
  shorthair,
  greendress,
  longhairblonde,
];

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const currentImageIndex = useSelector(state => state.current.currentImageIndex);
  const isFormVisible = useSelector(state => state.form.isFormVisible);

  const loggedIn = useSelector(state => state.user.loggedIn);
  const username = useSelector(state => state.user.username);

  const [fadeIn, setFadeIn] = useState(false);

  const autoplayIntervalRef = useRef(null);
  const bookingRef = useRef(null);

  // Autoplay interval setup & cleanup
  useEffect(() => {
    // Clear existing interval if any
    if (autoplayIntervalRef.current) clearInterval(autoplayIntervalRef.current);

    // Set up new interval
    autoplayIntervalRef.current = setInterval(() => {
      const newIndex = currentImageIndex === images.length - 1 ? 0 : currentImageIndex + 1;
      dispatch(setCurrentImageIndex(newIndex));
    }, 5000);

    return () => {
      if (autoplayIntervalRef.current) {
        clearInterval(autoplayIntervalRef.current);
        autoplayIntervalRef.current = null;
      }
    };
  }, [currentImageIndex, dispatch]);

  // Fade-in effect on mount
  useEffect(() => {
    setFadeIn(true);
  }, []);

  const handlePreviousImage = () => {
    const newIndex = currentImageIndex === 0 ? images.length - 1 : currentImageIndex - 1;
    dispatch(setCurrentImageIndex(newIndex));
  };

  const handleNextImage = () => {
    const newIndex = currentImageIndex === images.length - 1 ? 0 : currentImageIndex + 1;
    dispatch(setCurrentImageIndex(newIndex));
  };

  const handlePauseAutoplay = () => {
    if (autoplayIntervalRef.current) {
      clearInterval(autoplayIntervalRef.current);
      autoplayIntervalRef.current = null;
    }
  };

  const handleResumeAutoplay = () => {
    if (!autoplayIntervalRef.current) {
      autoplayIntervalRef.current = setInterval(() => {
        const newIndex = currentImageIndex === images.length - 1 ? 0 : currentImageIndex + 1;
        dispatch(setCurrentImageIndex(newIndex));
      }, 5000);
    }
  };

  const handleFormToggle = () => {
    if (isFormVisible) {
      dispatch(hideForm());
    } else {
      dispatch(showForm());
    }
  };

  const handleBookNow = () => {
    dispatch(showForm());
    // Wait for the form to open, or the page isn't tall enough to scroll to it
    setTimeout(() => bookingRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

    const handleNavigateToLogin = () => {
    navigate('/login');
  };

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
  };



  return (
    <>
      <div className='center-container'>
        <div className="me">
          {/* <img src={} alt="inna" /> */}
        </div>
        <div className="description-box">
          <p className={fadeIn ? 'fade-in' : ''}>
            Specializing in: hair, makeup, massages, nails, and wedding prep. Fill out the form below to make an
            appointment or contact me via email!
          </p>
        </div>

        <button className="book-now-button" onClick={handleBookNow}>
          Book Now
        </button>

        {ACCOUNTS_ENABLED && (loggedIn ? (
          <div className="welcome-message">
            <h1>Welcome, {username || 'Guest'}!</h1>
            <button className="logout-button" onClick={handleLogout}>
              Log Out
            </button>
          </div>
        ) : (
          <div className='create-button'>
            <div className="create-button space-y-4">
              <button
                className="open-create-button"
                onClick={handleNavigateToLogin}
              >
                Create Account or Sign In
              </button>
            </div>
          </div>
        ))}

        <Header />
      </div>


      <div className="carousel-container" onMouseEnter={handlePauseAutoplay} onMouseLeave={handleResumeAutoplay}>
        <div className="carousel">
          <button className="prev" aria-label="Previous photo" onClick={handlePreviousImage}>&#10094;</button>
          <img src={images[currentImageIndex]} alt={`Hair and makeup by Si Beauty Bar, photo ${currentImageIndex + 1}`} />
          <button className="next" aria-label="Next photo" onClick={handleNextImage}>&#10095;</button>
        </div>
      </div>

      <div className='undercar-container'>
        <div className='undercar-title'>Beauty at its Finest</div>
        <div className='undercartitle-container'>
          <div className='undercar-left'>
            <h1>Highly Trained and Skilled Beauty Professional</h1>
            <p className='leftp'>
              Si Beauty Bar brings the luxury of professional beauty services directly to your location, whether it&apos;s in the comfort of your own home, at a special event venue, or any other preferred setting. Our dedicated team is committed to unveiling the innate beauty and individuality that defines each woman, offering a personalized experience tailored to enhance your natural features and boost your confidence. From exquisite makeup artistry to rejuvenating skincare treatments, we specialize in providing unparalleled pampering that celebrates your unique essence and empowers you to shine with radiance.
            </p>
          </div>
          <div className='undercar-middle'>
            <img src={undermiddle} alt="Gold leaf body art and makeup" />
          </div>
          <div className='undercar-right'>
            <video src={weddingvid} poster={weddingPoster} aria-label="Bridal hair and makeup by Si Beauty Bar" autoPlay loop muted playsInline />
          </div>
        </div>



        <div className='form-button' ref={bookingRef}>
          <button className="open-form-button" onClick={handleFormToggle}>
            {isFormVisible ? "Close Form" : "Book Now!"}
          </button>
          {isFormVisible && (
            <div className='form-container'>
              <div className='form'>
                <Form />
              </div>
            </div>
          )}
        </div>
      </div>


      <div className='footer'>
        <Footer />
      </div>
    </>
  );
}

export default App;
