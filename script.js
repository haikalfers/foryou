// ══════════════════════════════════════════════════════
//
//  KONFIGURASI — edit bagian ini sesuai file kamu
//
// ══════════════════════════════════════════════════════

const CONFIG = {
  video:  'video.mp4',
  audio1: 'pesan1.mp3',
  audio2: 'pesan2.mp3',
};

// ══════════════════════════════════════════════════════
//  ANIMATED SKY CANVAS — golden sunrise gradient
// ══════════════════════════════════════════════════════

const canvas = document.getElementById('skyCanvas');
const ctx    = canvas.getContext('2d');

let stars = [];
let sunRise = 0; // 0..1, animates slowly upward

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Generate stars — seluruh layar
for (let i = 0; i < 220; i++) {
  const zone = Math.random();
  // 60% bintang di bagian atas (langit), 40% tersebar ke bawah
  const yPos = zone < 0.6
    ? Math.random() * 0.55                    // atas — langit
    : 0.55 + Math.random() * 0.45;            // bawah — tetap ada bintang
  stars.push({
    x:    Math.random(),
    y:    yPos,
    r:    0.2 + Math.random() * 1.4,
    a:    0.3 + Math.random() * 0.7,
    twinkleSpeed: 0.3 + Math.random() * 2,
    twinklePhase: Math.random() * Math.PI * 2,
  });
}

let t = 0;
function drawSky() {
  const W = canvas.width;
  const H = canvas.height;
  t += 0.004;

  // sunrise progress (0→1 over ~15s then holds at 0.82)
  sunRise = Math.min(0.82, sunRise + 0.00035);

  // Sky gradient: deep purple-black → midnight purple → dark orange → golden → peach
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  const s = sunRise;

  // top stays dark
  sky.addColorStop(0,                       `rgba(${lerp(8,22,s)},${lerp(2,8,s)},${lerp(18,32,s)},1)`);
  sky.addColorStop(0.25,                    `rgba(${lerp(18,58,s)},${lerp(5,20,s)},${lerp(30,55,s)},1)`);
  sky.addColorStop(0.5,                     `rgba(${lerp(40,140,s)},${lerp(10,50,s)},${lerp(25,30,s)},1)`);
  sky.addColorStop(0.72,                    `rgba(${lerp(80,220,s)},${lerp(20,110,s)},${lerp(10,25,s)},1)`);
  sky.addColorStop(0.86,                    `rgba(${lerp(100,240,s)},${lerp(40,170,s)},${lerp(8,40,s)},1)`);
  sky.addColorStop(0.94,                    `rgba(${lerp(80,250,s)},${lerp(30,210,s)},${lerp(6,100,s)},1)`);
  sky.addColorStop(1,                       `rgba(${lerp(60,255,s)},${lerp(20,240,s)},${lerp(8,180,s)},1)`);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Sun — rises from below mountain to above
  const sunX = W * 0.5;
  const sunY = H * (1.05 - s * 0.72); // starts hidden below, rises up
  const sunR = 28 + s * 18;

  // Sun corona glow (multiple layers)
  const glowLayers = [
    { r: sunR * 6,  a: 0.06 * s },
    { r: sunR * 4,  a: 0.1  * s },
    { r: sunR * 2.5,a: 0.18 * s },
    { r: sunR * 1.4,a: 0.35 * s },
  ];
  glowLayers.forEach(g => {
    const grd = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, g.r);
    grd.addColorStop(0,   `rgba(255, 220, 100, ${g.a})`);
    grd.addColorStop(0.4, `rgba(240, 130, 30,  ${g.a * 0.5})`);
    grd.addColorStop(1,   'rgba(180, 50, 10, 0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);
  });

  // Sun disc
  if (sunY < H * 0.88) {
    const discGrd = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR);
    discGrd.addColorStop(0,   `rgba(255, 255, 220, ${0.98 * s})`);
    discGrd.addColorStop(0.5, `rgba(255, 230, 120, ${0.92 * s})`);
    discGrd.addColorStop(1,   `rgba(255, 180,  40, ${0.7  * s})`);
    ctx.fillStyle = discGrd;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stars — seluruh layar, memudar seiring sunrise
  const starAlpha = Math.max(0, 1 - s * 1.6);
  stars.forEach(st => {
    const twinkle = 0.4 + 0.6 * Math.sin(t * st.twinkleSpeed + st.twinklePhase);
    // Bintang di bawah 70% layar semakin redup (efek cahaya horizon)
    const horizonFade = st.y > 0.7 ? Math.max(0, 1 - (st.y - 0.7) / 0.35) : 1;
    ctx.globalAlpha = st.a * twinkle * starAlpha * horizonFade;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Atmospheric haze band near horizon
  const haze = ctx.createLinearGradient(0, H * 0.7, 0, H);
  haze.addColorStop(0,   'rgba(0,0,0,0)');
  haze.addColorStop(0.5, `rgba(${lerp(40,180,s)},${lerp(10,80,s)},${lerp(5,20,s)}, ${0.08*s})`);
  haze.addColorStop(1,   `rgba(${lerp(20,80,s)},${lerp(5,30,s)},${lerp(2,8,s)}, ${0.3*s})`);
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, W, H);

  requestAnimationFrame(drawSky);
}

function lerp(a, b, t) { return Math.round(a + (b - a) * Math.min(1, t)); }

drawSky();

// ══════════════════════════════════════════════════════
//  GOLDEN PARTICLES (volcanic ash / floating embers)
// ══════════════════════════════════════════════════════

const particlesBg = document.getElementById('particlesBg');
const riseAnims   = ['rise-a', 'rise-b', 'rise-c'];

const particleColors = [
  { bg: '#ffd580', opacity: 0.85 },
  { bg: '#f5c030', opacity: 0.78 },
  { bg: '#f0a840', opacity: 0.7  },
  { bg: '#e88830', opacity: 0.65 },
  { bg: '#ffffff', opacity: 0.6  },
  { bg: '#ffeebb', opacity: 0.72 },
];

for (let i = 0; i < 30; i++) {
  const p      = document.createElement('div');
  p.className  = 'particle';
  const col    = particleColors[Math.floor(Math.random() * particleColors.length)];
  const size   = 2 + Math.random() * 4;
  const anim   = riseAnims[Math.floor(Math.random() * riseAnims.length)];
  const dur    = 12 + Math.random() * 16;
  const delay  = Math.random() * 24;
  const left   = 30 + Math.random() * 40; // cluster near center (mountain)

  p.style.cssText = `
    left: ${left}%;
    bottom: ${15 + Math.random() * 30}%;
    top: auto;
    width: ${size}px;
    height: ${size}px;
    background: ${col.bg};
    opacity: ${col.opacity};
    animation: ${anim} ${dur}s ${delay}s ease-in infinite;
  `;
  particlesBg.appendChild(p);
}

// ══════════════════════════════════════════════════════
//  SET VIDEO & DOWNLOAD LINK
// ══════════════════════════════════════════════════════

const mainVideo   = document.getElementById('mainVideo');
const btnDownload = document.getElementById('btnDownload');

mainVideo.querySelector('source').src = CONFIG.video;
mainVideo.load();
btnDownload.href = CONFIG.video;

// ══════════════════════════════════════════════════════
//  INTRO → MAIN
// ══════════════════════════════════════════════════════

function enterMain() {
  const raw  = document.getElementById('recipientName').value.trim();
  const name = raw || 'Kamu';
  document.getElementById('nameDisplay').textContent = name;
  document.getElementById('introScreen').style.display = 'none';
  document.getElementById('mainContent').classList.add('visible');
}

document.getElementById('recipientName').addEventListener('keydown', e => {
  if (e.key === 'Enter') enterMain();
});
document.getElementById('btnEnter').addEventListener('click', enterMain);

// ══════════════════════════════════════════════════════
//  LOAD AUDIO
// ══════════════════════════════════════════════════════

const audioEl1 = document.getElementById('audioEl1');
const audioEl2 = document.getElementById('audioEl2');

audioEl1.src = CONFIG.audio1;
audioEl2.src = CONFIG.audio2;

const audios = { 1: audioEl1, 2: audioEl2 };

audioEl1.addEventListener('loadedmetadata', () => {
  document.getElementById('dur1').textContent = fmt(audioEl1.duration);
});
audioEl2.addEventListener('loadedmetadata', () => {
  document.getElementById('dur2').textContent = fmt(audioEl2.duration);
});

audioEl1.addEventListener('timeupdate', () => updateProgress(1));
audioEl2.addEventListener('timeupdate', () => updateProgress(2));

audioEl1.addEventListener('ended', () => onEnded(1));
audioEl2.addEventListener('ended', () => onEnded(2));

// ══════════════════════════════════════════════════════
//  PLAYER LOGIC
// ══════════════════════════════════════════════════════

let activeTrack = null;
let seeking     = null;

function fmt(s) {
  if (isNaN(s) || !isFinite(s)) return '0:00';
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
}

function updateProgress(n) {
  const audio = audios[n];
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  document.getElementById('fill'  + n).style.width = pct + '%';
  document.getElementById('thumb' + n).style.left  = pct + '%';
  document.getElementById('cur'   + n).textContent = fmt(audio.currentTime);
}

function onEnded(n) {
  setIcon(n, false);
  document.getElementById('card' + n).classList.remove('playing');
  document.getElementById('fill'  + n).style.width = '0%';
  document.getElementById('thumb' + n).style.left  = '0%';
  document.getElementById('cur'   + n).textContent = '0:00';
  activeTrack = null;
}

function setIcon(n, playing) {
  document.getElementById('icon' + n).innerHTML = playing
    ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>'
    : '<path d="M8 5v14l11-7z"/>';
}

function togglePlay(n) {
  const audio = audios[n];
  const other = n === 1 ? 2 : 1;

  if (activeTrack === other) {
    audios[other].pause();
    setIcon(other, false);
    document.getElementById('card' + other).classList.remove('playing');
  }

  if (activeTrack === n && !audio.paused) {
    audio.pause();
    setIcon(n, false);
    document.getElementById('card' + n).classList.remove('playing');
    activeTrack = null;
  } else {
    audio.play();
    setIcon(n, true);
    document.getElementById('card' + n).classList.add('playing');
    activeTrack = n;
  }
}

// ══════════════════════════════════════════════════════
//  SEEK — MOUSE
// ══════════════════════════════════════════════════════

function seekStart(e, n) {
  e.preventDefault();
  seeking = n;
  doSeek(e, n);
}

function doSeek(e, n) {
  const bar  = document.getElementById('bar' + n);
  const rect = bar.getBoundingClientRect();
  const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  if (audios[n].duration) audios[n].currentTime = pct * audios[n].duration;
}

document.addEventListener('mousemove', e => { if (seeking !== null) doSeek(e, seeking); });
document.addEventListener('mouseup',   () => { seeking = null; });

// ══════════════════════════════════════════════════════
//  SEEK — TOUCH
// ══════════════════════════════════════════════════════

function seekTouchStart(e, n) {
  seeking = n;
  doSeekTouch(e, n);
}

function doSeekTouch(e, n) {
  const bar  = document.getElementById('bar' + n);
  const rect = bar.getBoundingClientRect();
  const touch = e.touches[0];
  const pct   = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
  if (audios[n].duration) audios[n].currentTime = pct * audios[n].duration;
}

document.addEventListener('touchmove', e => { if (seeking !== null) doSeekTouch(e, seeking); }, { passive: true });
document.addEventListener('touchend',  () => { seeking = null; });

// ══════════════════════════════════════════════════════
//  KEYBOARD SHORTCUTS
// ══════════════════════════════════════════════════════

document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (activeTrack !== null) togglePlay(activeTrack);
    else togglePlay(1);
  }
});

// ══════════════════════════════════════════════════════
//  DOWNLOAD TRACK
// ══════════════════════════════════════════════════════

function downloadTrack(n, trackName) {
  const audioSrc = n === 1 ? CONFIG.audio1 : CONFIG.audio2;
  const fileName = `${trackName}.mp3`;
  
  const link = document.createElement('a');
  link.href = audioSrc;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ══════════════════════════════════════════════════════
//  BIRTHDAY PAGE
// ══════════════════════════════════════════════════════

const birthdayPage   = document.getElementById('birthdayPage');
const confettiCanvas = document.getElementById('confettiCanvas');
const cc             = confettiCanvas.getContext('2d');

let confettiPieces = [];
let confettiActive = false;
let confettiAnim   = null;

// Confetti colors — warm gold, orange, white, pink
const confettiColors = [
  '#ffd580','#f5c030','#ff8c40','#ffffff',
  '#ffb830','#f08030','#ffe4a0','#ff6040',
  '#fadadd','#f4c0d0',
];

function resizeConfetti() {
  confettiCanvas.width  = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfetti);
resizeConfetti();

function spawnConfetti() {
  confettiPieces = [];
  for (let i = 0; i < 160; i++) {
    confettiPieces.push({
      x:      Math.random() * confettiCanvas.width,
      y:      -20 - Math.random() * confettiCanvas.height * 0.5,
      w:      5 + Math.random() * 8,
      h:      8 + Math.random() * 12,
      color:  confettiColors[Math.floor(Math.random() * confettiColors.length)],
      angle:  Math.random() * Math.PI * 2,
      spin:   (Math.random() - 0.5) * 0.2,
      vx:     (Math.random() - 0.5) * 2.5,
      vy:     2 + Math.random() * 4,
      opacity: 0.7 + Math.random() * 0.3,
      shape:  Math.random() < 0.4 ? 'circle' : 'rect',
    });
  }
}

function animateConfetti() {
  if (!confettiActive) {
    cc.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    return;
  }
  cc.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  let allGone = true;
  confettiPieces.forEach(p => {
    p.x     += p.vx;
    p.y     += p.vy;
    p.angle += p.spin;
    p.vy    += 0.04; // gravity

    if (p.y < confettiCanvas.height + 30) allGone = false;

    cc.save();
    cc.globalAlpha = p.opacity;
    cc.translate(p.x, p.y);
    cc.rotate(p.angle);
    cc.fillStyle = p.color;

    if (p.shape === 'circle') {
      cc.beginPath();
      cc.arc(0, 0, p.w / 2, 0, Math.PI * 2);
      cc.fill();
    } else {
      cc.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    cc.restore();
  });

  // Respawn wave every 3s
  confettiAnim = requestAnimationFrame(animateConfetti);
}

// Continuous respawn
let respawnTimer = null;
function startConfettiLoop() {
  spawnConfetti();
  animateConfetti();
  respawnTimer = setInterval(() => {
    if (confettiActive) {
      spawnConfetti();
    }
  }, 3200);
}

function stopConfetti() {
  confettiActive = false;
  clearInterval(respawnTimer);
  if (confettiAnim) cancelAnimationFrame(confettiAnim);
  cc.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
}

// ── OPEN ──
function openBirthday() {
  // Animate envelope opening
  const btn = document.getElementById('envelopeBtn');
  btn.classList.add('opening');

  // Set name from main display
  const rawName = document.getElementById('nameDisplay').textContent;
  document.getElementById('bdayName').textContent = rawName || '—';

  // Show page after brief envelope animation
  setTimeout(() => {
    birthdayPage.classList.add('active');
    confettiActive = true;
    startConfettiLoop();
    // Lock scroll on main
    document.body.style.overflow = 'hidden';
  }, 400);
}

// ── CLOSE ──
function closeBirthday() {
  birthdayPage.classList.remove('active');
  stopConfetti();
  document.body.style.overflow = '';
  // Reset envelope
  const btn = document.getElementById('envelopeBtn');
  btn.classList.remove('opening');
}

// Close on backdrop click
birthdayPage.addEventListener('click', function(e) {
  if (e.target === birthdayPage) closeBirthday();
});