import { useEffect, useRef, useState } from 'react';
import video from '../images/wedding.mp4';
import poster from '../images/wedding-poster.jpg';

export default function WeddingVideo() {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);

  // Play only while on screen, and never by itself for people who prefer less motion
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const element = ref.current;
    let pausedByVisitor = false;
    const onClick = () => { pausedByVisitor = !element.paused; };
    const button = element.nextElementSibling;
    button.addEventListener('click', onClick, true);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) element.pause();
      else if (!pausedByVisitor) element.play().catch(() => {});
    }, { threshold: 0.3 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      button.removeEventListener('click', onClick, true);
    };
  }, []);

  const toggle = () => (ref.current.paused ? ref.current.play().catch(() => {}) : ref.current.pause());

  return (
    <div className="wedding-video">
      <video
        ref={ref}
        src={video}
        poster={poster}
        width="720"
        height="1280"
        muted
        loop
        playsInline
        preload="none"
        aria-label="A bride with finished hair and makeup on her wedding morning"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>
    </div>
  );
}
