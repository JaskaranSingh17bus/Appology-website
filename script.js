/**
 * Interactive Pastel Apology Experience
 * Engineered with pure JavaScript, Canvas particle engines, and Web Audio API synthesis.
 */

// ==========================================
// 1. STATE & LOCALIZATION MANAGEMENT
// ==========================================
const AppState = {
  recipientName: "Geetika My Dearest Friend",
  senderName: "Your Remorseful Friend",
  customMessage: "I know words can't undo the silence, but my apology comes straight from the heart. You've always brought so much light, and I was foolish to let anything get in the way of that.",
  soundEnabled: true,
  itemsRepaired: new Set(),
  dodgeCount: 0,
};

// Load URL parameters if present (?to=Sarah&from=Alex)
function loadFromUrlOrStorage() {
  const params = new URLSearchParams(window.location.search);
  const to = params.get('to');
  const from = params.get('from');
  const msg = params.get('msg');

  if (to) AppState.recipientName = decodeURIComponent(to);
  else if (localStorage.getItem('apology_to')) AppState.recipientName = localStorage.getItem('apology_to');

  if (from) AppState.senderName = decodeURIComponent(from);
  else if (localStorage.getItem('apology_from')) AppState.senderName = localStorage.getItem('apology_from');

  if (msg) AppState.customMessage = decodeURIComponent(msg);
  else if (localStorage.getItem('apology_msg')) AppState.customMessage = localStorage.getItem('apology_msg');

  updateDomText();
}

function updateDomText() {
  document.querySelectorAll('.recipient-name-target').forEach(el => {
    el.textContent = AppState.recipientName;
  });
  document.querySelectorAll('.sender-name-target').forEach(el => {
    el.textContent = AppState.senderName;
  });
  const customMsgEl = document.getElementById('custom-letter-text');
  if (customMsgEl) customMsgEl.textContent = AppState.customMessage;

  // Set modal input defaults
  const inputTo = document.getElementById('input-recipient');
  const inputFrom = document.getElementById('input-sender');
  const inputMsg = document.getElementById('input-message');
  if (inputTo) inputTo.value = AppState.recipientName;
  if (inputFrom) inputFrom.value = AppState.senderName;
  if (inputMsg) inputMsg.value = AppState.customMessage;
}

// ==========================================
// 2. SYNTHESIZED WEB AUDIO SOUND SYSTEM
// ==========================================
// Generates warm, cute retro & chime sound effects with zero external audio assets
class SoundSynth {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playPop() {
    if (!AppState.soundEnabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    
    // Quick upward blip
    const now = this.ctx.currentTime;
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  playChime() {
    if (!AppState.soundEnabled) return;
    this.init();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      
      const now = this.ctx.currentTime + (idx * 0.07);
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.5);
    });
  }

  playFanfare() {
    if (!AppState.soundEnabled) return;
    this.init();
    // Sweet pastel celebratory melody: C5, D5, E5, G5, A5, C6
    const chord = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
    chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';

      const now = this.ctx.currentTime + (idx * 0.09);
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.9);
    });
  }

  playGentleTone() {
    if (!AppState.soundEnabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';

    const now = this.ctx.currentTime;
    osc.frequency.setValueAtTime(440, now); // A4
    osc.frequency.exponentialRampToValueAtTime(349.23, now + 0.4); // F4 gentle cadence

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.4);
  }
}

const sounds = new SoundSynth();

// ==========================================
// 3. CANVAS PARTICLE & CONFETTI ENGINE
// ==========================================
class ParticleEngine {
  constructor() {
    this.canvas = document.getElementById('sparkle-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.resize();

    window.addEventListener('resize', () => this.resize());
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }

  addSparkle(x, y) {
    const colors = ['#FFCCD8', '#FFD8BE', '#FFB7C5', '#FFA270', '#FFF'];
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 15,
        y: y + (Math.random() - 0.5) * 15,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2 - 1,
        size: Math.random() * 4 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life: 0.02 + Math.random() * 0.02,
        type: 'sparkle'
      });
    }
  }

  burstConfetti(originX, originY, count = 75) {
    const colors = ['#FF4D6D', '#FFA270', '#FFCCD8', '#FFD8BE', '#FFF', '#F37A48'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 9 + 4;
      this.particles.push({
        x: originX || this.width / 2,
        y: originY || this.height / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        gravity: 0.18,
        friction: 0.96,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        alpha: 1,
        life: 0.008 + Math.random() * 0.008,
        type: Math.random() > 0.4 ? 'heart' : 'confetti'
      });
    }
  }

  drawHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 10, size / 10);
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-5, -5, -10, 2, 0, 10);
    ctx.bezierCurveTo(10, 2, 5, -5, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.life;

      if (p.gravity) {
        p.vy += p.gravity;
        p.vx *= p.friction;
        p.vy *= p.friction;
        p.rotation += p.rotSpeed;
      }

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      if (p.type === 'heart') {
        this.drawHeart(this.ctx, p.x, p.y, p.size, p.color, p.alpha);
      } else if (p.type === 'sparkle') {
        this.ctx.save();
        this.ctx.globalAlpha = p.alpha;
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      } else {
        // Confetti strip
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate((p.rotation * Math.PI) / 180);
        this.ctx.globalAlpha = p.alpha;
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        this.ctx.restore();
      }
    }

    requestAnimationFrame(this.animate);
  }
}

let particles;

// Floating cursor hearts
function spawnFloatingHeart(e) {
  const heart = document.createElement('div');
  heart.className = 'floating-heart';
  const emojis = ['🌸', '✨', '💕', '🌷', '🍑', '💌'];
  heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
  heart.style.left = `${e.clientX}px`;
  heart.style.top = `${e.clientY}px`;
  document.body.appendChild(heart);

  if (particles) {
    particles.addSparkle(e.clientX, e.clientY);
  }

  setTimeout(() => {
    heart.remove();
  }, 1200);
}

// ==========================================
// 4. INTERACTIVE COMPONENTS SETUP
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  particles = new ParticleEngine();
  loadFromUrlOrStorage();

  // Mouse move sparkle trail
  let throttleSparkle = false;
  window.addEventListener('pointermove', (e) => {
    if (!throttleSparkle && particles) {
      throttleSparkle = true;
      particles.addSparkle(e.clientX, e.clientY);
      setTimeout(() => throttleSparkle = false, 70);
    }
  });

  // Sound toggle button
  const soundBtn = document.getElementById('sound-toggle-btn');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      AppState.soundEnabled = !AppState.soundEnabled;
      soundBtn.textContent = AppState.soundEnabled ? '🔊 Sound: On' : '🔇 Sound: Muted';
      if (AppState.soundEnabled) sounds.playPop();
    });
  }

  // Envelope Open Interaction
  const envelope = document.getElementById('interactive-envelope');
  const letterSection = document.getElementById('letter-section');
  if (envelope) {
    envelope.addEventListener('click', (e) => {
      sounds.playChime();
      envelope.classList.add('open');

      const rect = envelope.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      particles.burstConfetti(centerX, centerY, 60);

      setTimeout(() => {
        letterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 700);
    });
  }

  // Mascot Bear interaction
  const mascot = document.getElementById('mascot-bear');
  const mascotBubble = document.getElementById('mascot-speech');
  const bearSayings = [
    "I'm so sorry! I really missed you! 🥺",
    "You're the sweetest friend, please forgive me 🌸",
    "Unlimited Boba drinks on my tab! 🧋",
    "I'll never ghost again, pinky swear! 🤙",
    "Look at this puppy dog face... can we be friends again? 🐾",
    "Sending the biggest virtual bear hug right now! 🫂"
  ];
  let sayingIdx = 0;

  if (mascot) {
    mascot.addEventListener('click', (e) => {
      sounds.playPop();
      spawnFloatingHeart(e);
      sayingIdx = (sayingIdx + 1) % bearSayings.length;
      if (mascotBubble) {
        mascotBubble.textContent = bearSayings[sayingIdx];
        mascotBubble.style.animation = 'none';
        mascotBubble.offsetHeight; // trigger reflow
        mascotBubble.style.animation = 'floatSmall 2.5s ease-in-out infinite';
      }
    });
  }

  // Friendship Repair Kit Cards
  const repairCards = document.querySelectorAll('.repair-card');
  const repairMeterFill = document.getElementById('repair-meter-fill');
  const repairMeterText = document.getElementById('repair-meter-text');

  repairCards.forEach(card => {
    card.addEventListener('click', (e) => {
      const id = card.getAttribute('data-id');
      if (!AppState.itemsRepaired.has(id)) {
        AppState.itemsRepaired.add(id);
        card.classList.add('unlocked');
        sounds.playChime();
        spawnFloatingHeart(e);

        const rect = card.getBoundingClientRect();
        particles.burstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 25);

        const count = AppState.itemsRepaired.size;
        const total = repairCards.length;
        const pct = Math.round((count / total) * 100);

        if (repairMeterFill) repairMeterFill.style.width = `${pct}%`;
        if (repairMeterText) {
          repairMeterText.textContent = `${count} of ${total} tokens activated! (${pct}% warmth restored)`;
        }

        const tag = card.querySelector('.card-action-tag');
        if (tag) tag.textContent = '✓ Redeemed & Promised';
      } else {
        sounds.playPop();
        spawnFloatingHeart(e);
      }
    });
  });

  // Polaroid memories interactive click
  const polaroids = document.querySelectorAll('.polaroid-item');
  polaroids.forEach(p => {
    p.addEventListener('click', (e) => {
      sounds.playPop();
      spawnFloatingHeart(e);
    });
  });

  // Reconciliation Buttons
  const btnYes = document.getElementById('btn-forgive-yes');
  const btnNeedTime = document.getElementById('btn-need-time');
  const btnPlayfulNo = document.getElementById('btn-playful-no');
  const resSuccess = document.getElementById('resolution-success');
  const resGentle = document.getElementById('resolution-gentle');

  if (btnYes) {
    btnYes.addEventListener('click', (e) => {
      sounds.playFanfare();
      particles.burstConfetti(window.innerWidth / 2, window.innerHeight / 2, 120);

      // Show success resolution banner
      if (resGentle) resGentle.style.display = 'none';
      if (resSuccess) {
        resSuccess.style.display = 'block';
        resSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      // Stamp today's date
      const dateEl = document.getElementById('cert-date');
      if (dateEl) {
        const today = new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
        dateEl.textContent = today;
      }
    });
  }

  if (btnNeedTime) {
    btnNeedTime.addEventListener('click', () => {
      sounds.playGentleTone();
      if (resSuccess) resSuccess.style.display = 'none';
      if (resGentle) {
        resGentle.style.display = 'block';
        resGentle.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  // Playful dodging button
  const playfulPhrases = [
    "Wait wait please! 🥺",
    "I'll buy you 2x Boba! 🧋",
    "I promise never again! 🌸",
    "Look at the cute bear above! 🧸",
    "Okay what about homemade cookies? 🍪",
    "Can we at least talk soon? 📞",
    "I'll keep trying my best! 💖"
  ];

  if (btnPlayfulNo) {
    // Both mouseover and pointerdown to dodge on touch & desktop
    const dodgeAction = (e) => {
      AppState.dodgeCount++;
      sounds.playPop();

      // Change button text
      const phrase = playfulPhrases[AppState.dodgeCount % playfulPhrases.length];
      btnPlayfulNo.textContent = phrase;

      // Random repositioning within local bounds
      const maxOffset = 110;
      const randomX = (Math.random() - 0.5) * maxOffset * 2;
      const randomY = (Math.random() - 0.5) * maxOffset;

      btnPlayfulNo.style.transform = `translate(${randomX}px, ${randomY}px) scale(0.96)`;
    };

    btnPlayfulNo.addEventListener('mouseenter', dodgeAction);
    btnPlayfulNo.addEventListener('touchstart', (e) => {
      e.preventDefault();
      dodgeAction(e);
    });
  }

  // Personalization Modal
  const editBtn = document.getElementById('btn-open-customizer');
  const modal = document.getElementById('customizer-modal');
  const closeBtn = document.getElementById('btn-close-modal');
  const saveBtn = document.getElementById('btn-save-customizer');
  const copyShareBtn = document.getElementById('btn-copy-share-link');

  if (editBtn && modal) {
    editBtn.addEventListener('click', () => {
      modal.classList.add('active');
      sounds.playPop();
    });
  }

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const inputTo = document.getElementById('input-recipient');
      const inputFrom = document.getElementById('input-sender');
      const inputMsg = document.getElementById('input-message');

      if (inputTo && inputTo.value.trim()) {
        AppState.recipientName = inputTo.value.trim();
        localStorage.setItem('apology_to', AppState.recipientName);
      }
      if (inputFrom && inputFrom.value.trim()) {
        AppState.senderName = inputFrom.value.trim();
        localStorage.setItem('apology_from', AppState.senderName);
      }
      if (inputMsg && inputMsg.value.trim()) {
        AppState.customMessage = inputMsg.value.trim();
        localStorage.setItem('apology_msg', AppState.customMessage);
      }

      updateDomText();
      sounds.playChime();
      modal.classList.remove('active');
    });
  }

  if (copyShareBtn) {
    copyShareBtn.addEventListener('click', () => {
      const url = new URL(window.location.href);
      url.searchParams.set('to', AppState.recipientName);
      url.searchParams.set('from', AppState.senderName);
      url.searchParams.set('msg', AppState.customMessage);

      navigator.clipboard.writeText(url.toString()).then(() => {
        sounds.playPop();
        const orig = copyShareBtn.textContent;
        copyShareBtn.textContent = '✓ Copied Link to Clipboard!';
        setTimeout(() => copyShareBtn.textContent = orig, 2500);
      }).catch(() => {
        alert("Share Link:\n" + url.toString());
      });
    });
  }

  // Print/Save Certificate button
  const printCertBtn = document.getElementById('btn-print-certificate');
  if (printCertBtn) {
    printCertBtn.addEventListener('click', () => {
      window.print();
    });
  }
});
