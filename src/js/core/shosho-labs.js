// Bespoke interactive engineering schematics for SHOSHO & ASU.
// Exports:
//   - initRoutingLabs()   mounts into every [data-routing-lab]
//   - initAsuSandboxes()  mounts into every [data-asu-sandbox]
//
// Zero external dependencies, GPU-only SVG/CSS animations (transform, opacity,
// stroke-dashoffset), WCAG AA contrast, full prefers-reduced-motion support.

let instanceSeq = 0;

const REDUCED_MOTION = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function nextId(prefix) {
  instanceSeq += 1;
  return `${prefix}-${instanceSeq}`;
}

function createTimerBag() {
  const handles = [];
  return {
    after(ms, fn) {
      const id = window.setTimeout(fn, ms);
      handles.push(id);
      return id;
    },
    clear() {
      while (handles.length) window.clearTimeout(handles.pop());
    },
  };
}

function retriggerClass(el, className) {
  if (!el) return;
  el.classList.remove(className);
  // Trigger style recalc on the single SVG path only when user clicks an action.
  void el.getBoundingClientRect();
  el.classList.add(className);
}

// ═══════════════════════════════════════════════════════════════
// 1. SHOSHO Live Inquiry Routing Console ([data-routing-lab])
// ═══════════════════════════════════════════════════════════════

export function initRoutingLabs() {
  for (const root of document.querySelectorAll('[data-routing-lab]')) {
    if (root.dataset.rlReady === '1') continue;
    root.dataset.rlReady = '1';
    mountRoutingLab(root);
  }
}

function mountRoutingLab(root) {
  const id = nextId('rl');
  const timers = createTimerBag();

  const state = {
    lead: 'valid',       // 'valid' | 'invalid'
    engine: 'ollama',    // 'ollama' | 'cloud'
    gate: 'held',        // 'held' | 'approved' | 'rejected'
    replied: false,      // true when Simulate Reply triggered after approval
  };

  root.classList.add('slab');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'SHOSHO Live Inquiry Routing Console');

  root.innerHTML = `
    <div class="slab__head">
      <div class="slab__brand">
        <span class="slab__dots" aria-hidden="true">
          <span class="slab__dot slab__dot--magenta"></span>
          <span class="slab__dot slab__dot--mint"></span>
        </span>
        <span>SHOSHO OS · Inquiry Routing Console</span>
      </div>
      <div class="slab__disclosure">
        <span class="slab__disclosure-mark" aria-hidden="true"></span>
        <span>Interactive schematic · synthetic sample data (Pinewood Retreat)</span>
      </div>
    </div>

    <div class="slab__controls" role="toolbar" aria-label="Routing simulation controls">
      <div class="slab__group">
        <span class="slab__group-label">Lead</span>
        <div class="slab__btn-row" role="group" aria-label="Incoming lead validity">
          <button type="button" class="slab__btn" data-rl-lead="valid" aria-pressed="true">Valid lead</button>
          <button type="button" class="slab__btn slab__btn--danger" data-rl-lead="invalid" aria-pressed="false">Bad domain</button>
        </div>
      </div>

      <div class="slab__group">
        <span class="slab__group-label">Engine</span>
        <div class="slab__btn-row" role="group" aria-label="AI drafting engine">
          <button type="button" class="slab__btn" data-rl-engine="ollama" aria-pressed="true">Self-hosted (Ollama)</button>
          <button type="button" class="slab__btn slab__btn--magenta" data-rl-engine="cloud" aria-pressed="false">Metered Cloud (20% cap)</button>
        </div>
      </div>

      <div class="slab__group">
        <span class="slab__group-label">Gate</span>
        <div class="slab__btn-row" role="group" aria-label="Human approval gate actions">
          <button type="button" class="slab__btn slab__btn--approve" data-rl-action="approve">Approve &amp; Release</button>
          <button type="button" class="slab__btn slab__btn--amber" data-rl-action="hold">Hold / Reset</button>
          <button type="button" class="slab__btn" data-rl-action="reject">Send Back to Draft</button>
        </div>
      </div>

      <div class="slab__group">
        <span class="slab__group-label">Sequence</span>
        <div class="slab__btn-row" role="group" aria-label="Prospect reply simulation">
          <button type="button" class="slab__btn" data-rl-action="reply">Simulate Reply</button>
        </div>
      </div>
    </div>

    <div class="slab__stage">
      <div class="slab__svg-wrap">
        <svg
          class="slab__svg"
          viewBox="0 0 920 330"
          role="img"
          aria-labelledby="${id}-title ${id}-desc"
        >
          <title id="${id}-title">SHOSHO Inquiry Routing Architecture Schematic</title>
          <desc id="${id}-desc">Interactive flow diagram showing incoming lead verification, quarantine for invalid domains, dual AI drafting via self-hosted Ollama or 20%-capped metered cloud, a physical human approval gate that holds outbound messages until approved, a rejection feedback loop back to drafting, and CRM pipeline with automatic stop-on-reply sequence kill switch.</desc>

          <defs>
            <pattern id="${id}-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.7" fill="rgba(236, 231, 220, 0.12)" />
            </pattern>
            <marker id="${id}-arr-dim" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="rgba(236,231,220,0.42)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
            <marker id="${id}-arr-mint" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#d6fffd" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
            <marker id="${id}-arr-ok" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#78e5ad" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
            <marker id="${id}-arr-alert" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#ff7a69" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
            <marker id="${id}-arr-mag" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#ff77c0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
            <marker id="${id}-arr-amber" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#e6c56f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
            <pattern id="${id}-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(230,197,111,0.22)" stroke-width="2" />
            </pattern>
          </defs>

          <!-- Precision drafting grid + corner fiducials -->
          <rect x="0" y="0" width="920" height="330" fill="url(#${id}-grid)" />
          <g stroke="rgba(214,255,253,0.28)" stroke-width="1" fill="none" aria-hidden="true">
            <path d="M 8 20 L 8 8 L 20 8" />
            <path d="M 900 8 L 912 8 L 912 20" />
            <path d="M 8 310 L 8 322 L 20 322" />
            <path d="M 900 322 L 912 322 L 912 310" />
          </g>

          <!-- Subtle top blueprint rail -->
          <text x="18" y="28" class="svg-mono" font-size="9.5" letter-spacing="1.4" fill="#a6a197">SIGNAL BUS · OUTBOUND INQUIRY LIFECYCLE</text>
          <text x="902" y="28" text-anchor="end" class="svg-mono" font-size="9.5" letter-spacing="1.2" fill="#9ce6e2">FAIL-CLOSED · HUMAN GATE REQUIRED</text>
          <line x1="18" y1="36" x2="902" y2="36" stroke="rgba(236,231,220,0.1)" stroke-width="1" />

          <!-- ── BASE TRACES ───────────────────────────────── -->
          <g aria-hidden="true">
            <!-- 01 -> 02 -->
            <path d="M 168 146 L 196 146" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" />
            <!-- 02 -> Quarantine -->
            <path d="M 267 196 L 267 233" class="slab__trace-base slab__trace-base--dashed" marker-end="url(#${id}-arr-dim)" />
            <!-- 02 -> Ollama -->
            <path d="M 336 146 C 357 146, 355 93, 376 93" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" />
            <!-- 02 -> Cloud -->
            <path d="M 336 146 C 357 146, 355 197, 376 197" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" />
            <!-- Ollama -> Gate -->
            <path d="M 540 93 C 561 93, 559 146, 580 146" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" />
            <!-- Cloud -> Gate -->
            <path d="M 540 197 C 561 197, 559 146, 580 146" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" />
            <!-- Gate -> Pipeline -->
            <path d="M 718 146 L 751 146" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" />
            <!-- Feedback arc: Gate -> Drafting -->
            <path d="M 650 210 C 650 296, 459 296, 459 239" class="slab__trace-base slab__trace-base--dashed" marker-end="url(#${id}-arr-dim)" />
          </g>

          <!-- ── LIVE ACTIVE TRACES + GPU PULSES ───────────── -->
          <g aria-hidden="true">
            <path data-svg="t-01-02" d="M 168 146 L 196 146" class="slab__trace-live" marker-end="url(#${id}-arr-mint)" pathLength="100" />
            <path data-svg="p-01-02" d="M 168 146 L 198 146" class="slab__pulse" stroke="#d6fffd" pathLength="100" />

            <path data-svg="t-02-q" d="M 267 196 L 267 233" class="slab__trace-live slab__trace-live--alert" marker-end="url(#${id}-arr-alert)" pathLength="100" />
            <path data-svg="p-02-q" d="M 267 196 L 267 236" class="slab__pulse" stroke="#ff7a69" pathLength="100" />

            <path data-svg="t-02-ol" d="M 336 146 C 357 146, 355 93, 376 93" class="slab__trace-live" marker-end="url(#${id}-arr-mint)" pathLength="100" />
            <path data-svg="p-02-ol" d="M 336 146 C 357 146, 355 93, 378 93" class="slab__pulse" stroke="#d6fffd" pathLength="100" />

            <path data-svg="t-02-cl" d="M 336 146 C 357 146, 355 197, 376 197" class="slab__trace-live slab__trace-live--magenta" marker-end="url(#${id}-arr-mag)" pathLength="100" />
            <path data-svg="p-02-cl" d="M 336 146 C 357 146, 355 197, 378 197" class="slab__pulse" stroke="#ff77c0" pathLength="100" />

            <path data-svg="t-ol-g" d="M 540 93 C 561 93, 559 146, 580 146" class="slab__trace-live" marker-end="url(#${id}-arr-mint)" pathLength="100" />
            <path data-svg="p-ol-g" d="M 540 93 C 561 93, 559 146, 582 146" class="slab__pulse" stroke="#d6fffd" pathLength="100" />

            <path data-svg="t-cl-g" d="M 540 197 C 561 197, 559 146, 580 146" class="slab__trace-live slab__trace-live--magenta" marker-end="url(#${id}-arr-mag)" pathLength="100" />
            <path data-svg="p-cl-g" d="M 540 197 C 561 197, 559 146, 582 146" class="slab__pulse" stroke="#ff77c0" pathLength="100" />

            <path data-svg="t-g-pipe" d="M 718 146 L 751 146" class="slab__trace-live slab__trace-live--ok" marker-end="url(#${id}-arr-ok)" pathLength="100" />
            <path data-svg="p-g-pipe" d="M 718 146 L 754 146" class="slab__pulse" stroke="#78e5ad" pathLength="100" />

            <path data-svg="t-loop" d="M 650 210 C 650 296, 459 296, 459 239" class="slab__trace-live slab__trace-live--amber" marker-end="url(#${id}-arr-amber)" pathLength="100" />
            <path data-svg="p-loop" d="M 650 210 C 650 296, 459 296, 459 236" class="slab__pulse" stroke="#e6c56f" pathLength="100" />
          </g>

          <!-- Feedback arc label -->
          <g aria-hidden="true">
            <rect x="498" y="274" width="114" height="19" rx="9.5" fill="#161814" stroke="rgba(236,231,220,0.22)" />
            <text x="555" y="287" text-anchor="middle" class="svg-mono" font-size="8.5" font-weight="600" letter-spacing="0.8" fill="#c2bdb2" data-svg="loop-label">EDIT / REJECT LOOP</text>
          </g>

          <!-- ── NODE 01: INCOMING INQUIRY ─────────────────── -->
          <g class="slab__node is-active" data-svg="node-01">
            <rect x="18" y="96" width="150" height="100" rx="9" class="slab__node-rect" />
            <text x="30" y="116" class="svg-mono" font-size="9" letter-spacing="1.1" fill="#9ce6e2">01 · INCOMING</text>
            <!-- Envelope glyph -->
            <g transform="translate(142 106)" stroke="#9ce6e2" stroke-width="1.2" fill="none" aria-hidden="true">
              <rect x="0" y="0" width="15" height="11" rx="2" />
              <path d="M 1 2 L 7.5 6.8 L 14 2" />
            </g>
            <text x="30" y="140" font-size="13" font-weight="600" fill="#ece7dc" data-svg="lead-name">Asha Mehta</text>
            <text x="30" y="157" font-size="11" fill="#c2bdb2" data-svg="lead-org">Northwind Hospitality</text>
            <rect x="30" y="168" width="126" height="19" rx="4" fill="#0d0e0b" stroke="rgba(236,231,220,0.16)" />
            <text x="37" y="181" class="svg-mono" font-size="9" fill="#d6fffd" data-svg="lead-email">asha@northwind.in</text>
            <circle cx="168" cy="146" r="3.5" fill="#d6fffd" />
          </g>

          <!-- ── NODE 02: CONTACT CHECK ────────────────────── -->
          <g class="slab__node" data-svg="node-02">
            <rect x="198" y="96" width="138" height="100" rx="9" class="slab__node-rect" />
            <text x="210" y="116" class="svg-mono" font-size="9" letter-spacing="1.1" fill="#a6a197">02 · VERIFY</text>
            <text x="210" y="138" font-size="13" font-weight="600" fill="#ece7dc">Contact Check</text>
            <text x="210" y="155" font-size="10.5" fill="#c2bdb2">MX · SPF · Domain</text>
            <rect x="210" y="166" width="114" height="20" rx="10" fill="#112018" stroke="rgba(120,229,173,0.48)" data-svg="check-pill" />
            <text x="267" y="179.5" text-anchor="middle" class="svg-mono" font-size="9" font-weight="600" letter-spacing="0.8" fill="#78e5ad" data-svg="check-badge">MX VALID</text>
            <circle cx="198" cy="146" r="3.2" fill="#ece7dc" opacity="0.7" />
            <circle cx="336" cy="146" r="3.2" fill="#d6fffd" data-svg="port-02-r" />
            <circle cx="267" cy="196" r="3.2" fill="#a6a197" data-svg="port-02-b" />
          </g>

          <!-- ── QUARANTINE NODE ───────────────────────────── -->
          <g class="slab__node is-muted" data-svg="node-q">
            <rect x="192" y="236" width="150" height="68" rx="9" class="slab__node-rect" />
            <text x="204" y="256" class="svg-mono" font-size="8.8" letter-spacing="1" fill="#ff7a69">QUARANTINE BAY</text>
            <text x="204" y="275" font-size="12.5" font-weight="600" fill="#ece7dc">Never Sent</text>
            <text x="204" y="292" class="svg-mono" font-size="9" fill="#c2bdb2" data-svg="q-sub">Protects sender rep.</text>
            <!-- Shield X glyph -->
            <g transform="translate(314 249)" stroke="#ff7a69" stroke-width="1.4" fill="none" aria-hidden="true">
              <path d="M 8 1 L 15 4 V 10 C 15 14 8 17 8 17 C 8 17 1 14 1 10 V 4 Z" />
              <path d="M 5.5 6.5 L 10.5 11.5 M 10.5 6.5 L 5.5 11.5" />
            </g>
          </g>

          <!-- ── NODE 03A: SELF-HOSTED OLLAMA ──────────────── -->
          <g class="slab__node" data-svg="node-ollama">
            <rect x="378" y="54" width="162" height="78" rx="9" class="slab__node-rect" />
            <text x="390" y="73" class="svg-mono" font-size="8.8" letter-spacing="1" fill="#9ce6e2">03A · AI DRAFTING</text>
            <!-- Local server rack glyph -->
            <g transform="translate(514 63)" stroke="#9ce6e2" stroke-width="1.2" fill="none" aria-hidden="true">
              <rect x="0" y="0" width="14" height="5" rx="1" />
              <rect x="0" y="7" width="14" height="5" rx="1" />
              <circle cx="3" cy="2.5" r="0.6" fill="#9ce6e2" />
              <circle cx="3" cy="9.5" r="0.6" fill="#9ce6e2" />
            </g>
            <text x="390" y="94" font-size="12.5" font-weight="600" fill="#ece7dc">Self-hosted (Ollama)</text>
            <text x="390" y="111" class="svg-mono" font-size="9.2" fill="#d6fffd">₹0 marginal · Local node</text>
            <text x="390" y="124" class="svg-mono" font-size="8.5" fill="#c2bdb2">Default · stays on server</text>
          </g>

          <!-- ── NODE 03B: METERED CLOUD ───────────────────── -->
          <g class="slab__node" data-svg="node-cloud">
            <rect x="378" y="158" width="162" height="78" rx="9" class="slab__node-rect" />
            <text x="390" y="177" class="svg-mono" font-size="8.8" letter-spacing="1" fill="#ff77c0">03B · AI DRAFTING</text>
            <text x="390" y="197" font-size="12.5" font-weight="600" fill="#ece7dc">Metered Cloud</text>
            <text x="390" y="212" class="svg-mono" font-size="8.8" fill="#c2bdb2">Nemotron / Claude · 1 fallback</text>
            <!-- Hard 20% cap meter bar -->
            <rect x="390" y="219" width="96" height="6" rx="3" fill="#0d0e0b" stroke="rgba(236,231,220,0.22)" />
            <rect x="390" y="219" width="22" height="6" rx="3" fill="#ff77c0" />
            <line x1="414" y1="216" x2="414" y2="228" stroke="#ece7dc" stroke-width="1" />
            <text x="492" y="225.5" class="svg-mono" font-size="8.5" font-weight="600" fill="#ff77c0">20% CAP</text>
          </g>

          <!-- ── NODE 04: HUMAN APPROVAL GATE ──────────────── -->
          <g
            class="slab__node slab__node-interactive"
            data-svg="node-gate"
            role="button"
            tabindex="0"
            aria-label="Human Approval Gate. Click or press Enter to toggle approval."
          >
            <rect x="582" y="80" width="136" height="130" rx="9" class="slab__node-rect" />
            <!-- Subtle hazard stripe header -->
            <rect x="583" y="81" width="134" height="18" rx="8" fill="url(#${id}-hatch)" />
            <text x="650" y="94" text-anchor="middle" class="svg-mono" font-size="8.5" font-weight="600" letter-spacing="1.1" fill="#e6c56f" data-svg="gate-kicker">04 · HUMAN GATE</text>

            <!-- Track terminals & packet -->
            <line x1="582" y1="146" x2="624" y2="146" stroke="rgba(236,231,220,0.34)" stroke-width="2" />
            <line x1="676" y1="146" x2="718" y2="146" stroke="rgba(236,231,220,0.34)" stroke-width="2" />
            <circle cx="624" cy="146" r="4" fill="#161814" stroke="#e6c56f" stroke-width="1.6" data-svg="gate-left-post" />
            <circle cx="676" cy="146" r="4" fill="#161814" stroke="#c2bdb2" stroke-width="1.6" data-svg="gate-right-post" />

            <!-- Halted packet beacon -->
            <circle cx="606" cy="146" r="8" fill="none" stroke="#e6c56f" stroke-width="1.4" class="rl__hold-ring" data-svg="hold-ring" />
            <circle cx="606" cy="146" r="4" fill="#e6c56f" data-svg="hold-dot" />

            <!-- Physical hinged breaker arm (origin 650,104) -->
            <g class="rl__arm" data-svg="gate-arm">
              <line x1="650" y1="104" x2="650" y2="178" stroke="#e6c56f" stroke-width="4" stroke-linecap="round" data-svg="gate-arm-bar" />
              <circle cx="650" cy="146" r="7.5" fill="#1d1a11" stroke="#e6c56f" stroke-width="1.6" data-svg="gate-arm-lock" />
              <rect x="647" y="143" width="6" height="6" rx="1" fill="#e6c56f" data-svg="gate-arm-core" />
            </g>
            <!-- Hinge bolt -->
            <circle cx="650" cy="104" r="4.5" fill="#ece7dc" stroke="#0d0e0b" stroke-width="1.5" />

            <!-- Stamp badge -->
            <g class="rl__stamp is-visible" data-svg="gate-stamp-group">
              <rect x="601" y="182" width="98" height="20" rx="10" fill="#1d1a11" stroke="#e6c56f" stroke-width="1.2" data-svg="gate-stamp-bg" />
              <text x="650" y="195.5" text-anchor="middle" class="svg-mono" font-size="9" font-weight="700" letter-spacing="1.1" fill="#e6c56f" data-svg="gate-stamp-txt">HELD · LOCKED</text>
            </g>
          </g>

          <!-- ── NODE 05: PIPELINE & REPLY STOP ────────────── -->
          <g class="slab__node" data-svg="node-05">
            <rect x="754" y="66" width="150" height="160" rx="9" class="slab__node-rect" />
            <text x="766" y="86" class="svg-mono" font-size="8.8" letter-spacing="1" fill="#a6a197">05 · PIPELINE</text>
            <text x="766" y="108" font-size="13" font-weight="600" fill="#ece7dc">CRM Deal · ₹4.2L</text>
            <text x="766" y="125" class="svg-mono" font-size="9.5" fill="#c2bdb2" data-svg="deal-stage">Stage: Awaiting gate</text>

            <line x1="766" y1="138" x2="892" y2="138" stroke="rgba(236,231,220,0.14)" />

            <!-- UPI / Razorpay badge -->
            <rect x="766" y="149" width="126" height="24" rx="5" fill="#0d0e0b" stroke="rgba(236,231,220,0.2)" data-svg="pay-bg" />
            <circle cx="778" cy="161" r="3" fill="#a6a197" data-svg="pay-dot" />
            <text x="787" y="164.5" class="svg-mono" font-size="7.8" font-weight="600" fill="#c2bdb2" data-svg="pay-txt">UPI / Razorpay Ready</text>

            <!-- Sequence kill switch -->
            <rect x="766" y="183" width="126" height="30" rx="5" fill="#0d0e0b" stroke="rgba(236,231,220,0.18)" data-svg="seq-bg" />
            <text x="774" y="196" class="svg-mono" font-size="8" letter-spacing="0.8" fill="#a6a197" data-svg="seq-k">FOLLOW-UP</text>
            <text x="774" y="208" class="svg-mono" font-size="8.8" font-weight="700" letter-spacing="0.5" fill="#c2bdb2" data-svg="seq-v">Paused until send</text>
          </g>
        </svg>
      </div>

      <!-- Mobile stacked schematic (< 860px) -->
      <div class="slab__mobile" data-rl-mobile>
        <div class="slab-m-card is-active" data-m="card-01">
          <div class="slab-m-card__top">
            <span class="slab-m-card__step">01 · Incoming Inquiry</span>
            <span class="slab-m-badge slab-m-badge--mint" data-m="b-01">Inbound</span>
          </div>
          <div class="slab-m-card__title" data-m="lead-name">Asha Mehta · Northwind</div>
          <div class="slab-m-card__meta" data-m="lead-email">asha@northwind.in</div>
        </div>

        <div class="slab-m-stem is-mint" data-m="stem-1"></div>

        <div class="slab-m-card" data-m="card-02">
          <div class="slab-m-card__top">
            <span class="slab-m-card__step">02 · Contact Check</span>
            <span class="slab-m-badge slab-m-badge--ok" data-m="b-02">MX Valid</span>
          </div>
          <div class="slab-m-card__title" data-m="t-02">Verified Domain</div>
          <div class="slab-m-card__meta" data-m="m-02">MX · SPF pass — routes to AI drafting</div>
        </div>

        <div class="slab-m-stem is-mint" data-m="stem-2"></div>

        <div class="slab-m-card" data-m="card-03">
          <div class="slab-m-card__top">
            <span class="slab-m-card__step">03 · AI Drafting</span>
            <span class="slab-m-badge slab-m-badge--mint" data-m="b-03">Ollama</span>
          </div>
          <div class="slab-m-split">
            <div class="slab-m-sub is-active" data-m="sub-ollama">
              <span class="slab-m-sub__name">Self-hosted (Ollama)</span>
              <span class="slab-m-sub__meta">₹0 marginal · Local server</span>
            </div>
            <div class="slab-m-sub is-dim" data-m="sub-cloud">
              <span class="slab-m-sub__name">Metered Cloud</span>
              <span class="slab-m-sub__meta">Nemotron / Claude · 20% cap</span>
            </div>
          </div>
        </div>

        <div class="slab-m-stem is-amber" data-m="stem-3"></div>

        <div class="slab-m-card is-held" data-m="card-04">
          <div class="slab-m-card__top">
            <span class="slab-m-card__step">04 · Human Approval Gate</span>
            <span class="slab-m-badge slab-m-badge--amber" data-m="b-04">HELD</span>
          </div>
          <div class="slab-m-gatebar" data-m="gatebar">
            <span data-m="gatebar-txt">LOCKED · Awaiting human release</span>
            <span data-m="gatebar-tag">GATE</span>
          </div>
        </div>

        <div class="slab-m-stem" data-m="stem-4"></div>

        <div class="slab-m-card" data-m="card-05">
          <div class="slab-m-card__top">
            <span class="slab-m-card__step">05 · Pipeline &amp; Reply Stop</span>
            <span class="slab-m-badge" data-m="b-05">Awaiting</span>
          </div>
          <div class="slab-m-card__title">CRM Deal · ₹4.2L</div>
          <div class="slab-m-card__meta" data-m="m-05">Stage: Awaiting gate · UPI / Razorpay Ready</div>
        </div>
      </div>
    </div>

    <div class="slab__status">
      <div class="slab__live" role="status" aria-live="polite" aria-atomic="true">
        <span class="slab__live-dot" data-rl="dot" aria-hidden="true"></span>
        <span class="slab__live-text" data-rl="status">
          <strong>HOLD</strong> Draft ready from Self-hosted (Ollama). Nothing sends until a human clicks Approve &amp; Release.
        </span>
      </div>
      <div class="slab__metrics">
        <div class="slab__metric">
          <span class="slab__metric-k">Lead Check</span>
          <span class="slab__metric-v is-ok" data-rl="m-check">Verified</span>
        </div>
        <div class="slab__metric">
          <span class="slab__metric-k">Compute Cost</span>
          <span class="slab__metric-v is-mint" data-rl="m-cost">₹0 / draft</span>
        </div>
        <div class="slab__metric">
          <span class="slab__metric-k">Gate State</span>
          <span class="slab__metric-v is-amber" data-rl="m-gate">LOCKED</span>
        </div>
      </div>
    </div>
  `;

  // Cache references
  const q = (sel) => root.querySelector(sel);
  const qa = (sel) => [...root.querySelectorAll(sel)];
  const svgEl = (name) => q(`[data-svg="${name}"]`);
  const mobEl = (name) => q(`[data-m="${name}"]`);

  function setPressed(selector, activeVal, attr) {
    for (const btn of qa(selector)) {
      const on = btn.getAttribute(attr) === activeVal;
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.toggle('is-active', on);
    }
  }

  function setNodeTone(el, tone) {
    if (!el) return;
    el.classList.remove('is-active', 'is-held', 'is-ok', 'is-alert', 'is-muted');
    if (tone) el.classList.add(tone);
  }

  function setBadge(el, text, variant) {
    if (!el) return;
    el.textContent = text;
    el.className = `slab-m-badge${variant ? ` slab-m-badge--${variant}` : ''}`;
  }

  function firePulse(name, fast = false) {
    if (REDUCED_MOTION()) return;
    const el = svgEl(name);
    retriggerClass(el, fast ? 'is-once-fast' : 'is-once');
  }

  function render(trigger = 'init') {
    const valid = state.lead === 'valid';
    const ollama = state.engine === 'ollama';
    const approved = valid && state.gate === 'approved';
    const rejected = valid && state.gate === 'rejected';
    const held = valid && state.gate === 'held';
    const replied = approved && state.replied;

    // Toolbar aria-pressed & enable states
    setPressed('[data-rl-lead]', state.lead, 'data-rl-lead');
    setPressed('[data-rl-engine]', state.engine, 'data-rl-engine');

    const btnApprove = q('[data-rl-action="approve"]');
    const btnHold = q('[data-rl-action="hold"]');
    const btnReject = q('[data-rl-action="reject"]');
    const btnReply = q('[data-rl-action="reply"]');

    btnApprove.disabled = !valid;
    btnApprove.classList.toggle('is-active', approved);
    btnApprove.classList.toggle('is-ready', held);
    btnHold.classList.toggle('is-active', held && trigger !== 'init');
    btnReject.disabled = !valid;
    btnReject.classList.toggle('is-active', rejected);
    btnReply.disabled = !approved;
    btnReply.classList.toggle('is-active', replied);

    // ── Desktop SVG Nodes ──
    svgEl('lead-name').textContent = valid ? 'Asha Mehta' : 'Unknown Sender';
    svgEl('lead-org').textContent = valid ? 'Northwind Hospitality' : 'Unverified source';
    svgEl('lead-email').textContent = valid ? 'asha@northwind.in' : 'info@expired-domain.in';
    svgEl('lead-email').setAttribute('fill', valid ? '#d6fffd' : '#ff7a69');

    setNodeTone(svgEl('node-01'), valid ? 'is-active' : 'is-alert');
    setNodeTone(svgEl('node-02'), valid ? 'is-active' : 'is-alert');

    const checkPill = svgEl('check-pill');
    const checkBadge = svgEl('check-badge');
    if (valid) {
      checkPill.setAttribute('fill', '#112018');
      checkPill.setAttribute('stroke', 'rgba(120,229,173,0.52)');
      checkBadge.setAttribute('fill', '#78e5ad');
      checkBadge.textContent = 'MX VALID';
      svgEl('port-02-r').setAttribute('fill', '#d6fffd');
      svgEl('port-02-b').setAttribute('fill', '#a6a197');
    } else {
      checkPill.setAttribute('fill', '#241311');
      checkPill.setAttribute('stroke', 'rgba(255,122,105,0.6)');
      checkBadge.setAttribute('fill', '#ff7a69');
      checkBadge.textContent = 'MX FAILED';
      svgEl('port-02-r').setAttribute('fill', '#a6a197');
      svgEl('port-02-b').setAttribute('fill', '#ff7a69');
    }

    // Quarantine bay
    setNodeTone(svgEl('node-q'), valid ? 'is-muted' : 'is-alert');
    svgEl('q-sub').textContent = valid ? 'Protects sender rep.' : 'QUARANTINED · Blocked';

    // Drafting branches
    if (!valid) {
      setNodeTone(svgEl('node-ollama'), 'is-muted');
      setNodeTone(svgEl('node-cloud'), 'is-muted');
    } else {
      setNodeTone(svgEl('node-ollama'), ollama ? 'is-active' : 'is-muted');
      setNodeTone(svgEl('node-cloud'), !ollama ? 'is-active' : 'is-muted');
    }

    // Live traces
    const traceOn = (name, on) => svgEl(name)?.classList.toggle('is-on', on);
    traceOn('t-01-02', true);
    traceOn('t-02-q', !valid);
    traceOn('t-02-ol', valid && ollama);
    traceOn('t-02-cl', valid && !ollama);
    traceOn('t-ol-g', valid && ollama);
    traceOn('t-cl-g', valid && !ollama);
    traceOn('t-g-pipe', approved);
    traceOn('t-loop', rejected);
    svgEl('loop-label').setAttribute('fill', rejected ? '#e6c56f' : '#c2bdb2');

    // One-shot flow pulses strictly on user actions (never looping or auto-firing on init)
    const flowPulse = (name, on) => {
      const el = svgEl(name);
      if (!el) return;
      if (!on || trigger === 'init' || REDUCED_MOTION()) {
        el.classList.remove('is-flowing');
        return;
      }
      retriggerClass(el, 'is-flowing');
    };
    flowPulse('p-01-02', true);
    flowPulse('p-02-q', !valid);
    flowPulse('p-02-ol', valid && ollama && !rejected);
    flowPulse('p-02-cl', valid && !ollama && !rejected);
    flowPulse('p-ol-g', valid && ollama && held);
    flowPulse('p-cl-g', valid && !ollama && held);
    flowPulse('p-g-pipe', approved && !replied);

    // Physical Human Gate
    const gateNode = svgEl('node-gate');
    const arm = svgEl('gate-arm');
    const armBar = svgEl('gate-arm-bar');
    const armLock = svgEl('gate-arm-lock');
    const armCore = svgEl('gate-arm-core');
    const holdRing = svgEl('hold-ring');
    const holdDot = svgEl('hold-dot');
    const stampBg = svgEl('gate-stamp-bg');
    const stampTxt = svgEl('gate-stamp-txt');
    const gateKicker = svgEl('gate-kicker');
    const leftPost = svgEl('gate-left-post');

    arm.classList.toggle('is-open', approved);
    if (!valid) {
      setNodeTone(gateNode, 'is-muted');
      armBar.setAttribute('stroke', '#a6a197');
      armLock.setAttribute('stroke', '#a6a197');
      armCore.setAttribute('fill', '#a6a197');
      leftPost.setAttribute('stroke', '#a6a197');
      holdRing.classList.remove('is-visible');
      holdDot.setAttribute('opacity', '0');
      stampBg.setAttribute('fill', '#161814');
      stampBg.setAttribute('stroke', 'rgba(236,231,220,0.3)');
      stampTxt.setAttribute('fill', '#c2bdb2');
      stampTxt.textContent = 'IDLE · BYPASSED';
      gateKicker.setAttribute('fill', '#c2bdb2');
    } else if (approved) {
      setNodeTone(gateNode, 'is-ok');
      armBar.setAttribute('stroke', '#78e5ad');
      armLock.setAttribute('stroke', '#78e5ad');
      armCore.setAttribute('fill', '#78e5ad');
      leftPost.setAttribute('stroke', '#78e5ad');
      holdRing.classList.remove('is-visible');
      holdDot.setAttribute('opacity', '0');
      stampBg.setAttribute('fill', '#112018');
      stampBg.setAttribute('stroke', '#78e5ad');
      stampTxt.setAttribute('fill', '#78e5ad');
      stampTxt.textContent = 'APPROVED';
      gateKicker.setAttribute('fill', '#78e5ad');
    } else if (rejected) {
      setNodeTone(gateNode, 'is-alert');
      armBar.setAttribute('stroke', '#ff7a69');
      armLock.setAttribute('stroke', '#ff7a69');
      armCore.setAttribute('fill', '#ff7a69');
      leftPost.setAttribute('stroke', '#ff7a69');
      holdRing.classList.remove('is-visible');
      holdDot.setAttribute('opacity', '0');
      stampBg.setAttribute('fill', '#241311');
      stampBg.setAttribute('stroke', '#ff7a69');
      stampTxt.setAttribute('fill', '#ff7a69');
      stampTxt.textContent = 'SENT BACK';
      gateKicker.setAttribute('fill', '#ff7a69');
    } else {
      setNodeTone(gateNode, 'is-held');
      armBar.setAttribute('stroke', '#e6c56f');
      armLock.setAttribute('stroke', '#e6c56f');
      armCore.setAttribute('fill', '#e6c56f');
      leftPost.setAttribute('stroke', '#e6c56f');
      holdRing.classList.add('is-visible');
      holdDot.setAttribute('opacity', '1');
      stampBg.setAttribute('fill', '#1d1a11');
      stampBg.setAttribute('stroke', '#e6c56f');
      stampTxt.setAttribute('fill', '#e6c56f');
      stampTxt.textContent = 'HELD · LOCKED';
      gateKicker.setAttribute('fill', '#e6c56f');
    }

    // Pipeline node
    const node05 = svgEl('node-05');
    const dealStage = svgEl('deal-stage');
    const payBg = svgEl('pay-bg');
    const payDot = svgEl('pay-dot');
    const payTxt = svgEl('pay-txt');
    const seqBg = svgEl('seq-bg');
    const seqK = svgEl('seq-k');
    const seqV = svgEl('seq-v');

    if (replied) {
      setNodeTone(node05, 'is-active');
      dealStage.textContent = 'Stage: Replied';
      dealStage.setAttribute('fill', '#d6fffd');
      payBg.setAttribute('stroke', '#78e5ad');
      payDot.setAttribute('fill', '#78e5ad');
      payTxt.setAttribute('fill', '#d6fffd');
      seqBg.setAttribute('fill', '#112018');
      seqBg.setAttribute('stroke', '#78e5ad');
      seqK.setAttribute('fill', '#78e5ad');
      seqV.setAttribute('fill', '#d6fffd');
      seqV.textContent = 'STOPPED ON REPLY';
    } else if (approved) {
      setNodeTone(node05, 'is-ok');
      dealStage.textContent = 'Stage: Qualified · Sent';
      dealStage.setAttribute('fill', '#78e5ad');
      payBg.setAttribute('stroke', '#78e5ad');
      payDot.setAttribute('fill', '#78e5ad');
      payTxt.setAttribute('fill', '#d6fffd');
      seqBg.setAttribute('fill', '#172120');
      seqBg.setAttribute('stroke', 'rgba(214,255,253,0.45)');
      seqK.setAttribute('fill', '#9ce6e2');
      seqV.setAttribute('fill', '#ece7dc');
      seqV.textContent = 'Active · watching';
    } else {
      setNodeTone(node05, 'is-muted');
      dealStage.textContent = valid ? 'Stage: Awaiting gate' : 'Stage: Blocked at check';
      dealStage.setAttribute('fill', '#c2bdb2');
      payBg.setAttribute('stroke', 'rgba(236,231,220,0.2)');
      payDot.setAttribute('fill', '#a6a197');
      payTxt.setAttribute('fill', '#c2bdb2');
      seqBg.setAttribute('fill', '#0d0e0b');
      seqBg.setAttribute('stroke', 'rgba(236,231,220,0.18)');
      seqK.setAttribute('fill', '#a6a197');
      seqV.setAttribute('fill', '#c2bdb2');
      seqV.textContent = 'Paused until send';
    }

    // ── Mobile Stacked Cards Sync ──
    setNodeTone(mobEl('card-01'), valid ? 'is-active' : 'is-alert');
    setBadge(mobEl('b-01'), valid ? 'Inbound' : 'Bad Domain', valid ? 'mint' : 'alert');
    mobEl('lead-name').textContent = valid ? 'Asha Mehta · Northwind' : 'Unknown · Expired Domain';
    mobEl('lead-email').textContent = valid ? 'asha@northwind.in' : 'info@expired-domain.in';
    mobEl('stem-1').className = `slab-m-stem ${valid ? 'is-mint' : 'is-alert'}`;

    setNodeTone(mobEl('card-02'), valid ? 'is-ok' : 'is-alert');
    setBadge(mobEl('b-02'), valid ? 'MX Valid' : 'Quarantined', valid ? 'ok' : 'alert');
    mobEl('t-02').textContent = valid ? 'Verified Domain' : 'Quarantine · Never Sent';
    mobEl('m-02').textContent = valid
      ? 'MX & SPF pass — routed to AI drafting'
      : 'Expired domain blocked before drafting or sending';
    mobEl('stem-2').className = `slab-m-stem ${valid ? 'is-mint' : ''}`;

    setNodeTone(mobEl('card-03'), valid ? 'is-active' : 'is-muted');
    setBadge(mobEl('b-03'), ollama ? 'Ollama' : 'Cloud 20%', ollama ? 'mint' : 'magenta');
    mobEl('sub-ollama').className = `slab-m-sub ${valid && ollama ? 'is-active' : 'is-dim'}`;
    mobEl('sub-cloud').className = `slab-m-sub ${valid && !ollama ? 'is-active' : 'is-dim'}`;
    mobEl('stem-3').className = `slab-m-stem ${!valid ? '' : approved ? 'is-ok' : rejected ? 'is-alert' : 'is-amber'}`;

    const gBar = mobEl('gatebar');
    if (!valid) {
      setNodeTone(mobEl('card-04'), 'is-muted');
      setBadge(mobEl('b-04'), 'Bypassed', '');
      gBar.className = 'slab-m-gatebar';
      mobEl('gatebar-txt').textContent = 'IDLE · Quarantine stopped packet';
      mobEl('gatebar-tag').textContent = 'SAFE';
    } else if (approved) {
      setNodeTone(mobEl('card-04'), 'is-ok');
      setBadge(mobEl('b-04'), 'Approved', 'ok');
      gBar.className = 'slab-m-gatebar is-open';
      mobEl('gatebar-txt').textContent = 'OPEN · Human released message';
      mobEl('gatebar-tag').textContent = 'SENT';
    } else if (rejected) {
      setNodeTone(mobEl('card-04'), 'is-alert');
      setBadge(mobEl('b-04'), 'Rejected', 'alert');
      gBar.className = 'slab-m-gatebar is-alert';
      mobEl('gatebar-txt').textContent = 'RETURNED · Sent back to AI drafting';
      mobEl('gatebar-tag').textContent = 'LOOP';
    } else {
      setNodeTone(mobEl('card-04'), 'is-held');
      setBadge(mobEl('b-04'), 'Held', 'amber');
      gBar.className = 'slab-m-gatebar';
      mobEl('gatebar-txt').textContent = 'LOCKED · Awaiting human release';
      mobEl('gatebar-tag').textContent = 'GATE';
    }

    mobEl('stem-4').className = `slab-m-stem ${approved ? 'is-ok' : ''}`;
    setNodeTone(mobEl('card-05'), replied ? 'is-active' : approved ? 'is-ok' : 'is-muted');
    setBadge(
      mobEl('b-05'),
      replied ? 'STOPPED' : approved ? 'Live' : 'Waiting',
      replied ? 'mint' : approved ? 'ok' : ''
    );
    mobEl('m-05').textContent = replied
      ? 'Stage: Replied · Sequence STOPPED ON REPLY · UPI / Razorpay Ready'
      : approved
      ? 'Stage: Qualified · Sent · UPI / Razorpay Ready'
      : valid
      ? 'Stage: Awaiting gate · UPI / Razorpay Ready'
      : 'Stage: Blocked at check';

    // ── Live ARIA Readout + Metrics ──
    const dot = q('[data-rl="dot"]');
    const status = q('[data-rl="status"]');
    const mCheck = q('[data-rl="m-check"]');
    const mCost = q('[data-rl="m-cost"]');
    const mGate = q('[data-rl="m-gate"]');

    mCheck.textContent = valid ? 'Verified' : 'Quarantined';
    mCheck.className = `slab__metric-v ${valid ? 'is-ok' : 'is-alert'}`;

    mCost.textContent = !valid ? '₹0 (skipped)' : ollama ? '₹0 / draft' : 'Capped <=20%';
    mCost.className = `slab__metric-v ${!valid ? '' : ollama ? 'is-mint' : 'is-amber'}`;

    const engineLabel = ollama ? 'Self-hosted (Ollama)' : 'Metered Cloud (20% hard cap)';

    if (!valid) {
      dot.className = 'slab__live-dot is-alert';
      status.innerHTML =
        '<strong>QUARANTINED</strong> Expired domain <code>info@expired-domain.in</code> stopped at Contact Check. Zero drafts generated, zero emails sent.';
      mGate.textContent = 'BYPASSED';
      mGate.className = 'slab__metric-v';
    } else if (replied) {
      dot.className = 'slab__live-dot is-mint';
      status.innerHTML =
        '<strong>STOPPED ON REPLY</strong> Asha Mehta replied. Follow-up sequence halted immediately and CRM deal moved to Replied (₹4.2L · UPI / Razorpay ready).';
      mGate.textContent = 'APPROVED';
      mGate.className = 'slab__metric-v is-ok';
    } else if (approved) {
      dot.className = 'slab__live-dot is-ok';
      status.innerHTML =
        `<strong>APPROVED &amp; RELEASED</strong> Draft from ${engineLabel} cleared the human gate, entered CRM Deal (₹4.2L), and armed UPI / Razorpay checkout.`;
      mGate.textContent = 'OPEN';
      mGate.className = 'slab__metric-v is-ok';
    } else if (rejected) {
      dot.className = 'slab__live-dot is-alert';
      status.innerHTML =
        `<strong>SENT BACK TO DRAFT</strong> Human rejected draft — feedback arc routed back to ${engineLabel} for revision. Gate stays locked.`;
      mGate.textContent = 'RETURNED';
      mGate.className = 'slab__metric-v is-alert';
    } else {
      dot.className = 'slab__live-dot';
      status.innerHTML =
        `<strong>HOLD</strong> Draft ready from ${engineLabel}. Nothing leaves SHOSHO until a human clicks Approve &amp; Release.`;
      mGate.textContent = 'LOCKED';
      mGate.className = 'slab__metric-v is-amber';
    }

    // One-shot pulse highlights on interactive transitions
    if (trigger === 'approve' && approved) {
      firePulse('p-g-pipe', false);
    } else if (trigger === 'reject' && rejected) {
      firePulse('p-loop', false);
    } else if (trigger === 'lead' && !valid) {
      firePulse('p-02-q', true);
    } else if (trigger === 'engine' && valid) {
      firePulse(ollama ? 'p-02-ol' : 'p-02-cl', true);
    }
  }

  // Event wiring
  for (const btn of qa('[data-rl-lead]')) {
    btn.addEventListener('click', () => {
      timers.clear();
      state.lead = btn.dataset.rlLead;
      state.replied = false;
      if (state.lead === 'invalid') {
        state.gate = 'held';
      }
      render('lead');
    });
  }

  for (const btn of qa('[data-rl-engine]')) {
    btn.addEventListener('click', () => {
      timers.clear();
      state.engine = btn.dataset.rlEngine;
      render('engine');
    });
  }

  root.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-rl-action]');
    if (!actionBtn || actionBtn.disabled) return;
    timers.clear();
    const act = actionBtn.dataset.rlAction;
    if (act === 'approve' && state.lead === 'valid') {
      state.gate = 'approved';
      state.replied = false;
      render('approve');
    } else if (act === 'hold') {
      state.gate = 'held';
      state.replied = false;
      render('hold');
    } else if (act === 'reject' && state.lead === 'valid') {
      state.gate = 'rejected';
      state.replied = false;
      render('reject');
      // Return gracefully to held state after loop feedback completes
      timers.after(REDUCED_MOTION() ? 0 : 1200, () => {
        if (state.gate === 'rejected' && state.lead === 'valid') {
          state.gate = 'held';
          render('hold-after-loop');
        }
      });
    } else if (act === 'reply' && state.lead === 'valid' && state.gate === 'approved') {
      state.replied = true;
      render('reply');
    }
  });

  // Direct tactile click / keyboard toggle on SVG Human Gate
  const svgGate = svgEl('node-gate');
  const toggleGate = () => {
    if (state.lead !== 'valid') return;
    timers.clear();
    state.gate = state.gate === 'approved' ? 'held' : 'approved';
    state.replied = false;
    render(state.gate === 'approved' ? 'approve' : 'hold');
  };
  svgGate?.addEventListener('click', toggleGate);
  svgGate?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleGate();
    }
  });

  render('init');
}

// ═══════════════════════════════════════════════════════════════
// 2. ASU Isolated Sandbox vs. Production Bulkhead ([data-asu-sandbox])
// ═══════════════════════════════════════════════════════════════

export function initAsuSandboxes() {
  for (const root of document.querySelectorAll('[data-asu-sandbox]')) {
    if (root.dataset.asuReady === '1') continue;
    root.dataset.asuReady = '1';
    mountAsuSandbox(root);
  }
}

function mountAsuSandbox(root) {
  const id = nextId('asu');
  const timers = createTimerBag();

  const state = {
    phase: 'idle', // 'idle' | 'running' | 'at-gate' | 'attack' | 'promoted'
    step: 0,       // 0..4 sandbox nodes active
  };

  root.classList.add('slab');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'ASU Isolated Sandbox and Production Bulkhead Architecture');

  root.innerHTML = `
    <div class="slab__head">
      <div class="slab__brand">
        <span class="slab__dots" aria-hidden="true">
          <span class="slab__dot slab__dot--magenta"></span>
          <span class="slab__dot slab__dot--mint"></span>
        </span>
        <span>ASU · Isolated Sandbox vs. Production Bulkhead</span>
      </div>
      <div class="slab__disclosure">
        <span class="slab__disclosure-mark" aria-hidden="true"></span>
        <span>Air-gapped pipeline · zero prod credentials · RLS enforced</span>
      </div>
    </div>

    <div class="slab__controls" role="toolbar" aria-label="Sandbox isolation controls">
      <div class="slab__group">
        <span class="slab__group-label">Simulation</span>
        <div class="slab__btn-row">
          <button type="button" class="slab__btn" data-asu-action="cycle">Run Sandbox Cycle</button>
          <button type="button" class="slab__btn slab__btn--danger" data-asu-action="attack">Test Direct Prod Write</button>
        </div>
      </div>
      <div class="slab__group">
        <span class="slab__group-label">Bulkhead Gate</span>
        <div class="slab__btn-row">
          <button type="button" class="slab__btn slab__btn--approve" data-asu-action="signoff" disabled>Founder Sign-Off</button>
          <button type="button" class="slab__btn" data-asu-action="reset">Reset</button>
        </div>
      </div>
    </div>

    <div class="slab__stage">
      <div class="slab__svg-wrap">
        <svg
          class="slab__svg"
          viewBox="0 0 920 310"
          role="img"
          aria-labelledby="${id}-title ${id}-desc"
        >
          <title id="${id}-title">ASU Air-Gapped Sandbox vs. SHOSHO Production Bulkhead</title>
          <desc id="${id}-desc">Architectural isolation diagram separating the ASU autonomous sandbox (watch behavior, isolated test suite, build patch, independent check) from SHOSHO production (client workspaces protected by PostgreSQL Row-Level Security walls and live release) via a heavy air-gap bulkhead and founder sign-off gate. Direct production write attempts physically rebound off the bulkhead shield.</desc>

          <defs>
            <pattern id="${id}-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.7" fill="rgba(236, 231, 220, 0.1)" />
            </pattern>
            <pattern id="${id}-wall" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
              <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(236,231,220,0.22)" stroke-width="3" />
            </pattern>
            <marker id="${id}-arr-dim" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="rgba(236,231,220,0.42)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
            <marker id="${id}-arr-mint" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#d6fffd" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
            <marker id="${id}-arr-ok" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#78e5ad" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
            <marker id="${id}-arr-amber" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="#e6c56f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </marker>
          </defs>

          <rect x="0" y="0" width="920" height="310" fill="url(#${id}-grid)" />

          <!-- ── LEFT ZONE: ASU ISOLATED SANDBOX ───────────── -->
          <rect
            x="16" y="22" width="390" height="266" rx="12"
            fill="rgba(156,230,226,0.025)"
            stroke="rgba(156,230,226,0.52)"
            stroke-width="1.5"
            stroke-dasharray="6 5"
            class="asu__zone-card"
            data-svg="zone-left"
          />
          <!-- Corner ticks (#cc0074 subtle magenta accent) -->
          <g stroke="#cc0074" stroke-width="2" fill="none" aria-hidden="true">
            <path d="M 16 38 L 16 22 L 32 22" />
            <path d="M 390 288 L 406 288 L 406 272" />
          </g>
          <text x="32" y="47" class="svg-mono" font-size="10" font-weight="600" letter-spacing="1.4" fill="#d6fffd">ASU · ISOLATED SANDBOX</text>
          <text x="390" y="47" text-anchor="end" class="svg-mono" font-size="9" letter-spacing="1" fill="#ff77c0">EPHEMERAL CONTAINER</text>

          <!-- Sandbox internal base traces -->
          <g aria-hidden="true">
            <path d="M 196 102 L 224 102" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" />
            <path d="M 308 136 L 308 156 L 114 156 L 114 174" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" />
            <path d="M 196 210 L 224 210" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" />
            <path d="M 390 210 L 424 210" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" />
            <!-- Rogue write test path (hidden base) -->
            <path d="M 308 156 L 420 156" stroke="rgba(255,122,105,0.22)" stroke-width="1.4" stroke-dasharray="3 4" fill="none" />
          </g>

          <!-- Live traces -->
          <g aria-hidden="true">
            <path data-svg="at-12" d="M 196 102 L 224 102" class="slab__trace-live" marker-end="url(#${id}-arr-mint)" pathLength="100" />
            <path data-svg="at-23" d="M 308 136 L 308 156 L 114 156 L 114 174" class="slab__trace-live" marker-end="url(#${id}-arr-mint)" pathLength="100" />
            <path data-svg="at-34" d="M 196 210 L 224 210" class="slab__trace-live" marker-end="url(#${id}-arr-mint)" pathLength="100" />
            <path data-svg="at-4g" d="M 390 210 L 424 210" class="slab__trace-live slab__trace-live--amber" marker-end="url(#${id}-arr-amber)" pathLength="100" />
            <path data-svg="ap-12" d="M 196 102 L 226 102" class="slab__pulse" stroke="#d6fffd" pathLength="100" />
            <path data-svg="ap-23" d="M 308 136 L 308 156 L 114 156 L 114 176" class="slab__pulse" stroke="#d6fffd" pathLength="100" />
            <path data-svg="ap-34" d="M 196 210 L 226 210" class="slab__pulse" stroke="#d6fffd" pathLength="100" />
            <path data-svg="ap-4g" d="M 390 210 L 426 210" class="slab__pulse" stroke="#e6c56f" pathLength="100" />
          </g>

          <!-- Sandbox Stage 01 -->
          <g class="slab__node" data-svg="s-1">
            <rect x="32" y="68" width="164" height="68" rx="8" class="slab__node-rect" />
            <text x="44" y="88" class="svg-mono" font-size="8.8" letter-spacing="1" fill="#9ce6e2">01 · OBSERVE</text>
            <text x="44" y="109" font-size="13" font-weight="600" fill="#ece7dc">Watch Behavior</text>
            <text x="44" y="125" class="svg-mono" font-size="9" fill="#c2bdb2">Synthetic logs &amp; traces</text>
          </g>

          <!-- Sandbox Stage 02 -->
          <g class="slab__node" data-svg="s-2">
            <rect x="226" y="68" width="164" height="68" rx="8" class="slab__node-rect" />
            <text x="238" y="88" class="svg-mono" font-size="8.8" letter-spacing="1" fill="#9ce6e2">02 · REPRODUCE</text>
            <text x="238" y="109" font-size="13" font-weight="600" fill="#ece7dc">Isolated Test Suite</text>
            <text x="238" y="125" class="svg-mono" font-size="9" fill="#c2bdb2">Fixtures · zero client rows</text>
          </g>

          <!-- Sandbox Stage 03 -->
          <g class="slab__node" data-svg="s-3">
            <rect x="32" y="176" width="164" height="68" rx="8" class="slab__node-rect" />
            <text x="44" y="196" class="svg-mono" font-size="8.8" letter-spacing="1" fill="#9ce6e2">03 · SYNTHESIZE</text>
            <text x="44" y="217" font-size="13" font-weight="600" fill="#ece7dc">Build Patch</text>
            <text x="44" y="233" class="svg-mono" font-size="9" fill="#c2bdb2">Isolated diff artifact</text>
          </g>

          <!-- Sandbox Stage 04 -->
          <g class="slab__node" data-svg="s-4">
            <rect x="226" y="176" width="164" height="68" rx="8" class="slab__node-rect" />
            <text x="238" y="196" class="svg-mono" font-size="8.8" letter-spacing="1" fill="#9ce6e2">04 · VERIFY</text>
            <text x="238" y="217" font-size="13" font-weight="600" fill="#ece7dc">Independent Check</text>
            <text x="238" y="233" class="svg-mono" font-size="9" fill="#c2bdb2">Separate reviewer agent</text>
          </g>

          <!-- Sandbox Footer Bar -->
          <rect x="32" y="256" width="358" height="22" rx="5" fill="#0d0e0b" stroke="rgba(236,231,220,0.16)" />
          <text x="211" y="270.5" text-anchor="middle" class="svg-mono" font-size="9" font-weight="600" letter-spacing="0.5" fill="#c2bdb2">Zero prod credentials · zero client DB access</text>

          <!-- Rogue Write Projectile + Deflection Shield -->
          <g class="asu__shield" data-svg="shield" aria-hidden="true">
            <path d="M 418 118 L 424 128 L 424 184 L 418 194" fill="none" stroke="#ff7a69" stroke-width="3.5" stroke-linecap="round" />
            <line x1="414" y1="132" x2="414" y2="180" stroke="rgba(255,122,105,0.55)" stroke-width="1.5" stroke-dasharray="3 3" />
          </g>
          <g class="asu__rogue" data-svg="rogue" aria-hidden="true">
            <rect x="378" y="147" width="38" height="18" rx="9" fill="#e63926" />
            <text x="397" y="159" text-anchor="middle" class="svg-mono" font-size="8" font-weight="700" fill="#090908">WRITE</text>
          </g>
          <g class="asu__deflect-badge" data-svg="deflect-badge" aria-hidden="true">
            <rect x="326" y="142" width="84" height="24" rx="5" fill="#241311" stroke="#ff7a69" stroke-width="1.5" />
            <text x="368" y="157.5" text-anchor="middle" class="svg-mono" font-size="9.5" font-weight="700" letter-spacing="1" fill="#ff7a69">BLOCKED</text>
          </g>

          <!-- ── CENTER AIR-GAPPED BULKHEAD ────────────────── -->
          <g data-svg="bulkhead">
            <rect x="426" y="14" width="68" height="282" rx="6" fill="url(#${id}-wall)" stroke="rgba(236,231,220,0.42)" stroke-width="1.75" />
            <rect x="431" y="24" width="58" height="22" rx="4" fill="#0d0e0b" stroke="rgba(236,231,220,0.34)" />
            <text x="460" y="38.5" text-anchor="middle" class="svg-mono" font-size="8.6" font-weight="700" letter-spacing="1" fill="#ece7dc">AIR-GAP</text>

            <rect x="431" y="88" width="58" height="36" rx="4" fill="#1b1117" stroke="rgba(255,119,192,0.52)" />
            <text x="460" y="103" text-anchor="middle" class="svg-mono" font-size="7.4" font-weight="600" letter-spacing="0.4" fill="#ff77c0">POSTGRES</text>
            <text x="460" y="116" text-anchor="middle" class="svg-mono" font-size="9.5" font-weight="700" letter-spacing="1" fill="#ece7dc">RLS</text>

            <!-- Bulkhead horizontal gate channel -->
            <rect x="426" y="198" width="68" height="24" fill="#0d0e0b" stroke="rgba(236,231,220,0.28)" />
            <line x1="426" y1="210" x2="494" y2="210" stroke="rgba(236,231,220,0.25)" stroke-width="1.5" stroke-dasharray="3 3" data-svg="bh-line" />

            <!-- Physical Lock Bolt -->
            <g class="asu__bulkhead-bolt" data-svg="bh-bolt">
              <rect x="448" y="192" width="24" height="32" rx="4" fill="#1d1a11" stroke="#e6c56f" stroke-width="1.6" data-svg="bh-bolt-rect" />
              <circle cx="460" cy="208" r="3.2" fill="#e6c56f" data-svg="bh-bolt-dot" />
            </g>

            <rect x="431" y="250" width="58" height="34" rx="4" fill="#0d0e0b" stroke="rgba(230,197,111,0.48)" data-svg="bh-tag-bg" />
            <text x="460" y="264" text-anchor="middle" class="svg-mono" font-size="7.8" font-weight="700" letter-spacing="0.6" fill="#e6c56f" data-svg="bh-tag-1">FOUNDER</text>
            <text x="460" y="276" text-anchor="middle" class="svg-mono" font-size="7.8" font-weight="700" letter-spacing="0.6" fill="#e6c56f" data-svg="bh-tag-2">GATE</text>
          </g>

          <!-- ── RIGHT ZONE: SHOSHO PRODUCTION ─────────────── -->
          <rect
            x="514" y="22" width="390" height="266" rx="12"
            fill="rgba(120,229,173,0.025)"
            stroke="rgba(120,229,173,0.5)"
            stroke-width="1.75"
            class="asu__zone-card"
            data-svg="zone-right"
          />
          <text x="530" y="47" class="svg-mono" font-size="10" font-weight="600" letter-spacing="1.4" fill="#78e5ad">SHOSHO · PRODUCTION</text>
          <text x="888" y="47" text-anchor="end" class="svg-mono" font-size="9" letter-spacing="1" fill="#c2bdb2">MULTI-TENANT VAULT</text>

          <!-- Bulkhead -> Live Release Trace -->
          <path d="M 494 210 L 528 210" class="slab__trace-base" marker-end="url(#${id}-arr-dim)" aria-hidden="true" />
          <path data-svg="at-prod" d="M 494 210 L 528 210" class="slab__trace-live slab__trace-live--ok" marker-end="url(#${id}-arr-ok)" pathLength="100" aria-hidden="true" />
          <path data-svg="ap-prod" d="M 494 210 L 530 210" class="slab__pulse" stroke="#78e5ad" pathLength="100" aria-hidden="true" />

          <!-- Tenant Vault A -->
          <g class="slab__node is-muted" data-svg="ws-a">
            <rect x="530" y="68" width="160" height="78" rx="8" class="slab__node-rect" />
            <text x="542" y="88" class="svg-mono" font-size="8.6" letter-spacing="0.9" fill="#78e5ad">TENANT ISOLATED</text>
            <text x="542" y="109" font-size="12.5" font-weight="600" fill="#ece7dc">Client Workspace A</text>
            <text x="542" y="126" class="svg-mono" font-size="8.8" fill="#c2bdb2">tenant_id = a19f · locked</text>
          </g>

          <!-- RLS Wall between tenants -->
          <g aria-hidden="true">
            <rect x="699" y="68" width="20" height="78" rx="4" fill="#1d1018" stroke="rgba(255,119,192,0.55)" stroke-width="1.2" />
            <text x="709" y="107" text-anchor="middle" class="svg-mono" font-size="8.2" font-weight="700" letter-spacing="1.2" fill="#ff77c0" transform="rotate(-90 709 107)">RLS WALL</text>
          </g>

          <!-- Tenant Vault B -->
          <g class="slab__node is-muted" data-svg="ws-b">
            <rect x="728" y="68" width="160" height="78" rx="8" class="slab__node-rect" />
            <text x="740" y="88" class="svg-mono" font-size="8.6" letter-spacing="0.9" fill="#78e5ad">TENANT ISOLATED</text>
            <text x="740" y="109" font-size="12.5" font-weight="600" fill="#ece7dc">Client Workspace B</text>
            <text x="740" y="126" class="svg-mono" font-size="8.8" fill="#c2bdb2">tenant_id = b84c · locked</text>
          </g>

          <!-- Live Release Bay -->
          <g class="slab__node is-muted" data-svg="live-bay">
            <rect x="530" y="174" width="358" height="72" rx="8" class="slab__node-rect" />
            <text x="544" y="196" class="svg-mono" font-size="8.8" letter-spacing="1.1" fill="#a6a197" data-svg="live-k">PRODUCTION TARGET</text>
            <text x="544" y="218" font-size="14" font-weight="600" fill="#ece7dc" data-svg="live-title">Live Release</text>
            <text x="544" y="234" class="svg-mono" font-size="9" fill="#c2bdb2" data-svg="live-sub">Current release · untouched by sandbox</text>
            <rect x="752" y="193" width="122" height="24" rx="12" fill="#0d0e0b" stroke="rgba(236,231,220,0.22)" data-svg="live-pill" />
            <text x="813" y="208.5" text-anchor="middle" class="svg-mono" font-size="8.8" font-weight="700" letter-spacing="0.9" fill="#c2bdb2" data-svg="live-pill-txt">SEALED</text>
          </g>

          <!-- Production Footer Bar -->
          <rect x="530" y="256" width="358" height="22" rx="5" fill="#0d0e0b" stroke="rgba(120,229,173,0.22)" />
          <text x="709" y="270.5" text-anchor="middle" class="svg-mono" font-size="9" font-weight="600" letter-spacing="0.5" fill="#c2bdb2">Cross-tenant queries denied · founder-signed releases</text>
        </svg>
      </div>

      <!-- Mobile stacked blueprint (< 860px) -->
      <div class="slab__mobile" data-asu-mobile>
        <div class="asu-m-zone asu-m-zone--sandbox">
          <div class="asu-m-zone__head">
            <span>ASU · Isolated Sandbox</span>
            <span class="slab-m-badge slab-m-badge--magenta">Ephemeral</span>
          </div>
          <div class="asu-m-steps">
            <div class="slab-m-sub" data-am="s-1">
              <span class="slab-m-sub__name">01 · Watch Behavior</span>
              <span class="slab-m-sub__meta">Synthetic telemetry</span>
            </div>
            <div class="slab-m-sub" data-am="s-2">
              <span class="slab-m-sub__name">02 · Isolated Tests</span>
              <span class="slab-m-sub__meta">Zero client rows</span>
            </div>
            <div class="slab-m-sub" data-am="s-3">
              <span class="slab-m-sub__name">03 · Build Patch</span>
              <span class="slab-m-sub__meta">Sandbox diff only</span>
            </div>
            <div class="slab-m-sub" data-am="s-4">
              <span class="slab-m-sub__name">04 · Independent Check</span>
              <span class="slab-m-sub__meta">Separate reviewer</span>
            </div>
          </div>
          <div class="asu-m-zone__foot">Zero prod credentials · zero client DB access</div>
        </div>

        <div class="asu-m-bulkhead" data-am="bulkhead">
          <div class="asu-m-bulkhead__tags">
            <span>AIR-GAP</span>
            <span>·</span>
            <span>POSTGRESQL RLS</span>
            <span>·</span>
            <span>FOUNDER GATE</span>
          </div>
          <span class="slab-m-badge slab-m-badge--amber" data-am="bh-badge">SEALED</span>
        </div>

        <div class="asu-m-zone asu-m-zone--prod">
          <div class="asu-m-zone__head">
            <span>SHOSHO · Production</span>
            <span class="slab-m-badge slab-m-badge--ok">Protected</span>
          </div>
          <div class="asu-m-tenants">
            <div class="slab-m-sub">
              <span class="slab-m-sub__name">Workspace A</span>
              <span class="slab-m-sub__meta">tenant a19f</span>
            </div>
            <div class="asu-m-rls-wall">RLS</div>
            <div class="slab-m-sub">
              <span class="slab-m-sub__name">Workspace B</span>
              <span class="slab-m-sub__meta">tenant b84c</span>
            </div>
          </div>
          <div class="slab-m-card" data-am="live-card">
            <div class="slab-m-card__top">
              <span class="slab-m-card__step">Live Release</span>
              <span class="slab-m-badge" data-am="live-badge">Sealed</span>
            </div>
            <div class="slab-m-card__meta" data-am="live-meta">Current release · untouched by sandbox</div>
          </div>
        </div>
      </div>
    </div>

    <div class="slab__status">
      <div class="slab__live" role="status" aria-live="polite" aria-atomic="true">
        <span class="slab__live-dot is-mint" data-asu="dot" aria-hidden="true"></span>
        <span class="slab__live-text" data-asu="status">
          <strong>IDLE</strong> Sandbox is isolated from production. Run a sandbox cycle or test a direct production write.
        </span>
      </div>
      <div class="slab__metrics">
        <div class="slab__metric">
          <span class="slab__metric-k">Sandbox Stage</span>
          <span class="slab__metric-v is-mint" data-asu="m-stage">Idle</span>
        </div>
        <div class="slab__metric">
          <span class="slab__metric-k">Prod Credentials</span>
          <span class="slab__metric-v is-ok">0 keys</span>
        </div>
        <div class="slab__metric">
          <span class="slab__metric-k">Bulkhead Gate</span>
          <span class="slab__metric-v is-amber" data-asu="m-gate">SEALED</span>
        </div>
      </div>
    </div>
  `;

  const q = (sel) => root.querySelector(sel);
  const svgEl = (name) => q(`[data-svg="${name}"]`);
  const amEl = (name) => q(`[data-am="${name}"]`);

  function setNodeTone(el, tone) {
    if (!el) return;
    el.classList.remove('is-active', 'is-held', 'is-ok', 'is-alert', 'is-muted');
    if (tone) el.classList.add(tone);
  }

  function setBadge(el, text, variant) {
    if (!el) return;
    el.textContent = text;
    el.className = `slab-m-badge${variant ? ` slab-m-badge--${variant}` : ''}`;
  }

  function firePulse(name) {
    if (REDUCED_MOTION()) return;
    retriggerClass(svgEl(name), 'is-once-fast');
  }

  function render() {
    const { phase, step } = state;
    const isCycle = phase === 'running';
    const atGate = phase === 'at-gate';
    const isAttack = phase === 'attack';
    const isPromoted = phase === 'promoted';

    const btnCycle = q('[data-asu-action="cycle"]');
    const btnAttack = q('[data-asu-action="attack"]');
    const btnSignoff = q('[data-asu-action="signoff"]');

    btnCycle.classList.toggle('is-active', isCycle || atGate);
    btnAttack.classList.toggle('is-active', isAttack);
    btnSignoff.disabled = !atGate;
    btnSignoff.classList.toggle('is-ready', atGate);
    btnSignoff.classList.toggle('is-active', isPromoted);
    btnSignoff.textContent = atGate ? 'Approve at Gate' : isPromoted ? 'Signed Off' : 'Founder Sign-Off';

    // Sandbox 4 stages
    for (let i = 1; i <= 4; i++) {
      const node = svgEl(`s-${i}`);
      const mNode = amEl(`s-${i}`);
      const active = step >= i && (isCycle || atGate || isPromoted);
      if (isAttack && i === 3) {
        setNodeTone(node, 'is-alert');
        if (mNode) mNode.className = 'slab-m-sub is-active';
      } else if (active) {
        setNodeTone(node, isPromoted ? 'is-ok' : 'is-active');
        if (mNode) mNode.className = 'slab-m-sub is-active';
      } else {
        setNodeTone(node, '');
        if (mNode) mNode.className = 'slab-m-sub';
      }
    }

    // Internal traces
    svgEl('at-12').classList.toggle('is-on', step >= 2);
    svgEl('at-23').classList.toggle('is-on', step >= 3);
    svgEl('at-34').classList.toggle('is-on', step >= 4);
    svgEl('at-4g').classList.toggle('is-on', atGate || isPromoted);
    svgEl('at-prod').classList.toggle('is-on', isPromoted);

    // Shield deflection visuals
    svgEl('shield').classList.toggle('is-active', isAttack);
    svgEl('deflect-badge').classList.toggle('is-visible', isAttack);
    if (!isAttack) {
      svgEl('rogue').classList.remove('is-firing');
    }

    // Bulkhead lock bolt & tags
    const bolt = svgEl('bh-bolt');
    const boltRect = svgEl('bh-bolt-rect');
    const boltDot = svgEl('bh-bolt-dot');
    const bhTagBg = svgEl('bh-tag-bg');
    const bhTag1 = svgEl('bh-tag-1');
    const bhTag2 = svgEl('bh-tag-2');

    bolt.classList.toggle('is-open', isPromoted);
    if (isPromoted) {
      boltRect.setAttribute('fill', '#112018');
      boltRect.setAttribute('stroke', '#78e5ad');
      boltDot.setAttribute('fill', '#78e5ad');
      bhTagBg.setAttribute('stroke', '#78e5ad');
      bhTag1.setAttribute('fill', '#78e5ad');
      bhTag2.setAttribute('fill', '#78e5ad');
      setBadge(amEl('bh-badge'), 'UNLOCKED', 'ok');
    } else if (isAttack) {
      boltRect.setAttribute('fill', '#241311');
      boltRect.setAttribute('stroke', '#ff7a69');
      boltDot.setAttribute('fill', '#ff7a69');
      bhTagBg.setAttribute('stroke', '#ff7a69');
      bhTag1.setAttribute('fill', '#ff7a69');
      bhTag2.setAttribute('fill', '#ff7a69');
      setBadge(amEl('bh-badge'), 'BLOCKED', 'alert');
    } else {
      boltRect.setAttribute('fill', '#1d1a11');
      boltRect.setAttribute('stroke', '#e6c56f');
      boltDot.setAttribute('fill', '#e6c56f');
      bhTagBg.setAttribute('stroke', 'rgba(230,197,111,0.48)');
      bhTag1.setAttribute('fill', '#e6c56f');
      bhTag2.setAttribute('fill', '#e6c56f');
      setBadge(amEl('bh-badge'), atGate ? 'AWAITING' : 'SEALED', 'amber');
    }

    // Production Live Release bay
    const liveBay = svgEl('live-bay');
    const liveK = svgEl('live-k');
    const liveSub = svgEl('live-sub');
    const livePill = svgEl('live-pill');
    const livePillTxt = svgEl('live-pill-txt');

    if (isPromoted) {
      setNodeTone(liveBay, 'is-ok');
      setNodeTone(svgEl('ws-a'), 'is-ok');
      setNodeTone(svgEl('ws-b'), 'is-ok');
      liveK.setAttribute('fill', '#78e5ad');
      liveSub.textContent = 'Patch promoted · checked & founder-signed';
      livePill.setAttribute('fill', '#112018');
      livePill.setAttribute('stroke', '#78e5ad');
      livePillTxt.setAttribute('fill', '#78e5ad');
      livePillTxt.textContent = 'LIVE · PROMOTED';
      setNodeTone(amEl('live-card'), 'is-ok');
      setBadge(amEl('live-badge'), 'Promoted', 'ok');
      amEl('live-meta').textContent = 'Promoted after independent check + founder sign-off';
    } else {
      setNodeTone(liveBay, isAttack ? 'is-ok' : 'is-muted');
      setNodeTone(svgEl('ws-a'), 'is-muted');
      setNodeTone(svgEl('ws-b'), 'is-muted');
      liveK.setAttribute('fill', '#a6a197');
      liveSub.textContent = isAttack
        ? 'Unchanged · air-gap held firm against write'
        : 'Current release · untouched by sandbox';
      livePill.setAttribute('fill', '#0d0e0b');
      livePill.setAttribute('stroke', 'rgba(236,231,220,0.22)');
      livePillTxt.setAttribute('fill', '#c2bdb2');
      livePillTxt.textContent = 'SEALED';
      setNodeTone(amEl('live-card'), '');
      setBadge(amEl('live-badge'), 'Sealed', '');
      amEl('live-meta').textContent = isAttack
        ? 'Unchanged · direct write deflected at bulkhead'
        : 'Current release · untouched by sandbox';
    }

    // Live status bar
    const dot = q('[data-asu="dot"]');
    const status = q('[data-asu="status"]');
    const mStage = q('[data-asu="m-stage"]');
    const mGate = q('[data-asu="m-gate"]');

    if (isAttack) {
      dot.className = 'slab__live-dot is-alert';
      status.innerHTML =
        '<strong>BLOCKED</strong> ASU has zero production write access. Direct write deflected at the air-gapped bulkhead before touching PostgreSQL RLS or client workspaces.';
      mStage.textContent = 'Deflected';
      mStage.className = 'slab__metric-v is-alert';
      mGate.textContent = 'BLOCKED';
      mGate.className = 'slab__metric-v is-alert';
    } else if (isPromoted) {
      dot.className = 'slab__live-dot is-ok';
      status.innerHTML =
        '<strong>PROMOTED</strong> Promoted after independent check + founder sign-off. SHOSHO Production release queue updated while RLS tenant walls stayed intact.';
      mStage.textContent = 'Promoted';
      mStage.className = 'slab__metric-v is-ok';
      mGate.textContent = 'SIGNED';
      mGate.className = 'slab__metric-v is-ok';
    } else if (atGate) {
      dot.className = 'slab__live-dot';
      status.innerHTML =
        '<strong>AWAITING FOUNDER APPROVAL</strong> All 4 sandbox stages passed and independent check cleared the patch. Click Approve at Gate to promote to production.';
      mStage.textContent = 'At Gate (4/4)';
      mStage.className = 'slab__metric-v is-amber';
      mGate.textContent = 'LOCKED';
      mGate.className = 'slab__metric-v is-amber';
    } else if (isCycle) {
      const names = ['', 'Watch Behavior', 'Isolated Test Suite', 'Build Patch', 'Independent Check'];
      dot.className = 'slab__live-dot is-mint';
      status.innerHTML =
        `<strong>RUNNING (${step}/4)</strong> Executing ${names[step]} inside the isolated sandbox container with zero production credentials.`;
      mStage.textContent = `Stage ${step}/4`;
      mStage.className = 'slab__metric-v is-mint';
      mGate.textContent = 'SEALED';
      mGate.className = 'slab__metric-v is-amber';
    } else {
      dot.className = 'slab__live-dot is-mint';
      status.innerHTML =
        '<strong>IDLE</strong> Sandbox is isolated from production. Run a sandbox cycle or test a direct production write.';
      mStage.textContent = 'Idle';
      mStage.className = 'slab__metric-v is-mint';
      mGate.textContent = 'SEALED';
      mGate.className = 'slab__metric-v is-amber';
    }
  }

  function runCycle() {
    timers.clear();
    if (REDUCED_MOTION()) {
      state.phase = 'at-gate';
      state.step = 4;
      render();
      return;
    }

    state.phase = 'running';
    state.step = 1;
    render();

    timers.after(420, () => {
      state.step = 2;
      render();
      firePulse('ap-12');
    });
    timers.after(880, () => {
      state.step = 3;
      render();
      firePulse('ap-23');
    });
    timers.after(1360, () => {
      state.step = 4;
      render();
      firePulse('ap-34');
    });
    timers.after(1840, () => {
      state.phase = 'at-gate';
      state.step = 4;
      render();
      firePulse('ap-4g');
    });
  }

  function runAttack() {
    timers.clear();
    state.phase = 'attack';
    state.step = 0;
    render();
    if (!REDUCED_MOTION()) {
      retriggerClass(svgEl('rogue'), 'is-firing');
    }
  }

  function approveSignoff() {
    if (state.phase !== 'at-gate') return;
    timers.clear();
    state.phase = 'promoted';
    state.step = 4;
    render();
    firePulse('ap-prod');
  }

  function reset() {
    timers.clear();
    state.phase = 'idle';
    state.step = 0;
    render();
  }

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-asu-action]');
    if (!btn || btn.disabled) return;
    const act = btn.dataset.asuAction;
    if (act === 'cycle') runCycle();
    else if (act === 'attack') runAttack();
    else if (act === 'signoff') approveSignoff();
    else if (act === 'reset') reset();
  });

  render();
}
