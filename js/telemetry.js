/**
 * EcoBin AI Showcase - Telemetry Engine & Interactive Waste Classifier Simulator
 * Handles: Spec counters, interactive 4-chute servo actuation, simulated YOLO classification,
 * live telemetry stream, and comparison matrix interactivity.
 */

class EcoBinTelemetry {
  constructor() {
    this.totalPoints = parseInt(localStorage.getItem('ecobin-points') || '420', 10);
    this.itemsSorted = parseInt(localStorage.getItem('ecobin-items-sorted') || '84', 10);
    this.currentChuteState = { 1: 0, 2: 0, 3: 0, 4: 0 }; // angles
    this.isClassifying = false;

    this.categories = {
      plastic: {
        name: 'PET / HDPE Polymer',
        chute: 1,
        chuteName: 'Chute #1 (Plastic)',
        angle: 45,
        points: 25,
        confidence: '99.4%',
        inference: '38ms',
        icon: '🥤',
        color: '#06b6d4',
        soundFreq: 880,
      },
      metal: {
        name: 'Aluminum / Ferrous Alloy',
        chute: 2,
        chuteName: 'Chute #2 (Metal)',
        angle: 135,
        points: 30,
        confidence: '98.8%',
        inference: '41ms',
        icon: '🥫',
        color: '#10b981',
        soundFreq: 1020,
      },
      paper: {
        name: 'Fiberboard / Clean Paper',
        chute: 3,
        chuteName: 'Chute #3 (Paper)',
        angle: 225,
        points: 15,
        confidence: '97.6%',
        inference: '36ms',
        icon: '📦',
        color: '#f59e0b',
        soundFreq: 740,
      },
      others: {
        name: 'Organic / Residual Non-Recyclable',
        chute: 4,
        chuteName: 'Chute #4 (Others)',
        angle: 315,
        points: 10,
        confidence: '96.2%',
        inference: '44ms',
        icon: '🍎',
        color: '#a855f7',
        soundFreq: 520,
      },
    };

    this.init();
  }

  init() {
    this.initAnimatedCounters();
    this.initWasteClassifierSimulator();
    this.initInteractiveChuteTester();
    this.initTelemetryLiveStream();
    this.updatePointsWalletUI();
  }

  // --- Animated Numeric Counters ---
  initAnimatedCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseFloat(el.getAttribute('data-counter'));
          const suffix = el.getAttribute('data-suffix') || '';
          const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
          this.animateValue(el, 0, target, 1600, decimals, suffix);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.2 });

    counters.forEach(c => observer.observe(c));
  }

  animateValue(obj, start, end, duration, decimals, suffix) {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out cubic
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const val = (easedProgress * (end - start) + start).toFixed(decimals);
      obj.textContent = `${val}${suffix}`;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }

  // --- Interactive Sorting Simulator ---
  initWasteClassifierSimulator() {
    // Dropzone drag/drop
    const dropzone = document.getElementById('waste-dropzone');
    const quickButtons = document.querySelectorAll('[data-classify-item]');

    if (dropzone) {
      ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
          e.preventDefault();
          dropzone.classList.add('dragover');
        });
      });

      ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
          e.preventDefault();
          dropzone.classList.remove('dragover');
        });
      });

      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('text/plain') || 'plastic';
        this.runClassificationSimulation(type);
      });
    }

    // Quick Test Item Chips
    quickButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const itemType = e.currentTarget.getAttribute('data-classify-item');
        this.runClassificationSimulation(itemType);
      });
    });
  }

  runClassificationSimulation(type) {
    if (this.isClassifying) return;
    const item = this.categories[type] || this.categories.plastic;
    this.isClassifying = true;

    const logEl = document.getElementById('sim-status-log');
    const resultBox = document.getElementById('sim-result-box');
    const bbox = document.getElementById('sim-bbox');
    const inferenceTimeEl = document.getElementById('sim-inference-time');
    const servoAngleEl = document.getElementById('sim-servo-angle');
    const previewIcon = document.getElementById('sim-detected-icon');
    const previewName = document.getElementById('sim-detected-name');
    const pointsBadge = document.getElementById('sim-points-awarded');

    // Step 1: Camera Feed Acquisition
    if (logEl) logEl.innerHTML = `<span class="text-cyan-400 font-mono">> CAPTURING 1080P RTSP STREAM...</span>`;
    if (bbox) {
      bbox.classList.remove('opacity-0');
      bbox.style.borderColor = item.color;
    }

    if (window.ecoBinApp) window.ecoBinApp.playCyberSound(480, 'sawtooth', 0.08);

    // Step 2: YOLOv8 Inference Simulation (38ms-44ms simulated delay)
    setTimeout(() => {
      if (logEl) logEl.innerHTML = `<span class="text-emerald-400 font-mono">> YOLOv8 EDGE TENSOR INFERENCE: <strong>${item.name}</strong> (${item.confidence})</span>`;
      if (inferenceTimeEl) inferenceTimeEl.textContent = item.inference;
      if (previewIcon) previewIcon.textContent = item.icon;
      if (previewName) previewName.textContent = item.name;

      if (window.ecoBinApp) window.ecoBinApp.playCyberSound(item.soundFreq, 'sine', 0.12);

      // Step 3: Servo Actuation
      setTimeout(() => {
        if (logEl) logEl.innerHTML = `<span class="text-amber-400 font-mono">> SERVO ACTUATION TO ${item.angle}° -> OPENING ${item.chuteName.toUpperCase()}</span>`;
        if (servoAngleEl) servoAngleEl.textContent = `${item.angle}°`;

        // Highlight chute card in technology / simulation page
        this.triggerChuteVisual(item.chute, item.color);

        // Step 4: Points Credited & Wallet Update
        setTimeout(() => {
          this.totalPoints += item.points;
          this.itemsSorted += 1;
          localStorage.setItem('ecobin-points', this.totalPoints);
          localStorage.setItem('ecobin-items-sorted', this.itemsSorted);
          this.updatePointsWalletUI();

          if (pointsBadge) {
            pointsBadge.textContent = `+${item.points} PTS CREDITED`;
            pointsBadge.classList.remove('opacity-0');
          }

          if (logEl) logEl.innerHTML = `<span class="text-emerald-400 font-mono font-bold">✓ ITEM SORTED SUCCESSFULLY -> WALLET BALANCE: ${this.totalPoints} PTS</span>`;

          // Confetti celebration if canvas-confetti is loaded
          if (typeof confetti === 'function') {
            confetti({
              particleCount: 35,
              spread: 60,
              origin: { y: 0.8 },
              colors: ['#10b981', '#06b6d4', '#f59e0b'],
            });
          }

          this.isClassifying = false;
        }, 500);

      }, 400);

    }, 350);
  }

  triggerChuteVisual(chuteNum, color) {
    const chuteCard = document.getElementById(`chute-card-${chuteNum}`);
    if (chuteCard) {
      chuteCard.classList.add('animate-chute-open');
      chuteCard.style.borderColor = color;
      chuteCard.style.boxShadow = `0 0 30px ${color}`;

      setTimeout(() => {
        chuteCard.classList.remove('animate-chute-open');
        chuteCard.style.boxShadow = '';
      }, 1400);
    }
  }

  // --- Interactive Chute Tester (Manual trigger in technology.html) ---
  initInteractiveChuteTester() {
    const chuteTriggers = document.querySelectorAll('[data-trigger-chute]');
    chuteTriggers.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const chuteId = parseInt(e.currentTarget.getAttribute('data-trigger-chute'), 10);
        const chuteKey = Object.keys(this.categories)[chuteId - 1] || 'plastic';
        this.runClassificationSimulation(chuteKey);
      });
    });
  }

  // --- Live Stream Telemetry & Real-Time Charts ---
  initTelemetryLiveStream() {
    const throughputEl = document.getElementById('live-throughput');
    const tempEl = document.getElementById('live-temp');
    const cpuEl = document.getElementById('live-cpu');
    const latencyEl = document.getElementById('live-latency');

    if (!throughputEl && !tempEl && !cpuEl) return;

    setInterval(() => {
      // Realistic minor fluctuation in edge metrics
      if (throughputEl) {
        const val = (42 + Math.random() * 4.5).toFixed(1);
        throughputEl.textContent = `${val} KG/HR`;
      }
      if (tempEl) {
        const temp = (38.2 + Math.random() * 1.8).toFixed(1);
        tempEl.textContent = `${temp} °C`;
      }
      if (cpuEl) {
        const cpu = (24 + Math.random() * 8).toFixed(0);
        cpuEl.textContent = `${cpu}%`;
      }
      if (latencyEl) {
        const lat = (37 + Math.random() * 5).toFixed(0);
        latencyEl.textContent = `${lat} MS`;
      }
    }, 2000);
  }

  updatePointsWalletUI() {
    document.querySelectorAll('.wallet-points-val').forEach(el => {
      el.textContent = this.totalPoints;
    });
    document.querySelectorAll('.wallet-items-val').forEach(el => {
      el.textContent = this.itemsSorted;
    });
  }
}

// Instantiate telemetry engine
document.addEventListener('DOMContentLoaded', () => {
  window.ecoBinTelemetry = new EcoBinTelemetry();
});
