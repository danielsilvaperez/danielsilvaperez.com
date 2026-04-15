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
    this.initModal();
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
      { text: '$ whoami',                                           type: 'cmd'    },
      { text: 'daniel_silva_perez  # CS @ MDC \'27',               type: 'output' },
      { text: '$ cat ships.txt',                                    type: 'cmd'    },
      { text: '→ trading-core · Kalshi bot (LightGBM + PatchTST)', type: 'output' },
      { text: '→ whale-copy-rs · on-chain mirroring in Rust',      type: 'output' },
      { text: '→ adaptive-inference-runtime · edge AI inference',  type: 'output' },
      { text: '→ agent-orcha · Codex+Claude+Gemini+Kimi in ∥',    type: 'output' },
      { text: '$ echo $STATUS',                                     type: 'cmd'    },
      { text: 'open to SWE internships & new grad roles',          type: 'accent' },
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
        'https://api.github.com/users/danielsilvaperez/repos?sort=updated&per_page=12',
        { headers: { Accept: 'application/vnd.github+json' } }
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

        const footer = document.createElement('div');
        footer.className = 'repo-card-footer';

        meta.appendChild(lang);
        meta.appendChild(stars);

        const detailsBtn = document.createElement('button');
        detailsBtn.className = 'repo-details-btn';
        detailsBtn.textContent = 'DETAILS';
        detailsBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.openModal(repo);
        });

        footer.appendChild(meta);
        footer.appendChild(detailsBtn);
        card.appendChild(h3);
        card.appendChild(desc);
        card.appendChild(footer);
        container.appendChild(card);
      });
    } catch (err) {
      console.error('Failed to fetch repos', err);
      container.innerHTML = '<p style="color: var(--accent-pink)">Project stream temporarily offline.</p>';
    }
  }

  // --- PROJECT DETAIL MODAL ---
  initModal() {
    this.modal = document.getElementById('modal-overlay');
    if (!this.modal) return;

    const close = () => this.modal.classList.remove('open');

    document.getElementById('modal-close').addEventListener('click', close);
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  openModal(repo) {
    if (!this.modal) return;

    // Name + GitHub link
    const nameEl = document.getElementById('modal-name');
    nameEl.innerHTML = '';
    const nameLink = document.createElement('a');
    nameLink.textContent = repo.name;
    try {
      const u = new URL(repo.html_url);
      nameLink.href = u.protocol === 'https:' ? repo.html_url : '#';
    } catch { nameLink.href = '#'; }
    nameLink.target = '_blank';
    nameLink.rel = 'noopener';
    nameEl.appendChild(nameLink);

    // Stats
    const statsEl = document.getElementById('modal-stats');
    statsEl.innerHTML = '';
    const statsData = [
      { cls: 'modal-stat-lang', text: repo.language || 'Code' },
      { cls: 'modal-stat-stars', text: `★ ${repo.stargazers_count}` },
      { cls: 'modal-stat-forks', text: `⑂ ${repo.forks_count}` },
    ];
    statsData.forEach(({ cls, text }) => {
      const span = document.createElement('span');
      span.className = `modal-stat ${cls}`;
      span.textContent = text;
      statsEl.appendChild(span);
    });

    // Description
    document.getElementById('modal-description').textContent =
      repo.description || 'No description provided.';

    // Topics
    const topicsEl = document.getElementById('modal-topics');
    topicsEl.innerHTML = '';
    (repo.topics || []).forEach(topic => {
      const tag = document.createElement('span');
      tag.className = 'modal-topic';
      tag.textContent = topic;
      topicsEl.appendChild(tag);
    });

    // Actions
    const actionsEl = document.getElementById('modal-actions');
    actionsEl.innerHTML = '';
    const ghBtn = document.createElement('a');
    ghBtn.className = 'modal-btn modal-btn-primary';
    ghBtn.textContent = 'VIEW ON GITHUB';
    try {
      const u = new URL(repo.html_url);
      ghBtn.href = u.protocol === 'https:' ? repo.html_url : '#';
    } catch { ghBtn.href = '#'; }
    ghBtn.target = '_blank';
    ghBtn.rel = 'noopener';
    actionsEl.appendChild(ghBtn);

    if (repo.homepage) {
      try {
        const u = new URL(repo.homepage);
        if (u.protocol === 'https:' || u.protocol === 'http:') {
          const siteBtn = document.createElement('a');
          siteBtn.className = 'modal-btn modal-btn-secondary';
          siteBtn.textContent = 'LIVE SITE';
          siteBtn.href = repo.homepage;
          siteBtn.target = '_blank';
          siteBtn.rel = 'noopener';
          actionsEl.appendChild(siteBtn);
        }
      } catch { /* invalid URL — skip */ }
    }

    this.modal.classList.add('open');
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
