// ==========================================
// Web Audio API Synthesizer (No assets needed!)
// ==========================================

class AudioSynth {
  constructor() {
    this.ctx = null;
    this.bgmInterval = null;
    this.isPlayingBgm = false;
    this.bgmNotes = [
      // Format: [ frequency, duration_in_beats ] (simple lullaby progression)
      // C Maj7 - F Maj7 - C Maj7 - G Maj
      [261.63, 2], [329.63, 2], [392.00, 2], [493.88, 2], // C Maj7 arpeggio (C4, E4, G4, B4)
      [349.23, 2], [440.00, 2], [523.25, 2], [659.25, 2], // F Maj7 arpeggio (F4, A4, C5, E5)
      [261.63, 2], [329.63, 2], [392.00, 2], [493.88, 2], // C Maj7 arpeggio
      [293.66, 2], [392.00, 2], [493.88, 2], [587.33, 2]  // G7 arpeggio (D4, G4, B4, D5)
    ];
    this.bgmTempo = 140; // BPM
    this.beatIndex = 0;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playPop() {
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.15);
    
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playBoop() {
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.quadraticRampToValueAtTime(880, this.ctx.currentTime + 0.08);
    osc.frequency.quadraticRampToValueAtTime(600, this.ctx.currentTime + 0.2);
    
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  playChime() {
    this.init();
    const now = this.ctx.currentTime;
    
    // Play a sequence of 3 quick twinkling chime notes
    const freqs = [880, 1109.73, 1318.51]; // A5, C#6, E6 (A major triad chime)
    
    freqs.forEach((freq, index) => {
      const scaleTime = now + (index * 0.08);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, scaleTime);
      
      gain.gain.setValueAtTime(0.08, scaleTime);
      gain.gain.exponentialRampToValueAtTime(0.001, scaleTime + 0.4);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(scaleTime);
      osc.stop(scaleTime + 0.45);
    });
  }

  playKissFx() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.12);
    
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.setValueAtTime(0.18, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(now + 0.22);
  }

  startBgm() {
    this.init();
    if (this.isPlayingBgm) return;
    
    this.isPlayingBgm = true;
    const secPerBeat = 60 / this.bgmTempo;
    
    const playNextNote = () => {
      if (!this.isPlayingBgm) return;
      
      const note = this.bgmNotes[this.beatIndex];
      const now = this.ctx.currentTime;
      
      // Melody (soft sine)
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = note[0];
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (note[1] * secPerBeat) - 0.05);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + (note[1] * secPerBeat));
      
      // Accompaniment track (soft quiet bass pad)
      // Play root note octaves lower
      if (this.beatIndex % 4 === 0) {
        const oscBass = this.ctx.createOscillator();
        const gainBass = this.ctx.createGain();
        oscBass.type = 'triangle';
        oscBass.frequency.value = note[0] / 4; // 2 octaves down
        
        gainBass.gain.setValueAtTime(0, now);
        gainBass.gain.linearRampToValueAtTime(0.03, now + 0.3);
        gainBass.gain.exponentialRampToValueAtTime(0.001, now + (4 * secPerBeat) - 0.1);
        
        oscBass.connect(gainBass);
        gainBass.connect(this.ctx.destination);
        oscBass.start(now);
        oscBass.stop(now + (4 * secPerBeat));
      }

      this.beatIndex = (this.beatIndex + 1) % this.bgmNotes.length;
      
      // Schedule next call
      this.bgmTimeout = setTimeout(playNextNote, note[1] * secPerBeat * 1000);
    };
    
    playNextNote();
  }

  stopBgm() {
    this.isPlayingBgm = false;
    if (this.bgmTimeout) {
      clearTimeout(this.bgmTimeout);
    }
  }
}

const synth = new AudioSynth();


// ==========================================
// Winter Snow & Floating Hearts Canvas Particle System
// ==========================================

const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
const maxSnow = 40;
const maxHearts = 15;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
  constructor(type) {
    this.type = type; // 'snow' or 'heart'
    this.reset();
  }

  reset() {
    this.x = Math.random() * canvas.width;
    if (this.type === 'snow') {
      this.y = Math.random() * -canvas.height;
      this.size = Math.random() * 3 + 1;
      this.speedY = Math.random() * 1.5 + 0.5;
      this.speedX = Math.random() * 1 - 0.5;
      this.opacity = Math.random() * 0.6 + 0.3;
      this.swing = Math.random() * 0.02;
      this.swingAngle = Math.random() * Math.PI;
    } else {
      this.y = canvas.height + (Math.random() * 100);
      this.size = Math.random() * 12 + 6;
      this.speedY = -(Math.random() * 1.2 + 0.6);
      this.speedX = Math.random() * 0.8 - 0.4;
      this.opacity = Math.random() * 0.4 + 0.2;
      // Hearts fade out as they reach top
      this.progress = 0;
    }
  }

  update() {
    if (this.type === 'snow') {
      this.swingAngle += this.swing;
      this.x += this.speedX + Math.sin(this.swingAngle) * 0.3;
      this.y += this.speedY;

      // Reset if snow falls off bottom or sides
      if (this.y > canvas.height || this.x < -10 || this.x > canvas.width + 10) {
        this.reset();
        this.y = -10;
      }
    } else {
      // Hearts float up
      this.x += this.speedX;
      this.y += this.speedY;
      
      // Calculate opacity drop near the top of the viewport
      const topHeight = canvas.height * 0.2;
      if (this.y < topHeight) {
        this.opacity = Math.max(0, this.opacity - 0.005);
      }
      
      if (this.y < -20 || this.opacity <= 0) {
        this.reset();
      }
    }
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    if (this.type === 'snow') {
      ctx.beginPath();
      ctx.fillStyle = '#ffffff';
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Draw a charming pink heart shape
      ctx.fillStyle = '#ff85a1';
      ctx.beginPath();
      const x = this.x;
      const y = this.y;
      const size = this.size;
      
      // Standard heart Bezier path calculations
      ctx.moveTo(x, y + size / 4);
      ctx.quadraticCurveTo(x, y, x + size / 2, y);
      ctx.quadraticCurveTo(x + size, y, x + size, y + size / 3);
      ctx.quadraticCurveTo(x + size, y + size * 0.7, x, y + size);
      ctx.quadraticCurveTo(x - size, y + size * 0.7, x - size, y + size / 3);
      ctx.quadraticCurveTo(x - size, y, x - size / 2, y);
      ctx.quadraticCurveTo(x, y, x, y + size / 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

// Initialize particles pool
function initParticles() {
  particles = [];
  for (let i = 0; i < maxSnow; i++) {
    particles.push(new Particle('snow'));
  }
  for (let i = 0; i < maxHearts; i++) {
    particles.push(new Particle('heart'));
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

// Trigger waddling entry animation for penguin on page load
window.addEventListener('DOMContentLoaded', () => {
  const characters = document.getElementById('penguin-character');
  characters.classList.add('waddling-in');
  setTimeout(() => {
    characters.classList.remove('waddling-in');
  }, 2500);
});


// ==========================================
// Interactive Healing Engine
// ==========================================

let healingProgress = 20; // Starts at 20%
const maxHealing = 100;
let unlockedSecret = false;

// DOM Elements
const meterFill = document.getElementById('meter-fill');
const meterPercent = document.getElementById('meter-percent');
const btnKiss = document.getElementById('btn-kiss');
const btnHug = document.getElementById('btn-hug');
const btnCuddle = document.getElementById('btn-cuddle');
const btnDaal = document.getElementById('btn-daal');
const btnSecretTrigger = document.getElementById('btn-secret-trigger');
const secretUnlockTip = document.querySelector('.secret-unlock-tip');
const musicToggle = document.getElementById('music-toggle');
const musicText = musicToggle.querySelector('.music-text');

// Modals and components
const cuddleBlanket = document.getElementById('cuddle-blanket');
const daalModal = document.getElementById('daal-modal');
const btnCloseDaal = document.getElementById('btn-close-daal');
const secretModal = document.getElementById('secret-modal');
const btnCloseSecret = document.getElementById('btn-close-secret');

// Sound Switch Action
musicToggle.addEventListener('click', () => {
  synth.init();
  if (synth.isPlayingBgm) {
    synth.stopBgm();
    musicToggle.classList.remove('playing');
    musicText.textContent = 'Play Cozy Music';
  } else {
    synth.startBgm();
    musicToggle.classList.add('playing');
    musicText.textContent = 'Mute Music';
  }
});

// Update the healing meter ui
function updateHealingMeter(amount) {
  if (healingProgress >= maxHealing) return;

  healingProgress = Math.min(maxHealing, healingProgress + amount);
  meterFill.style.width = healingProgress + '%';
  meterPercent.textContent = healingProgress + '%';

  // play sweet chime sounds
  synth.playChime();
  triggerSparklesAtMeter();

  if (healingProgress >= maxHealing && !unlockedSecret) {
    unlockedSecret = true;
    unlockSecretDose();
  }
}

// Sparkle particle emitter from the healing meter bubble
function triggerSparklesAtMeter() {
  const percentRect = meterPercent.getBoundingClientRect();
  const x = percentRect.left + (percentRect.width / 2);
  const y = percentRect.top + (percentRect.height / 2);
  
  for (let i = 0; i < 8; i++) {
    spawnMiniEmoji('✨', x, y);
  }
}

// Unlock code for the secret gift button
function unlockSecretDose() {
  btnSecretTrigger.classList.remove('disabled');
  btnSecretTrigger.removeAttribute('disabled');
  secretUnlockTip.innerHTML = '✨ <strong>UNLOCKED!</strong> Tap above for your secret medicine! ✨';
  secretUnlockTip.style.color = '#ff006e';
  secretUnlockTip.style.fontSize = '0.9rem';
  
  // Make the penguin celebrate!
  const penguin = document.getElementById('penguin-character');
  penguin.style.animation = 'boopReaction 0.8s ease-in-out infinite alternate';
}

// Helper to spawn emoji floats anywhere
function spawnMiniEmoji(emoji, x, y) {
  const span = document.createElement('span');
  span.className = 'floating-heart';
  span.textContent = emoji;
  span.style.left = x + 'px';
  span.style.top = y + 'px';
  
  // random shift
  const randomX = Math.random() * 60 - 30;
  const randomY = Math.random() * 40 - 20;
  span.style.transform = `translate(${randomX}px, ${randomY}px)`;
  
  document.body.appendChild(span);
  
  // Remove after animation finishes
  setTimeout(() => {
    span.remove();
  }, 3000);
}


// ==========================================
// Administer Medicine Click Handlers
// ==========================================

// Nose Boop Interactive
const penguinCharacter = document.getElementById('penguin-character');
penguinCharacter.addEventListener('click', (e) => {
  synth.playBoop();
  
  // Add wiggle class
  penguinCharacter.classList.add('booped');
  setTimeout(() => {
    penguinCharacter.classList.remove('booped');
  }, 500);

  // Spawn hearts around beak
  const pRect = penguinCharacter.getBoundingClientRect();
  const beakX = pRect.left + (pRect.width / 2);
  const beakY = pRect.top + (pRect.height / 2) - 10;
  
  for (let i = 0; i < 5; i++) {
    spawnMiniEmoji('❤️', beakX, beakY);
  }
});

// A Kiss Pop-up (spawn heaps of lips and heart emojis)
btnKiss.addEventListener('click', (e) => {
  synth.playKissFx();
  updateHealingMeter(15);
  
  // Sparkle kisses from button
  const rect = btnKiss.getBoundingClientRect();
  const kissX = rect.left + (rect.width / 2);
  const kissY = rect.top + (rect.height / 2);
  
  // Spawn a wave of kisses across screen
  for (let i = 0; i < 15; i++) {
    const screenX = Math.random() * window.innerWidth;
    const screenY = Math.random() * (window.innerHeight - 200) + 100;
    setTimeout(() => {
      spawnMiniEmoji('💋', screenX, screenY);
      spawnMiniEmoji('💕', screenX + 20, screenY - 20);
    }, i * 80);
  }
});

// A Hug Pop-up (cozy screen wrap / hugs)
btnHug.addEventListener('click', (e) => {
  synth.playPop();
  updateHealingMeter(15);

  const rect = btnHug.getBoundingClientRect();
  const hugX = rect.left + (rect.width / 2);
  const hugY = rect.top + (rect.height / 2);

  // Focus hug emojis centering the penguin
  const pRect = penguinCharacter.getBoundingClientRect();
  const px = pRect.left + (pRect.width / 2);
  const py = pRect.top + (pRect.height / 2);

  for (let i = 0; i < 10; i++) {
    setTimeout(() => {
      spawnMiniEmoji('🤗', px, py);
      spawnMiniEmoji('💖', px + Math.random() * 80 - 40, py + Math.random() * 80 - 40);
    }, i * 100);
  }
});

// Cozy Snuggle/Cuddle Shield overlay
btnCuddle.addEventListener('click', () => {
  synth.playPop();
  updateHealingMeter(20);
  
  // Open blanket view
  cuddleBlanket.classList.add('active');
  
  // Auto-remove blanket after 3.8 seconds
  setTimeout(() => {
    cuddleBlanket.classList.remove('active');
  }, 3800);
});

// Daal Rice Modal trigger (Click)
btnDaal.addEventListener('click', () => {
  synth.playPop();
  // Play special retro chime cascade
  setTimeout(() => {
    synth.playChime();
  }, 150);
  
  updateHealingMeter(30);
  
  // Open magical bowl popup
  daalModal.classList.add('active');
});

// Close Daal Rice popup
btnCloseDaal.addEventListener('click', () => {
  synth.playPop();
  daalModal.classList.remove('active');
});

// Secret Letter Button Trigger
btnSecretTrigger.addEventListener('click', () => {
  if (btnSecretTrigger.classList.contains('disabled')) return;
  
  synth.playChime();
  secretModal.classList.add('active');
});

// Close secret modal
btnCloseSecret.addEventListener('click', () => {
  synth.playPop();
  secretModal.classList.remove('active');
});
