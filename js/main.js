(() => {
const CONFIG = window.CONFIG;

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd = (a, b) => a + Math.random() * (b - a);
const lilyIds = ['lily-w', 'lily-b', 'lily-r'];
const svgUse = (id, vb = '0 0 200 200') => `<svg viewBox="${vb}" aria-hidden="true"><use href="#${id}"/></svg>`;
const PLAY = '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9.5-5.5z"/></svg>';
const posStyle = pos => pos ? ` style="object-position:${esc(pos)}"` : '';
const photoHTML = (p, n) => p.video
  ? `<video src="${esc(p.video)}"${p.src ? ` poster="${esc(p.src)}"` : ''} muted loop playsinline autoplay preload="metadata" aria-label="Memory ${n}"${posStyle(p.pos)}></video><span class="live">live</span>`
  : p.src
  ? `<img src="${esc(p.src)}" alt="Memory ${n}" loading="lazy"${posStyle(p.pos)}>`
  : `${svgUse('lily-w')}<span>photo ${n}</span>`;
// Polaroids take the shape of their photo (kept between 4:5 and 16:10 so nobody gets cropped out)
const fitShape = el => {
  const set = () => {
    const w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight;
    if (w && h) el.parentElement.style.aspectRatio = Math.min(1.6, Math.max(.8, w / h)).toFixed(3);
  };
  if ((el.naturalWidth || el.videoWidth)) set();
  el.addEventListener(el.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', set);
};

/* ---------- Hero lilies ---------- */
const HL = [[5,10,38,'lily-r',-20,'.1s'],[95,8,34,'lily-w',25,'.3s'],[-3,52,40,'lily-b',10,'.2s'],[103,56,36,'lily-r',-15,'.4s'],[14,94,32,'lily-w',35,'.5s'],[86,96,36,'lily-b',-30,'.35s'],[50,-6,24,'lily-b',180,'.6s'],[26,2,16,'bud',-25,'.7s'],[72,101,18,'bud',160,'.65s'],[20,26,14,'lily-w',40,'.8s'],[82,30,13,'lily-b',-20,'.85s']];
const HLeaf = [[13,20,20,-50],[85,19,19,40],[6,72,21,-110],[95,42,19,120],[27,97,18,-160],[73,88,19,150],[38,0,15,-150],[62,-2,15,160]];
$('#heroLilies').innerHTML =
  HLeaf.map(([x,y,s,r],i) => `<div class="hl" style="--x:${x}%;--y:${y}%;--s:${s};--r:${r}deg;--dl:${.15+i*.07}s;--sd:${6+i%3}s">${svgUse('leaf','0 0 120 125')}</div>`).join('') +
  HL.map(([x,y,s,id,r,dl],i) => `<div class="hl" style="--x:${x}%;--y:${y}%;--s:${s};--r:${r}deg;--dl:${dl};--sd:${5+i%4}s">${svgUse(id)}</div>`).join('');

/* ---------- Gallery: every photo & video, one continuous scrapbook ---------- */
const TAPES = ['#efc9c4','#cfdcc5','#f3e2b8','#e7c9d6'];
const MT = [0,70,20,40,90, 50,0,80,10,60, 30,90,0,70,20]; // repeats for longer lists
const JS = ['start','center','end','center','start'];
let gHTML = '';
const groups = Math.ceil(CONFIG.photos.length / 5);
Array.from({ length: groups }, (_, c) => c).forEach(c => {
  gHTML += `<div class="chap">
    <div class="deco" style="--s:130px;left:-90px;top:${30 + (c%3)*8}%"><div data-speed=".9">${svgUse(lilyIds[(c+1)%3])}</div></div>
    <div class="deco" style="--s:100px;right:-70px;top:${62 - (c%3)*6}%"><div data-speed="-.7">${svgUse(c%2 ? 'bud' : 'lily-w')}</div></div>
    <div class="board">`;
  for (let k = 0; k < 5 && c*5 + k < CONFIG.photos.length; k++) {
    const i = c*5 + k, p = CONFIG.photos[i];
    const r = (((i*37) % 11) - 5) * .85;
    const sp = ((i*7 % 5) - 2) * .09;
    gHTML += `<div class="slot" style="--mt:${MT[i % 15]};--js:${JS[(i+c)%5]};--wd:${88 + (i*13%10)}%">
      <div data-speed="${sp.toFixed(2)}" data-tilt="${(r*.6).toFixed(2)}"><div class="float" style="--fd:${6+i%4}s">
      <figure class="pol${i%3===2?' notape':''}" style="--r:${r.toFixed(1)}deg;--tape:${TAPES[i%4]};--tr:${(i%2?4:-5)}deg;margin:0">
        <div class="ph${p.src||p.video?'':' empty'}">${photoHTML(p, i+1)}</div>
        <figcaption class="cap">${esc(p.caption)}</figcaption>
      </figure></div></div></div>`;
  }
  gHTML += `</div></div>`;
});
$('#gallery').innerHTML = gHTML;
document.querySelectorAll('#gallery .ph img, #gallery .ph video').forEach(fitShape);

/* ---------- Dancing flowers behind every section ----------
   Each flower sways on its own; scrolling makes them spin, drift at
   different depths, and swing harder the faster you scroll.
   `per` = how many pixels of section height per flower (smaller = more). */
const DANCE = [
  { sel: '#hero',     per: [80, 120],  edge: 1 },
  { sel: '#memories', per: [95, 150],  edge: .72 },
  { sel: '#goofy',    per: [60, 110],  edge: .9 },
  { sel: '#music',    per: [60, 110],  edge: .9 },
  { sel: '#ending',   per: [60, 100],  edge: 1 }
];
const kinds = ['lily-r','lily-b','lily-w','lily-r','lily-b','bud','leaf','leaf'];
const danceSecs = [];
const buildDance = sec => {
  const W = innerWidth, H = sec.el.offsetHeight, wide = W > 860;
  const n = Math.min(72, Math.max(6, Math.round(H / sec.per[wide ? 0 : 1])));
  let html = '';
  for (let i = 0; i < n; i++) {
    const depth = Math.random();                         // 0 = far, 1 = near
    const k = kinds[Math.floor(Math.random() * kinds.length)];
    const size = (wide ? 46 : 34) + depth * (wide ? 96 : 60);
    const side = Math.random() < .5;                     // most flowers hug the edges
    const x = Math.random() < sec.edge ? (side ? rnd(-4, 20) : rnd(80, 104)) : rnd(20, 80);
    const y = (i + Math.random()) / n * 100;
    html += `<div class="df" style="left:${x.toFixed(1)}%;top:${y.toFixed(2)}%;width:${size.toFixed(0)}px;opacity:${(.35 + depth * .55).toFixed(2)};z-index:${Math.round(depth * 3)}">
      <div class="dp"><div class="dsw" style="--dd:${rnd(3.5, 7).toFixed(1)}s;--dl:-${rnd(0, 6).toFixed(1)}s;--da:${rnd(8, 18).toFixed(0)}deg">${k === 'leaf' ? svgUse('leaf', '0 0 120 125') : svgUse(k)}</div></div></div>`;
  }
  sec.layer.innerHTML = html;
  sec.dancers = [...sec.layer.querySelectorAll('.df')].map(el => ({
    el, inner: el.firstElementChild,
    depth: parseFloat(el.style.opacity) - .35,
    base: rnd(-180, 180), spin: rnd(.04, .14) * (Math.random() < .5 ? -1 : 1),
    swing: rnd(.5, 1.2) * (Math.random() < .5 ? -1 : 1)
  }));
};
let vel = 0, lastY = scrollY, danceRAF = 0;
const danceFrame = () => {
  const y = scrollY, dy = y - lastY; lastY = y;
  vel += (Math.max(-60, Math.min(60, dy)) - vel) * .12;   // smoothed scroll speed
  const vh = innerHeight, sc = 1 + Math.min(.18, Math.abs(vel) * .004);
  let any = false;
  for (const sec of danceSecs) {
    if (!sec.on) continue;
    any = true;
    for (const d of sec.dancers) {
      const r = d.el.getBoundingClientRect();
      if (r.bottom < -150 || r.top > vh + 150) continue;
      const c = (r.top + r.height / 2 - vh / 2) / vh;      // -1 .. 1 across the screen
      const drift = -c * (30 + d.depth * 110);              // nearer flowers move more
      const rot = d.base + y * d.spin + vel * d.swing * 1.4;
      d.inner.style.transform = `translate3d(${(vel * d.swing * .6).toFixed(1)}px,${drift.toFixed(1)}px,0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
    }
  }
  danceRAF = any || Math.abs(vel) > .05 ? requestAnimationFrame(danceFrame) : 0;
};
if (!RM) {
  const danceIO = new IntersectionObserver(es => es.forEach(e => {
    const sec = danceSecs.find(s => s.el === e.target);
    sec.on = e.isIntersecting;
    if (sec.on && !danceRAF) { lastY = scrollY; danceRAF = requestAnimationFrame(danceFrame); }
  }), { rootMargin: '200px 0px' });
  DANCE.forEach(cfg => {
    const el = $(cfg.sel); if (!el) return;
    const layer = document.createElement('div');
    layer.className = 'dance'; layer.setAttribute('aria-hidden', 'true');
    el.prepend(layer);
    const sec = { ...cfg, el, layer, on: false, dancers: [] };
    danceSecs.push(sec);
    buildDance(sec);
    danceIO.observe(el);
  });
  let rw = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - rw) > 80) { rw = innerWidth; danceSecs.forEach(buildDance); } });
}

/* ---------- Goofy photo: tap to flip through the evidence ---------- */
const goofs = (Array.isArray(CONFIG.goofy) ? CONFIG.goofy : [CONFIG.goofy]).filter(g => g && g.src);
const gp = $('#goofyPh'), gpol = $('#goofyPol');
let gi = 0;
const showGoof = (i, first) => {
  const g = goofs[i];
  if (!g) { gp.innerHTML = `${svgUse('lily-r')}<span>goofy photo</span>`; return; }
  gp.classList.remove('empty');
  const img = new Image();
  img.alt = 'Goofy photo ' + (i + 1);
  if (g.pos) img.style.objectPosition = g.pos;
  img.className = first ? '' : 'flip-in';
  img.src = g.src;
  fitShape(img);
  gp.replaceChildren(img);
  $('#goofyCap').textContent = g.caption || '';
  
  $('#goofyCount').textContent = goofs.length > 1 ? `${i + 1} of ${goofs.length} · tap for the next one` : '';
};
const wig = () => {
  gpol.style.animation = 'none'; void gpol.offsetWidth; gpol.style.animation = 'wiggle .7s ease-in-out';
  if (goofs.length > 1) { gi = (gi + 1) % goofs.length; setTimeout(() => showGoof(gi), 180); }
};
showGoof(0, true);
goofs.slice(1).forEach(g => { const im = new Image(); im.src = g.src; });   // preload the rest
gpol.addEventListener('click', wig);
gpol.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wig(); } });

/* ---------- Polaroid beside the closing letter ---------- */
if (CONFIG.ending && CONFIG.ending.src) {
  const ep = $('#endPol');
  ep.hidden = false;
  ep.querySelector('.ph').innerHTML = `<img src="${esc(CONFIG.ending.src)}" alt="A memory of us"${posStyle(CONFIG.ending.pos)}>`;
  ep.querySelector('.cap').textContent = CONFIG.ending.caption || '';
}

/* =====================================================================
   MUSIC
   1) "Sunflower" plays softly on its own while Our memories is on screen,
      starting at the chorus. With an audio file (audio/sunflower.mp3) it
      plays at exactly CONFIG.memoriesSong.volume; otherwise it uses
      Spotify's player, whose volume pages can't change.
   2) The mixtape plays inside the page through Spotify's player, and the
      section takes on each song's colour with a faded photo of you two.
   Full Spotify tracks need the visitor signed in to Spotify in that
   browser; otherwise Spotify plays a 30-second preview.
   ===================================================================== */
const PAUSE = '<svg viewBox="0 0 16 16"><path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"/></svg>';
const NOTE = '<svg viewBox="0 0 16 16"><path d="M6 2v8.2A2.5 2.5 0 1 0 7.5 12.5V5.5l5-1.2v4.4A2.5 2.5 0 1 0 14 11V1.5z"/></svg>';
const trackId = url => (String(url).match(/track[\/:]([A-Za-z0-9]+)/) || [])[1];
const uriOf = url => { const m = String(url).match(/(track|playlist|album)[\/:]([A-Za-z0-9]+)/); return m ? `spotify:${m[1]}:${m[2]}` : url; };
const bg = {};


// Tracklist
$('#tracks').innerHTML = CONFIG.songs.map((s, i) => `
  <li class="tr" data-i="${i}" data-reveal="left" style="--d:${(.3 + i * .15).toFixed(2)}s">
    <span class="tn">${String(i+1).padStart(2,'0')}</span>
    <span class="cover" data-cover="${i}">${s.cover ? `<img src="${esc(s.cover)}" alt="">` : svgUse(lilyIds[(i+1)%3])}</span>
    <span class="tmeta"><b>${esc(s.title || 'Song title')}<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></b><small>${esc(s.artist || 'Artist')}</small></span>
    <button class="pbtn" aria-label="Play ${esc(s.title || 'this song')}">${PLAY}</button>
  </li>`).join('');

// Album art from Spotify (falls back to the lily placeholder if it can't load)
const loadCover = (url, done) => {
  if (!trackId(url)) return;
  fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent('https://open.spotify.com/track/' + trackId(url)))
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(d => d.thumbnail_url && done(d.thumbnail_url))
    .catch(() => {});
};
CONFIG.songs.forEach((s, i) => {
  if (s.cover) return;
  loadCover(s.url, src => { const el = document.querySelector(`[data-cover="${i}"]`); if (el) el.innerHTML = `<img src="${esc(src)}" alt="">`; });
});


const player = { bgm: null, mix: null };
const state = {
  bgm: { playing: false },
  mix: { cur: 0, started: false, playing: false }
};

/* ---------- 1) Section music: plays by itself, no buttons ----------
   Each zone in CONFIG.sectionMusic starts as soon as its section scrolls
   into view and stops when you leave it.
   - With an audio file (audio/...mp3) it starts instantly, also on phones,
     at the exact volume. Tapping the envelope "unlocks" sound for the page.
   - Without one, Spotify's player is used (slower to start on phones). */
const chip = $('#bgm');
const zones = (CONFIG.sectionMusic || []).map(z => ({ ...z, el: $(z.section) })).filter(z => z.el);
let cur = null, actx = null, loadedUri = null;
const setBgmUI = () => {
  chip.classList.toggle('show', !!cur);
  chip.classList.toggle('on', state.bgm.playing);
  if (!cur) return;
  $('#bgmName').textContent = cur.title + (cur.artist ? ` — ${cur.artist}` : '');
  $('#bgmState').textContent = state.bgm.playing ? 'Now playing' : 'Our song';
};
// audio files for zones that have one
zones.forEach(z => {
  if (!z.audio) return;
  const a = new Audio();
  a.preload = 'auto'; a.loop = true; a.playsInline = true;
  a.addEventListener('error', () => { z.au = null; if (cur === z) zoneEnter(z); });   // no file -> Spotify
  a.addEventListener('playing', () => { if (cur === z) { state.bgm.playing = true; chip.classList.remove('blocked'); setBgmUI(); } });
  a.addEventListener('loadedmetadata', () => { if (!z._placed) { try { a.currentTime = z.start || 0; } catch (e) {} z._placed = true; } });
  a.src = z.audio;
  z.au = a;
});
// volume through Web Audio so it also works on iPhone (where audio.volume is fixed)
const hookGain = z => {
  if (!actx || z.gain || !z.au) return;
  try {
    const src = actx.createMediaElementSource(z.au);
    z.gain = actx.createGain(); z.gain.gain.value = 0;
    src.connect(z.gain).connect(actx.destination);
  } catch (e) {}
};
const fade = (z, to, ms) => {
  const v = to * (z.volume ?? .5);
  if (z.gain) { const g = z.gain.gain, t = actx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + ms / 1000); }
  else if (z.au) z.au.volume = v;
};
// the envelope tap unlocks sound for the whole visit (phones need one tap)
const unlock = () => {
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {}
  zones.forEach(z => {
    if (!z.au) return;
    hookGain(z);
    const p = z.au.play();
    if (p) p.then(() => { if (cur !== z) z.au.pause(); }).catch(() => {});
  });
  // warm up Spotify too, so it is ready when needed
  if (player.bgm && zones.some(z => !z.au)) { player.bgm.play(); setTimeout(() => { if (!cur || cur.au) player.bgm.pause(); }, 250); }
};
$('#env').addEventListener('click', unlock, { once: true });
document.addEventListener('touchend', () => { if (!actx) unlock(); }, { once: true, passive: true });

const bgmBlocked = () => { chip.classList.add('blocked'); $('#bgmState').textContent = 'Tap once to start the music'; };
const zoneEnter = z => {
  cur = z; setBgmUI();
  if (player.mix && state.mix.playing) player.mix.pause();
  CONFIG.songs.forEach(o => o.au && o.au.pause());
  if (z.au) {
    hookGain(z);
    if (actx && actx.state === 'suspended') actx.resume();
    if (z.gain) z.gain.gain.value = 0; else z.au.volume = 0;
    z.au.play().then(() => fade(z, 1, 900)).catch(() => bgmBlocked());
    return;
  }
  const c = player.bgm; if (!c) return;
  const uri = uriOf(z.url);
  if (loadedUri !== uri) { c.loadUri(uri); loadedUri = uri; z._seeked = false; }
  c.play();
  setTimeout(() => { if (cur === z && !state.bgm.playing) bgmBlocked(); }, 4000);
};
const zoneLeave = z => {
  if (cur !== z) return;
  cur = null; chip.classList.remove('blocked');
  if (z.au) { fade(z, 0, 600); setTimeout(() => { if (cur !== z) z.au.pause(); }, 650); }
  else if (player.bgm) player.bgm.pause();
  state.bgm.playing = false; setBgmUI();
};
// tap the music tag (when a browser blocked it) to start it
chip.addEventListener('click', () => { if (!actx) unlock(); if (cur) zoneEnter(cur); });
// starts as soon as the section takes up part of the screen (first scroll)
const zoneIO = new IntersectionObserver(es => es.forEach(e => {
  const z = zones.find(z => z.el === e.target);
  if (e.isIntersecting) { if (cur && cur !== z) zoneLeave(cur); zoneEnter(z); }
  else zoneLeave(z);
}), { rootMargin: '-35% 0px -35% 0px' });
zones.forEach(z => zoneIO.observe(z.el));
setBgmUI();

/* ---------- 2) Mixtape + song backdrops ---------- */
const firstPhoto = (CONFIG.photos.find(p => p.src) || {}).src || '';
const songBg = $('#songBg'), songImg = $('#songBgImg');
const songVid = $('#songBgVid');
const setBackdrop = i => {
  const s = CONFIG.songs[i];
  $('#music').style.setProperty('--song', s.color || '#5b4a6e');
  songImg.classList.remove('show');
  songVid.classList.remove('show');
  songVid.pause();
  const photo = s.photo || firstPhoto;
  const showPhoto = () => {
    if (!photo) return;
    const im = new Image();
    im.onload = () => { songImg.src = photo; void songImg.offsetWidth; songImg.classList.add('show'); };
    im.src = photo;
  };
  if (s.video) {
    // background video for this song; falls back to the photo if the file isn't there
    songVid.onerror = showPhoto;
    songVid.oncanplay = () => songVid.classList.add('show');
    if (songVid.getAttribute('src') !== s.video) songVid.src = s.video;
    songVid.play().catch(() => {});
  } else showPhoto();
  songBg.classList.add('show');
  $('#music').classList.add('tinted');
};
const setMixUI = () => {
  const m = state.mix;
  document.querySelectorAll('.tr').forEach(t => {
    const i = +t.dataset.i, sel = i === m.cur && m.started;
    t.classList.toggle('sel', sel);
    t.classList.toggle('on', sel && m.playing);
    const b = t.querySelector('.pbtn');
    b.innerHTML = sel && m.playing ? PAUSE : PLAY;
    b.setAttribute('aria-label', `${sel && m.playing ? 'Pause' : 'Play'} ${CONFIG.songs[i].title}`);
  });
  $('#cassette').classList.toggle('playing', m.playing);
  const s = CONFIG.songs[m.cur];
  if (m.started) $('#now').innerHTML = `${m.playing ? 'Now playing' : 'Paused'}: <b>${esc(s.title)} — ${esc(s.artist)}</b>`;
};
// songs with an audio file play from the file (instant, no Spotify pop-ups)
CONFIG.songs.forEach(s => {
  if (!s.audio) return;
  const a = new Audio(); a.preload = 'metadata'; a.playsInline = true;
  a.addEventListener('error', () => { if (s.au === a) s.au = null; });
  a.addEventListener('play', () => { state.mix.playing = true; state.mix.started = true; setMixUI(); });
  a.addEventListener('pause', () => { if (s.au === a && CONFIG.songs[state.mix.cur] === s) { state.mix.playing = false; setMixUI(); } });
  a.addEventListener('ended', () => { state.mix.playing = false; setMixUI(); });
  a.src = s.audio; s.au = a;
});
const stopZoneMusic = () => { zones.forEach(z => z.au && z.au.pause()); if (player.bgm) player.bgm.pause(); };
const playTrack = i => {
  const m = state.mix, s = CONFIG.songs[i];
  setBackdrop(i);
  stopZoneMusic();
  CONFIG.songs.forEach((o, j) => { if (j !== i && o.au) o.au.pause(); });
  if (s.au) {
    if (player.mix && state.mix.playing && CONFIG.songs[m.cur] !== s) player.mix.pause();
    m.cur = i; m.started = true;
    if (s.au.paused) s.au.play().catch(() => {}); else s.au.pause();
    setMixUI();
    return;
  }
  const c = player.mix;
  if (!c) { m.cur = i; $('#now').textContent = 'The player is still loading. Try again in a moment.'; return; }
  if (i === m.cur && m.started) { c.togglePlay(); return; }
  if (i !== m.cur) c.loadUri(uriOf(s.url));
  m.cur = i; m.started = true;
  c.play();
  setMixUI();
};
document.querySelectorAll('.tr').forEach(t => t.addEventListener('click', () => playTrack(+t.dataset.i)));

/* ---------- Spotify players ---------- */
window.onSpotifyIframeApiReady = API => {
  const first = zones.find(z => z.url);
  if (first) API.createController($('#bgmEmbed'), { uri: uriOf(first.url), width: '100%', height: 80 }, c => {
    player.bgm = c; loadedUri = uriOf(first.url);
    c.addListener('playback_update', ({ data }) => {
      const z = cur;
      if (z && z.au) return;
      state.bgm.playing = !data.isPaused;
      if (state.bgm.playing) {
        chip.classList.remove('blocked');
        if (!z) { c.pause(); return; }
        if (z.start && !z._seeked) { z._seeked = true; c.seek(z.start); }
      }
      setBgmUI();
    });
    if (cur && !cur.au) zoneEnter(cur);
  });
  API.createController($('#mixEmbed'), { uri: uriOf(CONFIG.songs[0].url), width: '100%', height: 152 }, c => {
    player.mix = c;
    c.addListener('playback_update', ({ data }) => {
      state.mix.playing = !data.isPaused;
      if (state.mix.playing) { state.mix.started = true; stopZoneMusic(); }
      setMixUI();
    });
  });
};

/* ---------- Ending petals ---------- */
$('#endPetals').innerHTML = Array.from({length: 9}, (_, i) =>
  `<span class="ep" style="--x:${6 + i*11}%;--y:${15 + (i*29)%70}%;--w:${18 + (i%3)*8}px;--d:${7 + i%4}s;--dl:-${i}s;--r:${i*40}deg;--dx:${i%2?30:-30}px">${svgUse(i%2?'petal-w':'petal','0 0 84 104')}</span>`).join('');

/* ---------- Scroll animations ----------
   Scrolling down: things pop / slide in.
   Scrolling back up: they gently fade, ready to pop in again. */
const pols = [...document.querySelectorAll('#gallery .pol')];
// each photo flies in from the side of the screen it sits on
const setSides = () => {
  const mid = innerWidth / 2, dist = Math.min(180, innerWidth * .28);
  pols.forEach((el, i) => {
    const r = el.closest('.slot').getBoundingClientRect();
    const left = r.left + r.width / 2 < mid - 20, right = r.left + r.width / 2 > mid + 20;
    const dir = left ? -1 : right ? 1 : (i % 2 ? 1 : -1);
    el.style.setProperty('--fx', dir * dist + 'px');
    el.style.setProperty('--fr', dir * 16 + 'deg');
  });
};
setSides();
addEventListener('resize', setSides);
// small stagger for photos that enter together
let lastIn = 0, chain = 0;
const animIO = new IntersectionObserver(es => es.forEach(e => {
  const el = e.target;
  if (e.isIntersecting) {
    if (el.classList.contains('in')) return;
    if (el.classList.contains('pol')) {
      const now = performance.now();
      chain = now - lastIn < 120 ? chain + 1 : 0; lastIn = now;
      el.style.setProperty('--d', Math.min(chain, 3) * .14 + 's');
    }
    clearTimeout(el._t);
    el.classList.remove('fade', 'snap');
    el.classList.add('in');
  } else if (e.boundingClientRect.top > 0 && el.classList.contains('in')) {
    // left through the bottom edge = the visitor scrolled back up
    el.classList.remove('in');
    el.classList.add('fade');
    clearTimeout(el._t);
    el._t = setTimeout(() => {
      if (el.classList.contains('in')) return;
      el.classList.add('snap'); el.classList.remove('fade');
      void el.offsetWidth; el.classList.remove('snap');
    }, 650);
  }
}), { threshold: .12, rootMargin: '0px 0px -4% 0px' });
const animEls = [...pols, ...document.querySelectorAll('[data-reveal]')];
if (RM) animEls.forEach(el => el.classList.add('in'));
else animEls.forEach(el => animIO.observe(el));

/* ---------- Parallax ---------- */
const pxEls = [...document.querySelectorAll('[data-speed]')];
let ticking = false;
const parallax = () => {
  ticking = false;
  const vh = innerHeight;
  for (const el of pxEls) {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < -300 || r.top > vh + 300) continue;
    const c = (r.top + r.height / 2 - vh / 2) / vh;
    el.style.transform = `translate3d(0,${(-c * +el.dataset.speed * 160).toFixed(1)}px,0) rotate(${(c * (+el.dataset.tilt || 0)).toFixed(2)}deg)`;
  }
};
if (!RM) {
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
  addEventListener('resize', parallax);
  parallax();
}

/* ---------- Drifting petals ---------- */
const startPetals = () => {
  if (RM) return;
  const n = innerWidth < 600 ? 7 : 12;
  $('#petals').innerHTML = Array.from({length: n}, (_, i) =>
    `<span class="pf" style="--x:${rnd(-5, 95).toFixed(1)}%;--d:${rnd(14, 24).toFixed(1)}s;--dl:-${rnd(0, 20).toFixed(1)}s;--dx:${rnd(10, 40).toFixed(0)}vw;--rt:${rnd(200, 600).toFixed(0)}deg;--w:${rnd(14, 24).toFixed(0)}px">${svgUse(i%3 ? 'petal' : 'petal-w','0 0 84 104')}</span>`).join('');
};

/* ---------- Opening letter + lily bloom ---------- */
const intro = $('#intro'), env = $('#env'), bloomEl = $('#bloom'), hero = $('#hero');
let opening = false;
const reveal = () => {
  intro.classList.add('gone');
  document.body.classList.remove('locked');
  hero.classList.add('shown');
  startPetals();
  parallax();
};
const bloom = () => {
  const W = innerWidth, H = innerHeight, r = env.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const cell = Math.sqrt(W * H / 40), step = cell * .62;
  const items = [];
  for (let layer = 0; layer < 2; layer++)
    for (let y = -step / 2 + layer * step / 2; y < H + step; y += step)
      for (let x = -step / 2 + layer * step / 2; x < W + step; x += step) {
        const px = x + rnd(-step * .3, step * .3), py = y + rnd(-step * .3, step * .3);
        const leaf = layer === 0 && Math.random() < .22;
        const id = leaf ? 'leaf' : (Math.random() < .2 ? 'bud' : lilyIds[Math.floor(Math.random() * 3)]);
        items.push({ px, py, id, leaf, layer, d: Math.hypot(px - cx, py - cy), size: cell * rnd(1.45, 2.05) * (leaf ? .75 : 1) * (id === 'bud' ? .8 : 1) });
      }
  const maxD = Math.max(...items.map(i => i.d)) || 1;
  items.sort((a, b) => a.layer - b.layer || b.d - a.d);
  bloomEl.innerHTML = items.map(it => `<svg viewBox="${it.leaf ? '0 0 120 125' : '0 0 200 200'}" style="width:${it.size}px;height:${it.size}px;left:${it.px - it.size/2}px;top:${it.py - it.size/2}px"><use href="#${it.id}"/></svg>`).join('');
  const els = bloomEl.children;
  let last = 0;
  items.forEach((it, k) => {
    const rot = rnd(-180, 180), delay = (it.d / maxD) * 1250 + it.layer * 160 + rnd(0, 120);
    last = Math.max(last, delay);
    els[k].animate([
      { transform: `translate(${cx - it.px}px,${cy - it.py}px) scale(.08) rotate(${rot - 70}deg)`, opacity: 0 },
      { opacity: 1, offset: .25 },
      { transform: `translate(0,0) scale(1) rotate(${rot}deg)`, opacity: 1 }
    ], { duration: 1150, delay, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'both' });
  });
  return last + 1150;
};
const open = () => {
  if (opening) return; opening = true;
  if (RM) { reveal(); return; }
  intro.classList.add('open');
  setTimeout(() => {
    const total = bloom();
    $('#envWrap').animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.7)' }], { duration: 700, delay: 350, fill: 'forwards' });
    setTimeout(() => {
      hero.classList.add('shown');
      intro.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.08)' }], { duration: 1300, easing: 'ease-in-out', fill: 'forwards' })
        .onfinish = () => { reveal(); bloomEl.innerHTML = ''; };
    }, total + 250);
  }, 950);
};
env.addEventListener('click', open);

const replay = () => {
  window.scrollTo({ top: 0, behavior: 'instant' });
  hero.classList.remove('shown');
  intro.getAnimations().forEach(a => a.cancel());
  $('#envWrap').getAnimations().forEach(a => a.cancel());
  bloomEl.innerHTML = '';
  intro.classList.remove('gone', 'open');
  document.body.classList.add('locked');
  opening = false;
  env.focus();
};
$('#replay').addEventListener('click', replay);
$('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
})();
