/**
 * PTIT S-Link Phổ Điểm - Interactive SVG Chart & Statistics Renderer
 * Data-Dense Dashboard design system with SVG vector icons, WCAG AA/AAA contrast,
 * tabular typography, and integrated IQR box-and-whisker visualization.
 */
(function (root) {
  'use strict';

  const BAND_COLORS = {
    tu8p5: '#059669',
    tu7DenDuoi8p5: '#2563eb',
    tu5p5DenDuoi7: '#d97706',
    tu4DenDuoi5p5: '#ea580c',
    duoi4: '#dc2626'
  };

  const ICONS = {
    star: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
    download: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    sigma: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 7V4H6l6 8-6 8h12v-3"/></svg>',
    chart: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    award: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>'
  };

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmt(num, digits = 2) {
    if (num === null || num === undefined || !Number.isFinite(Number(num))) return '—';
    const n = Number(num);
    if (digits <= 0) return String(Math.round(n));
    return n.toFixed(digits).replace(/(\.\d*?[1-9])0+$|\.0+$/, '$1');
  }

  function fmtInt(num) {
    if (num === null || num === undefined || !Number.isFinite(Number(num))) return '—';
    return Math.round(Number(num)).toLocaleString('en-US');
  }

  function fmtFixed(num, digits = 2) {
    if (num === null || num === undefined || !Number.isFinite(Number(num))) return '—';
    return Number(num).toFixed(digits);
  }

  function fmtDelta(val, suffix = '') {
    if (val === null || val === undefined || !Number.isFinite(val)) return '';
    const sign = val > 0 ? '+' : '';
    return `${sign}${fmt(val, 2)}${suffix}`;
  }

  const STYLES = `
    :host {
      --ppd-bg: #ffffff;
      --ppd-surface: #f8fafc;
      --ppd-surface-hover: #f1f5f9;
      --ppd-border: #e2e8f0;
      --ppd-border-subtle: #f1f5f9;
      --ppd-text: #0f172a;
      --ppd-text-secondary: #475569;
      --ppd-text-muted: #64748b;
      --ppd-brand: #be123c;
      --ppd-brand-hover: #9f1239;
      --ppd-brand-soft: #fff1f2;
      --ppd-brand-border: #fecdd3;
      --ppd-blue: #1d4ed8;
      --ppd-blue-soft: #eff6ff;
      --ppd-blue-border: #bfdbfe;
      --ppd-emerald: #047857;
      --ppd-emerald-soft: #ecfdf5;
      --ppd-violet: #6d28d9;
      --ppd-font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      --ppd-font-mono: ui-monospace, "Cascadia Code", "Fira Code", Menlo, Consolas, monospace;
      --ppd-radius-sm: 6px;
      --ppd-radius-md: 8px;
      --ppd-radius-lg: 11px;
      --ppd-ease: 160ms cubic-bezier(0.16, 1, 0.3, 1);

      display: block;
      font-family: var(--ppd-font-sans);
      color: var(--ppd-text);
      line-height: 1.45;
      box-sizing: border-box;
      -webkit-font-smoothing: antialiased;
    }
    *, *::before, *::after { box-sizing: border-box; }
    button:focus-visible {
      outline: 2px solid var(--ppd-brand);
      outline-offset: 2px;
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
      }
    }

    .ppd-wrap {
      background: var(--ppd-bg);
      border: 1px solid var(--ppd-border);
      border-top: 2.5px solid var(--ppd-brand);
      border-radius: var(--ppd-radius-lg);
      padding: 13px 15px 14px;
      margin-top: 8px;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(15, 23, 42, 0.04);
    }

    /* Toolbar */
    .ppd-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
      padding-bottom: 9px;
      border-bottom: 1px solid var(--ppd-border-subtle);
    }
    .ppd-toolbar-left {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }
    .ppd-badge-scope {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
      color: var(--ppd-brand);
      background: var(--ppd-brand-soft);
      border: 1px solid var(--ppd-brand-border);
      padding: 3px 10px;
      border-radius: 999px;
      font-variant-numeric: tabular-nums;
    }
    .ppd-controls {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }
    .ppd-seg {
      display: inline-flex;
      background: var(--ppd-surface-hover);
      padding: 2px;
      border-radius: var(--ppd-radius-md);
      border: 1px solid var(--ppd-border);
      gap: 2px;
    }
    .ppd-seg-btn {
      border: none;
      background: transparent;
      color: var(--ppd-text-secondary);
      font-size: 11.5px;
      font-weight: 500;
      padding: 4px 9px;
      border-radius: 5px;
      cursor: pointer;
      transition: background var(--ppd-ease), color var(--ppd-ease), box-shadow var(--ppd-ease);
      font-family: inherit;
    }
    .ppd-seg-btn:hover { color: var(--ppd-text); }
    .ppd-seg-btn.active {
      background: var(--ppd-bg);
      color: var(--ppd-brand);
      font-weight: 600;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
    }
    .ppd-chip-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: 1px solid var(--ppd-border);
      background: var(--ppd-bg);
      color: var(--ppd-text-secondary);
      font-size: 11.5px;
      font-weight: 500;
      padding: 4px 9px;
      border-radius: var(--ppd-radius-sm);
      cursor: pointer;
      transition: border-color var(--ppd-ease), background var(--ppd-ease), color var(--ppd-ease);
      font-family: inherit;
    }
    .ppd-chip-btn:hover {
      border-color: #cbd5e1;
      background: var(--ppd-surface);
      color: var(--ppd-text);
    }
    .ppd-chip-btn.active {
      border-color: var(--ppd-blue-border);
      background: var(--ppd-blue-soft);
      color: var(--ppd-blue);
      font-weight: 600;
    }

    /* Chart Container */
    .ppd-chart-box {
      position: relative;
      background: linear-gradient(180deg, #fafcff 0%, #ffffff 100%);
      border: 1px solid var(--ppd-border);
      border-radius: var(--ppd-radius-md);
      padding: 8px 8px 6px;
      margin-bottom: 10px;
    }
    .ppd-svg {
      width: 100%;
      height: auto;
      display: block;
      overflow: visible;
      user-select: none;
    }
    .ppd-bar { transition: opacity 140ms ease, filter 140ms ease; }
    .ppd-svg.is-hovering .ppd-bar { opacity: 0.42; }
    .ppd-svg.is-hovering .ppd-bar.is-active { opacity: 1; filter: saturate(1.1); }
    .ppd-bar-hit { cursor: pointer; }
    .ppd-tooltip {
      position: absolute;
      pointer-events: none;
      z-index: 30;
      background: rgba(15, 23, 42, 0.96);
      color: #f8fafc;
      padding: 9px 11px;
      border-radius: var(--ppd-radius-md);
      border: 1px solid rgba(255, 255, 255, 0.1);
      font-size: 11.5px;
      min-width: 185px;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.28);
      opacity: 0;
      transform: translateY(3px);
      transition: opacity 120ms ease, transform 120ms ease;
    }
    .ppd-tooltip.visible {
      opacity: 1;
      transform: translateY(0);
    }
    .ppd-tt-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 700;
      font-size: 12px;
      margin-bottom: 5px;
      padding-bottom: 4px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
    }
    .ppd-tt-letter {
      font-size: 10.5px;
      padding: 1px 6px;
      border-radius: 4px;
      font-weight: 700;
      font-family: var(--ppd-font-mono);
    }
    .ppd-tt-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      margin-top: 2px;
      color: #cbd5e1;
      font-variant-numeric: tabular-nums;
    }
    .ppd-tt-row strong {
      color: #ffffff;
      font-weight: 600;
      font-family: var(--ppd-font-mono);
    }
    .ppd-tt-divider {
      border-top: 1px dashed rgba(255, 255, 255, 0.18);
      margin: 5px 0;
    }
    .ppd-legend-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-top: 5px;
      padding-top: 5px;
      border-top: 1px solid var(--ppd-border-subtle);
      font-size: 11px;
      color: var(--ppd-text-secondary);
    }
    .ppd-legend-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .ppd-legend-swatch {
      width: 9px;
      height: 9px;
      border-radius: 2.5px;
      display: inline-block;
    }
    .ppd-legend-line {
      width: 13px;
      height: 0;
      border-top: 2px dashed var(--ppd-blue);
      display: inline-block;
    }

    /* Student Standing Strip */
    .ppd-my-strip {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: linear-gradient(90deg, var(--ppd-brand-soft) 0%, var(--ppd-bg) 72%);
      border: 1px solid var(--ppd-brand-border);
      border-left: 3.5px solid var(--ppd-brand);
      border-radius: var(--ppd-radius-md);
      padding: 7px 11px;
      margin-bottom: 10px;
      font-size: 12px;
    }
    .ppd-my-left {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 700;
      color: var(--ppd-brand);
    }
    .ppd-my-score-pill {
      background: var(--ppd-brand);
      color: #ffffff;
      padding: 1px 8px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 700;
      font-family: var(--ppd-font-mono);
    }
    .ppd-my-metrics {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      color: var(--ppd-text-secondary);
      font-variant-numeric: tabular-nums;
    }
    .ppd-my-metrics b { color: var(--ppd-text); font-weight: 600; }
    .ppd-my-metrics .pos { color: var(--ppd-emerald); font-weight: 700; font-family: var(--ppd-font-mono); }
    .ppd-my-metrics .neg { color: #dc2626; font-weight: 700; font-family: var(--ppd-font-mono); }

    /* Data-Dense KPI Grid */
    .ppd-kpi-grid {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 7px;
      margin-bottom: 10px;
    }
    @media (max-width: 720px) {
      .ppd-kpi-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
    @media (max-width: 460px) {
      .ppd-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .ppd-kpi {
      background: var(--ppd-surface);
      border: 1px solid var(--ppd-border);
      border-radius: var(--ppd-radius-md);
      padding: 7px 9px;
      transition: border-color var(--ppd-ease), background var(--ppd-ease);
    }
    .ppd-kpi:hover {
      border-color: #cbd5e1;
      background: var(--ppd-bg);
    }
    .ppd-kpi-label {
      font-size: 10.5px;
      font-weight: 500;
      color: var(--ppd-text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ppd-kpi-val {
      font-size: 16px;
      font-weight: 700;
      color: var(--ppd-text);
      font-family: var(--ppd-font-mono);
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.025em;
      display: flex;
      align-items: baseline;
      gap: 5px;
      margin-top: 2px;
    }
    .ppd-kpi-sub {
      font-size: 10.5px;
      color: var(--ppd-text-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-variant-numeric: tabular-nums;
      margin-top: 1px;
    }
    .ppd-delta {
      font-size: 10.5px;
      font-weight: 600;
      padding: 1px 5px;
      border-radius: 4px;
      font-family: var(--ppd-font-mono);
    }
    .ppd-delta.up { color: var(--ppd-emerald); background: #d1fae5; }
    .ppd-delta.down { color: #b91c1c; background: #fee2e2; }
    .ppd-delta.flat { color: var(--ppd-text-secondary); background: #e2e8f0; }

    /* Attendance strip */
    .ppd-attend {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      background: var(--ppd-surface);
      border: 1px solid var(--ppd-border);
      border-radius: var(--ppd-radius-sm);
      padding: 6px 10px;
      margin-bottom: 10px;
      font-size: 11.5px;
      color: var(--ppd-text-secondary);
      font-variant-numeric: tabular-nums;
    }
    .ppd-attend strong { color: var(--ppd-text); font-family: var(--ppd-font-mono); }

    /* Grade Brackets */
    .ppd-brackets-box { margin-bottom: 10px; }
    .ppd-stacked-bar {
      display: flex;
      height: 12px;
      border-radius: 999px;
      overflow: hidden;
      background: var(--ppd-surface-hover);
      margin-bottom: 6px;
      gap: 1px;
    }
    .ppd-stacked-seg {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9.5px;
      font-weight: 700;
      color: #ffffff;
      font-family: var(--ppd-font-mono);
      white-space: nowrap;
      overflow: hidden;
    }
    .ppd-brackets-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .ppd-bpill {
      flex: 1 1 118px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 5px;
      border: 1px solid var(--ppd-border);
      border-left: 3px solid #cbd5e1;
      border-radius: var(--ppd-radius-sm);
      padding: 4.5px 8px;
      background: var(--ppd-bg);
      font-size: 11px;
      font-variant-numeric: tabular-nums;
    }
    .ppd-bpill-left { color: var(--ppd-text-secondary); white-space: nowrap; }
    .ppd-bpill-left b { color: var(--ppd-text); font-family: var(--ppd-font-mono); }
    .ppd-bpill-right { font-weight: 700; color: var(--ppd-text); white-space: nowrap; font-family: var(--ppd-font-mono); }
    .ppd-bpill-right span { font-weight: 500; color: var(--ppd-text-muted); font-size: 10.5px; }

    /* Comparison Matrix */
    .ppd-cmp-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
      font-size: 12px;
      font-weight: 700;
      color: var(--ppd-text);
    }
    .ppd-cmp-hint {
      font-size: 11px;
      font-weight: 500;
      color: var(--ppd-text-muted);
    }
    .ppd-cmp-wrap {
      border: 1px solid var(--ppd-border);
      border-radius: var(--ppd-radius-md);
      overflow-x: auto;
    }
    .ppd-cmp-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11.5px;
    }
    .ppd-cmp-table th {
      background: var(--ppd-surface);
      color: var(--ppd-text-secondary);
      font-weight: 600;
      text-align: right;
      padding: 6px 9px;
      border-bottom: 1px solid var(--ppd-border);
      white-space: nowrap;
    }
    .ppd-cmp-table th:first-child { text-align: left; }
    .ppd-cmp-table th.active-col {
      color: var(--ppd-brand);
      background: var(--ppd-brand-soft);
    }
    .ppd-cmp-table td {
      padding: 5px 9px;
      border-bottom: 1px solid var(--ppd-border-subtle);
      color: var(--ppd-text);
      white-space: nowrap;
    }
    .ppd-cmp-table tbody tr {
      transition: background var(--ppd-ease);
    }
    .ppd-cmp-table tbody tr:hover td {
      background: var(--ppd-surface);
    }
    .ppd-cmp-table tr:last-child td { border-bottom: none; }
    .ppd-cmp-table td.num {
      text-align: right;
      font-variant-numeric: tabular-nums;
      font-family: var(--ppd-font-mono);
      font-weight: 600;
    }
    .ppd-cmp-table td.active-col { background: #fffafb; }
    .ppd-empty-box {
      text-align: center;
      padding: 20px 12px;
      color: var(--ppd-text-muted);
      font-size: 12.5px;
    }
  `;

  function buildChartSVG(primary, overlay, options) {
    const mode = options.chartMode || 'bar';
    const showSd = options.showSd !== false;
    const myPos = options.myPos || null;

    const W = 760;
    const H = 248;
    const padL = 40;
    const padR = 16;
    const padT = 42;
    const padB = 42; // extra room for integrated Box-and-Whisker statistical strip
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const bins = primary.bins || [];
    const n = bins.length || 21;
    const colW = plotW / n;
    const barW = Math.max(10, Math.min(24, colW * 0.66));

    const minScore = bins.length ? bins[0].diem : 0;
    const maxScore = bins.length ? bins[bins.length - 1].diem : 10;
    const scoreSpan = Math.max(0.5, maxScore - minScore);

    const scoreToX = (s) => {
      const clamped = Math.max(minScore, Math.min(maxScore, s));
      const frac = (clamped - minScore) / scoreSpan;
      return padL + colW * 0.5 + frac * (plotW - colW);
    };
    const binCenterX = (idx) => padL + colW * (idx + 0.5);

    const isOverlayMode = mode === 'compare' || mode === 'tabCompare';

    let yMax = 10;
    let yUnit = '';
    let ticks = [0, 25, 50, 75, 100];
    if (mode === 'bar') {
      const rawMax = Math.max(1, primary.maxBinCount || 1);
      const targetMax = rawMax * 1.18;
      const niceSteps = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200, 250, 500, 1000];
      const step = niceSteps.find((s) => s * 4 >= targetMax) || Math.ceil(targetMax / 4 / 10) * 10;
      yMax = step * 4;
      ticks = [0, step, step * 2, step * 3, step * 4];
      yUnit = '';
    } else if (isOverlayMode) {
      const pMax = Math.max(...bins.map((b) => b.pct || 0), 1);
      const cMax = overlay ? Math.max(...overlay.bins.map((b) => b.pct || 0), 1) : 0;
      const targetMax = Math.max(pMax, cMax, 5) * 1.18;
      const niceSteps = [2, 5, 10, 15, 20, 25];
      const step = niceSteps.find((s) => s * 4 >= targetMax) || 25;
      yMax = Math.min(100, step * 4);
      ticks = [0, step, step * 2, step * 3, yMax];
      yUnit = '%';
    } else {
      yMax = 100;
      ticks = [0, 25, 50, 75, 100];
      yUnit = '%';
    }

    const valToY = (v) => padT + plotH - (Math.max(0, Math.min(yMax, v)) / yMax) * plotH;
    const svgParts = [];

    svgParts.push(`
      <defs>
        <linearGradient id="ppd-my-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e11d48"/>
          <stop offset="100%" stop-color="#9f1239"/>
        </linearGradient>
        <linearGradient id="ppd-cdf-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#be123c" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#be123c" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
    `);

    // Gridlines & Y-axis labels
    for (const tv of ticks) {
      const y = valToY(tv);
      const isBase = tv === 0;
      const isQ = mode === 'cdf' && (tv === 25 || tv === 50 || tv === 75);
      svgParts.push(
        `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${
          isBase ? '#cbd5e1' : isQ ? '#cbd5e1' : '#f1f5f9'
        }" stroke-width="${isBase ? 1.2 : 1}" ${isQ ? 'stroke-dasharray="4 3"' : ''}/>`
      );
      svgParts.push(
        `<text x="${padL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" font-family="ui-monospace,Menlo,monospace" fill="#64748b">${fmt(tv, 0)}${yUnit}</text>`
      );
    }

    // ±1 SD Shaded band
    if (showSd && mode !== 'cdf' && primary.doLechChuan > 0) {
      const sdLo = Math.max(minScore, primary.avg - primary.doLechChuan);
      const sdHi = Math.min(maxScore, primary.avg + primary.doLechChuan);
      const x1 = scoreToX(sdLo);
      const x2 = scoreToX(sdHi);
      if (x2 > x1) {
        svgParts.push(
          `<rect x="${x1.toFixed(1)}" y="${padT}" width="${(x2 - x1).toFixed(1)}" height="${plotH}" fill="#1d4ed8" fill-opacity="0.06" rx="3"/>`
        );
        svgParts.push(
          `<line x1="${x1.toFixed(1)}" y1="${padT}" x2="${x2.toFixed(1)}" y2="${padT}" stroke="#93c5fd" stroke-width="1.8"/>`
        );
      }
    }

    // Main series
    if (mode === 'bar' || isOverlayMode) {
      bins.forEach((b, idx) => {
        const cx = binCenterX(idx);
        const val = mode === 'bar' ? b.soLuong : b.pct;
        const bh = (val / yMax) * plotH;
        const y = padT + plotH - bh;
        const isMine = myPos && Math.abs(b.diem - myPos.matchedBinScore) < 0.001;

        if (bh > 0) {
          const fill = isMine
            ? 'url(#ppd-my-bar)'
            : isOverlayMode
            ? '#2563eb'
            : BAND_COLORS[b.band] || '#2563eb';
          const opacity = isMine ? 0.98 : isOverlayMode ? 0.72 : 0.86;

          svgParts.push(
            `<rect class="ppd-bar" data-idx="${idx}" x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3.5" fill="${fill}" fill-opacity="${opacity}" ${
              isMine ? 'stroke="#881337" stroke-width="1.5"' : ''
            }/>`
          );

          if (b.soLuong > 0) {
            const labelTxt = mode === 'bar' ? fmtInt(b.soLuong) : `${fmt(b.pct, 0)}%`;
            svgParts.push(
              `<text x="${cx.toFixed(1)}" y="${Math.max(padT + 9, y - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-family="ui-monospace,Menlo,monospace" font-weight="${
                isMine ? '700' : '600'
              }" fill="${isMine ? '#9f1239' : '#334155'}" paint-order="stroke" stroke="#ffffff" stroke-width="3" stroke-linejoin="round">${labelTxt}</text>`
            );
          }
        } else if (isMine) {
          const stubH = Math.max(10, plotH * 0.11);
          svgParts.push(
            `<rect x="${(cx - barW / 2).toFixed(1)}" y="${(padT + plotH - stubH).toFixed(1)}" width="${barW.toFixed(1)}" height="${stubH.toFixed(1)}" rx="3" fill="#ffe4e6" stroke="#be123c" stroke-width="1.5" stroke-dasharray="3 2"/>`
          );
        } else {
          svgParts.push(
            `<rect x="${(cx - barW / 2).toFixed(1)}" y="${(padT + plotH - 1.5).toFixed(1)}" width="${barW.toFixed(1)}" height="1.5" rx="1" fill="#e2e8f0"/>`
          );
        }
      });

      if (isOverlayMode && overlay && overlay.bins) {
        const overlayStroke = mode === 'tabCompare' ? '#6d28d9' : '#0f172a';
        const cmpMap = new Map(overlay.bins.map((b) => [b.diem, b]));
        const pts = bins.map((b, idx) => {
          const cb = cmpMap.get(b.diem);
          const pct = cb ? cb.pct : 0;
          return { x: binCenterX(idx), y: valToY(pct), pct };
        });

        const pathD = pts
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(' ');
        const areaD = `${pathD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

        if (mode === 'compare') {
          svgParts.push(`<path d="${areaD}" fill="#0f172a" fill-opacity="0.05"/>`);
        }
        svgParts.push(
          `<path d="${pathD}" fill="none" stroke="${overlayStroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`
        );
        pts.forEach((p) => {
          if (p.pct > 0) {
            svgParts.push(
              `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="#ffffff" stroke="${overlayStroke}" stroke-width="1.8"/>`
            );
          }
        });
      }
    } else if (mode === 'cdf') {
      const pts = bins.map((b, idx) => ({
        x: binCenterX(idx),
        y: valToY(b.cumPct)
      }));
      const pathD = pts
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
      const areaD = `${pathD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

      svgParts.push(`<path d="${areaD}" fill="url(#ppd-cdf-grad)"/>`);
      svgParts.push(
        `<path d="${pathD}" fill="none" stroke="#be123c" stroke-width="2.2" stroke-linejoin="round"/>`
      );

      if (overlay && overlay.bins) {
        const cmpMap = new Map(overlay.bins.map((b) => [b.diem, b]));
        const cPts = bins.map((b, idx) => {
          const cb = cmpMap.get(b.diem);
          return { x: binCenterX(idx), y: valToY(cb ? cb.cumPct : 0) };
        });
        const cPathD = cPts
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(' ');
        svgParts.push(
          `<path d="${cPathD}" fill="none" stroke="#1d4ed8" stroke-width="1.9" stroke-dasharray="5 3"/>`
        );
      }

      pts.forEach((p, idx) => {
        if (bins[idx].soLuong > 0) {
          svgParts.push(
            `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="#ffffff" stroke="#be123c" stroke-width="1.8"/>`
          );
        }
      });
    }

    // Integrated Box-and-Whisker Statistical Strip below X-axis (Min — [Q1 | Median | Q3] — Max + My Score diamond)
    if (primary.hasData) {
      const boxY = padT + plotH + 29;
      const xMin = scoreToX(primary.min);
      const xQ1 = scoreToX(primary.q1);
      const xMed = scoreToX(primary.median);
      const xQ3 = scoreToX(primary.q3);
      const xMax = scoreToX(primary.max);

      svgParts.push(`<g class="ppd-iqr-strip"><title>Min: ${fmt(primary.min, 1)} | Q1: ${fmt(primary.q1, 2)} | Trung vị: ${fmt(primary.median, 2)} | Q3: ${fmt(primary.q3, 2)} | Max: ${fmt(primary.max, 1)}${myPos ? ` | Bạn: ${fmt(myPos.score, 2)}` : ''}</title>`);
      svgParts.push(`<text x="${padL - 7}" y="${(boxY + 3).toFixed(1)}" text-anchor="end" font-size="9" font-weight="600" fill="#64748b">IQR</text>`);
      svgParts.push(`<line x1="${xMin.toFixed(1)}" y1="${boxY}" x2="${xMax.toFixed(1)}" y2="${boxY}" stroke="#94a3b8" stroke-width="1.5"/>`);
      svgParts.push(`<line x1="${xMin.toFixed(1)}" y1="${boxY - 4}" x2="${xMin.toFixed(1)}" y2="${boxY + 4}" stroke="#64748b" stroke-width="1.5"/>`);
      svgParts.push(`<line x1="${xMax.toFixed(1)}" y1="${boxY - 4}" x2="${xMax.toFixed(1)}" y2="${boxY + 4}" stroke="#64748b" stroke-width="1.5"/>`);
      svgParts.push(
        `<rect x="${Math.min(xQ1, xQ3).toFixed(1)}" y="${boxY - 4.5}" width="${Math.max(4, Math.abs(xQ3 - xQ1)).toFixed(1)}" height="9" rx="2.5" fill="#dbeafe" stroke="#2563eb" stroke-width="1.2"/>`
      );
      svgParts.push(`<line x1="${xMed.toFixed(1)}" y1="${boxY - 5}" x2="${xMed.toFixed(1)}" y2="${boxY + 5}" stroke="#6d28d9" stroke-width="2.2"/>`);
      if (myPos) {
        const xm = scoreToX(myPos.score);
        svgParts.push(
          `<polygon points="${xm.toFixed(1)},${boxY - 5.5} ${(xm + 4.5).toFixed(1)},${boxY} ${xm.toFixed(1)},${boxY + 5.5} ${(xm - 4.5).toFixed(1)},${boxY}" fill="#be123c" stroke="#ffffff" stroke-width="1"/>`
        );
      }
      svgParts.push(`</g>`);
    }

    // Reference markers (Avg, Median, My Score) with non-overlapping pills
    const markers = [];
    if (primary.hasData) {
      markers.push({
        id: 'avg',
        x: scoreToX(primary.avg),
        label: `TB ${fmt(primary.avg, 2)}`,
        color: '#1d4ed8',
        bg: '#eff6ff',
        border: '#93c5fd',
        dash: '4 3',
        priority: 2
      });
      markers.push({
        id: 'median',
        x: scoreToX(primary.median),
        label: `TV ${fmt(primary.median, 2)}`,
        color: '#6d28d9',
        bg: '#f5f3ff',
        border: '#c4b5fd',
        dash: '2 3',
        priority: 3
      });
    }
    if (myPos) {
      markers.push({
        id: 'mine',
        x: scoreToX(myPos.score),
        label: `Bạn ${fmt(myPos.score, 2)}`,
        color: '#ffffff',
        bg: '#be123c',
        border: '#881337',
        dash: '',
        priority: 1
      });
    }

    const placed = [];
    for (const m of markers.slice().sort((a, b) => a.priority - b.priority)) {
      const pw = m.label.length * 6.3 + 14;
      const ph = 17;
      let bx = Math.max(padL, Math.min(W - padR - pw, m.x - pw / 2));
      let row = 0;

      for (let attempt = 0; attempt < 3; attempt++) {
        const overlaps = placed.some(
          (p) => p.row === row && !(bx + pw + 4 < p.bx || bx - 4 > p.bx + p.pw)
        );
        if (!overlaps) break;
        row++;
      }

      if (row > 1) {
        row = 1;
        const blocker = placed.find((p) => p.row === 1 && !(bx + pw + 4 < p.bx || bx - 4 > p.bx + p.pw));
        if (blocker) {
          if (blocker.bx - pw - 5 >= padL) bx = blocker.bx - pw - 5;
          else bx = Math.min(W - padR - pw, blocker.bx + blocker.pw + 5);
        }
      }

      const by = row === 0 ? 2 : 21;
      placed.push({ ...m, bx, by, pw, ph, row });
    }

    for (const m of placed) {
      svgParts.push(
        `<line x1="${m.x.toFixed(1)}" y1="${(m.by + m.ph).toFixed(1)}" x2="${m.x.toFixed(1)}" y2="${(padT + plotH).toFixed(1)}" stroke="${
          m.id === 'mine' ? '#be123c' : m.color
        }" stroke-width="${m.id === 'mine' ? '1.8' : '1.3'}" ${m.dash ? `stroke-dasharray="${m.dash}"` : ''} stroke-opacity="0.85"/>`
      );
    }
    for (const m of placed) {
      const centerBx = m.bx + m.pw / 2;
      if (Math.abs(centerBx - m.x) > 4) {
        svgParts.push(
          `<line x1="${m.x.toFixed(1)}" y1="${(m.by + m.ph).toFixed(1)}" x2="${centerBx.toFixed(1)}" y2="${(m.by + m.ph).toFixed(1)}" stroke="${
            m.id === 'mine' ? '#be123c' : m.color
          }" stroke-width="1" stroke-opacity="0.6"/>`
        );
      }
      svgParts.push(
        `<rect x="${m.bx.toFixed(1)}" y="${m.by.toFixed(1)}" width="${m.pw.toFixed(1)}" height="${m.ph}" rx="8.5" fill="${m.bg}" stroke="${m.border}" stroke-width="1"/>`
      );
      svgParts.push(
        `<text x="${(m.bx + m.pw / 2).toFixed(1)}" y="${(m.by + 11.8).toFixed(1)}" text-anchor="middle" font-size="10" font-family="ui-monospace,Menlo,monospace" font-weight="700" fill="${m.color}">${esc(m.label)}</text>`
      );
    }

    // X-axis score labels
    bins.forEach((b, idx) => {
      const cx = binCenterX(idx);
      const isInt = Number.isInteger(b.diem);
      const isMine = myPos && Math.abs(b.diem - myPos.matchedBinScore) < 0.001;
      svgParts.push(
        `<text x="${cx.toFixed(1)}" y="${(padT + plotH + 15).toFixed(1)}" text-anchor="middle" font-size="${
          isInt || isMine ? '10' : '9'
        }" font-family="ui-monospace,Menlo,monospace" font-weight="${isMine ? '700' : isInt ? '600' : '400'}" fill="${
          isMine ? '#be123c' : isInt ? '#334155' : '#94a3b8'
        }">${fmt(b.diem, 1)}</text>`
      );
    });

    svgParts.push(
      `<rect id="ppd-hover-band" x="0" y="${padT}" width="${colW.toFixed(1)}" height="${plotH}" fill="#0f172a" fill-opacity="0" rx="4" pointer-events="none"/>`
    );

    bins.forEach((b, idx) => {
      const x0 = padL + colW * idx;
      svgParts.push(
        `<rect class="ppd-bar-hit" data-idx="${idx}" x="${x0.toFixed(1)}" y="${padT}" width="${colW.toFixed(1)}" height="${plotH + 20}" fill="transparent"/>`
      );
    });

    return `<svg class="ppd-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Biểu đồ phổ điểm học phần">${svgParts.join('')}</svg>`;
  }

  function downloadSvgAsPng(svgEl, filename) {
    if (!svgEl) return;
    try {
      const clone = svgEl.cloneNode(true);
      clone.setAttribute('width', '1520');
      clone.setAttribute('height', '496');
      const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      bg.setAttribute('width', '100%');
      bg.setAttribute('height', '100%');
      bg.setAttribute('fill', '#ffffff');
      clone.insertBefore(bg, clone.firstChild);

      const xml = new XMLSerializer().serializeToString(clone);
      const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = function () {
        const canvas = document.createElement('canvas');
        canvas.width = 1520;
        canvas.height = 496;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        const a = document.createElement('a');
        a.download = filename || 'pho-diem-ptit.png';
        a.href = canvas.toDataURL('image/png');
        a.click();
      };
      img.src = url;
    } catch (_) {}
  }

  function buildCopySummary(primary, other, scope, activeTab, meta, myPos) {
    const title = [meta.hocPhan, meta.lopTinChi, meta.hocKy ? `HK ${meta.hocKy}` : '']
      .filter(Boolean)
      .join(' · ');
    const tabName = activeTab === 'diemThi' ? 'Điểm thi' : 'Điểm tổng kết';
    const scopeName = scope === 'toanHocPhan' ? 'Toàn học phần' : 'Lớp tín chỉ';
    const lines = [
      `Phổ điểm PTIT S-Link${title ? ' — ' + title : ''}`,
      `${tabName} · ${scopeName} (${fmtInt(primary.total)} SV)`,
      `• TB: ${fmtFixed(primary.avg, 2)} | Trung vị: ${fmtFixed(primary.median, 2)} | ĐLC: ${fmtFixed(primary.doLechChuan, 2)} | Mode: ${fmt(primary.diemNhieuNhat, 1)} (${fmtInt(primary.modeCount)} SV)`,
      `• Min–Max: ${fmt(primary.min, 1)}–${fmt(primary.max, 1)} | Q1–Q3: ${fmt(primary.q1, 2)}–${fmt(primary.q3, 2)} | Qua môn: ${primary.passRate}% | Giỏi (≥8.5): ${primary.brackets[0].pct}%`
    ];
    if (myPos) {
      lines.push(
        `• Điểm của bạn: ${fmt(myPos.score, 2)} (${myPos.letter}) — Hạng #${myPos.rank}/${myPos.total}, so với TB: ${fmtDelta(myPos.diffAvg)}`
      );
    }
    if (other && other.hasData) {
      lines.push(
        `• ${scope === 'toanHocPhan' ? 'Lớp tín chỉ' : 'Toàn học phần'}: TB ${fmtFixed(other.avg, 2)}, TV ${fmtFixed(other.median, 2)} (${fmtInt(other.total)} SV)`
      );
    }
    return lines.join('\n');
  }

  function buildComparisonMatrix(ctxInfo) {
    const { activeTab, scope, lop, toan, tabDatasets, myScore } = ctxInfo;

    const thiPair = tabDatasets && tabDatasets.diemThi ? tabDatasets.diemThi : null;
    const tkPair = tabDatasets && tabDatasets.diemHocPhan ? tabDatasets.diemHocPhan : null;

    const thiLop = thiPair?.payload?.lopTinChi?.hasData ? thiPair.payload.lopTinChi : null;
    const thiToan = thiPair?.payload?.toanHocPhan?.hasData ? thiPair.payload.toanHocPhan : null;
    const tkLop = tkPair?.payload?.lopTinChi?.hasData ? tkPair.payload.lopTinChi : null;
    const tkToan = tkPair?.payload?.toanHocPhan?.hasData ? tkPair.payload.toanHocPhan : null;

    const hasBothTabs = Boolean((thiLop || thiToan) && (tkLop || tkToan));

    if (hasBothTabs) {
      const cols = [
        { key: 'thi_lop', label: 'Lớp · Thi', block: thiLop, my: thiPair?.myScore ?? null, active: activeTab === 'diemThi' && scope === 'lopTinChi' },
        { key: 'thi_toan', label: 'Toàn HP · Thi', block: thiToan, my: thiPair?.myScore ?? null, active: activeTab === 'diemThi' && scope === 'toanHocPhan' },
        { key: 'tk_lop', label: 'Lớp · Tổng kết', block: tkLop, my: tkPair?.myScore ?? null, active: activeTab === 'diemHocPhan' && scope === 'lopTinChi' },
        { key: 'tk_toan', label: 'Toàn HP · Tổng kết', block: tkToan, my: tkPair?.myScore ?? null, active: activeTab === 'diemHocPhan' && scope === 'toanHocPhan' }
      ].filter((c) => c.block);

      const cell = (c, fn) => `<td class="num ${c.active ? 'active-col' : ''}">${fn(c.block, c)}</td>`;
      const hasAnyMy = cols.some((c) => c.my !== null && c.my !== undefined);

      const rows = [
        { name: 'Số sinh viên', fn: (b) => fmtInt(b.total) },
        { name: 'Trung bình (Avg)', fn: (b) => fmtFixed(b.avg, 2) },
        { name: 'Trung vị (Median)', fn: (b) => fmtFixed(b.median, 2) },
        { name: 'Độ lệch chuẩn (SD)', fn: (b) => fmtFixed(b.doLechChuan, 2) },
        { name: 'Phổ biến nhất (Mode)', fn: (b) => `${fmt(b.diemNhieuNhat, 1)} (${fmtInt(b.modeCount)})` },
        { name: 'Min – Max', fn: (b) => `${fmt(b.min, 1)} – ${fmt(b.max, 1)}` },
        { name: 'Giỏi (≥8.5) / Khá-Giỏi (≥7)', fn: (b) => `${b.brackets[0].pct}% / ${fmt(b.brackets[0].pct + b.brackets[1].pct, 1)}%` },
        { name: 'Không đạt (< 4.0)', fn: (b) => `${b.failRate}% (${fmtInt(b.failCount)})` }
      ];

      if (hasAnyMy) {
        rows.unshift({
          name: 'Điểm / Hạng của bạn',
          fn: (b, c) => {
            if (c.my === null || c.my === undefined) return '—';
            const pos = root.PPDStats.computeMyPosition(b, c.my);
            return pos ? `<span style="color:#be123c">${fmt(pos.score, 2)}</span> (#${pos.rank}/${fmtInt(pos.total)})` : fmt(c.my, 2);
          }
        });
      }

      return `
        <div class="ppd-cmp-head">
          <span>So sánh tổng hợp: Lớp &amp; Toàn học phần · Điểm thi vs Điểm tổng kết</span>
        </div>
        <div class="ppd-cmp-wrap">
          <table class="ppd-cmp-table">
            <thead>
              <tr>
                <th>Chỉ số</th>
                ${cols.map((c) => `<th class="${c.active ? 'active-col' : ''}">${esc(c.label)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows.map((r) => `<tr><td>${r.name}</td>${cols.map((c) => cell(c, r.fn)).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (!lop || !lop.hasData || !toan || !toan.hasData) return '';

    const tabText = activeTab === 'diemThi' ? 'Điểm học phần' : 'Điểm thi';
    const myLop = myScore !== null && myScore !== undefined ? root.PPDStats.computeMyPosition(lop, myScore) : null;
    const myToan = myScore !== null && myScore !== undefined ? root.PPDStats.computeMyPosition(toan, myScore) : null;

    const rows = [
      {
        label: 'Số sinh viên',
        vLop: `${fmtInt(lop.total)} SV`,
        vToan: `${fmtInt(toan.total)} SV`,
        diff: `${fmt((lop.total / Math.max(1, toan.total)) * 100, 1)}% HP`,
        cls: 'flat'
      },
      {
        label: 'Trung bình (Avg) / Trung vị',
        vLop: `${fmtFixed(lop.avg, 2)} / ${fmtFixed(lop.median, 2)}`,
        vToan: `${fmtFixed(toan.avg, 2)} / ${fmtFixed(toan.median, 2)}`,
        diff: fmtDelta(lop.avg - toan.avg),
        cls: lop.avg > toan.avg ? 'up' : lop.avg < toan.avg ? 'down' : 'flat'
      },
      {
        label: 'Độ lệch chuẩn / Mode',
        vLop: `${fmtFixed(lop.doLechChuan, 2)} / ${fmt(lop.diemNhieuNhat, 1)}`,
        vToan: `${fmtFixed(toan.doLechChuan, 2)} / ${fmt(toan.diemNhieuNhat, 1)}`,
        diff: fmtDelta(lop.doLechChuan - toan.doLechChuan),
        cls: 'flat'
      },
      {
        label: 'Giỏi (≥8.5) · Khá-Giỏi (≥7)',
        vLop: `${lop.brackets[0].pct}% · ${fmt(lop.brackets[0].pct + lop.brackets[1].pct, 0)}%`,
        vToan: `${toan.brackets[0].pct}% · ${fmt(toan.brackets[0].pct + toan.brackets[1].pct, 0)}%`,
        diff: fmtDelta(lop.brackets[0].pct - toan.brackets[0].pct, '%'),
        cls: lop.brackets[0].pct > toan.brackets[0].pct ? 'up' : lop.brackets[0].pct < toan.brackets[0].pct ? 'down' : 'flat'
      },
      {
        label: 'Không đạt (< 4.0)',
        vLop: `${lop.failRate}% (${fmtInt(lop.failCount)})`,
        vToan: `${toan.failRate}% (${fmtInt(toan.failCount)})`,
        diff: fmtDelta(lop.failRate - toan.failRate, '%'),
        cls: lop.failRate < toan.failRate ? 'up' : lop.failRate > toan.failRate ? 'down' : 'flat'
      }
    ];

    if (myLop && myToan) {
      rows.unshift({
        label: 'Hạng của bạn',
        vLop: `#${myLop.rank}/${fmtInt(myLop.total)} (Top ${fmt(myLop.topPct, 1)}%)`,
        vToan: `#${myToan.rank}/${fmtInt(myToan.total)} (Top ${fmt(myToan.topPct, 1)}%)`,
        diff: `TB ${fmtDelta(myLop.diffAvg)}`,
        cls: myLop.diffAvg >= 0 ? 'up' : 'down'
      });
    }

    return `
      <div class="ppd-cmp-head">
        <span>So sánh Lớp tín chỉ vs Toàn học phần</span>
        <span class="ppd-cmp-hint">Mở tab "${esc(tabText)}" để xem đủ 4 cột Thi vs Tổng kết</span>
      </div>
      <div class="ppd-cmp-wrap">
        <table class="ppd-cmp-table">
          <thead>
            <tr>
              <th>Chỉ số</th>
              <th class="${scope === 'lopTinChi' ? 'active-col' : ''}">Lớp tín chỉ</th>
              <th class="${scope === 'toanHocPhan' ? 'active-col' : ''}">Toàn học phần</th>
              <th>Chênh lệch</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `
                <tr>
                  <td>${r.label}</td>
                  <td class="num ${scope === 'lopTinChi' ? 'active-col' : ''}">${esc(r.vLop)}</td>
                  <td class="num ${scope === 'toanHocPhan' ? 'active-col' : ''}">${esc(r.vToan)}</td>
                  <td class="num"><span class="ppd-delta ${r.cls}">${esc(r.diff)}</span></td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderWidget(hostEl, config) {
    if (!hostEl) return null;

    const shadow = hostEl.shadowRoot || hostEl.attachShadow({ mode: 'open' });
    const state = hostEl.__ppdState || {
      chartMode: 'bar',
      showSd: true,
      localScope: null,
      localTab: null
    };
    hostEl.__ppdState = state;

    const payload = config.payload;
    const externalScope = config.scope || 'lopTinChi';
    const externalTab = config.activeTab || 'diemHocPhan';
    const allowScopeSwitch = Boolean(config.allowScopeSwitch);
    const allowTabSwitch = Boolean(config.allowTabSwitch);
    const tabDatasets = config.tabDatasets || null;
    const meta = config.meta || {};
    const externalMyScore =
      config.myScore !== undefined && config.myScore !== null
        ? config.myScore
        : payload?.meta?.myScore ?? null;

    function getActiveTab() {
      return allowTabSwitch && state.localTab ? state.localTab : externalTab;
    }

    function getActiveScope() {
      return allowScopeSwitch && state.localScope ? state.localScope : externalScope;
    }

    function paint() {
      const activeTab = getActiveTab();
      const activeTabEntry =
        tabDatasets && tabDatasets[activeTab] && tabDatasets[activeTab].payload
          ? tabDatasets[activeTab]
          : null;
      const otherTabKey = activeTab === 'diemThi' ? 'diemHocPhan' : 'diemThi';
      const otherTabEntry =
        tabDatasets && tabDatasets[otherTabKey] && tabDatasets[otherTabKey].payload
          ? tabDatasets[otherTabKey]
          : null;

      const curPayload = activeTabEntry ? activeTabEntry.payload : payload;
      const curMyScore =
        activeTabEntry && activeTabEntry.myScore !== undefined && activeTabEntry.myScore !== null
          ? activeTabEntry.myScore
          : externalMyScore;

      const lop = curPayload ? curPayload.lopTinChi : null;
      const toan = curPayload ? curPayload.toanHocPhan : null;
      const hasBothScopes = Boolean(lop && lop.hasData && toan && toan.hasData);

      let scope = getActiveScope();
      if (scope === 'toanHocPhan' && (!toan || !toan.hasData) && lop && lop.hasData) scope = 'lopTinChi';
      else if (scope === 'lopTinChi' && (!lop || !lop.hasData) && toan && toan.hasData) scope = 'toanHocPhan';

      const primary = scope === 'toanHocPhan' ? toan : lop;
      const otherScopeBlock = scope === 'toanHocPhan' ? lop : toan;

      const otherTabBlock = otherTabEntry
        ? scope === 'toanHocPhan'
          ? otherTabEntry.payload.toanHocPhan || otherTabEntry.payload.lopTinChi
          : otherTabEntry.payload.lopTinChi || otherTabEntry.payload.toanHocPhan
        : null;
      const hasOtherTab = Boolean(otherTabBlock && otherTabBlock.hasData);

      if (!primary || !primary.hasData) {
        shadow.innerHTML = `<style>${STYLES}</style><div class="ppd-wrap"><div class="ppd-empty-box">Chưa có dữ liệu phổ điểm cho mục này.</div></div>`;
        return;
      }

      if (state.chartMode === 'compare' && !hasBothScopes) state.chartMode = 'bar';
      if (state.chartMode === 'tabCompare' && !hasOtherTab) state.chartMode = 'bar';

      const overlayBlock =
        state.chartMode === 'tabCompare'
          ? otherTabBlock
          : hasBothScopes
          ? otherScopeBlock
          : null;

      const myPos =
        curMyScore !== null && curMyScore !== undefined && root.PPDStats
          ? root.PPDStats.computeMyPosition(primary, curMyScore)
          : null;

      const avgDiff =
        otherScopeBlock && otherScopeBlock.hasData
          ? root.PPDStats.round(primary.avg - otherScopeBlock.avg, 2)
          : null;
      const scopeLabel = scope === 'toanHocPhan' ? 'Toàn học phần' : 'Lớp tín chỉ';
      const otherScopeLabel = scope === 'toanHocPhan' ? 'Lớp tín chỉ' : 'Toàn học phần';
      const tabLabel = activeTab === 'diemThi' ? 'Điểm thi' : 'Điểm tổng kết';
      const otherTabLabel = activeTab === 'diemThi' ? 'Điểm tổng kết' : 'Điểm thi';

      const svgHtml = buildChartSVG(primary, overlayBlock, {
        chartMode: state.chartMode,
        showSd: state.showSd,
        myPos
      });

      let legendHtml = '';
      if (state.chartMode === 'compare') {
        legendHtml = `
          <span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#2563eb"></span>${esc(scopeLabel)} (%)</span>
          <span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#0f172a;border-radius:50%"></span>${esc(otherScopeLabel)} (%)</span>
          ${myPos ? `<span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#be123c"></span><b style="color:#9f1239">Cột của bạn (${fmt(myPos.score, 2)})</b></span>` : ''}
        `;
      } else if (state.chartMode === 'tabCompare') {
        legendHtml = `
          <span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#2563eb"></span>${esc(tabLabel)} (%)</span>
          <span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#6d28d9;border-radius:50%"></span>${esc(otherTabLabel)} (%)</span>
          ${myPos ? `<span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#be123c"></span><b style="color:#9f1239">Bạn (${fmt(myPos.score, 2)})</b></span>` : ''}
        `;
      } else if (state.chartMode === 'cdf') {
        legendHtml = `
          <span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#be123c"></span>Tích lũy ${esc(scopeLabel)}</span>
          ${hasBothScopes ? `<span class="ppd-legend-item"><span class="ppd-legend-line"></span>Tích lũy ${esc(otherScopeLabel)}</span>` : ''}
        `;
      } else {
        legendHtml = `
          ${myPos ? `<span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#be123c"></span><b style="color:#9f1239">Cột của bạn (${fmt(myPos.score, 2)})</b></span>` : ''}
          <span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#059669"></span>≥8.5 (A)</span>
          <span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#2563eb"></span>7–8.4 (B)</span>
          <span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#d97706"></span>5.5–6.9 (C)</span>
          <span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#ea580c"></span>4–5.4 (D)</span>
          <span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:#dc2626"></span>&lt;4 (F)</span>
          ${state.showSd ? `<span class="ppd-legend-item"><span class="ppd-legend-swatch" style="background:rgba(29,78,216,0.18);border:1px solid #93c5fd"></span>±1 ĐLC</span>` : ''}
        `;
      }

      const myStripHtml = myPos
        ? `
          <div class="ppd-my-strip">
            <div class="ppd-my-left">
              ${ICONS.award}
              <span>Điểm của bạn</span>
              <span class="ppd-my-score-pill">${fmt(myPos.score, 2)} · ${esc(myPos.letter)}</span>
            </div>
            <div class="ppd-my-metrics">
              <span>Hạng <b>#${myPos.rank}/${fmtInt(myPos.total)}</b> (Top ${fmt(myPos.topPct, 1)}%)</span>
              <span>·</span>
              <span>So TB: <span class="${myPos.diffAvg >= 0 ? 'pos' : 'neg'}">${fmtDelta(myPos.diffAvg)}</span> (${fmtDelta(myPos.zScore, 'σ')})</span>
              <span>·</span>
              <span>Cao hơn <b>${fmtInt(myPos.lowerCount)} SV</b> (${fmt(myPos.beatPct, 1)}%)</span>
              <span>·</span>
              <span>${myPos.isApproximateBin ? `Cùng mốc ~${fmt(myPos.matchedBinScore, 1)}` : 'Cùng mốc'}: <b>${fmtInt(myPos.equalCount)} SV</b></span>
            </div>
          </div>
        `
        : '';

      const attendHtml =
        primary.attendance && primary.attendance.hasData
          ? `
          <div class="ppd-attend">
            <span>Đủ ĐK thi: <strong>${fmtInt(primary.attendance.duDieuKien)}</strong></span>
            <span>·</span>
            <span>Dự thi: <strong>${fmtInt(primary.attendance.thamGiaThi)}</strong></span>
            <span>·</span>
            <span>Vắng thi: <strong>${fmtInt(primary.attendance.khongDuThi)}</strong></span>
          </div>
        `
          : '';

      const stackedSegments = primary.brackets
        .filter((b) => b.count > 0)
        .map(
          (b) =>
            `<div class="ppd-stacked-seg" style="width:${b.pct}%;background:${BAND_COLORS[b.key] || b.color}" title="${esc(b.label)} (${esc(b.range)}): ${fmtInt(b.count)} SV (${b.pct}%)">${
              b.pct >= 11 ? `${b.pct}%` : ''
            }</div>`
        )
        .join('');

      const bracketPills = primary.brackets
        .map(
          (b) => `
            <div class="ppd-bpill" style="border-left-color:${BAND_COLORS[b.key] || b.color}">
              <span class="ppd-bpill-left"><b>${esc(b.letter)}</b> ${esc(b.range)}</span>
              <span class="ppd-bpill-right">${fmtInt(b.count)} <span>(${b.pct}%)</span></span>
            </div>
          `
        )
        .join('');

      const cmpHtml = buildComparisonMatrix({
        activeTab,
        scope,
        lop,
        toan,
        tabDatasets,
        myScore: curMyScore
      });

      const leftControls = [];
      if (allowTabSwitch && hasOtherTab) {
        leftControls.push(`
          <div class="ppd-seg" role="tablist">
            <button class="ppd-seg-btn ${activeTab === 'diemThi' ? 'active' : ''}" role="tab" aria-selected="${activeTab === 'diemThi'}" data-tab="diemThi">Điểm thi</button>
            <button class="ppd-seg-btn ${activeTab === 'diemHocPhan' ? 'active' : ''}" role="tab" aria-selected="${activeTab === 'diemHocPhan'}" data-tab="diemHocPhan">Điểm tổng kết</button>
          </div>
        `);
      }
      if (allowScopeSwitch && hasBothScopes) {
        leftControls.push(`
          <div class="ppd-seg">
            <button class="ppd-seg-btn ${scope === 'lopTinChi' ? 'active' : ''}" data-scope="lopTinChi">Lớp (${fmtInt(lop.total)})</button>
            <button class="ppd-seg-btn ${scope === 'toanHocPhan' ? 'active' : ''}" data-scope="toanHocPhan">Toàn HP (${fmtInt(toan.total)})</button>
          </div>
        `);
      } else {
        leftControls.push(`
          <span class="ppd-badge-scope">
            ${ICONS.chart}
            <span>${esc(tabLabel)} · ${esc(scopeLabel)} (${fmtInt(primary.total)} SV)</span>
          </span>
        `);
      }

      shadow.innerHTML = `
        <style>${STYLES}</style>
        <div class="ppd-wrap">
          <div class="ppd-toolbar">
            <div class="ppd-toolbar-left">${leftControls.join('')}</div>
            <div class="ppd-controls">
              <div class="ppd-seg" role="group" aria-label="Chế độ biểu đồ">
                <button class="ppd-seg-btn ${state.chartMode === 'bar' ? 'active' : ''}" aria-pressed="${state.chartMode === 'bar'}" data-mode="bar">Cột</button>
                ${hasBothScopes ? `<button class="ppd-seg-btn ${state.chartMode === 'compare' ? 'active' : ''}" aria-pressed="${state.chartMode === 'compare'}" data-mode="compare">Lớp vs HP</button>` : ''}
                ${hasOtherTab ? `<button class="ppd-seg-btn ${state.chartMode === 'tabCompare' ? 'active' : ''}" aria-pressed="${state.chartMode === 'tabCompare'}" data-mode="tabCompare">Thi vs TK</button>` : ''}
                <button class="ppd-seg-btn ${state.chartMode === 'cdf' ? 'active' : ''}" aria-pressed="${state.chartMode === 'cdf'}" data-mode="cdf">Tích lũy</button>
              </div>
              ${
                state.chartMode !== 'cdf'
                  ? `<button class="ppd-chip-btn ${state.showSd ? 'active' : ''}" aria-pressed="${state.showSd}" data-action="toggle-sd" title="Vùng ±1 Độ lệch chuẩn">${ICONS.sigma}<span>±1 ĐLC</span></button>`
                  : ''
              }
              <button class="ppd-chip-btn" data-action="export-png" title="Tải ảnh biểu đồ PNG">${ICONS.download}<span>PNG</span></button>
              <button class="ppd-chip-btn" data-action="copy-stats" title="Sao chép tóm tắt chỉ số">${ICONS.copy}<span>Copy</span></button>
            </div>
          </div>

          <div class="ppd-chart-box">
            ${svgHtml}
            <div class="ppd-tooltip" id="ppd-tooltip"></div>
            <div class="ppd-legend-row">${legendHtml}</div>
          </div>

          ${myStripHtml}

          <div class="ppd-kpi-grid">
            <div class="ppd-kpi">
              <div class="ppd-kpi-label">Trung bình (Avg)</div>
              <div class="ppd-kpi-val">
                <span>${fmtFixed(primary.avg, 2)}</span>
                ${avgDiff !== null ? `<span class="ppd-delta ${avgDiff > 0 ? 'up' : avgDiff < 0 ? 'down' : 'flat'}">${fmtDelta(avgDiff)}</span>` : ''}
              </div>
              <div class="ppd-kpi-sub">${otherScopeBlock && otherScopeBlock.hasData ? `${scope === 'toanHocPhan' ? 'Lớp' : 'Toàn HP'}: ${fmtFixed(otherScopeBlock.avg, 2)}` : `Mức ${root.PPDStats.scoreToLetter(primary.avg)}`}</div>
            </div>

            <div class="ppd-kpi">
              <div class="ppd-kpi-label">Trung vị (Median)</div>
              <div class="ppd-kpi-val"><span>${fmtFixed(primary.median, 2)}</span></div>
              <div class="ppd-kpi-sub">Q1 ${fmt(primary.q1, 1)} · Q3 ${fmt(primary.q3, 1)}</div>
            </div>

            <div class="ppd-kpi">
              <div class="ppd-kpi-label">Độ lệch chuẩn</div>
              <div class="ppd-kpi-val"><span>${fmtFixed(primary.doLechChuan, 2)}</span></div>
              <div class="ppd-kpi-sub">IQR ${fmt(primary.iqr, 1)}</div>
            </div>

            <div class="ppd-kpi">
              <div class="ppd-kpi-label">Phổ biến (Mode)</div>
              <div class="ppd-kpi-val"><span>${fmt(primary.diemNhieuNhat, 1)}</span></div>
              <div class="ppd-kpi-sub">${fmtInt(primary.modeCount)} SV (${fmt((primary.modeCount / Math.max(1, primary.total)) * 100, 1)}%)</div>
            </div>

            <div class="ppd-kpi">
              <div class="ppd-kpi-label">Min – Max</div>
              <div class="ppd-kpi-val"><span>${fmt(primary.min, 1)}–${fmt(primary.max, 1)}</span></div>
              <div class="ppd-kpi-sub">Tổng ${fmtInt(primary.total)} SV</div>
            </div>

            <div class="ppd-kpi">
              <div class="ppd-kpi-label">Đạt / Giỏi (≥8.5)</div>
              <div class="ppd-kpi-val" style="color:${primary.passRate >= 85 ? 'var(--ppd-emerald)' : '#b45309'}"><span>${fmt(primary.passRate, 0)}%</span></div>
              <div class="ppd-kpi-sub">Giỏi ${primary.brackets[0].pct}% · Trượt ${fmtInt(primary.failCount)}</div>
            </div>
          </div>

          ${attendHtml}

          <div class="ppd-brackets-box">
            <div class="ppd-stacked-bar">${stackedSegments}</div>
            <div class="ppd-brackets-pills">${bracketPills}</div>
          </div>

          ${cmpHtml}
        </div>
      `;

      const chartBox = shadow.querySelector('.ppd-chart-box');
      const svgEl = shadow.querySelector('svg.ppd-svg');
      const tooltip = shadow.getElementById('ppd-tooltip');
      const hoverBand = shadow.getElementById('ppd-hover-band');
      const hitRects = shadow.querySelectorAll('.ppd-bar-hit');
      const barsByIdx = new Map();
      shadow.querySelectorAll('.ppd-bar').forEach((bar) => {
        barsByIdx.set(Number(bar.getAttribute('data-idx')), bar);
      });
      const overlayMap = overlayBlock && overlayBlock.bins ? new Map(overlayBlock.bins.map((b) => [b.diem, b])) : null;
      const overlayTitle = state.chartMode === 'tabCompare' ? otherTabLabel : otherScopeLabel;

      hitRects.forEach((rect) => {
        rect.addEventListener('mouseenter', function () {
          const idx = Number(this.getAttribute('data-idx'));
          const b = primary.bins[idx];
          if (!b) return;

          if (svgEl) svgEl.classList.add('is-hovering');
          barsByIdx.forEach((bar, bi) => bar.classList.toggle('is-active', bi === idx));

          if (hoverBand) {
            hoverBand.setAttribute('x', this.getAttribute('x'));
            hoverBand.setAttribute('fill-opacity', '0.045');
          }

          const ob = overlayMap ? overlayMap.get(b.diem) : null;
          const isMine = myPos && Math.abs(b.diem - myPos.matchedBinScore) < 0.001;
          const bandCol = isMine ? '#be123c' : BAND_COLORS[b.band] || '#2563eb';

          tooltip.innerHTML = `
            <div class="ppd-tt-head">
              <span>Điểm ${fmt(b.diem, 1)}${isMine ? ' · Bạn' : ''}</span>
              <span class="ppd-tt-letter" style="background:${bandCol};color:#fff">${esc(b.letter)}</span>
            </div>
            <div class="ppd-tt-row"><span>${esc(scopeLabel)}:</span><strong>${fmtInt(b.soLuong)} SV (${fmt(b.pct, 1)}%)</strong></div>
            <div class="ppd-tt-row"><span>Tích lũy ≤ ${fmt(b.diem, 1)}:</span><strong>${fmtInt(b.cumCount)}/${fmtInt(primary.total)} (${fmt(b.cumPct, 1)}%)</strong></div>
            <div class="ppd-tt-row"><span>Cao hơn mốc này:</span><strong>${fmtInt(b.higherCount)} SV</strong></div>
            ${
              ob
                ? `<div class="ppd-tt-divider"></div><div class="ppd-tt-row"><span>${esc(overlayTitle)}:</span><strong>${fmtInt(ob.soLuong)} SV (${fmt(ob.pct, 1)}%)</strong></div>`
                : ''
            }
          `;
          tooltip.classList.add('visible');
        });

        rect.addEventListener('mousemove', function (e) {
          if (!chartBox || !tooltip) return;
          const boxRect = chartBox.getBoundingClientRect();
          const ttRect = tooltip.getBoundingClientRect();
          let left = e.clientX - boxRect.left + 12;
          let top = e.clientY - boxRect.top - 10;
          if (left + ttRect.width > boxRect.width - 6) left = e.clientX - boxRect.left - ttRect.width - 12;
          if (left < 6) left = 6;
          if (top + ttRect.height > boxRect.height - 6) top = boxRect.height - ttRect.height - 6;
          if (top < 6) top = 6;
          tooltip.style.left = `${left}px`;
          tooltip.style.top = `${top}px`;
        });

        rect.addEventListener('mouseleave', function () {
          if (svgEl) svgEl.classList.remove('is-hovering');
          barsByIdx.forEach((bar) => bar.classList.remove('is-active'));
          if (hoverBand) hoverBand.setAttribute('fill-opacity', '0');
          if (tooltip) tooltip.classList.remove('visible');
        });
      });

      shadow.querySelectorAll('[data-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.chartMode = btn.getAttribute('data-mode');
          paint();
        });
      });
      shadow.querySelectorAll('[data-scope]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.localScope = btn.getAttribute('data-scope');
          paint();
        });
      });
      shadow.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.localTab = btn.getAttribute('data-tab');
          paint();
        });
      });

      const sdBtn = shadow.querySelector('[data-action="toggle-sd"]');
      if (sdBtn) {
        sdBtn.addEventListener('click', () => {
          state.showSd = !state.showSd;
          paint();
        });
      }

      const pngBtn = shadow.querySelector('[data-action="export-png"]');
      if (pngBtn) {
        pngBtn.addEventListener('click', () => {
          const svg = shadow.querySelector('svg.ppd-svg');
          const base = [meta.hocPhan, meta.lopTinChi, activeTab, scope].filter(Boolean).join('_') || 'pho-diem-ptit';
          downloadSvgAsPng(svg, `${base}.png`);
        });
      }

      const copyBtn = shadow.querySelector('[data-action="copy-stats"]');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          const text = buildCopySummary(primary, otherScopeBlock, scope, activeTab, meta, myPos);
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
              copyBtn.innerHTML = `${ICONS.check}<span>Đã chép</span>`;
              setTimeout(() => {
                copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`;
              }, 1400);
            });
          }
        });
      }
    }

    paint();
    return { repaint: paint };
  }

  root.PPDRenderer = {
    renderWidget,
    BAND_COLORS
  };
})(typeof window !== 'undefined' ? window : globalThis);
