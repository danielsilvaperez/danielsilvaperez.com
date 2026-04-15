/**
 * PREMIUM INTERACTIVE LOGIC - PORTFOLIO 2026
 * - Moving Stars Canvas
 * - Custom Cursor Smoothing
 * - Sticky Nav Show/Hide
 * - Glitch on hover + random interval
 * - Terminal Bio Typewriter
 * - Intersection Observer for Scroll Reveals
 * - GitHub Repo Fetching with Skeleton Loading
 * - Dynamic Footer Year
 */

class Portfolio {
  constructor() {
    this.initCanvas();
    this.initCursor();
    this.initNav();
    this.initGlitch();
    this.initTerminal();
    this.initScrollReveal();
    this.fetchRepos();
    this.animate();
    this.updateFooterYear();
  }

  // --- CANVAS BACKGROUND ---
  initCanvas() {
    this.canvas = document.getElementById('bg-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());

    for (let i = 0; i < 150; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2,
        speed: Math.random() * 0.5 + 0.1,
        opacity: Math.random() * 0.5 + 0.1
      });
    }
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  drawParticles() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim();
    this.particles.forEach(p => {
      this.ctx.globalAlpha = p.opacity;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fill();

      p.y -= p.speed;
      if (p.y < 0) p.y = this.canvas.height;
    });
    this.ctx.globalAlpha = 1;
  }

  // --- CUSTOM CURSOR ---
  // Class is added to body so cursor:none is only applied after JS init,
  // preserving OS cursor for users where JS is unavailable.
  initCursor() {
    document.body.classList.add('custom-cursor-active');
    this.cursor = document.querySelector('.cursor');
    this.follower = document.querySelector('.cursor-follower');

    window.addEventListener('mousemove', (e) => {
      const x = e.clientX;
      const y = e.clientY;
      this.cursor.style.transform = `translate(${x}px, ${y}px)`;
      this.follower.style.transform = `translate(${x - 14}px, ${y - 14}px)`;
    }, { passive: true });

    // Event delegation covers both static and dynamically injected links (e.g. repo cards)
    document.body.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, .skill-tag')) {
        this.follower.style.width = '60px';
        this.follower.style.height = '60px';
        this.follower.style.background = 'rgba(0, 255, 106, 0.1)';
      }
    }, { passive: true });

    document.body.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, .skill-tag')) {
        this.follower.style.width = '40px';
        this.follower.style.height = '40px';
        this.follower.style.background = 'transparent';
      }
    }, { passive: true });
  }

  // --- STICKY NAV ---
  // Hidden until user scrolls past the hero, then slides in.
  initNav() {
    const nav = document.getElementById('site-nav');
    if (!nav) return;

    // heroHeight re-read inside handler so it stays correct after resize
    window.addEventListener('scroll', () => {
      const heroHeight = window.innerHeight * 0.6;
      if (window.scrollY > heroHeight) {
        nav.classList.add('visible');
      } else {
        nav.classList.remove('visible');
      }
    }, { passive: true });
  }

  // --- GLITCH EFFECT ---
  // Triggers on hover and on a randomised interval (~8s) instead of running
  // continuously, so it reads as intentional rather than a rendering bug.
  initGlitch() {
    const glitchEl = document.querySelector('.glitch');
    if (!glitchEl) return;

    const fire = (duration = 350) => {
      glitchEl.classList.add('is-glitching');
      setTimeout(() => glitchEl.classList.remove('is-glitching'), duration);
    };

    glitchEl.addEventListener('mouseenter', () => fire(400));

    const schedule = () => {
      const delay = 7000 + Math.random() * 4000; // 7–11s
      this.glitchTimer = setTimeout(() => {
        fire(300);
        schedule();
      }, delay);
    };
    schedule();
  }

  // --- TERMINAL BIO ---
  initTerminal() {
    const terminal = document.getElementById('terminal-body');
    if (!terminal) return;

    const lines = [
      { text: '$ whoami',                                    type: 'cmd'    },
      { text: 'daniel_silva_perez',                          type: 'output' },
      { text: '$ cat focus.txt',                             type: 'cmd'    },
      { text: '→ On-chain trading agents (Solana, <200ms)',  type: 'output' },
      { text: '→ Edge inference · WASM + WebGPU',           type: 'output' },
      { text: '→ Distributed systems & agentic AI',         type: 'output' },
      { text: '$ echo $STATUS',                              type: 'cmd'    },
      { text: 'Open to SWE internships & research roles',   type: 'accent' },
    ];

    lines.forEach((line, i) => {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className = `terminal-line terminal-${line.type}`;
        el.textContent = line.text;
        terminal.appendChild(el);

        if (i === lines.length - 1) {
          const cursorLine = document.createElement('div');
          cursorLine.className = 'terminal-line terminal-cmd';
          cursorLine.innerHTML = '$ <span class="terminal-cursor">▋</span>';
          setTimeout(() => terminal.appendChild(cursorLine), 300);
        }
      }, i * 280);
    });
  }

  // --- SCROLL REVEAL ---
  initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('section').forEach(section => {
      observer.observe(section);
    });
  }

  // --- GITHUB REPOS ---
  // Shows skeleton cards immediately, fetches top 6 non-fork repos,
  // then replaces skeletons with real content.
  async fetchRepos() {
    const container = document.getElementById('repos');
    if (!container) return;

    // Skeleton placeholder cards
    container.innerHTML = Array(6).fill(null).map(() => `
      <div class="repo-card repo-skeleton">
        <div class="skeleton-line skeleton-title"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line skeleton-short"></div>
        <div class="skeleton-meta-row">
          <div class="skeleton-line skeleton-tag"></div>
          <div class="skeleton-line skeleton-stars"></div>
        </div>
      </div>
    `).join('');

    try {
      const response = await fetch(
        'https://api.github.com/users/danielsilvaperez/repos?sort=updated&per_page=12'
      );
      if (!response.ok) throw new Error('API Error');

      const allRepos = await response.json();
      const repos = allRepos.filter(r => !r.fork).slice(0, 6);

      container.innerHTML = '';

      repos.forEach(repo => {
        const card = document.createElement('div');
        card.className = 'repo-card';

        const h3 = document.createElement('h3');
        const link = document.createElement('a');
        try {
          const url = new URL(repo.html_url);
          link.href = url.protocol === 'https:' ? repo.html_url : '#';
        } catch {
          link.href = '#';
        }
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = repo.name;
        h3.appendChild(link);

        const desc = document.createElement('p');
        desc.textContent = repo.description || 'Exploring the frontiers of engineering and autonomous systems.';

        const meta = document.createElement('div');
        meta.className = 'repo-meta';

        const lang = document.createElement('span');
        lang.className = 'repo-lang';
        lang.textContent = repo.language || 'Code';

        const stars = document.createElement('span');
        stars.className = 'repo-stars';
        stars.textContent = `★ ${repo.stargazers_count}`;

        meta.appendChild(lang);
        meta.appendChild(stars);
        card.appendChild(h3);
        card.appendChild(desc);
        card.appendChild(meta);
        container.appendChild(card);
      });
    } catch (err) {
      console.error('Failed to fetch repos', err);
      container.innerHTML = '<p style="color: var(--accent-pink)">Project stream temporarily offline.</p>';
    }
  }

  // --- FOOTER YEAR ---
  updateFooterYear() {
    const yearEl = document.getElementById('copyright-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  animate() {
    this.drawParticles();
    this.rafId = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.glitchTimer);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Portfolio();
});
