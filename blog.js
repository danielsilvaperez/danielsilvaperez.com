/**
 * BLOG PAGE - PORTFOLIO 2026
 * Static post data + rendering. Add new posts to the POSTS array.
 * Each post can optionally link to a separate /blog/{slug}.html page.
 */

const POSTS = [
  {
    slug: 'trading-agents-solana',
    title: 'Building Sub-200ms Trading Agents on Solana',
    date: '2026-03-18',
    readTime: '8 min read',
    tag: 'TRADING',
    excerpt:
      `Most trading bots are slow because they're built like web apps. Getting to sub-200ms on Solana means rethinking the entire stack — from RPC selection and account subscription strategies to transaction assembly and retry logic. Here's what I learned building one end-to-end.`,
    href: null, // set to 'blog/trading-agents-solana.html' when the post page exists
  },
  {
    slug: 'wasm-webgpu-inference',
    title: 'Edge Inference with WASM + WebGPU: A Practical Guide',
    date: '2026-02-04',
    readTime: '11 min read',
    tag: 'EDGE AI',
    excerpt:
      'Running ML models at the edge has historically meant ONNX Runtime on mobile or TFLite on embedded chips. WebAssembly + WebGPU changes that equation entirely — you get near-native throughput in a browser tab with zero install friction. This is how I compiled a quantised Whisper variant to WASM and ran it on a $35 device.',
    href: null,
  },
  {
    slug: 'fault-tolerant-data-pipelines',
    title: 'Designing Fault-Tolerant Pipelines for Real-Time Financial Data',
    date: '2026-01-12',
    readTime: '6 min read',
    tag: 'SYSTEMS',
    excerpt:
      'Financial data pipelines have a deceptive reliability requirement: a 99.9% uptime sounds fine until you realise that 0.1% failure during market open costs real money. This post covers the checkpointing, idempotency, and back-pressure patterns I use to build pipelines that stay coherent under load and recover gracefully from partial failures.',
    href: null,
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
