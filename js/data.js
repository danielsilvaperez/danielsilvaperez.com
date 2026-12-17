function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const prop of Object.values(value)) {
      deepFreeze(prop);
    }
  }
  return value;
}

export const PROFILE = deepFreeze({
  name: 'Daniel Silva Perez',
  email: 'danielsp.dev@gmail.com',
  github: 'https://github.com/danielsilvaperez',
  linkedin: 'https://linkedin.com/in/daniel-silva-perez',
  siteUrl: 'https://danielsilvaperez.com',
  headlineBadge: 'SDE INTERNSHIP CANDIDATE · FIU B.A. CS (SUMMER 2027)',
  targetRoles: 'Software Development Engineer (SDE) Internships — Backend, Distributed Systems, Infrastructure & Applied AI',
  mailtoSubject: 'SDE Internship Inquiry — Daniel Silva Perez',
  education: [
    {
      id: 'fiu-2027',
      period: 'Summer 2027 — Incoming',
      institution: 'Florida International University (FIU)',
      program: 'B.A. in Computer Science',
      status: 'Incoming Transfer',
      summary:
        'Starting a B.A. in Computer Science at FIU in Summer 2027, bringing prior production-minded systems experience into tech-space Software Development Engineer (SDE) internships.',
    },
    {
      id: 'mdc-foundation',
      period: 'Foundation — Prior',
      institution: 'Miami Dade College (MDC) & Self-Taught',
      program: 'Computer Science Coursework',
      status: 'Prior Foundation',
      summary:
        'Built live trading stacks, Rust execution engines, edge inference runtimes, and multi-agent developer tools alongside foundational CS coursework at MDC.',
    },
  ],
});

export const HERO_LENSES = deepFreeze([
  {
    id: 'voltage-kalshi',
    label: 'voltage-kalshi',
    subtitle: 'Live Kraken WS + Kalshi orderbook → calibrated volatility sizing',
    nodes: [
      {
        id: 'ingest',
        title: 'Dual WS Ingest',
        detail: 'Streams 1m/5m Kraken XBT/USD candles and Kalshi orderbook ticks with heartbeat tracking, exponential-backoff reconnects, and REST candle backfill.',
        metric: '<500ms freshness gate',
      },
      {
        id: 'features',
        title: 'Rolling Feature Engine',
        detail: 'Computes Parkinson high-low volatility estimators, signed momentum ratios, volume Z-scores, cyclical time encodings, and bid/ask imbalance.',
        metric: '5m / 15m / 1h windows',
      },
      {
        id: 'ensemble',
        title: 'LightGBM + PatchTST',
        detail: 'Combines calibrated LightGBM tabular probabilities with 60-candle PatchTST temporal attention via isotonic regression weighting.',
        metric: '~0.55 / 0.45 blend',
      },
      {
        id: 'execution',
        title: 'Serialized Risk Queue',
        detail: 'Applies 0.25x fractional Kelly sizing through a single async position mutation queue and a 10 req/s rate-limited order dispatcher.',
        metric: '10 req/s max throttle',
      },
    ],
    constraintNote: 'Constraint: Drop inference whenever orderbook state lags >500ms and serialize every order state mutation.',
  },
  {
    id: 'air-runtime',
    label: 'air-runtime',
    subtitle: '3-tier query routing + speculative draft/verify + SinkKVCache',
    nodes: [
      {
        id: 'router',
        title: 'Smart Query Router',
        detail: 'Scores prompt complexity with a lightweight TF-IDF / classifier router to dispatch 60% of requests to Tier 0 (1B–3B), 30% to Tier 1, and 10% to Tier 2.',
        metric: '60 / 30 / 10 tier split',
      },
      {
        id: 'draft',
        title: 'Speculative Draft (K)',
        detail: 'Generates K candidate tokens rapidly using an aligned same-family small draft model before invoking the larger verifier.',
        metric: '70–85% draft match',
      },
      {
        id: 'verify',
        title: 'Parallel Verifier Pass',
        detail: 'Evaluates all K drafted tokens in a single verifier forward pass, accepting greedy prefix matches and correcting on first mismatch.',
        metric: '~2.8x mixed speedup',
      },
      {
        id: 'kv',
        title: 'SinkKVCache + Pruning',
        detail: 'Prunes bottom-quartile attention heads and retains 4 attention-sink tokens plus a 512-token sliding window for O(window_size) memory.',
        metric: '-40% peak KV RAM',
      },
    ],
    constraintNote: 'Constraint: Keep a 7B quantized model co-resident in 8GB shared VRAM / Jetson Orin memory without swapping.',
  },
  {
    id: 'orcha',
    label: 'orcha',
    subtitle: 'Parallel 4-model dispatch + ROUGE-L divergence surfacing',
    nodes: [
      {
        id: 'context',
        title: 'Role-Tuned Prompts',
        detail: 'Shapes the shared problem statement with per-model system contexts tuned for Codex, Claude, Gemini, and Kimi.',
        metric: '4 heterogeneous LLMs',
      },
      {
        id: 'dispatch',
        title: 'Promise.allSettled Bus',
        detail: 'Dispatches all 4 worker completions concurrently so a single 429 rate limit or timeout never drops healthy sibling responses.',
        metric: 'Partial-result safe',
      },
      {
        id: 'divergence',
        title: 'Pairwise Divergence',
        detail: 'Computes averaged pairwise ROUGE-L similarity across fulfilled outputs and flags high architectural disagreement above 0.60.',
        metric: '>0.60 conflict flag',
      },
      {
        id: 'synthesis',
        title: 'Explicit Synthesis Loop',
        detail: 'Surfaces disagreements side by side (and routes into council-cli multi-round critique) rather than silently collapsing to one answer.',
        metric: '2–3 council rounds',
      },
    ],
    constraintNote: 'Constraint: Preserve partial outputs under provider rate limits and surface disagreement instead of hiding it.',
  },
]);

export const FLAGSHIP_PROJECTS = deepFreeze([
  {
    slug: 'voltage-kalshi',
    name: 'voltage-kalshi',
    eyebrow: 'Flagship 01',
    category: 'trading',
    language: 'Python',
    impact: 'Real-capital trading loop',
    status: 'Live system',
    summary:
      'A live Kalshi volatility stack built around streaming BTC data, feature engineering, and model-driven execution with real capital on the line.',
    challenge:
      'Pricing short-horizon volatility under noisy live conditions instead of relying on retrospective backtests alone.',
    proof: [
      'Kraken WebSocket ingestion with heartbeat reconnect & REST backfill',
      'Kalshi orderbook imbalance signal + Parkinson volatility features',
      'LightGBM + PatchTST ensemble with 0.25x Kelly position sizing',
    ],
    architectureFlow: [
      {
        step: '01 · Dual Stream Ingestion',
        detail: 'Maintains concurrent Kraken 1m/5m OHLCV and Kalshi orderbook WebSocket feeds with automatic heartbeat recovery.',
      },
      {
        step: '02 · Volatility Feature Pipeline',
        detail: 'Computes Parkinson estimators, volume Z-scores, cyclical intraday features, and live bid/ask order-flow imbalance.',
      },
      {
        step: '03 · Calibrated Ensemble',
        detail: 'Blends LightGBM tabular probabilities with 60-candle PatchTST temporal attention calibrated via isotonic regression.',
      },
      {
        step: '04 · Rate-Limited Execution',
        detail: 'Applies 0.25x fractional Kelly sizing inside a serialized async position queue capped below 10 req/s.',
      },
    ],
    failureModes: [
      {
        risk: 'Stale orderbook state (>200ms lag) corrupting imbalance features',
        mitigation: 'Hard staleness gate aborts inference whenever the latest orderbook tick is older than 500ms.',
      },
      {
        risk: 'Kalshi submission throttling (10 req/s) and async race conditions',
        mitigation: 'Single serialized async mutation queue plus rate-limited submission buffer prevents concurrent state corruption.',
      },
      {
        risk: 'Intraday crypto volatility regime drift',
        mitigation: 'Weekly retraining on a rolling 90-day window paired with daily probability calibration checks.',
      },
    ],
    topics: ['LightGBM', 'PatchTST', 'WebSockets', 'Quant trading', 'Kalshi'],
    skills: ['python', 'pytorch', 'lightgbm'],
    githubUrl: 'https://github.com/danielsilvaperez/voltage-kalshi',
    articleUrl: 'blog/trading-core.html',
    ctaLabel: 'READ BUILD NOTE',
  },
  {
    slug: 'whaleflow',
    name: 'whaleflow',
    eyebrow: 'Flagship 02',
    category: 'trading',
    language: 'Rust',
    impact: 'Sub-second execution path',
    status: 'Execution infrastructure',
    summary:
      'A Rust-first execution system for mirroring high-signal wallets on Polymarket with low latency, deterministic handling, and operator-visible control loops.',
    challenge:
      'Translating on-chain observation into mirrored positioning fast enough to matter, without making the system operationally opaque.',
    proof: [
      'Rust-first deterministic execution engine',
      'Signal-aware wallet tracking and filtering',
      'Latency-aware trade handling with operator visibility',
    ],
    architectureFlow: [
      {
        step: '01 · On-Chain Wallet Monitor',
        detail: 'Tracks curated high-signal Polymarket wallet activity and filters non-actionable noise events.',
      },
      {
        step: '02 · Deterministic Risk Filter',
        detail: 'Validates market liquidity, exposure bounds, and signal confidence in memory before committing orders.',
      },
      {
        step: '03 · Rust Execution Path',
        detail: 'Dispatches mirrored positions through a low-overhead Rust pipeline built for predictable tail latency.',
      },
      {
        step: '04 · Operator Control Loop',
        detail: 'Emits structured execution telemetry so operators can inspect fills, rejections, and exposure state in real time.',
      },
    ],
    failureModes: [
      {
        risk: 'Slippage or stale fills when mirroring fast on-chain moves',
        mitigation: 'Deterministic pre-trade bounds check market depth and reject out-of-tolerance spreads before submission.',
      },
      {
        risk: 'Opaque automated trading behavior during edge cases',
        mitigation: 'Operator-visible control loops log decision rationale and state transitions for every mirrored event.',
      },
    ],
    topics: ['Rust', 'On-chain analytics', 'Execution systems', 'Trading infra'],
    skills: ['rust'],
    githubUrl: 'https://github.com/danielsilvaperez/whaleflow',
    articleUrl: null,
    ctaLabel: 'VIEW REPOSITORY',
  },
  {
    slug: 'air-runtime',
    name: 'air-runtime',
    eyebrow: 'Flagship 03',
    category: 'ai-infra',
    language: 'Python',
    impact: 'Edge deployment focus',
    status: 'Runtime R&D',
    summary:
      'An inference runtime for constrained hardware that combines speculative decoding, smart routing, and KV-cache compression to make smaller devices more useful.',
    challenge:
      'Pushing more reasoning capability through limited hardware without pretending compute budgets do not exist.',
    proof: [
      '3-tier TF-IDF / classifier query routing (60% Tier 0)',
      'Speculative draft-and-verify decoding (~2.8x mixed throughput)',
      'SinkKVCache + head pruning (-40% peak KV memory)',
    ],
    architectureFlow: [
      {
        step: '01 · Complexity Routing',
        detail: 'Routes trivial queries to 1B–3B Tier 0 models, reserving Tier 1/2 models for reasoning and synthesis.',
      },
      {
        step: '02 · Speculative Decoding',
        detail: 'Pairs an aligned small draft model (K tokens) with a single parallel verifier forward pass.',
      },
      {
        step: '03 · Head Pruning & Calibration',
        detail: 'Calibrates attention-head importance on representative prompts and zeros out the bottom quartile.',
      },
      {
        step: '04 · SinkKVCache Eviction',
        detail: 'Pins the first 4 attention sink tokens plus a 512-token sliding window for O(window_size) memory.',
      },
    ],
    failureModes: [
      {
        risk: '8GB shared VRAM / Jetson Orin OOM at 4K+ context lengths',
        mitigation: 'SinkKVCache caps KV-cache growth at O(window_size) while head pruning cuts peak cache footprint by ~40%.',
      },
      {
        risk: 'Speculative draft-verifier family mismatch hurting speed',
        mitigation: 'Enforces same-family draft/verifier pairs (e.g., 1B drafting for 8B) to sustain 70–85% acceptance.',
      },
    ],
    topics: ['Edge AI', 'Inference', 'KV cache', 'Runtime systems'],
    skills: ['python', 'pytorch'],
    githubUrl: 'https://github.com/danielsilvaperez/air-runtime',
    articleUrl: 'blog/adaptive-inference.html',
    ctaLabel: 'READ BUILD NOTE',
  },
  {
    slug: 'orcha',
    name: 'orcha',
    eyebrow: 'Flagship 04',
    category: 'tooling',
    language: 'TypeScript',
    impact: 'Parallel agent coordination',
    status: 'Active orchestration',
    summary:
      'A multi-agent orchestration layer that distributes work across Codex, Claude, Gemini, and Kimi so parallel model effort becomes a usable execution workflow.',
    challenge:
      'Making heterogeneous model strengths additive, structured, and operational instead of noisy.',
    proof: [
      'Parallel 4-model dispatch via Promise.allSettled',
      'Model-tuned system contexts (Codex, Claude, Gemini, Kimi)',
      'Pairwise ROUGE-L divergence scoring (>0.60 flagged)',
    ],
    architectureFlow: [
      {
        step: '01 · Role-Shaped Prompting',
        detail: 'Injects model-specific system context (code precision, reasoning, synthesis, or long-context recall).',
      },
      {
        step: '02 · Concurrent Process Dispatch',
        detail: 'Fans out tasks across 4 CLI/API workers concurrently via Promise.allSettled without ordering bias.',
      },
      {
        step: '03 · Divergence Scoring',
        detail: 'Measures pairwise ROUGE-L similarity across returned outputs to surface genuine architectural disagreement.',
      },
      {
        step: '04 · Side-by-Side Synthesis',
        detail: 'Presents partial/full results cleanly so engineers or a synthesizer model inspect conflicting tradeoffs.',
      },
    ],
    failureModes: [
      {
        risk: 'Single provider 429 rate limit aborting the entire batch',
        mitigation: 'Uses Promise.allSettled instead of Promise.all so healthy agent outputs are preserved on partial failure.',
      },
      {
        risk: 'Hidden model disagreement masked by naive winner-picking',
        mitigation: 'Flags divergence > 0.60 explicitly whenever outputs explore divergent solution spaces.',
      },
    ],
    topics: ['AI agents', 'TypeScript', 'Orchestration', 'LLM systems'],
    skills: ['typescript'],
    githubUrl: 'https://github.com/danielsilvaperez/orcha',
    articleUrl: 'blog/agent-orcha.html',
    ctaLabel: 'READ BUILD NOTE',
  },
  {
    slug: 'council-cli',
    name: 'council-cli',
    eyebrow: 'Flagship 05',
    category: 'tooling',
    language: 'TypeScript',
    impact: 'Structured review flow',
    status: 'Decision support',
    summary:
      'A multi-agent coding roundtable that turns model disagreement into a visible review process for architecture, implementation planning, and technical critique.',
    challenge:
      'Preserving shared context while letting specialist agents critique the same problem from meaningfully different angles.',
    proof: [
      'Multi-round shared-context critique protocol (Rounds 0–2)',
      'Cross-model adversarial architecture & bug review',
      'Final synthesizer reconciliation into an actionable plan',
    ],
    architectureFlow: [
      {
        step: '01 · Round 0 Independent Baseline',
        detail: 'All four models answer the initial problem independently before seeing sibling reasoning.',
      },
      {
        step: '02 · Rounds 1–2 Shared Critique',
        detail: 'Each model inspects prior-round outputs from peers to agree, challenge assumptions, or catch edge cases.',
      },
      {
        step: '03 · Context Budget Control',
        detail: 'Summarizes prior rounds and leverages Kimi’s 128K window to prevent 50K+ token prompt blowups.',
      },
      {
        step: '04 · Final Synthesis Pass',
        detail: 'A designated synthesizer reconciles contradictions into a concise, high-confidence engineering decision.',
      },
    ],
    failureModes: [
      {
        risk: 'Context window explosion (~50K+ tokens) by Round 2',
        mitigation: 'Summarizes earlier round transcripts and uses long-context participants to preserve key arguments.',
      },
      {
        risk: 'Sequential review bias when one model anchors the critique',
        mitigation: 'Round 0 runs strictly in parallel before any cross-model context sharing begins.',
      },
    ],
    topics: ['AI agents', 'Code review', 'Decision systems', 'Collaboration'],
    skills: ['typescript'],
    githubUrl: 'https://github.com/danielsilvaperez/council-cli',
    articleUrl: 'blog/agent-orcha.html',
    ctaLabel: 'READ BUILD NOTE',
  },
]);

export const SKILLS = deepFreeze([
  {
    id: 'python',
    name: 'Python',
    icon: 'icons/python.svg',
    mutedIcon: true,
    brandColor: '#3776AB',
    context: 'Async WebSocket ingestion, quantitative feature pipelines, speculative decoding runtimes, and ML training loops in voltage-kalshi and air-runtime.',
    projectSlugs: ['voltage-kalshi', 'air-runtime'],
  },
  {
    id: 'rust',
    name: 'Rust',
    icon: 'icons/rust.png',
    mutedIcon: true,
    brandColor: '#DEA584',
    context: 'Low-latency deterministic execution paths, memory-safe event handling, and high-signal wallet mirroring in whaleflow.',
    projectSlugs: ['whaleflow'],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    icon: 'icons/typescript.svg',
    mutedIcon: true,
    brandColor: '#3178C6',
    context: 'Concurrent multi-agent CLI orchestration, Promise.allSettled dispatch resilience, and multi-round context pipelines in orcha and council-cli.',
    projectSlugs: ['orcha', 'council-cli'],
  },
  {
    id: 'java',
    name: 'Java',
    icon: 'icons/java.svg',
    mutedIcon: false,
    brandColor: '#ED8B00',
    context: 'Object-oriented systems design, data structures, concurrency primitives, and structured backend service patterns from CS coursework and practice.',
    projectSlugs: [],
  },
  {
    id: 'go',
    name: 'Go',
    icon: 'icons/go.png',
    mutedIcon: true,
    brandColor: '#00ADD8',
    context: 'Lightweight concurrent network services, worker-pool tooling, and fast CLI utilities built around goroutines and channels.',
    projectSlugs: [],
  },
  {
    id: 'solidity',
    name: 'Solidity',
    icon: 'icons/solidity.svg',
    mutedIcon: true,
    brandColor: '#8B93C9',
    context: 'Smart contract interfaces, EVM transaction event decoding, and on-chain state mechanics informing execution and market analysis workflows.',
    projectSlugs: [],
  },
  {
    id: 'pytorch',
    name: 'PyTorch',
    icon: 'icons/pytorch.png',
    mutedIcon: false,
    brandColor: '#EE4C2C',
    context: 'PatchTST sequence-transformer modeling for volatility forecasting and tensor-level KV-cache management in edge inference.',
    projectSlugs: ['voltage-kalshi', 'air-runtime'],
  },
  {
    id: 'lightgbm',
    name: 'LightGBM',
    icon: 'icons/lightgbm.svg',
    mutedIcon: true,
    brandColor: '#68B030',
    context: 'Fast gradient-boosted tabular probability estimation over rolling volatility, momentum, and orderbook imbalance features in voltage-kalshi.',
    projectSlugs: ['voltage-kalshi'],
  },
  {
    id: 'docker',
    name: 'Docker',
    icon: 'icons/docker.svg',
    mutedIcon: false,
    brandColor: '#2496ED',
    context: 'Reproducible service containers, isolated inference/runtime environments, and predictable deployment packaging across local and cloud hosts.',
    projectSlugs: [],
  },
  {
    id: 'aws',
    name: 'AWS',
    icon: 'icons/aws.svg',
    mutedIcon: false,
    brandColor: '#FF9900',
    context: 'Cloud compute hosting, object storage, telemetry logging, and always-on worker infrastructure for long-running data and trading loops.',
    projectSlugs: [],
  },
]);

export const BLOG_POSTS = deepFreeze([
  {
    slug: 'trading-core',
    title: 'Inside voltage-kalshi: Building a Kalshi BTC Volatility Bot',
    date: '2026-03-18',
    readTime: '9 min read',
    tag: 'TRADING',
    excerpt:
      'Kalshi is a regulated prediction market — you are not trading BTC itself, you are trading binary contracts on whether BTC closes above or below a level. The edge is forecasting volatility, not price direction. This is how I built voltage-kalshi: a LightGBM + PatchTST Transformer ensemble running on live Kraken WebSocket data and deployed with real capital.',
    href: 'blog/trading-core.html',
  },
  {
    slug: 'adaptive-inference',
    title: 'Adaptive Inference at the Edge: Speculative Decoding and KV-Cache Compression',
    date: '2026-02-04',
    readTime: '10 min read',
    tag: 'EDGE AI',
    excerpt:
      'The bottleneck for edge LLM workloads is usually the runtime, not the model. air-runtime packages smart routing, speculative decoding, and KV-cache compression into a single Python runtime that better fits constrained hardware.',
    href: 'blog/adaptive-inference.html',
  },
  {
    slug: 'agent-orcha',
    title: 'Orchestrating Four AI Agents: Building orcha and council-cli',
    date: '2026-01-12',
    readTime: '8 min read',
    tag: 'AI AGENTS',
    excerpt:
      'Every LLM fails differently. orcha explores what happens when Codex, Claude, Gemini, and Kimi work in parallel and are forced into an explicit synthesis loop instead of hidden disagreement.',
    href: 'blog/agent-orcha.html',
  },
]);
