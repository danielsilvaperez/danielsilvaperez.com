import { PROFILE, FLAGSHIP_PROJECTS, BLOG_POSTS } from './data.js';

const MOBILE_MEDIA_QUERY = '(max-width: 768px)';

let statusClearTimer = null;

function ensureStatusAnnouncer() {
  let announcer = document.getElementById('status-announcer');
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'status-announcer';
    announcer.className = 'visually-hidden';
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    document.body.appendChild(announcer);
  }
  return announcer;
}

export function announceStatus(message) {
  const announcer = ensureStatusAnnouncer();
  announcer.textContent = '';
  window.clearTimeout(statusClearTimer);
  window.requestAnimationFrame(() => {
    announcer.textContent = message;
  });
  statusClearTimer = window.setTimeout(() => {
    announcer.textContent = '';
  }, 4000);
}

export async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.insetBlockStart = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    textarea.remove();
  }
  return copied;
}

export function attachDialogLightDismiss(dialog) {
  if (!dialog || dialog.dataset.lightDismissBound === 'true') return;
  dialog.dataset.lightDismissBound = 'true';

  if ('closedBy' in HTMLDialogElement.prototype) {
    if (!dialog.hasAttribute('closedby')) {
      dialog.setAttribute('closedby', 'any');
    }
    return;
  }

  let pointerDownOutside = false;

  const isOutsideDialogBounds = (event) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientY < rect.top ||
      event.clientY > rect.bottom ||
      event.clientX < rect.left ||
      event.clientX > rect.right
    );
  };

  dialog.addEventListener('pointerdown', (event) => {
    pointerDownOutside = event.target === dialog && isOutsideDialogBounds(event);
  });

  dialog.addEventListener('pointerup', (event) => {
    if (pointerDownOutside && event.target === dialog && isOutsideDialogBounds(event)) {
      dialog.close();
    }
    pointerDownOutside = false;
  });

  dialog.addEventListener('pointercancel', () => {
    pointerDownOutside = false;
  });
}

function resolveRoute(basePath, target) {
  if (!target) return `${basePath}index.html`;
  if (/^(https?:|mailto:|#)/.test(target)) return target;
  return `${basePath}${target}`;
}

function initHeaderNavigation(page, basePath) {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const logoLink = header.querySelector('.brand-link, [data-logo-link]');
  if (logoLink) {
    logoLink.setAttribute('href', page === 'home' ? '#top' : `${basePath}index.html`);
    if (page === 'home') {
      logoLink.setAttribute('aria-current', 'page');
    } else {
      logoLink.removeAttribute('aria-current');
    }
  }

  const navLinks = header.querySelectorAll('.site-menu a[data-nav-target], .site-menu a[data-rel-href]');
  navLinks.forEach((link) => {
    const target = link.dataset.navTarget;
    const relHref = link.dataset.relHref;

    if (relHref) {
      link.setAttribute('href', resolveRoute(basePath, relHref));
    } else if (target) {
      const map = {
        projects: page === 'home' ? '#projects' : `${basePath}index.html#projects`,
        sandbox: page === 'home' ? '#sandbox' : `${basePath}index.html#sandbox`,
        about: page === 'home' ? '#about' : `${basePath}index.html#about`,
        contact: page === 'home' ? '#contact' : `${basePath}index.html#contact`,
        blog: `${basePath}blog.html`,
      };
      if (map[target]) {
        link.setAttribute('href', map[target]);
      }
    }

    if ((page === 'blog' || page === 'article') && target === 'blog') {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  const menuButton = header.querySelector('.menu-button, [data-menu-toggle]');
  const siteMenu = document.getElementById('site-menu');
  if (!menuButton || !siteMenu) return;

  const supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover');
  const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
  let fallbackOpen = false;

  const closeFallbackMenu = () => {
    fallbackOpen = false;
    siteMenu.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
  };

  const syncMenuMode = () => {
    const isMobile = mq.matches;

    if (!isMobile) {
      if (supportsPopover && siteMenu.matches(':popover-open')) {
        try {
          siteMenu.hidePopover();
        } catch {
          // Ignore if already closed
        }
      }
      siteMenu.removeAttribute('popover');
      siteMenu.hidden = false;
      fallbackOpen = false;
      menuButton.setAttribute('aria-expanded', 'false');
      return;
    }

    if (supportsPopover) {
      siteMenu.hidden = false;
      siteMenu.setAttribute('popover', 'auto');
      const isOpen = siteMenu.matches(':popover-open');
      menuButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    } else {
      siteMenu.removeAttribute('popover');
      siteMenu.hidden = !fallbackOpen;
      menuButton.setAttribute('aria-expanded', fallbackOpen ? 'true' : 'false');
    }
  };

  if (supportsPopover) {
    siteMenu.addEventListener('toggle', (event) => {
      if (!mq.matches) return;
      menuButton.setAttribute('aria-expanded', event.newState === 'open' ? 'true' : 'false');
    });
  } else {
    menuButton.removeAttribute('popovertarget');
    menuButton.removeAttribute('popovertargetaction');
    menuButton.addEventListener('click', (event) => {
      if (!mq.matches) return;
      event.stopPropagation();
      fallbackOpen = !fallbackOpen;
      siteMenu.hidden = !fallbackOpen;
      menuButton.setAttribute('aria-expanded', fallbackOpen ? 'true' : 'false');
    });

    document.addEventListener('click', (event) => {
      if (!mq.matches || !fallbackOpen) return;
      if (!siteMenu.contains(event.target) && !menuButton.contains(event.target)) {
        closeFallbackMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mq.matches && fallbackOpen) {
        closeFallbackMenu();
        menuButton.focus();
      }
    });
  }

  siteMenu.addEventListener('click', (event) => {
    if (!mq.matches) return;
    if (event.target.closest('a')) {
      if (supportsPopover && siteMenu.matches(':popover-open')) {
        try {
          siteMenu.hidePopover();
        } catch {
          // Ignore
        }
      } else if (!supportsPopover) {
        closeFallbackMenu();
      }
    }
  });

  syncMenuMode();
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', syncMenuMode);
  } else if (typeof mq.addListener === 'function') {
    mq.addListener(syncMenuMode);
  }
}

function buildCommandItems(page, basePath) {
  const navPrefix = page === 'home' ? '' : `${basePath}index.html`;

  const sectionItems = [
    {
      id: 'nav-projects',
      group: 'Navigate',
      title: 'Engineering Workbench',
      meta: '#projects · 5 flagship systems',
      keywords: 'projects flagship workbench systems',
      run: () => {
        window.location.href = `${navPrefix}#projects`;
      },
    },
    {
      id: 'nav-sandbox',
      group: 'Navigate',
      title: 'Interactive Systems Sandbox',
      meta: '#sandbox · air-runtime & orcha lab',
      keywords: 'sandbox simulation air-runtime orcha kv cache',
      run: () => {
        window.location.href = `${navPrefix}#sandbox`;
      },
    },
    {
      id: 'nav-about',
      group: 'Navigate',
      title: 'FIU Summer 2027, Stack & CLI Terminal',
      meta: '#about · education & skills matrix',
      keywords: 'about education fiu mdc computer science skills terminal',
      run: () => {
        window.location.href = `${navPrefix}#about`;
      },
    },
    {
      id: 'nav-contact',
      group: 'Navigate',
      title: 'SDE Internship Contact',
      meta: '#contact · email, LinkedIn, GitHub',
      keywords: 'contact sde internship resume email',
      run: () => {
        window.location.href = `${navPrefix}#contact`;
      },
    },
    {
      id: 'nav-blog',
      group: 'Navigate',
      title: 'Engineering Notes (Blog)',
      meta: `${BLOG_POSTS.length} technical build notes`,
      keywords: 'blog writing notes articles',
      run: () => {
        window.location.href = `${basePath}blog.html`;
      },
    },
  ];

  const projectItems = FLAGSHIP_PROJECTS.map((project) => ({
    id: `project-${project.slug}`,
    group: 'Inspect System',
    title: project.name,
    meta: `${project.language} · ${project.impact}`,
    keywords: `${project.name} ${project.language} ${project.topics.join(' ')}`,
    run: () => {
      if (page === 'home') {
        window.dispatchEvent(
          new CustomEvent('dsp:open-project', { detail: { slug: project.slug } }),
        );
      } else {
        window.location.href = `${basePath}index.html?project=${encodeURIComponent(project.slug)}#projects`;
      }
    },
  }));

  const postItems = BLOG_POSTS.map((post) => ({
    id: `post-${post.slug}`,
    group: 'Build Notes',
    title: post.title,
    meta: `${post.tag} · ${post.readTime}`,
    keywords: `${post.title} ${post.tag} ${post.slug}`,
    run: () => {
      window.location.href = resolveRoute(basePath, post.href);
    },
  }));

  const actionItems = [
    {
      id: 'action-copy-email',
      group: 'Actions',
      title: `Copy Email (${PROFILE.email})`,
      meta: 'Clipboard · SDE Internship inquiries',
      keywords: 'copy email mail contact resume',
      run: async () => {
        const ok = await copyText(PROFILE.email);
        announceStatus(
          ok
            ? `Email address ${PROFILE.email} copied to clipboard.`
            : `Email address: ${PROFILE.email}`,
        );
      },
    },
    {
      id: 'action-github',
      group: 'Actions',
      title: 'Open GitHub Profile',
      meta: 'github.com/danielsilvaperez',
      keywords: 'github code repositories',
      run: () => {
        window.open(PROFILE.github, '_blank', 'noopener,noreferrer');
      },
    },
    {
      id: 'action-linkedin',
      group: 'Actions',
      title: 'Open LinkedIn Profile',
      meta: 'linkedin.com/in/daniel-silva-perez',
      keywords: 'linkedin profile experience',
      run: () => {
        window.open(PROFILE.linkedin, '_blank', 'noopener,noreferrer');
      },
    },
  ];

  return [...projectItems, ...sectionItems, ...postItems, ...actionItems];
}

function ensureCommandDialog() {
  let dialog = document.getElementById('cmd-dialog');
  if (dialog) return dialog;

  dialog = document.createElement('dialog');
  dialog.id = 'cmd-dialog';
  dialog.className = 'cmd-dialog';
  dialog.setAttribute('closedby', 'any');
  dialog.setAttribute('aria-labelledby', 'cmd-title');

  const surface = document.createElement('div');
  surface.className = 'dialog-surface cmd-surface';

  const header = document.createElement('div');
  header.className = 'cmd-header';

  const title = document.createElement('h2');
  title.id = 'cmd-title';
  title.className = 'cmd-title';
  title.textContent = 'Command Palette';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'dialog-close';
  closeBtn.id = 'cmd-close';
  closeBtn.setAttribute('aria-label', 'Close command palette');
  closeBtn.textContent = '×';

  header.append(title, closeBtn);

  const searchWrap = document.createElement('div');
  searchWrap.className = 'cmd-search-wrap';

  const label = document.createElement('label');
  label.htmlFor = 'cmd-input';
  label.className = 'visually-hidden';
  label.textContent = 'Filter commands, projects, and build notes';

  const input = document.createElement('input');
  input.id = 'cmd-input';
  input.className = 'cmd-input';
  input.type = 'text';
  input.setAttribute('role', 'searchbox');
  input.setAttribute('aria-label', 'Filter commands, projects, and build notes');
  input.placeholder = 'Jump to project, sandbox, FIU timeline, or build note...';
  input.autocomplete = 'off';
  input.spellcheck = false;

  searchWrap.append(label, input);

  const list = document.createElement('ul');
  list.id = 'cmd-list';
  list.className = 'cmd-list';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', 'Command palette actions');

  const hint = document.createElement('div');
  hint.className = 'cmd-footer';
  hint.innerHTML =
    '<span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> select</span><span><kbd>Esc</kbd> close</span>';

  surface.append(header, searchWrap, list, hint);
  dialog.appendChild(surface);
  document.body.appendChild(dialog);
  return dialog;
}

function initCommandPalette(page, basePath) {
  const dialog = ensureCommandDialog();
  attachDialogLightDismiss(dialog);

  const input = dialog.querySelector('#cmd-input');
  const list = dialog.querySelector('#cmd-list');
  const closeBtn = dialog.querySelector('#cmd-close');
  const triggers = document.querySelectorAll('[data-cmd-open]');

  if (!input || !list) return;

  if (input.type === 'search') {
    input.type = 'text';
  }

  const allItems = buildCommandItems(page, basePath);
  let filteredItems = [...allItems];
  let activeIndex = 0;

  const updateActiveItem = () => {
    const options = list.querySelectorAll('.cmd-option');
    options.forEach((btn, index) => {
      const active = index === activeIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) {
        btn.scrollIntoView({ block: 'nearest' });
      }
    });
  };

  const executeItem = (item) => {
    if (!item) return;
    dialog.close();
    item.run();
  };

  const renderList = (query) => {
    const normalized = query.trim().toLowerCase();
    filteredItems = normalized
      ? allItems.filter((item) =>
          `${item.group} ${item.title} ${item.meta} ${item.keywords}`
            .toLowerCase()
            .includes(normalized),
        )
      : [...allItems];

    activeIndex = 0;
    list.textContent = '';

    if (!filteredItems.length) {
      const empty = document.createElement('li');
      empty.className = 'cmd-empty';
      empty.textContent = 'No matching commands or systems.';
      list.appendChild(empty);
      return;
    }

    filteredItems.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'cmd-item';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmd-option${index === 0 ? ' is-active' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', index === 0 ? 'true' : 'false');

      const groupSpan = document.createElement('span');
      groupSpan.className = 'cmd-option-group';
      groupSpan.textContent = item.group;

      const titleSpan = document.createElement('span');
      titleSpan.className = 'cmd-option-title';
      titleSpan.textContent = item.title;

      const metaSpan = document.createElement('span');
      metaSpan.className = 'cmd-option-meta';
      metaSpan.textContent = item.meta;

      btn.append(groupSpan, titleSpan, metaSpan);
      btn.addEventListener('click', () => executeItem(item));
      btn.addEventListener('mouseenter', () => {
        activeIndex = index;
        updateActiveItem();
      });

      li.appendChild(btn);
      list.appendChild(li);
    });
  };

  const openPalette = () => {
    if (dialog.open) return;
    input.value = '';
    renderList('');
    dialog.showModal();
    window.requestAnimationFrame(() => input.focus());
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', openPalette);
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => dialog.close());
  }

  input.addEventListener('input', () => {
    renderList(input.value);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (dialog.open) {
        event.preventDefault();
        dialog.close();
      }
      return;
    }

    if (!filteredItems.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      activeIndex = (activeIndex + 1) % filteredItems.length;
      updateActiveItem();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      activeIndex = (activeIndex - 1 + filteredItems.length) % filteredItems.length;
      updateActiveItem();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      executeItem(filteredItems[activeIndex]);
    }
  });

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) {
        dialog.close();
      } else {
        openPalette();
      }
    }
  });
}

function initCopyEmailButtons() {
  const buttons = document.querySelectorAll('[data-copy-email]');
  buttons.forEach((button) => {
    if (button.dataset.copyBound === 'true') return;
    button.dataset.copyBound = 'true';

    const labelEl = button.querySelector('[data-copy-label]') || button;
    const defaultLabel = labelEl.textContent.trim();
    let resetTimer = null;

    button.addEventListener('click', async () => {
      const ok = await copyText(PROFILE.email);
      announceStatus(
        ok
          ? `Email address ${PROFILE.email} copied to clipboard.`
          : `Email address: ${PROFILE.email}`,
      );

      labelEl.textContent = ok ? 'COPIED EMAIL' : PROFILE.email;
      button.classList.add('is-copied');

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        labelEl.textContent = defaultLabel;
        button.classList.remove('is-copied');
      }, 2200);
    });
  });
}

function updateCopyrightYear() {
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

export function initSharedShell() {
  const page = document.body.dataset.page || 'home';
  const basePath = document.body.dataset.basePath || '';

  ensureStatusAnnouncer();
  initHeaderNavigation(page, basePath);
  initCommandPalette(page, basePath);
  initCopyEmailButtons();
  updateCopyrightYear();

  return { page, basePath };
}
