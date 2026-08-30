/**
 * EcoBin AI Showcase - Interactive Brutalist Contact Terminal Engine
 * Features: Command line simulation, real-time input validation, glowing active borders,
 * local payload logging, webhook simulation, and preset prompt injectors.
 */

class EcoBinContactTerminal {
  constructor() {
    this.form = document.getElementById('contact-terminal-form');
    this.terminalConsole = document.getElementById('terminal-output-stream');
    this.statusBadge = document.getElementById('terminal-status-badge');
    this.isSubmitting = false;

    this.init();
  }

  init() {
    if (!this.form) return;

    this.bindInputEvents();
    this.bindPresetChips();
    this.bindFormSubmit();
    this.appendTerminalLog('INITIALIZING ECOBIN SECURE ENCLAVE TERMINAL V4.2...');
    this.appendTerminalLog('READY FOR INQUIRIES & DEPLOYMENT CODES.', 'emerald');
  }

  bindInputEvents() {
    const inputs = this.form.querySelectorAll('input, textarea, select');
    inputs.forEach((input) => {
      input.addEventListener('focus', (e) => {
        const fieldName = e.target.getAttribute('name') || 'FIELD';
        this.appendTerminalLog(`FOCUS: [${fieldName.toUpperCase()}] ACTIVE FOR INPUT`, 'cyan');
        e.target.parentElement.classList.add('border-emerald-400');
        if (window.ecoBinApp) window.ecoBinApp.playCyberSound(520, 'sine', 0.05);
      });

      input.addEventListener('blur', (e) => {
        e.target.parentElement.classList.remove('border-emerald-400');
      });

      input.addEventListener('input', (e) => {
        this.validateField(e.target);
      });
    });
  }

  validateField(input) {
    const value = input.value.trim();
    const type = input.getAttribute('type');
    const name = input.getAttribute('name');
    let isValid = true;
    let errorMsg = '';

    if (input.hasAttribute('required') && !value) {
      isValid = false;
      errorMsg = 'Cannot be empty.';
    } else if (type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        errorMsg = 'Invalid RFC-5322 email syntax.';
      }
    }

    const errSpan = document.getElementById(`error-${name}`);
    if (errSpan) {
      errSpan.textContent = isValid ? '' : errorMsg;
    }

    return isValid;
  }

  bindPresetChips() {
    document.querySelectorAll('[data-preset-query]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const category = e.currentTarget.getAttribute('data-preset-category');
        const message = e.currentTarget.getAttribute('data-preset-message');

        const catSelect = this.form.querySelector('select[name="category"]');
        const msgInput = this.form.querySelector('textarea[name="message"]');

        if (catSelect && category) catSelect.value = category;
        if (msgInput && message) msgInput.value = message;

        this.appendTerminalLog(`PRESET INJECTED: [CATEGORY: ${category?.toUpperCase()}]`, 'amber');
        if (window.ecoBinApp) window.ecoBinApp.playCyberSound(750, 'square', 0.08);
      });
    });
  }

  bindFormSubmit() {
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.isSubmitting) return;

      const inputs = this.form.querySelectorAll('input, textarea, select');
      let formValid = true;

      inputs.forEach((input) => {
        if (!this.validateField(input)) {
          formValid = false;
        }
      });

      if (!formValid) {
        this.appendTerminalLog('ERROR: INVALID FORM PARAMETERS DETECTED. CHECK FIELDS.', 'red');
        if (window.ecoBinApp) window.ecoBinApp.playCyberSound(220, 'sawtooth', 0.2);
        return;
      }

      this.executePayloadDispatch();
    });
  }

  executePayloadDispatch() {
    this.isSubmitting = true;
    const submitBtn = this.form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="animate-spin inline-block mr-2">⚙</span> TRANSMITTING ENCRYPTED PACKET...';
    }

    const formData = new FormData(this.form);
    const payload = {
      id: 'ECB-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      name: formData.get('name'),
      email: formData.get('email'),
      category: formData.get('category'),
      org: formData.get('organization') || 'Independent / Research',
      message: formData.get('message'),
      timestamp: new Date().toISOString(),
    };

    this.appendTerminalLog(`BUILDING ENCRYPTED PAYLOAD: ${payload.id}...`, 'cyan');
    if (window.ecoBinApp) window.ecoBinApp.playCyberSound(600, 'sine', 0.1);

    setTimeout(() => {
      this.appendTerminalLog(`ROUTING TO ECOBIN EDGE DISPATCH GATEWAY [STATUS 200 OK]`, 'emerald');

      // Save to local storage archive
      const existing = JSON.parse(localStorage.getItem('ecobin-inquiries') || '[]');
      existing.unshift(payload);
      localStorage.setItem('ecobin-inquiries', JSON.stringify(existing));

      setTimeout(() => {
        this.appendTerminalLog(`✓ TRANSMISSION COMPLETE. DISPATCH CONFIRMATION SENT TO ${payload.email}`, 'emerald');
        
        if (this.statusBadge) {
          this.statusBadge.textContent = `STATUS: TRANSMITTED (${payload.id})`;
          this.statusBadge.classList.add('bg-emerald-500/20', 'text-emerald-400');
        }

        // Show celebratory feedback
        if (typeof confetti === 'function') {
          confetti({
            particleCount: 50,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#10b981', '#06b6d4', '#ffffff']
          });
        }

        if (window.ecoBinApp) window.ecoBinApp.playCyberSound(990, 'sine', 0.25);

        // Reset form
        this.form.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>✓ DISPATCH CONFIRMED (SEND ANOTHER)</span>';
        }
        this.isSubmitting = false;
      }, 700);

    }, 800);
  }

  appendTerminalLog(msg, colorType = 'default') {
    if (!this.terminalConsole) return;

    const time = new Date().toLocaleTimeString([], { hour12: false });
    const line = document.createElement('div');
    line.className = 'py-0.5 leading-relaxed';

    let colorClass = 'text-slate-300';
    if (colorType === 'emerald') colorClass = 'text-emerald-400 font-semibold';
    if (colorType === 'cyan') colorClass = 'text-cyan-400';
    if (colorType === 'amber') colorClass = 'text-amber-400';
    if (colorType === 'red') colorClass = 'text-red-400 font-bold';

    line.innerHTML = `<span class="text-slate-500 font-mono text-xs">[${time}]</span> <span class="${colorClass} font-mono text-xs md:text-sm">> ${msg}</span>`;

    this.terminalConsole.appendChild(line);
    this.terminalConsole.scrollTop = this.terminalConsole.scrollHeight;
  }
}

// Auto-initialize when ready
document.addEventListener('DOMContentLoaded', () => {
  window.ecoBinContact = new EcoBinContactTerminal();
});
