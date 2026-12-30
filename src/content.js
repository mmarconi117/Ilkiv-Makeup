// The words and photos on the page. Edit here; no need to touch the layout.
import blondeCurls from './images/site/blonde-curls.webp';
import gardenBride from './images/site/garden-bride.webp';
import jewelBride from './images/site/jewel-bride.webp';
import colorMakeup from './images/site/color-makeup.webp';
import shortWaves from './images/site/short-waves.webp';

export const EMAIL = 'sibeautybar@yahoo.com';
export const INSTAGRAM = 'https://www.instagram.com/ilkivmakeup';

export const SERVICES = [
  { name: 'Hair', text: 'Curls, waves and updos, styled to last the whole event.' },
  { name: 'Makeup', text: 'Soft and natural, full glam, or anywhere in between.' },
  { name: 'Nails', text: 'Done where you are, so they’re fresh for the day.' },
  { name: 'Massage', text: 'Time to unwind before a big day, or for no reason at all.' },
  { name: 'Wedding prep', text: 'Everything above, for you and the people getting ready with you.' },
];

// The layout expects this order: two tall photos, one wide, two that crop well to squares
export const GALLERY = [
  { src: blondeCurls, alt: 'Long blonde hair styled in loose, full curls', width: 1000, height: 1779 },
  { src: colorMakeup, alt: 'Pink and teal eye makeup with long blonde waves', width: 642, height: 1141 },
  { src: shortWaves, alt: 'Shoulder-length brown hair in soft waves with natural makeup', width: 1000, height: 667 },
  { src: gardenBride, alt: 'Bride in a veil holding a bouquet in a garden of bluebells', width: 607, height: 611 },
  { src: jewelBride, alt: 'Smoky eye makeup worn with a jeweled headpiece and necklace', width: 440, height: 792 },
];

export const STEPS = [
  { title: 'Send a request', text: 'Tell us the service, the date and where you’ll be.' },
  { title: 'Settle the details', text: 'Inna replies by email to confirm the time and price.' },
  { title: 'Get ready', text: 'She comes to you with everything she needs.' },
];
