/**
 * EcoBin AI - Core Interactive Engine
 * Handles theme persistence (dark/light), custom glowing cursor,
 * and universal toast notification handling.
 */

(function () {
  'use strict';

  // Universal Glassmorphic Toast Notification System
  function showEcoToast(message, type = 'info', icon = '✨') {
    let container = document.getElementById('eco-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'eco-toast-container';
      container.className = 'fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    const borderColors = {
      success: 'border-emerald-500/50 text-emerald-300 bg-emerald-950/85',
      warning: 'border-amber-500/50 text-amber-300 bg-amber-950/85',
      info: 'border-cyan-500/50 text-cyan-300 bg-slate-900/85',
      error: 'border-rose-500/50 text-rose-300 bg-rose-950/85'
    };
    const styleClass = borderColors[type] || borderColors.info;

    toast.className = `pointer-events-auto p-4 rounded-2xl backdrop-blur-xl border shadow-2xl transition-all duration-300 transform translate-y-3 opacity-0 flex items-start gap-3 text-xs ${styleClass}`;
    toast.innerHTML = `
      <span class="text-base flex-shrink-0">${icon}</span>
      <div class="flex-1 leading-relaxed">${message}</div>
      <button class="text-slate-400 hover:text-white ml-2 flex-shrink-0 cursor-pointer text-xs" onclick="this.parentElement.remove()">✕</button>
    `;

    container.appendChild(toast);
    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-3', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => toast.remove(), 300);
    }, 4500);
  }

  window.showEcoToast = showEcoToast;

  // Setup DOM Handlers
  document.addEventListener('DOMContentLoaded', () => {
    // Theme Persistence & Toggle
    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('ecobin-theme', theme);
      const themeBtns = document.querySelectorAll('#theme-toggle-btn');
      themeBtns.forEach(btn => {
        btn.textContent = theme === 'dark' ? '☀️' : '🌙';
        btn.setAttribute('title', theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode');
      });
      window.dispatchEvent(new CustomEvent('ecobin-theme-changed', { detail: { theme } }));
    }

    const savedTheme = localStorage.getItem('ecobin-theme') || 'dark';
    applyTheme(savedTheme);

    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const target = current === 'dark' ? 'light' : 'dark';
        applyTheme(target);
      });
    }

    // Custom Cursor
    const dot = document.querySelector('.custom-cursor-dot');
    const outline = document.querySelector('.custom-cursor-outline');
    if (dot && outline) {
      window.addEventListener('mousemove', (e) => {
        dot.style.left = `${e.clientX}px`;
        dot.style.top = `${e.clientY}px`;
        outline.style.left = `${e.clientX}px`;
        outline.style.top = `${e.clientY}px`;
      });

      document.querySelectorAll('a, button, input, textarea, select').forEach((el) => {
        el.addEventListener('mouseenter', () => {
          outline.style.width = '50px';
          outline.style.height = '50px';
          outline.style.borderColor = '#34d399';
        });
        el.addEventListener('mouseleave', () => {
          outline.style.width = '36px';
          outline.style.height = '36px';
          outline.style.borderColor = 'rgba(52, 211, 153, 0.4)';
        });
      });
    }
  });

})();
