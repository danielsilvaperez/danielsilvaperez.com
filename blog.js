const POSTS = [
  {
    slug: 'trading-core',
    title: 'Inside trading-core: Building a Kalshi BTC Volatility Bot',
    date: '2026-03-18',
    readTime: '9 min read',
    tag: 'TRADING',
    excerpt:
      `Kalshi is a regulated prediction market — you are not trading BTC itself, you are trading binary contracts on whether BTC closes above or below a level. The edge is forecasting volatility, not price direction. This is how I built trading-core: a LightGBM + PatchTST Transformer ensemble running on live Kraken WebSocket data and deployed with real capital.`,
    href: 'blog/trading-core.html',
  },
  {
    slug: 'adaptive-inference',
    title: 'Adaptive Inference at the Edge: Speculative Decoding and KV-Cache Compression',
    date: '2026-02-04',
    readTime: '10 min read',
    tag: 'EDGE AI',
    excerpt:
      `The bottleneck for edge LLM workloads is usually the runtime, not the model. adaptive-inference-runtime packages smart routing, speculative decoding, and KV-cache compression into a single Python runtime that better fits constrained hardware.`,
    href: 'blog/adaptive-inference.html',
  },
  {
    slug: 'agent-orcha',
    title: 'Orchestrating Four AI Agents: Building agent-orcha and The Council',
    date: '2026-01-12',
    readTime: '8 min read',
    tag: 'AI AGENTS',
    excerpt:
      `Every LLM fails differently. agent-orcha explores what happens when Codex, Claude, Gemini, and Kimi work in parallel and are forced into an explicit synthesis loop instead of hidden disagreement.`,
    href: 'blog/agent-orcha.html',
  },
];

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function renderPosts() {
  const grid = document.getElementById('blog-grid');
  if (!grid) return;

  POSTS.forEach((post) => {
    const card = document.createElement('a');
    card.className = 'blog-card';
    card.href = post.href || '#';

    if (!post.href) {
      card.addEventListener('click', (event) => event.preventDefault());
      card.setAttribute('aria-disabled', 'true');
    }

    card.innerHTML = `
      <div class="blog-card-meta">
        <span class="blog-card-tag">${post.tag}</span>
        <span>${formatDate(post.date)}</span>
        <span>${post.readTime}</span>
      </div>
      <h3>${post.title}</h3>
      <p>${post.excerpt}</p>
      <span class="blog-card-read">${post.href ? 'READ MORE →' : 'COMING SOON'}</span>
    `;

    grid.appendChild(card);
  });
}

function initBackground(prefersReducedMotion) {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const particles = [];

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (prefersReducedMotion) return;

  for (let i = 0; i < 110; i += 1) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2,
      speed: Math.random() * 0.4 + 0.08,
      opacity: Math.random() * 0.45 + 0.1,
    });
  }

  const accentColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--accent-color')
    .trim();

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = accentColor;
    particles.forEach((particle) => {
      ctx.globalAlpha = particle.opacity;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      particle.y -= particle.speed;
      if (particle.y < 0) particle.y = canvas.height;
    });
    ctx.globalAlpha = 1;
    window.requestAnimationFrame(draw);
  };

  draw();
}

function initCursor(prefersReducedMotion) {
  const cursor = document.querySelector('.cursor');
  const follower = document.querySelector('.cursor-follower');
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (!cursor || !follower || prefersReducedMotion || !hasFinePointer) {
    document.body.classList.remove('custom-cursor-active');
    if (cursor) cursor.hidden = true;
    if (follower) follower.hidden = true;
    return;
  }

  document.body.classList.add('custom-cursor-active');

  window.addEventListener(
    'mousemove',
    (event) => {
      cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      follower.style.transform = `translate(${event.clientX - 14}px, ${event.clientY - 14}px)`;
    },
    { passive: true },
  );
}

function initBlogPage() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.toggle('reduced-motion', prefersReducedMotion);

  initBackground(prefersReducedMotion);
  initCursor(prefersReducedMotion);

  const yearEl = document.getElementById('copyright-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  renderPosts();
}

document.addEventListener('DOMContentLoaded', initBlogPage);
