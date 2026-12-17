import { BLOG_POSTS, PROFILE } from './js/data.js';
import { initSharedShell, copyText, announceStatus } from './js/shared.js';

function formatDate(iso) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function initBlogIndex() {
  const grid = document.getElementById('blog-grid');
  const searchInput = document.getElementById('blog-search');
  const countEl = document.getElementById('blog-count');
  const filterButtons = Array.from(document.querySelectorAll('.filter-pill[data-topic]'));

  if (!grid) return;

  let activeTopic = 'ALL';
  let searchQuery = '';

  const updateFilterPressedState = () => {
    filterButtons.forEach((btn) => {
      const isSelected = (btn.dataset.topic || 'ALL') === activeTopic;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
  };

  const renderPosts = () => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = BLOG_POSTS.filter((post) => {
      const matchesTopic = activeTopic === 'ALL' || post.tag === activeTopic;
      if (!matchesTopic) return false;
      if (!normalizedQuery) return true;

      const haystack = `${post.title} ${post.tag} ${post.excerpt} ${post.slug}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    grid.textContent = '';

    if (countEl) {
      const noun = filtered.length === 1 ? 'note' : 'notes';
      const topicSuffix = activeTopic === 'ALL' ? '' : ` in ${activeTopic}`;
      const querySuffix = normalizedQuery ? ` matching "${searchQuery.trim()}"` : '';
      countEl.textContent = `Showing ${filtered.length} of ${BLOG_POSTS.length} engineering ${noun}${topicSuffix}${querySuffix}`;
    }

    if (!filtered.length) {
      const emptyCard = document.createElement('div');
      emptyCard.className = 'author-cta-card';

      const emptyHeading = document.createElement('h2');
      emptyHeading.textContent = 'No matching engineering notes';

      const emptyCopy = document.createElement('p');
      emptyCopy.textContent = `No articles matched your current filter. Reset the filter to browse all ${BLOG_POSTS.length} technical build notes.`;

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn btn-secondary';
      resetBtn.textContent = 'Reset Filters';
      resetBtn.addEventListener('click', () => {
        activeTopic = 'ALL';
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        updateFilterPressedState();
        renderPosts();
        announceStatus(`Showing all ${BLOG_POSTS.length} engineering notes.`);
        searchInput?.focus();
      });

      emptyCard.append(emptyHeading, emptyCopy, resetBtn);
      grid.appendChild(emptyCard);
      return;
    }

    filtered.forEach((post) => {
      const card = document.createElement('a');
      card.className = 'blog-card';
      card.href = post.href;

      const meta = document.createElement('div');
      meta.className = 'blog-card-meta';

      const tag = document.createElement('span');
      tag.className = 'blog-card-tag';
      tag.textContent = post.tag;

      const dateSpan = document.createElement('time');
      dateSpan.dateTime = post.date;
      dateSpan.textContent = formatDate(post.date);

      const readSpan = document.createElement('span');
      readSpan.textContent = post.readTime;

      meta.append(tag, dateSpan, readSpan);

      const title = document.createElement('h2');
      title.textContent = post.title;

      const excerpt = document.createElement('p');
      excerpt.textContent = post.excerpt;

      const readMore = document.createElement('span');
      readMore.className = 'blog-card-read';
      readMore.textContent = 'READ BUILD NOTE →';

      card.append(meta, title, excerpt, readMore);
      grid.appendChild(card);
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTopic = btn.dataset.topic || 'ALL';
      updateFilterPressedState();
      renderPosts();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      renderPosts();
    });
  }

  updateFilterPressedState();
  renderPosts();
}

function initReadingProgress() {
  const progressEl = document.getElementById('read-progress');
  if (!progressEl) return;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = null;

  const updateProgress = () => {
    rafId = null;
    if (reducedMotionQuery.matches) {
      progressEl.hidden = true;
      progressEl.style.transform = 'scaleX(0)';
      return;
    }

    progressEl.hidden = false;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };

  const scheduleUpdate = () => {
    if (reducedMotionQuery.matches || rafId !== null) return;
    rafId = window.requestAnimationFrame(updateProgress);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', updateProgress);
  } else if (typeof reducedMotionQuery.addListener === 'function') {
    reducedMotionQuery.addListener(updateProgress);
  }

  updateProgress();
}

function initCodeCopyButtons() {
  const wrappers = document.querySelectorAll('.code-block-wrap');
  const timers = new WeakMap();

  wrappers.forEach((wrap, index) => {
    if (wrap.querySelector('.code-block-toolbar')) return;

    const pre = wrap.querySelector('pre');
    const code = pre?.querySelector('code');
    if (!pre || !code) return;

    const labelText =
      wrap.dataset.codeLabel ||
      pre.getAttribute('aria-label') ||
      `Snippet ${index + 1}`;

    const toolbar = document.createElement('div');
    toolbar.className = 'code-block-toolbar';

    const labelSpan = document.createElement('span');
    labelSpan.textContent = labelText;

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'code-copy-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.setAttribute('aria-label', `Copy ${labelText}`);

    copyBtn.addEventListener('click', async () => {
      const text = code.textContent ? code.textContent.trimEnd() : '';
      if (!text) return;

      const ok = await copyText(text);
      window.clearTimeout(timers.get(copyBtn));

      if (ok) {
        copyBtn.textContent = 'Copied';
        copyBtn.classList.add('is-copied');
        announceStatus(`Copied ${labelText} to clipboard.`);
      } else {
        copyBtn.textContent = 'Copy failed';
        announceStatus(`Clipboard permission unavailable for ${labelText}.`);
      }

      timers.set(
        copyBtn,
        window.setTimeout(() => {
          copyBtn.textContent = 'Copy';
          copyBtn.classList.remove('is-copied');
        }, 2000),
      );
    });

    toolbar.append(labelSpan, copyBtn);
    wrap.prepend(toolbar);
  });
}

function initBlogModule() {
  const { page } = initSharedShell();

  if (page === 'blog') {
    initBlogIndex();
  } else if (page === 'article') {
    initReadingProgress();
    initCodeCopyButtons();
  }

  // Ensure email links remain synced if any dynamic attributes are needed
  const mailLinks = document.querySelectorAll('[data-mailto-sde]');
  mailLinks.forEach((link) => {
    link.setAttribute(
      'href',
      `mailto:${PROFILE.email}?subject=${encodeURIComponent(PROFILE.mailtoSubject)}`,
    );
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBlogModule);
} else {
  initBlogModule();
}
