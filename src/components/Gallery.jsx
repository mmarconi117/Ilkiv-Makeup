import { useRef, useState } from 'react';
import { GALLERY } from '../content';

export default function Gallery() {
  const dialogRef = useRef(null);
  const [index, setIndex] = useState(0);
  const photo = GALLERY[index];

  const open = (i) => {
    setIndex(i);
    dialogRef.current.showModal();
  };
  const move = (step) => setIndex((i) => (i + step + GALLERY.length) % GALLERY.length);

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
  };

  return (
    <>
      <ul className="gallery">
        {GALLERY.map((item, i) => (
          <li key={item.src}>
            <button type="button" className="gallery-photo" onClick={() => open(i)} aria-label={`Enlarge photo: ${item.alt}`}>
              <img src={item.src} alt="" width={item.width} height={item.height} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="viewer"
        aria-label="Photo viewer"
        onKeyDown={handleKeyDown}
        onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
      >
        <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
        <div className="viewer-controls">
          <button type="button" onClick={() => move(-1)}>Previous</button>
          <button type="button" onClick={() => dialogRef.current.close()}>Close</button>
          <button type="button" onClick={() => move(1)}>Next</button>
        </div>
      </dialog>
    </>
  );
}
