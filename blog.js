/**
 * BLOG PAGE - PORTFOLIO 2026
 * Static post data + rendering. Add new posts to the POSTS array.
 * Each post can optionally link to a separate /blog/{slug}.html page.
 */

const POSTS = [
  {
    slug: 'trading-core',
    title: 'Inside trading-core: Building a Kalshi BTC Volatility Bot',
    date: '2026-03-18',
    readTime: '9 min read',
    tag: 'TRADING',
    excerpt:
      `Kalshi is a regulated prediction market — you're not trading BTC itself, you're trading binary contracts on whether BTC closes above or below a level. The edge is forecasting volatility, not price direction. This is how I built trading-core: a LightGBM + PatchTST Transformer ensemble running on live Kraken WebSocket data, deployed with real capital.`,
    href: 'blog/trading-core.html',
  },
  {
    slug: 'adaptive-inference',
    title: 'Adaptive Inference at the Edge: Speculative Decoding and KV-Cache Compression',
    date: '2026-02-04',
    readTime: '10 min read',
    tag: 'EDGE AI',
    excerpt:
      `The problem with running LLMs on edge devices isn't the model — it's the runtime. Most inference stacks are designed for data centers with 40GB of HBM and a 400W power envelope. adaptive-inference-runtime packages three techniques — smart routing, speculative decoding, and KV-cache compression — into a single Python runtime that actually fits constrained hardware.`,
    href: 'blog/adaptive-inference.html',
  },
  {
    slug: 'agent-orcha',
    title: 'Orchestrating Four AI Agents: Building agent-orcha and The Council',
    date: '2026-01-12',
    readTime: '8 min read',
    tag: 'AI AGENTS',
    excerpt:
      `Every LLM has a different failure mode. Claude reasons carefully but sometimes over-hedges. Codex writes tight code but misses architectural concerns. Gemini synthesises well but hallucinates details. Kimi holds long context but loses coherence. What if you could run all four in parallel and let them disagree? That's agent-orcha.`,
    href: 'blog/agent-orcha.html',
  },
];

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function renderPosts() {
  const grid = document.getElementById('blog-grid');
  if (!grid) return;

  POSTS.forEach(post => {
    const card = document.createElement('a');
    card.className = 'blog-card';
    // Link to individual post page if it exists, otherwise no navigation
    card.href = post.href || '#';
    if (!post.href) {
      card.addEventListener('click', e => e.preventDefault());
      card.style.cursor = 'default';
    }

    const meta = document.createElement('div');
    meta.className = 'blog-card-meta';

    const tag = document.createElement('span');
    tag.className = 'blog-card-tag';
    tag.textContent = post.tag;

    const date = document.createElement('span');
    date.textContent = formatDate(post.date);

    const rt = document.createElement('span');
    rt.textContent = post.readTime;

    meta.appendChild(tag);
    meta.appendChild(date);
    meta.appendChild(rt);

    const title = document.createElement('h3');
    title.textContent = post.title;

    const excerpt = document.createElement('p');
    excerpt.textContent = post.excerpt;

    const readMore = document.createElement('span');
    readMore.className = 'blog-card-read';
    readMore.textContent = post.href ? 'READ MORE →' : 'COMING SOON';

    card.appendChild(meta);
    card.appendChild(title);
    card.appendChild(excerpt);
    card.appendChild(readMore);
    grid.appendChild(card);
  });
}

function initBlogPage() {
  // Canvas background (reuse same particle logic)
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const particles = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 150; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2,
        speed: Math.random() * 0.5 + 0.1,
        opacity: Math.random() * 0.5 + 0.1,
      });
    }

    const accentColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent-color').trim();

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = accentColor;
      particles.forEach(p => {
        ctx.globalAlpha = p.opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        p.y -= p.speed;
        if (p.y < 0) p.y = canvas.height;
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    };
    draw();
  }

  // Custom cursor
  const cursor = document.querySelector('.cursor');
  const follower = document.querySelector('.cursor-follower');
  if (cursor && follower) {
    document.body.classList.add('custom-cursor-active');
    window.addEventListener('mousemove', (e) => {
      cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      follower.style.transform = `translate(${e.clientX - 14}px, ${e.clientY - 14}px)`;
    }, { passive: true });
  }

  // Footer year
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  renderPosts();
}

document.addEventListener('DOMContentLoaded', initBlogPage);
