const FLAGSHIP_PROJECTS = [
  {
    name: 'voltage-kalshi',
    eyebrow: 'Flagship 01',
    summary:
      'A live Kalshi volatility stack built around streaming BTC data, feature engineering, and model-driven execution with real capital on the line.',
    language: 'Python',
    impact: 'Real-capital trading loop',
    status: 'Live system',
    challenge: 'Pricing short-horizon volatility under noisy live conditions instead of relying on retrospective backtests alone.',
    proof: ['Kraken WebSocket ingestion', 'Kalshi order-book signal design', 'LightGBM plus PatchTST execution loop'],
    topics: ['LightGBM', 'PatchTST', 'WebSockets', 'Quant trading', 'Kalshi'],
    githubUrl: 'https://github.com/danielsilvaperez/voltage-kalshi',
    articleUrl: 'blog/trading-core.html',
    ctaLabel: 'READ BUILD NOTE',
  },
  {
    name: 'whaleflow',
    eyebrow: 'Flagship 02',
    summary:
      'A Rust-first execution system for mirroring high-signal wallets on Polymarket with low latency, deterministic handling, and operator-visible control loops.',
    language: 'Rust',
    impact: 'Sub-second execution path',
    status: 'Execution infrastructure',
    challenge: 'Translating on-chain observation into mirrored positioning fast enough to matter, without making the system operationally opaque.',
    proof: ['Rust-first execution engine', 'Signal-aware wallet mirroring', 'Latency-aware trade handling'],
    topics: ['Rust', 'On-chain analytics', 'Execution systems', 'Trading infra'],
    githubUrl: 'https://github.com/danielsilvaperez/whaleflow',
    articleUrl: 'https://github.com/danielsilvaperez/whaleflow',
    ctaLabel: 'VIEW REPOSITORY',
  },
  {
    name: 'air-runtime',
    eyebrow: 'Flagship 03',
    summary:
      'An inference runtime for constrained hardware that combines speculative decoding, smart routing, and KV-cache compression to make smaller devices more useful.',
    language: 'Python',
    impact: 'Edge deployment focus',
    status: 'Runtime R&D',
    challenge: 'Pushing more reasoning capability through limited hardware without pretending compute budgets do not exist.',
    proof: ['Speculative decoding path', 'KV-cache compression layer', 'Runtime-level routing logic'],
    topics: ['Edge AI', 'Inference', 'KV cache', 'Runtime systems'],
    githubUrl: 'https://github.com/danielsilvaperez/air-runtime',
    articleUrl: 'blog/adaptive-inference.html',
    ctaLabel: 'READ BUILD NOTE',
  },
  {
    name: 'orcha',
    eyebrow: 'Flagship 04',
    summary:
      'A multi-agent orchestration layer that distributes work across Codex, Claude, Gemini, and Kimi so parallel model effort becomes a usable execution workflow.',
    language: 'TypeScript',
    impact: 'Parallel agent coordination',
    status: 'Active orchestration',
    challenge: 'Making heterogeneous model strengths additive, structured, and operational instead of noisy.',
    proof: ['Parallel agent dispatch', 'Cross-model synthesis', 'Dependency-aware task routing'],
    topics: ['AI agents', 'TypeScript', 'Orchestration', 'LLM systems'],
    githubUrl: 'https://github.com/danielsilvaperez/orcha',
    articleUrl: 'blog/agent-orcha.html',
    ctaLabel: 'READ BUILD NOTE',
  },
  {
    name: 'council-cli',
    eyebrow: 'Flagship 05',
    summary:
      'A multi-agent coding roundtable that turns model disagreement into a visible review process for architecture, implementation planning, and technical critique.',
    language: 'TypeScript',
    impact: 'Structured review flow',
    status: 'Decision support',
    challenge: 'Preserving shared context while letting specialist agents critique the same problem from meaningfully different angles.',
    proof: ['Shared context handoff', 'Multi-agent review ritual', 'Architecture-oriented critique loop'],
    topics: ['AI agents', 'Code review', 'Decision systems', 'Collaboration'],
    githubUrl: 'https://github.com/danielsilvaperez/council-cli',
    articleUrl: 'https://github.com/danielsilvaperez/council-cli',
    ctaLabel: 'VIEW REPOSITORY',
  },
];

class Portfolio {
  constructor() {
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    this.activeAnimations = [];
    this.focusableSelectors = [
      'a[href]',
      'button:not([disabled])',
      'textarea:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(',');

    document.body.classList.toggle('reduced-motion', this.prefersReducedMotion);

    this.initCanvas();
    this.initCursor();
    this.initNav();
    this.initGlitch();
    this.initTerminal();
    this.initScrollReveal();
    this.initModal();
    this.renderProjects();
    this.updateFooterYear();
    this.animate();
  }

  initCanvas() {
    this.canvas = document.getElementById('bg-canvas');
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });

    if (this.prefersReducedMotion) return;

    for (let i = 0; i < 160; i += 1) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2.5 + 0.5,
        speed: Math.random() * 0.5 + 0.12,
        opacity: Math.random() * 0.55 + 0.15,
        drift: (Math.random() - 0.5) * 0.3,
      });
    }
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  drawParticles() {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const accentColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent-color')
      .trim();

    // Draw connection lines between nearby particles
    const connectionDist = 120;
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < connectionDist) {
          this.ctx.globalAlpha = (1 - dist / connectionDist) * 0.12;
          this.ctx.strokeStyle = accentColor;
          this.ctx.lineWidth = 0.5;
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
          this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
          this.ctx.stroke();
        }
      }
    }

    // Draw particles
    this.ctx.fillStyle = accentColor;
    this.particles.forEach((particle) => {
      this.ctx.globalAlpha = particle.opacity;
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();

      // Add subtle glow to larger particles
      if (particle.size > 1.5) {
        this.ctx.globalAlpha = particle.opacity * 0.3;
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size * 3, 0, Math.PI * 2);
        this.ctx.fill();
      }

      particle.y -= particle.speed;
      particle.x += particle.drift;

      if (particle.y < -10) {
        particle.y = this.canvas.height + 10;
        particle.x = Math.random() * this.canvas.width;
      }
      if (particle.x < -10) particle.x = this.canvas.width + 10;
      if (particle.x > this.canvas.width + 10) particle.x = -10;
    });

    this.ctx.globalAlpha = 1;
  }

  initCursor() {
    this.cursor = document.querySelector('.cursor');
    this.follower = document.querySelector('.cursor-follower');

    if (!this.cursor || !this.follower || this.prefersReducedMotion || !this.hasFinePointer) {
      document.body.classList.remove('custom-cursor-active');
      if (this.cursor) this.cursor.hidden = true;
      if (this.follower) this.follower.hidden = true;
      return;
    }

    document.body.classList.add('custom-cursor-active');

    window.addEventListener(
      'mousemove',
      (event) => {
        const { clientX, clientY } = event;
        this.cursor.style.transform = `translate(${clientX}px, ${clientY}px)`;
        this.follower.style.transform = `translate(${clientX - 14}px, ${clientY - 14}px)`;
      },
      { passive: true },
    );

    document.body.addEventListener(
      'mouseover',
      (event) => {
        if (event.target.closest('a, button, .skill-tag, .repo-card')) {
          this.follower.style.width = '60px';
          this.follower.style.height = '60px';
          this.follower.style.background = 'rgba(0, 255, 106, 0.1)';
        }
      },
      { passive: true },
    );

    document.body.addEventListener(
      'mouseout',
      (event) => {
        if (event.target.closest('a, button, .skill-tag, .repo-card')) {
          this.follower.style.width = '40px';
          this.follower.style.height = '40px';
          this.follower.style.background = 'transparent';
        }
      },
      { passive: true },
    );
  }

  initNav() {
    const nav = document.getElementById('site-nav');
    if (!nav) return;

    const onScroll = () => {
      const heroHeight = window.innerHeight * 0.45;
      nav.classList.toggle('visible', window.scrollY > heroHeight);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  initGlitch() {
    const glitchEl = document.querySelector('.glitch');
    if (!glitchEl || this.prefersReducedMotion) return;

    const fire = (duration = 500) => {
      glitchEl.classList.add('is-glitching');
      window.setTimeout(() => glitchEl.classList.remove('is-glitching'), duration);
    };

    glitchEl.addEventListener('mouseenter', () => fire(600));

    // Fire immediately on page load after a brief delay
    window.setTimeout(() => fire(600), 1500);

    const schedule = () => {
      const delay = 3000 + Math.random() * 3000;
      this.glitchTimer = window.setTimeout(() => {
        fire(500);
        schedule();
      }, delay);
    };

    schedule();
  }

  initTerminal() {
    const terminal = document.getElementById('terminal-body');
    if (!terminal) return;

    const lines = [
      { text: '$ whoami', type: 'cmd' },
      { text: 'daniel_silva_perez  # systems-minded builder, CS @ MDC \'27', type: 'output' },
      { text: '$ cat focus_areas.txt', type: 'cmd' },
      { text: '→ agentic systems · trading infrastructure · inference runtimes', type: 'output' },
      { text: '$ cat flagship_projects.txt', type: 'cmd' },
      { text: '→ voltage-kalshi · live volatility trading stack', type: 'output' },
      { text: '→ whaleflow · low-latency Rust mirroring engine', type: 'output' },
      { text: '→ air-runtime · constrained-hardware inference runtime', type: 'output' },
      { text: '→ orcha · multi-agent execution orchestrator', type: 'output' },
      { text: '$ echo $STATUS', type: 'cmd' },
      { text: 'open to internships, new-grad roles, and ambitious systems work', type: 'accent' },
    ];

    const appendLine = (line) => {
      const el = document.createElement('div');
      el.className = `terminal-line terminal-${line.type}`;
      el.textContent = line.text;
      terminal.appendChild(el);
    };

    if (this.prefersReducedMotion) {
      lines.forEach(appendLine);
      return;
    }

    lines.forEach((line, index) => {
      const timer = window.setTimeout(() => {
        appendLine(line);
        if (index === lines.length - 1) {
          const cursorLine = document.createElement('div');
          cursorLine.className = 'terminal-line terminal-cmd';
          cursorLine.innerHTML = '$ <span class="terminal-cursor">▋</span>';
          terminal.appendChild(cursorLine);
        }
      }, index * 260);
      this.activeAnimations.push(timer);
    });
  }

  initScrollReveal() {
    const sections = document.querySelectorAll('section');
    if (!sections.length) return;

    if (this.prefersReducedMotion || !('IntersectionObserver' in window)) {
      sections.forEach((section) => section.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.12 },
    );

    sections.forEach((section) => observer.observe(section));
  }

  renderProjects() {
    const container = document.getElementById('repos');
    if (!container) return;

    container.innerHTML = '';

    FLAGSHIP_PROJECTS.forEach((project) => {
      const card = document.createElement('article');
      card.className = 'repo-card';

      const eyebrow = document.createElement('p');
      eyebrow.className = 'repo-eyebrow';
      eyebrow.textContent = project.eyebrow;

      const title = document.createElement('h3');
      title.textContent = project.name;

      const summary = document.createElement('p');
      summary.textContent = project.summary;

      const proofList = document.createElement('ul');
      proofList.className = 'project-proof-list';
      project.proof.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        proofList.appendChild(li);
      });

      const footer = document.createElement('div');
      footer.className = 'repo-card-footer';

      const meta = document.createElement('div');
      meta.className = 'repo-meta';
      meta.innerHTML = `
        <span class="repo-lang">${project.language}</span>
        <span class="repo-impact">${project.impact}</span>
      `;

      const detailsBtn = document.createElement('button');
      detailsBtn.className = 'repo-details-btn';
      detailsBtn.type = 'button';
      detailsBtn.textContent = 'DETAILS';
      detailsBtn.addEventListener('click', () => this.openModal(project, detailsBtn));

      footer.append(meta, detailsBtn);
      card.append(eyebrow, title, summary, proofList, footer);
      container.appendChild(card);
    });
  }

  initModal() {
    this.modal = document.getElementById('modal-overlay');
    if (!this.modal) return;

    this.modalName = document.getElementById('modal-name');
    this.modalStats = document.getElementById('modal-stats');
    this.modalDescription = document.getElementById('modal-description');
    this.modalTopics = document.getElementById('modal-topics');
    this.modalActions = document.getElementById('modal-actions');
    this.modalChallenge = document.getElementById('modal-challenge');
    this.modalProof = document.getElementById('modal-proof');
    this.modalClose = document.getElementById('modal-close');

    const close = () => this.closeModal();

    if (this.modalClose) this.modalClose.addEventListener('click', close);

    this.modal.addEventListener('click', (event) => {
      if (event.target === this.modal) close();
    });

    document.addEventListener('keydown', (event) => {
      if (!this.modal.classList.contains('open')) return;
      if (event.key === 'Escape') close();
      if (event.key === 'Tab') this.maintainFocus(event);
    });
  }

  openModal(project, trigger) {
    if (!this.modal) return;

    this.lastFocusedElement = trigger || document.activeElement;

    this.modalName.textContent = project.name;
    this.modalDescription.textContent = project.summary;
    this.modalChallenge.textContent = project.challenge;
    this.modalProof.innerHTML = '';
    project.proof.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      this.modalProof.appendChild(li);
    });

    this.modalStats.innerHTML = `
      <span class="modal-stat modal-stat-lang">${project.language}</span>
      <span class="modal-stat">${project.status}</span>
      <span class="modal-stat">${project.impact}</span>
    `;

    this.modalTopics.innerHTML = '';
    project.topics.forEach((topic) => {
      const tag = document.createElement('span');
      tag.className = 'modal-topic';
      tag.textContent = topic;
      this.modalTopics.appendChild(tag);
    });

    this.modalActions.innerHTML = '';

    const githubBtn = document.createElement('a');
    githubBtn.className = 'modal-btn modal-btn-primary';
    githubBtn.href = project.githubUrl;
    githubBtn.target = '_blank';
    githubBtn.rel = 'noopener';
    githubBtn.textContent = 'VIEW ON GITHUB';

    this.modalActions.append(githubBtn);

    if (project.githubUrl !== project.articleUrl) {
      const articleBtn = document.createElement('a');
      articleBtn.className = 'modal-btn modal-btn-secondary';
      articleBtn.href = project.articleUrl;
      articleBtn.target = project.articleUrl.startsWith('http') ? '_blank' : '_self';
      articleBtn.rel = project.articleUrl.startsWith('http') ? 'noopener' : '';
      articleBtn.textContent = project.ctaLabel;
      
      this.modalActions.append(articleBtn);
    }

    this.modal.classList.add('open');
    document.body.classList.add('modal-open');
    this.modal.setAttribute('aria-hidden', 'false');

    const focusTarget = this.modalClose || githubBtn;
    if (focusTarget) focusTarget.focus();
  }

  closeModal() {
    if (!this.modal) return;
    this.modal.classList.remove('open');
    this.modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (this.lastFocusedElement && typeof this.lastFocusedElement.focus === 'function') {
      this.lastFocusedElement.focus();
    }
  }

  maintainFocus(event) {
    const focusable = [...this.modal.querySelectorAll(this.focusableSelectors)].filter(
      (element) => !element.hasAttribute('hidden'),
    );
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  updateFooterYear() {
    const yearEl = document.getElementById('copyright-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  animate() {
    if (this.prefersReducedMotion) return;
    this.drawParticles();
    this.rafId = window.requestAnimationFrame(() => this.animate());
  }

  destroy() {
    window.cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.glitchTimer);
    this.activeAnimations.forEach((timer) => window.clearTimeout(timer));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Portfolio();
});
