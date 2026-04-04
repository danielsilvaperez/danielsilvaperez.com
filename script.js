/**
 * PREMIUM INTERACTIVE LOGIC - PORTFOLIO 2026
 * - Moving Stars Canvas
 * - Custom Cursor Smoothing
 * - Intersection Observer for Scroll Reveals
 * - GitHub Repo Fetching with Meta Data
 */

class Portfolio {
  constructor() {
    this.initCanvas();
    this.initCursor();
    this.initScrollReveal();
    this.fetchRepos();
    this.animate();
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
    this.ctx.fillStyle = '#00ff6a';
    this.particles.forEach(p => {
      this.ctx.globalAlpha = p.opacity;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fill();

      // Update position
      p.y -= p.speed;
      if (p.y < 0) p.y = this.canvas.height;
    });
    this.ctx.globalAlpha = 1;
  }

  // --- CUSTOM CURSOR ---
  initCursor() {
    this.cursor = document.querySelector('.cursor');
    this.follower = document.querySelector('.cursor-follower');
    
    window.addEventListener('mousemove', (e) => {
      const x = e.clientX;
      const y = e.clientY;
      
      this.cursor.style.transform = `translate(${x}px, ${y}px)`;
      this.follower.style.transform = `translate(${x - 14}px, ${y - 14}px)`;
    });

    // Hover effects
    document.querySelectorAll('a, .skill-tag').forEach(el => {
      el.addEventListener('mouseenter', () => {
        this.follower.style.width = '60px';
        this.follower.style.height = '60px';
        this.follower.style.background = 'rgba(0, 255, 106, 0.1)';
      });
      el.addEventListener('mouseleave', () => {
        this.follower.style.width = '40px';
        this.follower.style.height = '40px';
        this.follower.style.background = 'transparent';
      });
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
  async fetchRepos() {
    const container = document.getElementById('repos');
    if (!container) return;
    
    try {
      const response = await fetch('https://api.github.com/users/danielsilvaperez/repos?sort=updated&per_page=6');
      if (!response.ok) throw new Error('API Error');
      
      const repos = await response.json();
      container.innerHTML = ''; // Clear skeleton if any

      repos.forEach(repo => {
        const card = document.createElement('div');
        card.className = 'repo-card';
        card.innerHTML = `
          <h3><a href="${repo.html_url}" target="_blank" rel="noopener">${repo.name}</a></h3>
          <p>${repo.description || 'Exploring the frontiers of engineering and autonomous systems.'}</p>
          <div class="repo-meta">
            <span class="repo-lang">${repo.language || 'Code'}</span>
            <span class="repo-stars">★ ${repo.stargazers_count}</span>
          </div>
        `;
        container.appendChild(card);
      });
    } catch (err) {
      console.error('Failed to fetch repos', err);
      container.innerHTML = '<p style="color: var(--accent-pink)">Project stream temporarily offline.</p>';
    }
  }

  animate() {
    this.drawParticles();
    requestAnimationFrame(() => this.animate());
  }
}

// Start
window.addEventListener('DOMContentLoaded', () => {
  new Portfolio();
});