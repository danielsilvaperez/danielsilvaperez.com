import { PROFILE, HERO_LENSES, FLAGSHIP_PROJECTS, SKILLS } from './js/data.js';
import { initSharedShell, attachDialogLightDismiss, announceStatus } from './js/shared.js';

function createTabController(tablistEl, { tabSelector, onSelect }) {
  if (!tablistEl) return null;
  const tabs = [...tablistEl.querySelectorAll(tabSelector)];
  if (!tabs.length) return null;

  const activateTab = (nextTab, { focus = false } = {}) => {
    tabs.forEach((tab) => {
      const selected = tab === nextTab;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      if (selected) {
        tab.removeAttribute('tabindex');
      } else {
        tab.setAttribute('tabindex', '-1');
      }
    });

    if (focus) {
      nextTab.focus();
    }
    onSelect(nextTab);
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (event) => {
      const currentIndex = tabs.indexOf(tab);
      let nextIndex = null;

      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabs[nextIndex], { focus: true });
      }
    });
  });

  return { activateTab, tabs };
}

function initHeroSignalLens() {
  const tablistEl = document.getElementById('lens-tabs');
  const subtitleEl = document.getElementById('lens-subtitle');
  const nodesEl = document.getElementById('lens-nodes');
  const detailTitleEl = document.getElementById('lens-detail-title');
  const detailBodyEl = document.getElementById('lens-detail-body');
  const constraintEl = document.getElementById('lens-constraint');

  if (!tablistEl || !subtitleEl || !nodesEl || !detailTitleEl || !detailBodyEl || !constraintEl) {
    return;
  }

  let currentLens = HERO_LENSES[0];
  let selectedNodeIndex = 0;

  const renderDetail = () => {
    const node = currentLens.nodes[selectedNodeIndex] || currentLens.nodes[0];
    const stepNum = String(selectedNodeIndex + 1).padStart(2, '0');
    detailTitleEl.textContent = `${stepNum} · ${node.title} — ${node.metric}`;
    detailBodyEl.textContent = node.detail;
  };

  const renderNodes = () => {
    nodesEl.textContent = '';

    currentLens.nodes.forEach((node, index) => {
      const selected = index === selectedNodeIndex;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lens-node${selected ? ' is-selected' : ''}`;
      btn.dataset.nodeId = node.id;
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');

      const stepSpan = document.createElement('span');
      stepSpan.className = 'lens-node-step';
      stepSpan.textContent = `Stage ${String(index + 1).padStart(2, '0')}`;

      const titleSpan = document.createElement('span');
      titleSpan.className = 'lens-node-title';
      titleSpan.textContent = node.title;

      const metricSpan = document.createElement('span');
      metricSpan.className = 'lens-node-metric';
      metricSpan.textContent = node.metric;

      btn.append(stepSpan, titleSpan, metricSpan);
      btn.addEventListener('click', () => {
        selectedNodeIndex = index;
        [...nodesEl.querySelectorAll('.lens-node')].forEach((nodeBtn, i) => {
          const isMatch = i === selectedNodeIndex;
          nodeBtn.classList.toggle('is-selected', isMatch);
          nodeBtn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
        renderDetail();
      });

      nodesEl.appendChild(btn);
    });
  };

  const renderLens = (lensId) => {
    const found = HERO_LENSES.find((item) => item.id === lensId);
    if (!found) return;
    currentLens = found;
    selectedNodeIndex = 0;
    subtitleEl.textContent = currentLens.subtitle;
    constraintEl.textContent = currentLens.constraintNote;
    renderNodes();
    renderDetail();
  };

  createTabController(tablistEl, {
    tabSelector: '.lens-tab[role="tab"]',
    onSelect: (tab) => {
      renderLens(tab.dataset.lensId);
    },
  });

  renderLens(HERO_LENSES[0].id);
}

function initEngineeringWorkbench() {
  const gridEl = document.getElementById('projects-grid');
  const filtersEl = document.getElementById('project-filters');
  const statusEl = document.getElementById('filter-status');
  const dialog = document.getElementById('project-dialog');

  if (!gridEl || !filtersEl || !statusEl || !dialog) {
    return { filterBySkill: () => {} };
  }

  attachDialogLightDismiss(dialog);

  const closeBtn = document.getElementById('project-dialog-close');
  const dialogEyebrow = document.getElementById('project-dialog-eyebrow');
  const dialogTitle = document.getElementById('project-dialog-title');
  const dialogBadges = document.getElementById('project-dialog-badges');
  const dialogSummary = document.getElementById('project-dialog-summary');
  const dialogChallenge = document.getElementById('project-dialog-challenge');
  const dialogFlow = document.getElementById('project-dialog-flow');
  const dialogFailures = document.getElementById('project-dialog-failures');
  const dialogProof = document.getElementById('project-dialog-proof');
  const dialogTopics = document.getElementById('project-dialog-topics');
  const dialogActions = document.getElementById('project-dialog-actions');
  const dialogTablist = document.getElementById('project-dialog-tablist');

  const panelMap = {
    flow: document.getElementById('dialog-panel-flow'),
    failures: document.getElementById('dialog-panel-failures'),
    proof: document.getElementById('dialog-panel-proof'),
  };

  const syncDialogPanels = (activeKey) => {
    Object.entries(panelMap).forEach(([key, panel]) => {
      if (!panel) return;
      const active = key === activeKey;
      panel.hidden = !active;
      if (active) {
        panel.setAttribute('tabindex', '0');
      } else {
        panel.removeAttribute('tabindex');
      }
    });
  };

  const dialogTabs = createTabController(dialogTablist, {
    tabSelector: '.tab-btn[role="tab"]',
    onSelect: (tab) => {
      syncDialogPanels(tab.dataset.dialogTab);
    },
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => dialog.close());
  }

  const openProjectDialog = (slug) => {
    const project = FLAGSHIP_PROJECTS.find((item) => item.slug === slug);
    if (!project) return;

    dialogEyebrow.textContent = project.eyebrow;
    dialogTitle.textContent = project.name;
    dialogSummary.textContent = project.summary;
    dialogChallenge.textContent = `Core Challenge: ${project.challenge}`;

    dialogBadges.textContent = '';
    [project.language, project.status, project.impact].forEach((label) => {
      const badge = document.createElement('span');
      badge.className = 'project-badge';
      badge.textContent = label;
      dialogBadges.appendChild(badge);
    });

    dialogFlow.textContent = '';
    project.architectureFlow.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'flow-step';

      const title = document.createElement('strong');
      title.className = 'flow-step-title';
      title.textContent = item.step;

      const detail = document.createElement('p');
      detail.className = 'flow-step-detail';
      detail.textContent = item.detail;

      li.append(title, detail);
      dialogFlow.appendChild(li);
    });

    dialogFailures.textContent = '';
    project.failureModes.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'failure-item';

      const risk = document.createElement('strong');
      risk.className = 'failure-risk';
      risk.textContent = `Risk: ${item.risk}`;

      const mitigation = document.createElement('p');
      mitigation.className = 'failure-mitigation';
      mitigation.textContent = `Mitigation: ${item.mitigation}`;

      li.append(risk, mitigation);
      dialogFailures.appendChild(li);
    });

    dialogProof.textContent = '';
    project.proof.forEach((point) => {
      const li = document.createElement('li');
      li.textContent = point;
      dialogProof.appendChild(li);
    });

    dialogTopics.textContent = '';
    project.topics.forEach((topic) => {
      const chip = document.createElement('span');
      chip.className = 'topic-chip';
      chip.textContent = topic;
      dialogTopics.appendChild(chip);
    });

    dialogActions.textContent = '';
    const githubLink = document.createElement('a');
    githubLink.className = 'btn btn-primary';
    githubLink.href = project.githubUrl;
    githubLink.target = '_blank';
    githubLink.rel = 'noopener noreferrer';
    githubLink.textContent = 'View on GitHub';
    dialogActions.appendChild(githubLink);

    if (project.articleUrl) {
      const articleLink = document.createElement('a');
      articleLink.className = 'btn btn-secondary';
      articleLink.href = project.articleUrl;
      articleLink.textContent = project.ctaLabel || 'Read Build Note';
      dialogActions.appendChild(articleLink);
    }

    if (dialogTabs && dialogTabs.tabs.length) {
      dialogTabs.activateTab(dialogTabs.tabs[0]);
    } else {
      syncDialogPanels('flow');
    }

    if (!dialog.open) {
      dialog.showModal();
    }
    window.requestAnimationFrame(() => {
      if (closeBtn) closeBtn.focus();
    });
  };

  const renderProjects = (projects, statusLabel) => {
    gridEl.textContent = '';
    statusEl.textContent = statusLabel;

    projects.forEach((project) => {
      const card = document.createElement('article');
      card.className = 'project-card';
      card.dataset.projectSlug = project.slug;

      const head = document.createElement('div');
      head.className = 'project-card-head';

      const headLeft = document.createElement('div');
      const eyebrow = document.createElement('p');
      eyebrow.className = 'project-eyebrow';
      eyebrow.textContent = project.eyebrow;

      const title = document.createElement('h3');
      title.className = 'project-title';
      title.textContent = project.name;

      headLeft.append(eyebrow, title);

      const lang = document.createElement('span');
      lang.className = 'project-lang';
      lang.textContent = project.language;

      head.append(headLeft, lang);

      const metaRow = document.createElement('div');
      metaRow.className = 'project-meta-row';

      const statusBadge = document.createElement('span');
      statusBadge.className = 'project-badge';
      statusBadge.textContent = project.status;

      const impactBadge = document.createElement('span');
      impactBadge.className = 'project-badge';
      impactBadge.textContent = project.impact;

      metaRow.append(statusBadge, impactBadge);

      const summary = document.createElement('p');
      summary.className = 'project-summary';
      summary.textContent = project.summary;

      const proofList = document.createElement('ul');
      proofList.className = 'project-proof-list';
      project.proof.forEach((point) => {
        const li = document.createElement('li');
        li.textContent = point;
        proofList.appendChild(li);
      });

      const topics = document.createElement('div');
      topics.className = 'project-topics';
      project.topics.forEach((topic) => {
        const chip = document.createElement('span');
        chip.className = 'topic-chip';
        chip.textContent = topic;
        topics.appendChild(chip);
      });

      const actions = document.createElement('div');
      actions.className = 'project-card-actions';

      const inspectBtn = document.createElement('button');
      inspectBtn.type = 'button';
      inspectBtn.className = 'btn btn-primary';
      inspectBtn.textContent = 'Inspect Architecture';
      inspectBtn.setAttribute('aria-label', `Inspect architecture for ${project.name}`);
      inspectBtn.addEventListener('click', () => openProjectDialog(project.slug));

      const githubLink = document.createElement('a');
      githubLink.className = 'btn btn-secondary';
      githubLink.href = project.githubUrl;
      githubLink.target = '_blank';
      githubLink.rel = 'noopener noreferrer';
      githubLink.textContent = 'GitHub';
      githubLink.setAttribute('aria-label', `Open ${project.name} repository on GitHub`);

      actions.append(inspectBtn, githubLink);

      if (project.articleUrl) {
        const noteLink = document.createElement('a');
        noteLink.className = 'btn btn-ghost';
        noteLink.href = project.articleUrl;
        noteLink.textContent = 'Build Note';
        noteLink.setAttribute('aria-label', `Read build note for ${project.name}`);
        actions.appendChild(noteLink);
      }

      card.append(head, metaRow, summary, proofList, topics, actions);
      gridEl.appendChild(card);
    });
  };

  const filterButtons = [...filtersEl.querySelectorAll('.filter-pill')];

  const applyCategoryFilter = (category, { announce = false } = {}) => {
    filterButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.category === category ? 'true' : 'false');
    });

    const filtered =
      category === 'all'
        ? [...FLAGSHIP_PROJECTS]
        : FLAGSHIP_PROJECTS.filter((project) => project.category === category);

    const statusLabel = `Showing ${filtered.length} of ${FLAGSHIP_PROJECTS.length} systems`;
    renderProjects(filtered, statusLabel);
    if (announce) {
      announceStatus(statusLabel);
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyCategoryFilter(btn.dataset.category || 'all', { announce: true });
    });
  });

  const filterBySkill = (skill) => {
    if (!skill || !skill.projectSlugs.length) return;
    filterButtons.forEach((btn) => btn.setAttribute('aria-pressed', 'false'));
    const matching = FLAGSHIP_PROJECTS.filter((project) => skill.projectSlugs.includes(project.slug));
    const statusLabel = `Showing ${matching.length} of ${FLAGSHIP_PROJECTS.length} systems using ${skill.name}`;
    renderProjects(matching, statusLabel);
    announceStatus(statusLabel);

    const projectsSection = document.getElementById('projects');
    if (projectsSection) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      projectsSection.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  applyCategoryFilter('all');

  window.addEventListener('dsp:open-project', (event) => {
    const slug = event.detail?.slug;
    if (slug) {
      openProjectDialog(slug);
    }
  });

  const initialSlug = new URLSearchParams(window.location.search).get('project');
  if (initialSlug && FLAGSHIP_PROJECTS.some((item) => item.slug === initialSlug)) {
    openProjectDialog(initialSlug);
  }

  return { filterBySkill, openProjectDialog };
}

function initSystemsSandbox() {
  const tablistEl = document.getElementById('sandbox-tablist');
  const airPanel = document.getElementById('sandbox-panel-air');
  const orchaPanel = document.getElementById('sandbox-panel-orcha');

  if (!tablistEl || !airPanel || !orchaPanel) return;

  createTabController(tablistEl, {
    tabSelector: '.tab-btn[role="tab"]',
    onSelect: (tab) => {
      const showAir = tab.dataset.sandboxTab === 'air';
      airPanel.hidden = !showAir;
      orchaPanel.hidden = showAir;
      if (showAir) {
        airPanel.setAttribute('tabindex', '0');
        orchaPanel.removeAttribute('tabindex');
      } else {
        orchaPanel.setAttribute('tabindex', '0');
        airPanel.removeAttribute('tabindex');
      }
    },
  });

  // Tab 1: air-runtime Edge Inference & KV-Cache Lab
  const contextSlider = document.getElementById('sim-context');
  const draftSlider = document.getElementById('sim-draft-k');
  const routingCheck = document.getElementById('sim-routing');
  const sinkCheck = document.getElementById('sim-sink-kv');

  const contextValEl = document.getElementById('sim-context-val');
  const draftValEl = document.getElementById('sim-draft-k-val');
  const throughputEl = document.getElementById('sim-throughput');
  const speedupNoteEl = document.getElementById('sim-speedup-note');
  const throughputMeterEl = document.getElementById('sim-throughput-meter');
  const kvMemEl = document.getElementById('sim-kv-mem');
  const kvNoteEl = document.getElementById('sim-kv-note');
  const kvMeterEl = document.getElementById('sim-kv-meter');
  const vramHeadroomEl = document.getElementById('sim-vram-headroom');
  const vramNoteEl = document.getElementById('sim-vram-note');
  const oomPillEl = document.getElementById('sim-oom-pill');
  const oomNoteEl = document.getElementById('sim-oom-note');

  const updateAirSimulation = () => {
    if (!contextSlider || !draftSlider || !routingCheck || !sinkCheck) return;

    const context = Number(contextSlider.value);
    const draftK = Number(draftSlider.value);
    const routingOn = routingCheck.checked;
    const sinkOn = sinkCheck.checked;

    contextValEl.textContent = `${context.toLocaleString('en-US')} tok`;
    draftValEl.textContent = `K = ${draftK}`;

    // Dense 7B baseline on edge device degrades with context length
    const baselineTokS = Math.max(6.2, 21.6 - (context / 1024) * 1.15);
    const baselineKvMb = Math.round(context * 0.5);

    // Speculative decoding expected match rate decreases slightly as K increases
    const acceptProb = Math.max(0.55, 0.85 - (draftK - 1) * 0.04);
    const expectedAccepted = (1 - Math.pow(acceptProb, draftK + 1)) / (1 - acceptProb);
    const verifierCost = 1 + draftK * 0.145;
    const specMultiplier = Math.max(1.05, expectedAccepted / verifierCost);

    // 3-tier routing (60% Tier 0 / 30% Tier 1 / 10% Tier 2)
    const routingMultiplier = routingOn ? 1.66 : 1.0;

    // SinkKVCache + 25% head pruning bounds cache to O(516)
    const kvMb = sinkOn ? Math.round(Math.min(context, 516) * 0.5 * 0.75) : baselineKvMb;
    const kvPenaltyFactor = !sinkOn && context > 6144 ? 0.78 : 1.0;

    const mixedTokS = baselineTokS * specMultiplier * routingMultiplier * kvPenaltyFactor;
    const speedup = mixedTokS / baselineTokS;

    const weightMb = routingOn ? 4680 : 4380;
    const totalMb = weightMb + kvMb;
    const headroomGb = (8192 - totalMb) / 1024;

    throughputEl.textContent = `${mixedTokS.toFixed(1)} tok/s`;
    speedupNoteEl.textContent = `${speedup.toFixed(1)}x vs dense 7B baseline (${baselineTokS.toFixed(1)} tok/s)`;
    const throughputPct = Math.min(100, Math.max(10, Math.round((mixedTokS / 75) * 100)));
    throughputMeterEl.style.width = `${throughputPct}%`;

    kvMemEl.textContent = `${kvMb.toLocaleString('en-US')} MB`;
    kvNoteEl.textContent = sinkOn
      ? `O(window_size) cap vs ${baselineKvMb.toLocaleString('en-US')} MB unpruned`
      : `Unbounded linear growth (${baselineKvMb.toLocaleString('en-US')} MB)`;

    const kvPct = Math.min(100, Math.max(6, Math.round((kvMb / 4096) * 100)));
    kvMeterEl.style.width = `${kvPct}%`;
    kvMeterEl.classList.toggle('is-warn', kvMb >= 1024 && kvMb < 2560);
    kvMeterEl.classList.toggle('is-danger', kvMb >= 2560);

    vramHeadroomEl.textContent = `${headroomGb >= 0 ? headroomGb.toFixed(2) : `-${Math.abs(headroomGb).toFixed(2)}`} GB`;
    vramNoteEl.textContent = `${(totalMb / 1024).toFixed(2)} GB total (${(weightMb / 1024).toFixed(2)} GB weights + ${kvMb} MB KV)`;

    oomPillEl.classList.remove('is-ok', 'is-warn', 'is-danger');
    if (headroomGb >= 1.2) {
      oomPillEl.classList.add('is-ok');
      oomPillEl.textContent = 'SAFE · CO-RESIDENT';
      oomNoteEl.textContent = 'Fits cleanly within 8GB Jetson Orin shared-VRAM budget';
    } else if (headroomGb >= 0) {
      oomPillEl.classList.add('is-warn');
      oomPillEl.textContent = 'TIGHT · NEAR LIMIT';
      oomNoteEl.textContent = 'Headroom under 1.2 GB; enable SinkKVCache to avoid memory pressure';
    } else {
      oomPillEl.classList.add('is-danger');
      oomPillEl.textContent = 'OOM RISK · SWAP SPILL';
      oomNoteEl.textContent = 'Exceeds 8GB budget — enable SinkKVCache (4 sinks + 512 window)';
    }
  };

  if (contextSlider && draftSlider && routingCheck && sinkCheck) {
    [contextSlider, draftSlider, routingCheck, sinkCheck].forEach((input) => {
      input.addEventListener('input', updateAirSimulation);
      input.addEventListener('change', updateAirSimulation);
    });
    updateAirSimulation();
  }

  // Tab 2: orcha Multi-Agent Dispatch & Divergence Lab
  const scenarioSelect = document.getElementById('orcha-scenario');
  const faultGeminiCheck = document.getElementById('orcha-fault-gemini');
  const faultKimiCheck = document.getElementById('orcha-fault-kimi');
  const runTraceBtn = document.getElementById('orcha-run-btn');
  const settledCountEl = document.getElementById('orcha-settled-count');
  const settledNoteEl = document.getElementById('orcha-settled-note');
  const divergenceValEl = document.getElementById('orcha-divergence-val');
  const divergenceNoteEl = document.getElementById('orcha-divergence-note');
  const divergenceMeterEl = document.getElementById('orcha-divergence-meter');
  const traceListEl = document.getElementById('orcha-trace-list');
  const bannerEl = document.getElementById('orcha-divergence-banner');
  const bannerTitleEl = document.getElementById('orcha-banner-title');
  const bannerBodyEl = document.getElementById('orcha-banner-body');

  const ORCHA_SCENARIOS = {
    'async-queue': {
      baseDivergence: 0.68,
      synthesisConflict:
        'Codex proposes an asyncio.Lock around position dicts while Claude favors an actor channel queue — routing into council-cli Round 1 critique.',
      synthesisAligned:
        'With partial worker faults active, surviving agents diverge cleanly on queue backpressure; healthy siblings preserved without aborting batch.',
      agents: [
        {
          id: 'codex',
          name: 'Codex (Code Precision)',
          latency: 840,
          summary: 'Proposes single asyncio.Queue consumer mutating Kalshi order state with bounded retry backoff.',
        },
        {
          id: 'claude',
          name: 'Claude (Systems Architecture)',
          latency: 1120,
          summary: 'Recommends immutable state snapshots + idempotent clientOrderId keys across reconnect boundaries.',
        },
        {
          id: 'gemini',
          name: 'Gemini (Synthesis & Tradeoffs)',
          latency: 960,
          summary: 'Highlights rate-limit burst interaction between cancel-replace loops and 10 req/s queue drain.',
        },
        {
          id: 'kimi',
          name: 'Kimi (Long-Context Audit)',
          latency: 1380,
          summary: 'Flags edge-case partial fill accounting across 60-candle lookback window restarts.',
        },
      ],
    },
    'kv-eviction': {
      baseDivergence: 0.72,
      synthesisConflict:
        'High architectural disagreement (>0.60): Codex optimizes contiguous tensor slices while Claude & Kimi protect first-4 attention sinks.',
      synthesisAligned:
        'Surviving agents preserve SinkKVCache invariants despite upstream worker faults; divergence score remains explicitly surfaced.',
      agents: [
        {
          id: 'codex',
          name: 'Codex (Code Precision)',
          latency: 790,
          summary: 'Implements ring-buffer tensor indexing in PyTorch to avoid per-token reallocation overhead.',
        },
        {
          id: 'claude',
          name: 'Claude (Systems Architecture)',
          latency: 1090,
          summary: 'Argues RoPE positional re-indexing after sink eviction preserves attention stability past 4K tokens.',
        },
        {
          id: 'gemini',
          name: 'Gemini (Synthesis & Tradeoffs)',
          latency: 910,
          summary: 'Balances calibration cost vs 25% attention head zeroing on domain-specific prompts.',
        },
        {
          id: 'kimi',
          name: 'Kimi (Long-Context Audit)',
          latency: 1410,
          summary: 'Verifies multi-turn recall drops sharply if sink count falls below 4 tokens.',
        },
      ],
    },
    'staleness-guard': {
      baseDivergence: 0.44,
      synthesisConflict:
        'Agents converge on <500ms hard freshness gates and exponential-backoff WebSocket recovery — ready for direct implementation.',
      synthesisAligned:
        'Partial results still establish consensus on dropping stale inference ticks while backfilling missed 1m candles.',
      agents: [
        {
          id: 'codex',
          name: 'Codex (Code Precision)',
          latency: 760,
          summary: 'Adds monotonic timestamp diffing in the Kraken/Kalshi dual stream merger before feature emit.',
        },
        {
          id: 'claude',
          name: 'Claude (Systems Architecture)',
          latency: 1010,
          summary: 'Separates WebSocket heartbeat watchdog from REST candle backfill so reconnects do not block reads.',
        },
        {
          id: 'gemini',
          name: 'Gemini (Synthesis & Tradeoffs)',
          latency: 880,
          summary: 'Confirms aborting inference above 500ms prevents false volatility spikes during packet bursts.',
        },
        {
          id: 'kimi',
          name: 'Kimi (Long-Context Audit)',
          latency: 1290,
          summary: 'Audits historical log traces showing stale ticks clustered around UTC midnight resets.',
        },
      ],
    },
  };

  let traceRunCount = 0;

  const renderOrchaTrace = ({ announce = false } = {}) => {
    if (!scenarioSelect || !traceListEl) return;

    const scenario = ORCHA_SCENARIOS[scenarioSelect.value] || ORCHA_SCENARIOS['async-queue'];
    const throttleGemini = Boolean(faultGeminiCheck?.checked);
    const timeoutKimi = Boolean(faultKimiCheck?.checked);
    const jitter = (traceRunCount % 3) * 0.02;

    let fulfilledCount = 0;
    traceListEl.textContent = '';

    scenario.agents.forEach((agent) => {
      const isGeminiFault = agent.id === 'gemini' && throttleGemini;
      const isKimiFault = agent.id === 'kimi' && timeoutKimi;
      const failed = isGeminiFault || isKimiFault;

      if (!failed) fulfilledCount += 1;

      const li = document.createElement('li');
      li.className = 'trace-row';

      const head = document.createElement('div');
      head.className = 'trace-row-head';

      const name = document.createElement('span');
      name.className = 'trace-agent-name';
      name.textContent = agent.name;

      const rightMeta = document.createElement('span');
      rightMeta.className = 'trace-latency';

      const pill = document.createElement('span');
      if (isGeminiFault) {
        pill.className = 'status-pill is-warn';
        pill.textContent = 'rejected · HTTP 429';
        rightMeta.textContent = '410 ms · rate-limited';
      } else if (isKimiFault) {
        pill.className = 'status-pill is-danger';
        pill.textContent = 'rejected · timeout';
        rightMeta.textContent = '12,000 ms · timed out';
      } else {
        pill.className = 'status-pill is-ok';
        pill.textContent = 'fulfilled';
        rightMeta.textContent = `${agent.latency + (traceRunCount % 4) * 18} ms`;
      }

      head.append(name, pill, rightMeta);

      const summary = document.createElement('p');
      summary.className = 'trace-summary';
      if (isGeminiFault) {
        summary.textContent = 'Provider returned 429 Too Many Requests; Promise.allSettled isolated failure without dropping sibling outputs.';
      } else if (isKimiFault) {
        summary.textContent = 'Worker exceeded 12s deadline; remaining fulfilled outputs proceed directly to divergence scoring.';
      } else {
        summary.textContent = agent.summary;
      }

      li.append(head, summary);
      traceListEl.appendChild(li);
    });

    const faultPenalty = (throttleGemini ? 0.05 : 0) + (timeoutKimi ? 0.06 : 0);
    const divergence = Math.min(0.95, Math.max(0.2, +(scenario.baseDivergence + faultPenalty - jitter).toFixed(2)));
    const isDivergent = divergence > 0.6;

    settledCountEl.textContent = `${fulfilledCount} / 4 fulfilled`;
    settledNoteEl.textContent =
      fulfilledCount === 4
        ? 'All 4 heterogeneous workers resolved via Promise.allSettled'
        : `Partial resilience active: ${4 - fulfilledCount} fault(s) isolated, ${fulfilledCount} sibling outputs preserved`;

    divergenceValEl.textContent = divergence.toFixed(2);
    divergenceNoteEl.textContent = isDivergent
      ? 'Threshold > 0.60 exceeded — surface disagreement explicitly'
      : 'Below 0.60 threshold — strong cross-model convergence';

    divergenceMeterEl.style.width = `${Math.round(divergence * 100)}%`;
    divergenceMeterEl.classList.toggle('is-warn', isDivergent);

    bannerEl.classList.toggle('is-divergent', isDivergent);
    bannerTitleEl.textContent = isDivergent
      ? `Synthesis Flagged (ROUGE-L Divergence ${divergence.toFixed(2)} > 0.60)`
      : `Consensus Reached (ROUGE-L Divergence ${divergence.toFixed(2)} ≤ 0.60)`;
    bannerBodyEl.textContent =
      fulfilledCount < 4 ? scenario.synthesisAligned : scenario.synthesisConflict;

    if (announce) {
      announceStatus(
        `Dispatch trace complete: ${fulfilledCount} of 4 workers fulfilled, divergence ${divergence.toFixed(2)}.`,
      );
    }
  };

  if (runTraceBtn && scenarioSelect) {
    runTraceBtn.addEventListener('click', () => {
      traceRunCount += 1;
      renderOrchaTrace({ announce: true });
    });
    scenarioSelect.addEventListener('change', () => renderOrchaTrace());
    if (faultGeminiCheck) faultGeminiCheck.addEventListener('change', () => renderOrchaTrace());
    if (faultKimiCheck) faultKimiCheck.addEventListener('change', () => renderOrchaTrace());
    renderOrchaTrace();
  }
}

function initStackMatrix({ onFilterSkill }) {
  const matrixEl = document.getElementById('skills-matrix');
  const titleEl = document.getElementById('skill-detail-title');
  const contextEl = document.getElementById('skill-detail-context');
  const actionWrapEl = document.getElementById('skill-detail-action-wrap');
  const filterBtn = document.getElementById('skill-filter-btn');

  if (!matrixEl || !titleEl || !contextEl || !actionWrapEl || !filterBtn) return;

  let activeSkill = SKILLS[0];

  const selectSkill = (skill) => {
    activeSkill = skill;
    [...matrixEl.querySelectorAll('.skill-btn')].forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.skillId === skill.id ? 'true' : 'false');
    });

    titleEl.textContent = skill.name;
    contextEl.textContent = skill.context;

    if (skill.projectSlugs.length > 0) {
      actionWrapEl.hidden = false;
      filterBtn.textContent = `Filter Matching Projects (${skill.projectSlugs.length})`;
    } else {
      actionWrapEl.hidden = true;
    }
  };

  matrixEl.textContent = '';
  SKILLS.forEach((skill, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `skill-btn${skill.mutedIcon ? ' is-muted-icon' : ''}`;
    btn.dataset.skillId = skill.id;
    btn.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
    btn.style.setProperty('--brand', skill.brandColor);

    const icon = document.createElement('img');
    icon.src = skill.icon;
    icon.alt = '';
    icon.className = 'skill-icon';
    icon.width = 18;
    icon.height = 18;

    const label = document.createElement('span');
    label.textContent = skill.name;

    btn.append(icon, label);
    btn.addEventListener('click', () => selectSkill(skill));
    matrixEl.appendChild(btn);
  });

  filterBtn.addEventListener('click', () => {
    if (activeSkill && activeSkill.projectSlugs.length > 0) {
      onFilterSkill(activeSkill);
    }
  });

  selectSkill(SKILLS[0]);
}

function initTerminalCLI() {
  const outputEl = document.getElementById('terminal-output');
  const formEl = document.getElementById('terminal-form');
  const inputEl = document.getElementById('terminal-input');
  const chipButtons = document.querySelectorAll('[data-terminal-cmd]');

  if (!outputEl || !formEl || !inputEl) return;

  const appendLine = (text, variant = 'output') => {
    const line = document.createElement('div');
    line.className = `terminal-line terminal-${variant}`;
    line.textContent = text;
    outputEl.appendChild(line);
    outputEl.scrollTop = outputEl.scrollHeight;
  };

  const COMMANDS = {
    whoami: () => [
      { text: `${PROFILE.name} — Software Development Engineer (SDE) Intern Candidate`, type: 'accent' },
      { text: 'Focus: backend services, distributed systems, trading infra, edge inference, and AI tooling.', type: 'output' },
    ],
    education: () =>
      PROFILE.education.flatMap((item) => [
        { text: `[${item.period}] ${item.institution} — ${item.program}`, type: 'accent' },
        { text: `  ${item.summary}`, type: 'output' },
      ]),
    projects: () =>
      FLAGSHIP_PROJECTS.map((project) => ({
        text: `→ ${project.name} (${project.language}) — ${project.impact}`,
        type: 'output',
      })),
    stack: () => [
      {
        text: `Core stack: ${SKILLS.map((skill) => skill.name).join(' · ')}`,
        type: 'output',
      },
    ],
    internship: () => [
      { text: `Target: ${PROFILE.targetRoles}`, type: 'accent' },
      { text: `Email: ${PROFILE.email} | GitHub: ${PROFILE.github}`, type: 'output' },
    ],
    help: () => [
      {
        text: 'Available commands: whoami | education | projects | stack | internship | help | clear',
        type: 'accent',
      },
    ],
  };

  const runCommand = (rawInput) => {
    const cmd = rawInput.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      outputEl.textContent = '';
      appendLine('Terminal cleared. Type "help" to list commands.', 'output');
      return;
    }

    appendLine(`$ ${cmd}`, 'cmd');

    const handler = COMMANDS[cmd];
    if (!handler) {
      appendLine(`Command not found: ${cmd}. Try: whoami, education, projects, stack, internship, help, clear`, 'warn');
      return;
    }

    handler().forEach((entry) => appendLine(entry.text, entry.type));
  };

  // Boot transcript
  runCommand('whoami');
  runCommand('education');
  runCommand('internship');

  chipButtons.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.dataset.terminalCmd || '';
      runCommand(cmd);
    });
  });

  formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    runCommand(inputEl.value);
    inputEl.value = '';
  });
}

window.addEventListener('DOMContentLoaded', () => {
  initSharedShell();
  initHeroSignalLens();
  const workbench = initEngineeringWorkbench();
  initSystemsSandbox();
  initStackMatrix({
    onFilterSkill: (skill) => workbench.filterBySkill(skill),
  });
  initTerminalCLI();
});
