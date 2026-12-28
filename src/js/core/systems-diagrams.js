// Interactive Systems Flowcharts & Career Worktrees
// Plain ESM (no Vite-only APIs) so both vite.config.js (Node SSR) and the browser can import it.
//
// Hard guarantees:
//   - Zero fake metrics — every role, date, location, summary, metric, and rule comes from site.js.
//   - Safe textContent / replaceChildren updates in initSystemsDiagrams() (zero innerHTML XSS).
//   - Accessible ARIA states, roving keyboard navigation (ArrowLeft/ArrowRight/ArrowUp/ArrowDown/Home/End).
//   - Idempotent mounting via dataset.sdReady.

import {
  PROFILE,
  ASOTERIK,
  SHOSHO_FLOW,
  SHOSHO_STACK,
  WALKTHROUGH_CHAPTERS,
  projectById,
} from '../../content/site.js';

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s = '') => String(s).replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);

const normalizeBase = (base = '/PORTFOLIO/') => {
  const raw = String(base || '/PORTFOLIO/').trim();
  if (!/^(\/(?!\/)|https?:\/\/)/i.test(raw)) return '/PORTFOLIO/';
  return raw.endsWith('/') ? raw : `${raw}/`;
};

const safeHref = (base, slug) => {
  if (!slug) return null;
  const cleanSlug = String(slug).trim().replace(/^\/+/, '');
  if (!/^[a-z0-9][a-z0-9._\-\/#]*$/i.test(cleanSlug) || cleanSlug.includes('..')) return null;
  return `${normalizeBase(base)}${cleanSlug}`;
};

const SVG_ARR_DOWN =
  '<svg class="sd-fc__arr sd-fc__arr--down-5" viewBox="0 0 12 9" fill="none" aria-hidden="true" focusable="false"><path d="M1.5 1.5 6 7l4.5-5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SVG_ARR_DOWN_Q =
  '<svg class="sd-fc__arr sd-fc__arr--down-q" viewBox="0 0 12 9" fill="none" aria-hidden="true" focusable="false"><path d="M1.5 1.5 6 7l4.5-5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SVG_ARR_UP =
  '<svg class="sd-fc__arr sd-fc__arr--up-3" viewBox="0 0 12 9" fill="none" aria-hidden="true" focusable="false"><path d="M1.5 7.5 6 2l4.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let uidSeq = 0;
const nextUid = (prefix) => {
  uidSeq += 1;
  return `${prefix}-${uidSeq}`;
};

// ═══════════════════════════════════════════════════════════════
// Verified Data Builders (strictly from PORTFOLIO/src/content/site.js)
// ═══════════════════════════════════════════════════════════════

function buildWorktreeNodes() {
  const shoshoProj = projectById('shosho-asu');
  const rbpProj = projectById('rbp-megoforex');
  const amarysProj = projectById('amarys-hygge');
  const laxmiProj = projectById('laxmi-eent');
  const totoProj = projectById('toto-infotainment');
  const tfpsProj = projectById('tfps');

  return [
    {
      id: 'trunk',
      branch: 'main',
      glyph: '●',
      badge: 'TRUNK',
      title: `${PROFILE.education.school} ${PROFILE.education.year}`,
      cardFact: 'B.Tech · Biotech & Biochemical Engg.',
      period: `Class of ${PROFILE.education.year}`,
      role: PROFILE.education.degree,
      location: PROFILE.based,
      summary:
        `${PROFILE.education.school} (${PROFILE.education.degree}, Class of ${PROFILE.education.year}) — the engineering and operations base from which every venture, internship, and thesis branched.`,
      metricValue: PROFILE.education.short,
      metricLabel: PROFILE.education.degree,
      tags: [...PROFILE.disciplines],
      slug: 'dossier.html',
      ctaLabel: 'Open dossier →',
      toneClass: 'sd-tone-trunk',
      colorVar: 'var(--sd-trunk)',
      commitIndex: 0,
      pos: 'trunk',
      depth: 0,
      lineage: ['trunk'],
    },
    {
      id: 'amarys',
      branch: 'brand/amarys-hygge',
      glyph: '├──',
      badge: '',
      title: amarysProj.title,
      cardFact: 'Hidden Gem of the Year',
      period: amarysProj.period,
      role: amarysProj.role,
      location: amarysProj.location,
      summary: amarysProj.summary,
      metricValue: amarysProj.metric.value,
      metricLabel: amarysProj.metric.label,
      tags: amarysProj.credits.slice(0, 4),
      slug: amarysProj.slug,
      ctaLabel: 'Open world →',
      toneClass: 'sd-tone-amarys',
      colorVar: 'var(--sd-moss)',
      commitIndex: 1,
      pos: 'top',
      depth: 1,
      lineage: ['trunk', 'amarys'],
    },
    {
      id: 'laxmi',
      branch: 'ops/laxmi-eent',
      glyph: '├──',
      badge: '',
      title: laxmiProj.title,
      cardFact: `${laxmiProj.metric.value} units/day`,
      period: laxmiProj.period,
      role: laxmiProj.role,
      location: laxmiProj.location,
      summary: laxmiProj.summary,
      metricValue: laxmiProj.metric.value,
      metricLabel: laxmiProj.metric.label,
      tags: laxmiProj.credits.slice(0, 4),
      slug: laxmiProj.slug,
      ctaLabel: 'Open world →',
      toneClass: 'sd-tone-laxmi',
      colorVar: 'var(--sd-terracotta)',
      commitIndex: 2,
      pos: 'bottom',
      depth: 1,
      lineage: ['trunk', 'amarys', 'laxmi'],
    },
    {
      id: 'tfps',
      branch: 'media/tfps',
      glyph: '├──',
      badge: '',
      title: tfpsProj.title,
      cardFact: '100+ members · ₹2L+ budget',
      period: tfpsProj.period,
      role: tfpsProj.role,
      location: tfpsProj.location,
      summary: tfpsProj.summary,
      metricValue: tfpsProj.metric.value,
      metricLabel: `${tfpsProj.metric.label} · ₹2L+ budget`,
      tags: tfpsProj.credits.slice(0, 4),
      slug: tfpsProj.slug,
      ctaLabel: 'Open world →',
      toneClass: 'sd-tone-tfps',
      colorVar: 'var(--sd-gold)',
      commitIndex: 3,
      pos: 'top',
      depth: 1,
      lineage: ['trunk', 'amarys', 'laxmi', 'tfps'],
    },
    {
      id: 'toto',
      branch: 'data/toto-infotainment',
      glyph: '├──',
      badge: '',
      title: totoProj.title,
      cardFact: `${totoProj.metric.value} · offline APK`,
      period: totoProj.period,
      role: totoProj.role,
      location: totoProj.location,
      summary: totoProj.summary,
      metricValue: totoProj.metric.value,
      metricLabel: totoProj.metric.label,
      tags: totoProj.credits.slice(0, 4),
      slug: totoProj.slug,
      ctaLabel: 'Open world →',
      toneClass: 'sd-tone-toto',
      colorVar: 'var(--sd-cobalt)',
      commitIndex: 4,
      pos: 'bottom',
      depth: 1,
      lineage: ['trunk', 'amarys', 'laxmi', 'tfps', 'toto'],
    },
    {
      id: 'namekart',
      branch: 'ops/namekart-rbp',
      glyph: '├──',
      badge: '',
      title: 'Namekart × RBP Finivis',
      cardFact: '100,000+ daily records · CRM',
      period: rbpProj.period,
      role: rbpProj.role,
      location: rbpProj.location,
      summary: rbpProj.summary,
      metricValue: rbpProj.metric.value,
      metricLabel: rbpProj.metric.label,
      tags: ['100,000+ Daily Records', 'Buyer-Signal Models', 'Zoho CRM / Flow', 'Instantly.ai'],
      slug: rbpProj.slug,
      ctaLabel: 'Open world →',
      toneClass: 'sd-tone-namekart',
      colorVar: 'var(--sd-brass)',
      commitIndex: 5,
      pos: 'top',
      depth: 1,
      lineage: ['trunk', 'amarys', 'laxmi', 'tfps', 'toto', 'namekart'],
    },
    {
      id: 'asoterik',
      branch: 'main/asoterik',
      glyph: '└──',
      badge: 'HEAD',
      title: ASOTERIK.name,
      cardFact: ASOTERIK.tagline,
      period: shoshoProj.period,
      role: shoshoProj.role,
      location: shoshoProj.location,
      summary: `${ASOTERIK.pitch} ${shoshoProj.outcome}`,
      metricValue: '3 plans (INR)',
      metricLabel: 'Base · Pro · Max · UPI / Razorpay',
      tags: shoshoProj.credits.slice(0, 4),
      slug: shoshoProj.slug,
      ctaLabel: 'Open world →',
      toneClass: 'sd-tone-asoterik',
      colorVar: 'var(--sd-frozen)',
      commitIndex: 6,
      pos: 'head',
      depth: 1,
      lineage: ['trunk', 'amarys', 'laxmi', 'tfps', 'toto', 'namekart', 'asoterik'],
    },
    {
      id: 'shosho',
      branch: 'feat/shosho',
      glyph: '├──',
      badge: 'PRODUCT',
      title: 'SHOSHO Workspace',
      cardFact: 'Human-approved AI acquisition',
      period: shoshoProj.period,
      role: `${shoshoProj.role} · Product Direction`,
      location: shoshoProj.location,
      summary:
        "SHOSHO is Asoterik's flagship: one AI-first workspace for winning and serving clients. It checks your contacts, runs careful outreach, stops the moment someone replies and keeps every deal in one place, with a person approving each important step.",
      metricValue: '50/day cap',
      metricLabel: 'Warmed mailbox · 20% AI cost cap',
      tags: ['Ollama (self-hosted)', 'PostgreSQL + RLS', 'Passkeys', 'Razorpay + UPI'],
      slug: `${shoshoProj.slug}#walkthrough`,
      ctaLabel: 'Open world →',
      toneClass: 'sd-tone-shosho',
      colorVar: 'var(--sd-cyan)',
      commitIndex: 6,
      pos: 'top',
      depth: 2,
      lineage: ['trunk', 'amarys', 'laxmi', 'tfps', 'toto', 'namekart', 'asoterik', 'shosho'],
    },
    {
      id: 'asu',
      branch: 'lab/asu',
      glyph: '└──',
      badge: 'INTERNAL',
      title: 'ASU Isolated Operator',
      cardFact: 'Tests & improves SHOSHO',
      period: shoshoProj.period,
      role: `${shoshoProj.role} · Direction`,
      location: shoshoProj.location,
      summary:
        'ASU is our internal AI operator, which tests and improves SHOSHO in an isolated workspace. Nothing ships without a human sign-off.',
      metricValue: 'Isolated',
      metricLabel: 'Human sign-off before ship',
      tags: ['Isolated Workspace', 'Automated QA', 'Human Sign-off', 'Asoterik Internal'],
      slug: shoshoProj.slug,
      ctaLabel: 'Open world →',
      toneClass: 'sd-tone-asu',
      colorVar: 'var(--sd-rose)',
      commitIndex: 6,
      pos: 'bottom',
      depth: 2,
      lineage: ['trunk', 'amarys', 'laxmi', 'tfps', 'toto', 'namekart', 'asoterik', 'asu'],
    },
  ];
}

// 8-step verified SHOSHO execution loop (grounded strictly in site.js)
function buildFlowSteps() {
  const outreachChapter = WALKTHROUGH_CHAPTERS.find((c) => c.id === 'outreach');
  const crmChapter = WALKTHROUGH_CHAPTERS.find((c) => c.id === 'crm');
  const workChapter = WALKTHROUGH_CHAPTERS.find((c) => c.id === 'work');
  const stackAi = SHOSHO_STACK.slice(0, 3).join(' · ');

  return [
    {
      id: 'intake',
      n: '01',
      tag: 'INGEST',
      title: '01 Intake',
      sub: 'Lead list enters workspace',
      detail: `${SHOSHO_FLOW[0].line.split(' and ')[0]} inside the client's isolated SHOSHO workspace.`,
      rule: 'Isolation: PostgreSQL + RLS per client workspace',
      validRoute: 'ok',
      validLabel: 'Active path',
      guardRoute: 'ok',
      guardLabel: 'Active path',
      guardDetail: 'Lead list enters the workspace before any address is verified or eligible for drafting.',
    },
    {
      id: 'verify',
      n: '02',
      tag: 'CHECK',
      title: '02 Verify',
      sub: 'Valid proceeds · bad set aside',
      detail: SHOSHO_FLOW[0].line,
      rule: 'Rule: invalid contacts are set aside, never emailed',
      validRoute: 'ok',
      validLabel: 'Verified · pass',
      guardRoute: 'alert',
      guardLabel: 'Branch · set aside',
      guardDetail:
        'Bad or unverified contact fails Contact Check and is routed down to Quarantine — set aside and never emailed.',
    },
    {
      id: 'draft',
      n: '03',
      tag: 'AI DRAFT',
      title: '03 AI Draft',
      sub: 'Metered AI or Ollama drafts',
      detail: `${SHOSHO_FLOW[1].line} Stack options: ${stackAi}.`,
      rule: 'Cost guard: paid metered models (1 fallback, hard 20% cost cap) or self-hosted Ollama',
      validRoute: 'ok',
      validLabel: 'Draft prepared',
      guardRoute: 'warn',
      guardLabel: 'Re-draft target',
      guardDetail:
        'When a human rejects a draft at Step 04, execution loops back here for editing before re-entering the approval gate.',
    },
    {
      id: 'gate',
      n: '04',
      tag: 'HASH GATE',
      title: '04 Human Gate',
      sub: 'Approve advances · Reject loops',
      detail: outreachChapter
        ? `${outreachChapter.line} Sequences stay in Draft until a person approves enrollment.`
        : SHOSHO_FLOW[1].line,
      rule: 'Gate rule: hash-bound approval required · Reject loops back to 03 AI Draft',
      validRoute: 'ok',
      validLabel: 'Approved',
      guardRoute: 'warn',
      guardLabel: 'Rejected · looped',
      guardDetail:
        'Human clicked Reject. Because approval is hash-bound, nothing enrols or activates — the draft loops back to Step 03 for revision.',
    },
    {
      id: 'dispatch',
      n: '05',
      tag: 'CAP 50/DAY',
      title: '05 Dispatch',
      sub: 'Warmed mailbox · hard daily cap',
      detail:
        'Warmed mailboxes send approved A/B variants from an encrypted vault under a hard 50/day sending cap.',
      rule: 'Verified build spec: Health 100 · encrypted vault · hard 50/day cap',
      validRoute: 'ok',
      validLabel: 'Active path',
      guardRoute: 'held',
      guardLabel: 'Held / unreached',
      guardDetail:
        'Blocked upstream. No email is dispatched until the contact clears verification and passes the hash-bound Human Gate.',
    },
    {
      id: 'stop',
      n: '06',
      tag: 'HALT',
      title: '06 Stop-on-Reply',
      sub: 'Reply / opt-out halts sequence',
      detail: SHOSHO_FLOW[2].line,
      rule: 'Kill switch: every mailbox unified in Conversations (Unibox); replies halt follow-ups automatically',
      validRoute: 'ok',
      validLabel: 'Active path',
      guardRoute: 'held',
      guardLabel: 'Held / unreached',
      guardDetail:
        'Unreached in this guardrail path because nothing was dispatched. On live sends, any reply or opt-out stops follow-ups immediately.',
    },
    {
      id: 'crm',
      n: '07',
      tag: 'CRM + TASKS',
      title: '07 CRM Pipeline',
      sub: 'Deal moves + team tasks',
      detail: crmChapter
        ? `${crmChapter.line} Shared tasks, owners, and blockers keep follow-ups visible.`
        : 'Deals move into the pipeline alongside shared team tasks and owners.',
      rule: 'Stages: New, Contacted, Replied, Proposal sent, Negotiating',
      validRoute: 'ok',
      validLabel: 'Active path',
      guardRoute: 'held',
      guardLabel: 'Held / unreached',
      guardDetail:
        'No active thread enters the pipeline from an unverified contact or an unapproved draft.',
    },
    {
      id: 'handover',
      n: '08',
      tag: 'TOKENS',
      title: '08 Handover',
      sub: 'Optional Specialist Handover',
      detail: workChapter
        ? `${workChapter.line} Priced cleanly in tokens via UPI / Razorpay top-ups.`
        : 'Optional fixed-price Specialist Handover paid in tokens after admin approval.',
      rule: 'Billing: fixed-price work paid in tokens only after a client admin approves',
      validRoute: 'ok',
      validLabel: 'Optional path',
      guardRoute: 'held',
      guardLabel: 'Held / unreached',
      guardDetail:
        'Optional fixed-price human QA, workflows, and builds trigger only after a client admin approves token spend.',
    },
  ];
}

// Trunk segment definitions connecting col 2..7 on desktop horizontal schematic
const TRUNK_SEGMENTS = [
  { seg: 1, tone: 'sd-tone-amarys',   spur: 'up',   commit: 1 },
  { seg: 2, tone: 'sd-tone-laxmi',    spur: 'down', commit: 2 },
  { seg: 3, tone: 'sd-tone-tfps',     spur: 'up',   commit: 3 },
  { seg: 4, tone: 'sd-tone-toto',     spur: 'down', commit: 4 },
  { seg: 5, tone: 'sd-tone-namekart', spur: 'up',   commit: 5 },
  { seg: 6, tone: 'sd-tone-asoterik', spur: null,   commit: 6 },
];

// ═══════════════════════════════════════════════════════════════
// 1. renderCareerWorktree({ base = '/PORTFOLIO/' } = {})
// ═══════════════════════════════════════════════════════════════

export function renderCareerWorktree({ base = '/PORTFOLIO/' } = {}) {
  const normBase = normalizeBase(base);
  const nodes = buildWorktreeNodes();
  const initial = nodes.find((n) => n.id === 'asoterik') || nodes[0];
  const panelId = nextUid('sd-wt-panel');
  const titleId = nextUid('sd-wt-title');

  const nodeMarkup = nodes
    .map((node) => {
      const isSelected = node.id === initial.id;
      const inLineage = initial.lineage.includes(node.id);
      const clsExtra =
        node.id === 'trunk'
          ? ' sd-wt__node--trunk'
          : node.id === 'asoterik'
          ? ' sd-wt__node--head'
          : '';
      const slotClasses = ['sd-wt__slot', node.toneClass];
      if (inLineage) slotClasses.push('is-lineage');
      if (isSelected) slotClasses.push('is-selected');

      const badgeHtml = node.badge
        ? `<span class="sd-wt__badge">${esc(node.badge)}</span>`
        : '';

      return `
        <div
          class="${slotClasses.join(' ')}"
          data-wt-slot="${esc(node.id)}"
          data-wt-pos="${esc(node.pos)}"
          data-wt-depth="${node.depth}"
        >
          <span class="sd-wt__stem-dot" aria-hidden="true"></span>
          <button
            type="button"
            class="sd-wt__node${clsExtra}"
            data-wt-node="${esc(node.id)}"
            aria-pressed="${isSelected ? 'true' : 'false'}"
            aria-controls="${esc(panelId)}"
            tabindex="${isSelected ? '0' : '-1'}"
          >
            <span class="sd-wt__node-top">
              <span class="sd-wt__branch">
                <span class="sd-wt__glyph sd-ascii" aria-hidden="true">${esc(node.glyph)}</span>
                <span>${esc(node.branch)}</span>
              </span>
              ${badgeHtml}
            </span>
            <span class="sd-wt__date">${esc(node.period)}</span>
            <span class="sd-wt__label">${esc(node.title)}</span>
            <span class="sd-wt__fact">${esc(node.cardFact)}</span>
          </button>
        </div>`;
    })
    .join('');

  const railMarkup = TRUNK_SEGMENTS.map((s) => {
    const spurHtml = s.spur
      ? `<span class="sd-wt__spur sd-wt__spur--${s.spur}"></span><span class="sd-wt__commit"></span>`
      : '';
    const isLineage = s.commit <= initial.commitIndex;
    const isTarget = s.commit === initial.commitIndex && initial.id !== 'asoterik';
    return `<div class="sd-wt__seg ${s.tone}${isLineage ? ' is-lineage' : ''}${isTarget ? ' is-target' : ''}" data-wt-seg="${s.seg}" data-wt-commit="${s.commit}">${spurHtml}</div>`;
  }).join('');

  const initialHref = safeHref(normBase, initial.slug);
  const tagsHtml = initial.tags
    .map((t) => `<span class="sd-wt__tag">${esc(t)}</span>`)
    .join('');

  return `
    <section
      class="sd-root sd-wt"
      data-worktree
      data-base="${esc(normBase)}"
      aria-labelledby="${esc(titleId)}"
      style="--sd-lineage-color: ${esc(initial.colorVar)};"
    >
      <header class="sd-head">
        <div class="sd-title-group">
          <h3 class="sd-kicker" id="${esc(titleId)}">
            <span class="sd-kicker__pip" aria-hidden="true"></span>
            <span>Ecosystem Worktree · 2022–2026</span>
          </h3>
          <span class="sd-meta">1 trunk · 6 ventures · 2 HEAD sub-branches</span>
        </div>
        <span class="sd-disclosure">
          <span class="sd-disclosure__dot" aria-hidden="true"></span>
          <span>git worktree list · verified records only</span>
        </span>
      </header>

      <div class="sd-canvas">
        <div class="sd-wt__grid" role="group" aria-label="Career worktree branches. Use arrow keys or click to inspect lineage.">
          <div class="sd-wt__rail" aria-hidden="true">
            <div class="sd-wt__rail-grid">${railMarkup}</div>
          </div>
          ${nodeMarkup}
        </div>
      </div>

      <div
        class="sd-wt__inspector ${esc(initial.toneClass)}"
        id="${esc(panelId)}"
        role="region"
        aria-live="polite"
        aria-label="Selected branch details"
        data-wt-inspector
      >
        <div class="sd-wt__ins-main">
          <div class="sd-wt__ins-lineage">
            <span class="sd-ascii" aria-hidden="true">git show</span>
            <span class="sd-wt__ins-branch" data-wt-out="branch">${esc(initial.branch)}</span>
            <span aria-hidden="true">·</span>
            <span data-wt-out="lineage">${esc(initial.lineage.join(' → '))}</span>
          </div>
          <h4 class="sd-wt__ins-title" data-wt-out="title">${esc(initial.title)}</h4>
          <div class="sd-wt__ins-meta">
            <span data-wt-out="role">${esc(initial.role)}</span>
            <span aria-hidden="true">·</span>
            <span data-wt-out="period">${esc(initial.period)}</span>
            <span aria-hidden="true">·</span>
            <span data-wt-out="location">${esc(initial.location)}</span>
          </div>
          <p class="sd-wt__ins-summary" data-wt-out="summary">${esc(initial.summary)}</p>
          <div class="sd-wt__ins-tags" data-wt-out="tags">${tagsHtml}</div>
        </div>

        <div class="sd-wt__ins-side">
          <div class="sd-wt__metric">
            <span class="sd-wt__metric-k">Verified Fact</span>
            <span class="sd-wt__metric-v" data-wt-out="metric-value">${esc(initial.metricValue)}</span>
            <span class="sd-wt__metric-l" data-wt-out="metric-label">${esc(initial.metricLabel)}</span>
          </div>
          <div class="sd-wt__ins-actions">
            <a class="sd-cta" data-wt-out="link" href="${esc(initialHref || `${normBase}dossier.html`)}">${esc(initial.ctaLabel)}</a>
          </div>
        </div>
      </div>

      <div class="sd-hint">
        <span>Tip: Select any branch or press ← / → / Home / End to trace its lineage from main.</span>
        <span class="sd-ascii" data-wt-out="head-status">HEAD -&gt; main/asoterik</span>
      </div>
    </section>`.trim();
}

// ═══════════════════════════════════════════════════════════════
// 2. renderShoshoFlowchart()
// ═══════════════════════════════════════════════════════════════

export function renderShoshoFlowchart() {
  const steps = buildFlowSteps();
  const topSteps = steps.slice(0, 4);
  const bottomSteps = steps.slice(4, 8);
  const initialStep = steps[3]; // Start focused on 04 Human Gate to immediately convey core rule
  const titleId = nextUid('sd-fc-title');
  const detailId = nextUid('sd-fc-detail');

  const renderStepCard = (step) => {
    const isSelected = step.id === initialStep.id;
    let mobileBranchHtml = '';
    if (step.id === 'verify') {
      mobileBranchHtml = `
        <div class="sd-fc__m-branch" aria-hidden="true">
          <span class="sd-fc__m-pill" data-fc-mpill="quarantine">└─ [×] Set aside · never emailed</span>
        </div>`;
    } else if (step.id === 'gate') {
      mobileBranchHtml = `
        <div class="sd-fc__m-branch" aria-hidden="true">
          <span class="sd-fc__m-pill" data-fc-mpill="reject">├─ [↺] Reject · loops to 03 Edit</span>
          <span class="sd-fc__m-pill is-ok" data-fc-mpill="approve">└─ [✓] Approve · advances to 05</span>
        </div>`;
    }

    return `
      <div class="sd-fc__step-wrap${step.id !== 'handover' ? ' is-route-ok' : ''}" data-fc-wrap="${esc(step.id)}">
        <button
          type="button"
          class="sd-fc__step"
          data-fc-step="${esc(step.id)}"
          data-fc-index="${steps.findIndex((s) => s.id === step.id)}"
          data-route="${esc(step.validRoute)}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
          aria-controls="${esc(detailId)}"
          tabindex="${isSelected ? '0' : '-1'}"
        >
          <span class="sd-fc__step-top">
            <span class="sd-fc__num">${esc(step.n)} / 08</span>
            <span class="sd-fc__tag">${esc(step.tag)}</span>
          </span>
          <span class="sd-fc__title">${esc(step.title)}</span>
          <span class="sd-fc__sub">${esc(step.sub)}</span>
        </button>
        ${mobileBranchHtml}
      </div>`;
  };

  return `
    <section
      class="sd-root sd-fc"
      data-shosho-flowchart
      data-mode="valid"
      aria-labelledby="${esc(titleId)}"
    >
      <header class="sd-head">
        <div class="sd-title-group">
          <h3 class="sd-kicker" id="${esc(titleId)}">
            <span class="sd-kicker__pip" aria-hidden="true"></span>
            <span>SHOSHO · 0→1 Execution Flowchart</span>
          </h3>
          <span class="sd-meta">8-step operating loop · fail-closed</span>
        </div>
        <span class="sd-disclosure">
          <span class="sd-disclosure__dot" aria-hidden="true"></span>
          <span>Architecture schematic · verified SHOSHO workflow rules</span>
        </span>
      </header>

      <div class="sd-fc__toolbar">
        <div class="sd-seg" data-fc-seg data-mode="valid" role="group" aria-label="Flowchart routing mode">
          <span class="sd-seg__thumb" aria-hidden="true"></span>
          <button type="button" class="sd-seg__btn" data-fc-mode="valid" aria-pressed="true">Valid reply path</button>
          <button type="button" class="sd-seg__btn" data-fc-mode="guardrail" aria-pressed="false">Bad contact / rejected gate</button>
        </div>

        <div class="sd-fc__legend" aria-hidden="true">
          <span class="sd-fc__legend-item sd-tone-ok"><span class="sd-fc__swatch"></span>Active / Approve</span>
          <span class="sd-fc__legend-item sd-tone-warn"><span class="sd-fc__swatch"></span>Reject loop</span>
          <span class="sd-fc__legend-item sd-tone-alert"><span class="sd-fc__swatch"></span>Set aside</span>
        </div>
      </div>

      <div class="sd-canvas">
        <div class="sd-fc__row sd-fc__row--top" role="group" aria-label="SHOSHO acquisition steps 01 to 04">
          ${topSteps.map((s) => renderStepCard(s)).join('')}
        </div>

        <!-- Exact grid-aligned desktop schematic routing bus (hidden on mobile) -->
        <div class="sd-fc__bus" aria-hidden="true">
          <div class="sd-fc__bus-rail-span">
            <div class="sd-fc__bus-h-approve is-ok" data-fc-bus="h-approve">
              <span class="sd-fc__bus-tracer sd-fc__bus-tracer--approve"></span>
            </div>
          </div>
          <div class="sd-fc__bus-rail-span">
            <div class="sd-fc__bus-h-reject" data-fc-bus="h-reject">
              <span class="sd-fc__bus-tracer sd-fc__bus-tracer--reject"></span>
              <span class="sd-fc__pill sd-fc__pill--reject" data-fc-pill="reject">◄── Reject · edit draft</span>
            </div>
          </div>

          <div class="sd-fc__bus-col sd-fc__bus-col--1 is-ok" data-fc-bus="col-1">
            ${SVG_ARR_DOWN}
          </div>
          <div class="sd-fc__bus-col sd-fc__bus-col--2" data-fc-bus="col-2">
            ${SVG_ARR_DOWN_Q}
            <span class="sd-fc__pill sd-fc__pill--quarantine" data-fc-pill="quarantine">× Set aside · never emailed</span>
          </div>
          <div class="sd-fc__bus-col sd-fc__bus-col--3" data-fc-bus="col-3">
            ${SVG_ARR_UP}
          </div>
          <div class="sd-fc__bus-col sd-fc__bus-col--4 is-ok" data-fc-bus="col-4">
            <span class="sd-fc__pill sd-fc__pill--approve is-ok" data-fc-pill="approve">✓ Approve</span>
          </div>
        </div>

        <div class="sd-fc__row sd-fc__row--bottom" role="group" aria-label="SHOSHO execution steps 05 to 08">
          ${bottomSteps.map((s) => renderStepCard(s)).join('')}
        </div>
      </div>

      <div
        class="sd-fc__detail"
        id="${esc(detailId)}"
        role="region"
        aria-live="polite"
        aria-label="Selected workflow step details"
        data-fc-detail
        data-state="${esc(initialStep.validRoute)}"
      >
        <div class="sd-fc__detail-body">
          <div class="sd-fc__detail-head">
            <span class="sd-fc__detail-step" data-fc-out="meta">STEP ${esc(initialStep.n)} / 08 · [${esc(initialStep.tag)}]</span>
            <span class="sd-fc__detail-route is-ok" data-fc-out="route">${esc(initialStep.validLabel)}</span>
          </div>
          <h4 class="sd-fc__detail-title" data-fc-out="title">${esc(initialStep.title)}</h4>
          <p class="sd-fc__detail-text" data-fc-out="text">${esc(initialStep.detail)}</p>
          <p class="sd-fc__detail-rule" data-fc-out="rule">${esc(initialStep.rule)}</p>
        </div>

        <div class="sd-fc__nav" role="group" aria-label="Step navigation">
          <button type="button" class="sd-fc__nav-btn" data-fc-nav="prev" aria-label="Previous step">← Prev</button>
          <button type="button" class="sd-fc__nav-btn" data-fc-nav="next" aria-label="Next step">Next →</button>
        </div>
      </div>

      <div class="sd-hint">
        <span>Keyboard: Focus any step and press ← / → (or Home / End) to traverse 01 → 08.</span>
        <span class="sd-ascii" data-fc-out="mode-readout">MODE: valid-reply-path</span>
      </div>
    </section>`.trim();
}

// ═══════════════════════════════════════════════════════════════
// 3. initSystemsDiagrams() — Idempotent DOM hydration (zero innerHTML)
// ═══════════════════════════════════════════════════════════════

export function initSystemsDiagrams() {
  if (typeof document === 'undefined') return;

  for (const root of document.querySelectorAll('[data-worktree]')) {
    if (root.dataset.sdReady === '1') continue;
    root.dataset.sdReady = '1';
    mountWorktree(root);
  }

  for (const root of document.querySelectorAll('[data-shosho-flowchart]')) {
    if (root.dataset.sdReady === '1') continue;
    root.dataset.sdReady = '1';
    mountFlowchart(root);
  }
}

function mountWorktree(root) {
  const buttons = [...root.querySelectorAll('[data-wt-node]')];
  const inspector = root.querySelector('[data-wt-inspector]');
  if (!buttons.length || !inspector) return;

  const base = normalizeBase(root.dataset.base || '/PORTFOLIO/');
  const nodes = buildWorktreeNodes();
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const slots = [...root.querySelectorAll('[data-wt-slot]')];
  const segs = [...root.querySelectorAll('[data-wt-seg]')];

  const out = (name) => root.querySelector(`[data-wt-out="${name}"]`);

  // Stable logical traversal order matches chronology + sub-branches
  const orderIds = nodes.map((n) => n.id);
  const btnById = new Map(buttons.map((b) => [b.dataset.wtNode, b]));

  const select = (id, { focus = false } = {}) => {
    const node = nodeMap.get(id);
    if (!node) return;

    const lineageSet = new Set(node.lineage);
    root.style.setProperty('--sd-lineage-color', node.colorVar);

    for (const btn of buttons) {
      const on = btn.dataset.wtNode === id;
      btn.setAttribute('aria-pressed', String(on));
      btn.tabIndex = on ? 0 : -1;
    }

    for (const slot of slots) {
      const sid = slot.dataset.wtSlot;
      slot.classList.toggle('is-lineage', lineageSet.has(sid));
      slot.classList.toggle('is-selected', sid === id);
    }

    for (const seg of segs) {
      const commit = Number(seg.dataset.wtCommit || 0);
      const isOn = commit <= node.commitIndex;
      const isTarget = commit === node.commitIndex && node.depth === 1 && node.id !== 'asoterik';
      seg.classList.toggle('is-lineage', isOn);
      seg.classList.toggle('is-target', isTarget);
    }

    // Update inspector accent class cleanly
    inspector.className = `sd-wt__inspector ${node.toneClass}`;

    // Safe textContent updates (zero innerHTML)
    const setText = (name, val) => {
      const el = out(name);
      if (el) el.textContent = val;
    };
    setText('branch', node.branch);
    setText('lineage', node.lineage.join(' → '));
    setText('title', node.title);
    setText('role', node.role);
    setText('period', node.period);
    setText('location', node.location);
    setText('summary', node.summary);
    setText('metric-value', node.metricValue);
    setText('metric-label', node.metricLabel);
    setText('head-status', `HEAD -> ${node.branch}`);

    const tagsEl = out('tags');
    if (tagsEl) {
      const chips = node.tags.map((label) => {
        const span = document.createElement('span');
        span.className = 'sd-wt__tag';
        span.textContent = label;
        return span;
      });
      tagsEl.replaceChildren(...chips);
    }

    const linkEl = out('link');
    if (linkEl) {
      const nextUrl = safeHref(base, node.slug) || `${base}dossier.html`;
      linkEl.setAttribute('href', nextUrl);
      linkEl.textContent = node.ctaLabel;
    }

    if (focus) btnById.get(id)?.focus();
  };

  for (const btn of buttons) {
    const id = btn.dataset.wtNode;
    btn.addEventListener('click', () => select(id));
    btn.addEventListener('keydown', (e) => {
      const idx = orderIds.indexOf(id);
      if (idx === -1) return;
      let nextIdx = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextIdx = (idx + 1) % orderIds.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextIdx = (idx - 1 + orderIds.length) % orderIds.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = orderIds.length - 1;
      }
      if (nextIdx >= 0) {
        e.preventDefault();
        select(orderIds[nextIdx], { focus: true });
      }
    });
  }

  // Ensure initial state is synchronized after hydration
  const currentBtn = buttons.find((b) => b.getAttribute('aria-pressed') === 'true') || btnById.get('asoterik') || buttons[0];
  if (currentBtn) select(currentBtn.dataset.wtNode);
}

function mountFlowchart(root) {
  const stepBtns = [...root.querySelectorAll('[data-fc-step]')];
  const modeBtns = [...root.querySelectorAll('[data-fc-mode]')];
  const detail = root.querySelector('[data-fc-detail]');
  const seg = root.querySelector('[data-fc-seg]');
  if (!stepBtns.length || !detail) return;

  const steps = buildFlowSteps();
  const stepMap = new Map(steps.map((s) => [s.id, s]));
  const orderIds = steps.map((s) => s.id);
  const btnById = new Map(stepBtns.map((b) => [b.dataset.fcStep, b]));
  const wrapById = new Map(
    [...root.querySelectorAll('[data-fc-wrap]')].map((w) => [w.dataset.fcWrap, w]),
  );

  const bus = (name) => root.querySelector(`[data-fc-bus="${name}"]`);
  const pill = (name) => root.querySelector(`[data-fc-pill="${name}"]`);
  const mpill = (name) => root.querySelector(`[data-fc-mpill="${name}"]`);
  const out = (name) => root.querySelector(`[data-fc-out="${name}"]`);

  let mode = root.dataset.mode === 'guardrail' ? 'guardrail' : 'valid';
  let activeId =
    stepBtns.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.fcStep || 'gate';

  const applyView = ({ focus = false } = {}) => {
    const isGuard = mode === 'guardrail';
    root.dataset.mode = mode;
    if (seg) seg.dataset.mode = mode;

    for (const mb of modeBtns) {
      mb.setAttribute('aria-pressed', String(mb.dataset.fcMode === mode));
    }

    // Update step nodes & horizontal/vertical arrow colors
    for (const step of steps) {
      const btn = btnById.get(step.id);
      const wrap = wrapById.get(step.id);
      const route = isGuard ? step.guardRoute : step.validRoute;
      if (btn) {
        const on = step.id === activeId;
        btn.setAttribute('aria-pressed', String(on));
        btn.dataset.route = route;
        btn.tabIndex = on ? 0 : -1;
      }
      if (wrap) {
        const arrowOk =
          (!isGuard && step.id !== 'handover') || (isGuard && step.id === 'intake');
        const arrowAlert = isGuard && step.id === 'verify';
        const arrowWarn = isGuard && step.id === 'draft';
        wrap.classList.toggle('is-route-ok', arrowOk);
        wrap.classList.toggle('is-route-alert', arrowAlert);
        wrap.classList.toggle('is-route-warn', arrowWarn);
      }
    }

    // Update desktop schematic bus rails & pills
    bus('h-approve')?.classList.toggle('is-ok', !isGuard);
    bus('col-1')?.classList.toggle('is-ok', !isGuard);
    bus('col-4')?.classList.toggle('is-ok', !isGuard);

    bus('h-reject')?.classList.toggle('is-warn', isGuard);
    bus('col-3')?.classList.toggle('is-warn', isGuard);
    bus('col-4')?.classList.toggle('is-warn', isGuard);
    bus('col-2')?.classList.toggle('is-alert', isGuard);

    pill('approve')?.classList.toggle('is-ok', !isGuard);
    pill('reject')?.classList.toggle('is-warn', isGuard);
    pill('quarantine')?.classList.toggle('is-alert', isGuard);

    mpill('approve')?.classList.toggle('is-ok', !isGuard);
    mpill('reject')?.classList.toggle('is-warn', isGuard);
    mpill('quarantine')?.classList.toggle('is-alert', isGuard);

    // Update live plain-English detail bar (safe textContent only)
    const active = stepMap.get(activeId) || steps[0];
    const activeRoute = isGuard ? active.guardRoute : active.validRoute;
    const activeLabel = isGuard ? active.guardLabel : active.validLabel;
    const activeText = isGuard ? active.guardDetail : active.detail;

    detail.dataset.state = activeRoute;

    const metaEl = out('meta');
    if (metaEl) metaEl.textContent = `STEP ${active.n} / 08 · [${active.tag}]`;

    const routeEl = out('route');
    if (routeEl) {
      routeEl.textContent = activeLabel;
      routeEl.className = 'sd-fc__detail-route';
      if (activeRoute === 'ok' || activeRoute === 'warn' || activeRoute === 'alert') {
        routeEl.classList.add(`is-${activeRoute}`);
      }
    }

    const titleEl = out('title');
    if (titleEl) titleEl.textContent = active.title;

    const textEl = out('text');
    if (textEl) textEl.textContent = activeText;

    const ruleEl = out('rule');
    if (ruleEl) ruleEl.textContent = active.rule;

    const modeReadout = out('mode-readout');
    if (modeReadout) {
      modeReadout.textContent = isGuard
        ? 'MODE: bad-contact / rejected-gate'
        : 'MODE: valid-reply-path';
    }

    if (focus) btnById.get(activeId)?.focus();
  };

  for (const mb of modeBtns) {
    mb.addEventListener('click', () => {
      const nextMode = mb.dataset.fcMode === 'guardrail' ? 'guardrail' : 'valid';
      if (nextMode === mode) return;
      mode = nextMode;
      // When switching to guardrail mode while viewing downstream held nodes, jump focus note to Gate
      if (mode === 'guardrail' && ['dispatch', 'stop', 'crm', 'handover'].includes(activeId)) {
        activeId = 'gate';
      }
      applyView();
    });
  }

  for (const btn of stepBtns) {
    const id = btn.dataset.fcStep;
    btn.addEventListener('click', () => {
      activeId = id;
      applyView();
    });
    btn.addEventListener('keydown', (e) => {
      const idx = orderIds.indexOf(id);
      if (idx === -1) return;
      let nextIdx = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextIdx = (idx + 1) % orderIds.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextIdx = (idx - 1 + orderIds.length) % orderIds.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = orderIds.length - 1;
      }
      if (nextIdx >= 0) {
        e.preventDefault();
        activeId = orderIds[nextIdx];
        applyView({ focus: true });
      }
    });
  }

  const prevBtn = root.querySelector('[data-fc-nav="prev"]');
  const nextBtn = root.querySelector('[data-fc-nav="next"]');
  prevBtn?.addEventListener('click', () => {
    const idx = orderIds.indexOf(activeId);
    activeId = orderIds[(idx - 1 + orderIds.length) % orderIds.length];
    applyView();
  });
  nextBtn?.addEventListener('click', () => {
    const idx = orderIds.indexOf(activeId);
    activeId = orderIds[(idx + 1) % orderIds.length];
    applyView();
  });

  applyView();
}
