/**
 * EcoBin AI Showcase - Global Architecture & Interactivity
 * Handles: Custom cursor, theme toggling, sound synthesis, navigation, mobile drawer.
 */

class EcoBinApp {
  constructor() {
    this.soundEnabled = true;
    this.audioCtx = null;
    this.init();
  }

  init() {
    this.initTheme();
    this.initCustomCursor();
    this.initNavigation();
    this.initSoundFX();
    this.initMobileDrawer();
    this.initUptimeCounter();
    this.initAccessibility();
  }

  // --- Theme Toggle Engine ---
  initTheme() {
    const savedTheme = localStorage.getItem('ecobin-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    const themeToggles = document.querySelectorAll('[data-action="toggle-theme"]');
    themeToggles.forEach((btn) => {
      this.updateThemeButtonUI(btn, savedTheme);
      btn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('ecobin-theme', newTheme);
        themeToggles.forEach(b => this.updateThemeButtonUI(b, newTheme));
        this.playCyberSound(newTheme === 'dark' ? 220 : 440, 'sine', 0.1);
      });
    });
  }

  updateThemeButtonUI(btn, theme) {
    const iconSpan = btn.querySelector('.theme-icon');
    const labelSpan = btn.querySelector('.theme-label');
    if (theme === 'light') {
      if (iconSpan) iconSpan.innerHTML = '🌙';
      if (labelSpan) labelSpan.textContent = 'DARK MODE';
    } else {
      if (iconSpan) iconSpan.innerHTML = '☀️';
      if (labelSpan) labelSpan.textContent = 'LIGHT MODE';
    }
  }

  // --- Custom Neo-Brutalist Cursor ---
  initCustomCursor() {
    const dot = document.querySelector('.custom-cursor-dot');
    const outline = document.querySelector('.custom-cursor-outline');

    if (!dot || !outline) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let outlineX = mouseX;
    let outlineY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    const animateOutline = () => {
      outlineX += (mouseX - outlineX) * 0.2;
      outlineY += (mouseY - outlineY) * 0.2;
      outline.style.transform = `translate(${outlineX}px, ${outlineY}px)`;
      requestAnimationFrame(animateOutline);
    };
    animateOutline();

    // Hover scale effects on interactive elements
    const hoverTargets = document.querySelectorAll('a, button, input, textarea, select, .brutal-card, [data-interactive]');
    hoverTargets.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        outline.style.transform = `translate(${outlineX}px, ${outlineY}px) scale(1.6)`;
        outline.style.borderColor = 'var(--accent-emerald)';
        outline.style.backgroundColor = 'rgba(16, 185, 129, 0.15)';
      });
      el.addEventListener('mouseleave', () => {
        outline.style.transform = `translate(${outlineX}px, ${outlineY}px) scale(1)`;
        outline.style.borderColor = 'var(--accent-cyan)';
        outline.style.backgroundColor = 'rgba(6, 182, 212, 0.05)';
      });
    });
  }

  // --- Navigation & Active Link Handler ---
  initNavigation() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (href === currentPath || (currentPath === '' && href === 'index.html')) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }

      link.addEventListener('click', () => {
        this.playCyberSound(580, 'triangle', 0.08);
      });
    });
  }

  // --- Sound FX (Zero external dependencies) ---
  initSoundFX() {
    const soundToggles = document.querySelectorAll('[data-action="toggle-sound"]');
    soundToggles.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.soundEnabled = !this.soundEnabled;
        btn.classList.toggle('opacity-50', !this.soundEnabled);
        const label = btn.querySelector('.sound-label');
        if (label) label.textContent = this.soundEnabled ? 'FX: ON' : 'FX: OFF';
        if (this.soundEnabled) this.playCyberSound(880, 'sine', 0.1);
      });
    });

    // Sound effects for brutal buttons
    document.querySelectorAll('.brutal-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.playCyberSound(620, 'square', 0.08);
      });
    });
  }

  playCyberSound(freq = 440, type = 'sine', duration = 0.1) {
    if (!this.soundEnabled) return;
    try {
      if (!this.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) this.audioCtx = new AudioContext();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      if (!this.audioCtx) return;

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, this.audioCtx.currentTime + duration);

      gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch (e) {
      // Ignore audio synthesis errors on strict autoplay policies
    }
  }

  // --- Mobile Drawer Menu ---
  initMobileDrawer() {
    const toggleBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-menu-drawer');
    const closeBtn = document.getElementById('mobile-menu-close');

    if (!toggleBtn || !drawer) return;

    const openDrawer = () => {
      drawer.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      this.playCyberSound(400, 'sine', 0.06);
    };

    const closeDrawer = () => {
      drawer.classList.add('hidden');
      document.body.style.overflow = '';
      this.playCyberSound(300, 'sine', 0.06);
    };

    toggleBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    // Close on backdrop click
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) closeDrawer();
    });
  }

  // --- Dynamic Live Uptime Counter ---
  initUptimeCounter() {
    const uptimeEl = document.getElementById('telemetry-uptime');
    if (!uptimeEl) return;

    const startTime = Date.now() - (14 * 86400000 + 7 * 3600000 + 42 * 60000);
    const update = () => {
      const diff = Date.now() - startTime;
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      uptimeEl.textContent = `${days}D ${hours.toString().padStart(2, '0')}H ${mins.toString().padStart(2, '0')}M ${secs.toString().padStart(2, '0')}S`;
    };
    update();
    setInterval(update, 1000);
  }

  initAccessibility() {
    // Focus indicator handler for keyboard navigation
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.add('user-tabbing');
      }
    });
  }
}

// Instantiate global app
window.ecoBinApp = new EcoBinApp();
