// Envelope opening, countdown, and section reveal effects.
const opening = document.getElementById('opening');
const invitation = document.getElementById('invitation');
const openButton = document.getElementById('openInvitation');
const particleField = document.querySelector('.particle-field');
const songPlayer = document.getElementById('songPlayer');
const soundButton = document.getElementById('soundButton');
let songPlayRequested = false;
let songIsPlaying = false;

// TikTok's official player accepts play commands through postMessage.
function playTikTokSong() {
  if (!songPlayRequested || !songPlayer.contentWindow) return;
  songPlayer.contentWindow.postMessage({
    type: 'play',
    value: '',
    'x-tiktok-player': true
  }, '*');
}
window.addEventListener('message', (event) => {
  if (event.origin !== 'https://www.tiktok.com') return;
  let message = event.data;
  try { if (typeof message === 'string') message = JSON.parse(message); } catch { return; }
  if (message?.['x-tiktok-player'] && message.type === 'onPlayerReady') playTikTokSong();
  if (message?.['x-tiktok-player'] && message.type === 'onStateChange') {
    songIsPlaying = message.value === 1;
    soundButton.innerHTML = songIsPlaying ? '♫ <span>Sound on</span>' : '♫ <span>Sound</span>';
    soundButton.setAttribute('aria-label', songIsPlaying ? 'Pause wedding music' : 'Play wedding music');
  }
});
soundButton.addEventListener('click', () => {
  songPlayRequested = true;
  songPlayer.contentWindow?.postMessage({ type: songIsPlaying ? 'pause' : 'play', value: '', 'x-tiktok-player': true }, '*');
});

// Add a handful of light petals and gold flecks to the opening scene.
function createParticles() {
  const symbols = ['✦', '✧', '·', '✿'];
  for (let i = 0; i < 30; i += 1) {
    const particle = document.createElement('span');
    const isPetal = i % 6 === 0;
    particle.className = `particle${isPetal ? ' petal' : ''}`;
    particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.fontSize = `${isPetal ? 11 + Math.random() * 8 : 5 + Math.random() * 8}px`;
    particle.style.animationDuration = `${13 + Math.random() * 15}s`;
    particle.style.animationDelay = `${-Math.random() * 26}s`;
    particle.style.setProperty('--drift', `${-75 + Math.random() * 150}px`);
    particle.style.setProperty('--spin', `${-220 + Math.random() * 440}deg`);
    particleField.appendChild(particle);
  }
}
createParticles();

// Animate the envelope, then reveal and enable the invitation page.
openButton.addEventListener('click', () => {
  if (opening.classList.contains('is-opening')) return;
  // Use the envelope click as the play gesture; keep the TikTok video hidden.
  songPlayRequested = true;
  soundButton.hidden = false;
  playTikTokSong();
  opening.classList.add('is-opening');
  window.setTimeout(() => {
    opening.classList.add('is-closing');
    invitation.classList.add('is-visible');
    invitation.setAttribute('aria-hidden', 'false');
    document.body.classList.add('invitation-open');
    window.setTimeout(() => opening.remove(), 1100);
  }, 1350);
});

// Count down to local midnight at the start of March 19, 2027.
const weddingStart = new Date(2027, 2, 19, 0, 0, 0).getTime();
const countdownParts = {
  days: document.getElementById('days'),
  hours: document.getElementById('hours'),
  minutes: document.getElementById('minutes'),
  seconds: document.getElementById('seconds')
};
function updateCountdown() {
  const remaining = Math.max(0, weddingStart - Date.now());
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  countdownParts.days.textContent = String(days).padStart(3, '0');
  countdownParts.hours.textContent = String(hours).padStart(2, '0');
  countdownParts.minutes.textContent = String(minutes).padStart(2, '0');
  countdownParts.seconds.textContent = String(seconds).padStart(2, '0');
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

// Reveal page sections as they enter the viewport; reduced-motion users see them immediately.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-in-view'));
}

