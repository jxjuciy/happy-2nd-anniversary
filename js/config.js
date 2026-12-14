/* =====================================================================
   EASY EDITING — change anything in CONFIG.
   Photos and videos live in the images folder. To add one, copy it there
   and add a line to the photos list below.
   ===================================================================== */
window.CONFIG = {
  photos: [ // every photo & video, in order. Add or remove lines freely.
    // src: photo · video: short clip that plays on its own · pos: which part to show
    { src: 'images/bday-snuggle.jpg', pos: '50% 45%', caption: '' },
    { src: 'images/beach.jpg', caption: '' },
    { video: 'images/jetski-ride.mp4', src: 'images/jetski-ride.jpg', caption: '' },
    { src: 'images/jetski.jpg', caption: '' },
    { src: 'images/booth1.jpg', caption: '' },
    { src: 'images/then-2019.jpg', pos: '50% 40%', caption: '' },
    { src: 'images/now-2026.jpg', caption: '' },
    { src: 'images/bday-kiss.jpg', pos: '50% 45%', caption: '' },
    { src: 'images/sunset-sea.jpg', caption: '' },
    { src: 'images/bouquet-us.jpg', pos: '50% 40%', caption: '' },
    { src: 'images/bamboo-tunnel.jpg', pos: '50% 62%', caption: '' },
    { src: 'images/resort.jpg', pos: '50% 40%', caption: '' },
    { src: 'images/night-date.jpg', caption: '' },
    { video: 'images/live-drink.mp4', src: 'images/live-drink.jpg', pos: '50% 35%', caption: '' },
    { src: 'images/booth2.jpg', caption: '' },
    { src: 'images/plaza-smile.jpg', caption: '' },
    { src: 'images/mirror.jpg', pos: '50% 55%', caption: '' },
    { src: 'images/samgyup-smile.jpg', caption: '' },
    { src: 'images/samgyup-pout.jpg', caption: '' },
    { src: 'images/grill.jpg', pos: '50% 40%', caption: '' },
    { src: 'images/booth3.jpg', caption: '' },
    { src: 'images/cafe-smile.jpg', caption: '' },
    { src: 'images/ferry.jpg', pos: '50% 30%', caption: '' },
    { src: 'images/bday-smile.jpg', pos: '50% 45%', caption: '' },
    { src: 'images/bday-her.jpg', pos: '50% 40%', caption: '' },
    { src: 'images/bouquet-her.jpg', pos: '50% 35%', caption: '' },
    { src: 'images/bouquet-kiss.jpg', pos: '50% 40%', caption: '' },
    { src: 'images/booth4.jpg', caption: '' },
    { src: 'images/plaza-sunset.jpg', caption: '' },
    { src: 'images/plaza-glasses.jpg', caption: '' },
    { src: 'images/brown-top.jpg', caption: '' },
    { src: 'images/black-top.jpg', caption: '' },
    { src: 'images/food-fair.jpg', pos: '50% 45%', caption: '' },
    { src: 'images/booth5.jpg', caption: '' },
    { src: 'images/cafe-her.jpg', pos: '50% 40%', caption: '' },
    { src: 'images/white-top.jpg', pos: '50% 30%', caption: '' },
    { src: 'images/under-tongue.jpg', pos: '50% 55%', caption: '' },
    { src: 'images/dinner-date.jpg', pos: '50% 38%', caption: '' },
    { src: 'images/booth6.jpg', caption: '' },
    { src: 'images/cafe-selfie.jpg', pos: '50% 35%', caption: '' },
    { src: 'images/cozy.jpg', pos: '45% 50%', caption: '' },
    { src: 'images/booth7.jpg', caption: '' },
    { src: 'images/booth8.jpg', caption: '' },
    { src: 'images/roses-2025.jpg', pos: '50% 35%', caption: '' }
  ],
  // Goofy photos: tap the Polaroid to see the next one.
  goofy: [
    { src: 'images/goofy-faces.jpg', caption: 'look at us, so pretty' },
    { src: 'images/goofy-bite.jpg', pos: '50% 45%', caption: "you didn't even share with me" },
    { src: 'images/goofy-fork.jpg', pos: '50% 45%', caption: 'you really love your food' },
    { src: 'images/goofy-jollibee.jpg', pos: '50% 40%', caption: "that's one big bite, love" },
    { src: 'images/goofy-sushi.jpg', pos: '50% 40%', caption: 'you and your sushi face' },
    { src: 'images/goofy-cake.jpg', pos: '50% 40%', caption: 'cake first, picture later' },
    { src: 'images/goofy-yell.jpg', caption: 'why are you shouting at me' },
    { src: 'images/goofy-tongue.jpg', caption: 'so serious, I see' },
    { src: 'images/goofy-closeup.jpg', pos: '50% 60%', caption: 'nice angle, babe' },
    { src: 'images/goofy-grumpy.jpg', caption: 'grumpy, but still cute' },
    { src: 'images/goofy-lying.jpg', pos: '50% 45%', caption: 'mwah to you too' },
    { src: 'images/goofy-pout.jpg', caption: 'blurry, but I still love it' },
    { src: 'images/goofy.jpg', pos: '58% 45%', caption: 'my favorite person, pouting again' }
  ],
  // Polaroid next to the closing letter
  ending: { src: 'images/bday-kiss.jpg', pos: '50% 45%', caption: 'you, always' },
  // Music that plays by itself in a section (no buttons). It starts when the
  // section is on screen and stops when you scroll away.
  //  start: seconds to jump to (80 = the Sunflower chorus)
  //  audio: mp3 in the audio folder. Starts instantly (also on phones) at `volume`.
  //         If the file isn't there, Spotify is used instead.
  sectionMusic: [
    { section: '#memories', title: 'Sunflower', artist: 'Rex Orange County',
      url: 'https://open.spotify.com/track/7h2nmmoWDi2UpfYKLKWLYB?si=a6673bd9e1d94124',
      audio: 'audio/sunflower.mp3', start: 80, volume: 0.5 },
    { section: '#goofy', title: 'Best Part', artist: 'H.E.R. & Daniel Caesar',
      url: 'https://open.spotify.com/playlist/0KggXOUppEK3j5owILjcN6?si=0996162476a147bc',
      audio: 'audio/goofy.mp3', volume: 0.5 }
  ],
  // Mixtape. Songs play inside the page.
  //  audio: mp3 in the audio folder. If it's there it plays instantly; if not, Spotify is used.
  //  cover: '' uses the album art from Spotify, or put your own image path.
  //  color: the section background while this song is chosen.
  //  video: background video while this song plays, e.g. 'images/slideshow-blue.mp4'
  //  photo: faded picture of you two behind it, e.g. 'images/us1.jpg'
  //         ('' = uses your first memory photo).
  songs: [
    { title: 'Totoong tayo', artist: 'Jin DC', audio: 'audio/totoong-tayo.mp3', color: '#3b4f8f', video: 'images/slideshow-blue.mp4', photo: 'images/sunset-sea.jpg', cover: '', url: 'https://open.spotify.com/track/1yMNVkAb74RJSpGrdJj1sU?si=a22a5af8570b4388' },
    { title: 'Libu-Libong Buwan (Uuwian)', artist: 'Kyle Raphael', audio: 'audio/libu-libong-buwan.mp3', color: '#4b7a55', video: 'images/slideshow-green.mp4', photo: 'images/plaza-smile.jpg', cover: '', url: 'https://open.spotify.com/track/3cZUIZ8i74C1Kvnix4xZez?si=e4bb006b4fc34b55' }
  ]
};
