/**
 * PTIT S-Link Phổ Điểm - Auto Crawler, QLDT Importer & GPA Target Planner
 * Data-Dense Dashboard design system with vector SVG icons, WCAG AA/AAA contrast,
 * keyboard focus rings, and reduced-motion support.
 */
(function () {
  'use strict';

  if (window.__PTIT_PHO_DIEM_CRAWLER_LOADED__) return;
  window.__PTIT_PHO_DIEM_CRAWLER_LOADED__ = true;

  const STORAGE_KEY = 'ppd_crawled_courses_v1';
  const HISTORY_KEY = 'ppd_history_v1';
  const PREFS_KEY = 'ppd_panel_prefs_v1';

  const ICONS = {
    chart: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    crawl: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    folder: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    target: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    trophy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    play: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
    stop: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>',
    download: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    copy: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    trash: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
    close: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    sparkle: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8L20 10.7l-5.2 3.3L16.5 20 12 16.4 7.5 20l1.7-6L4 10.7l6.1-1.9L12 3z"/></svg>',
    check: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    loader: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" class="spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>'
  };

  let panelOpen = false;
  let activePanelTab = 'crawl'; // 'crawl' | 'qldt' | 'gpa' | 'hb'
  let remainingCreditsInput = null;
  let hbSemesterFilter = 'ALL';
  let hbClassSize = 50;
  let hbMajorSize = null; // null -> auto-estimated from median toanHocPhan total
  let hbClassTopPct = 8;
  let historyCache = [];
  let isRunning = false;
  let stopRequested = false;
  let includeExamTab = true;
  let skipExisting = true;
  let statusText = 'Sẵn sàng thu thập phổ điểm các môn đã có điểm.';
  let qldtStatus = '';
  let qldtStatusIsError = false;
  let progressCur = 0;
  let progressTotal = 0;
  let crawledMap = new Map();
  let confirmClearTarget = null; // 'crawl' | 'qldt' | null
  let confirmClearTimer = null;

  let rootEl = null;
  let shadow = null;

  function savePrefs() {
    try {
      if (!chrome || !chrome.storage || !chrome.storage.local) return;
      chrome.storage.local.set({
        [PREFS_KEY]: {
          activePanelTab,
          remainingCreditsInput,
          hbSemesterFilter,
          hbClassSize,
          hbMajorSize,
          hbClassTopPct
        }
      });
    } catch (_) {}
  }

  function loadPrefs() {
    try {
      if (!chrome || !chrome.storage || !chrome.storage.local) return;
      chrome.storage.local.get([PREFS_KEY], (res) => {
        if (chrome.runtime && chrome.runtime.lastError) return;
        const p = res && res[PREFS_KEY];
        if (!p || typeof p !== 'object') return;
        if (['crawl', 'qldt', 'gpa', 'hb'].includes(p.activePanelTab)) activePanelTab = p.activePanelTab;
        if (p.remainingCreditsInput > 0) remainingCreditsInput = Number(p.remainingCreditsInput);
        if (typeof p.hbSemesterFilter === 'string' && p.hbSemesterFilter) hbSemesterFilter = p.hbSemesterFilter;
        if (p.hbClassSize >= 5 && p.hbClassSize <= 300) hbClassSize = Math.round(Number(p.hbClassSize));
        if (p.hbMajorSize >= 10 && p.hbMajorSize <= 5000) hbMajorSize = Math.round(Number(p.hbMajorSize));
        if (p.hbClassTopPct >= 1 && p.hbClassTopPct <= 50) hbClassTopPct = Number(p.hbClassTopPct);
        renderUI();
      });
    } catch (_) {}
  }

  function detectPageDark() {
    try {
      const targets = [document.body, document.documentElement];
      for (const el of targets) {
        if (!el) continue;
        const bg = window.getComputedStyle(el).backgroundColor;
        const m = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (m && (m[4] === undefined || Number(m[4]) > 0.35)) {
          const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
          return lum < 0.42;
        }
      }
    } catch (_) {}
    return false;
  }

  function armClearConfirm(target) {
    confirmClearTarget = target;
    if (confirmClearTimer) clearTimeout(confirmClearTimer);
    confirmClearTimer = setTimeout(() => {
      confirmClearTarget = null;
      renderUI();
    }, 3500);
    renderUI();
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function waitUntil(predicate, timeoutMs = 4000, intervalMs = 90) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (stopRequested) return null;
      const val = predicate();
      if (val) return val;
      await sleep(intervalMs);
    }
    return predicate() || null;
  }

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmt(v, d = 2) {
    if (v === null || v === undefined || !Number.isFinite(Number(v))) return '—';
    return Number(v).toFixed(d).replace(/(\.\d*?[1-9])0+$|\.0+$/, '$1');
  }

  function collectCourseCards() {
    const cards = [];
    const grids = document.querySelectorAll('.grid-container');
    for (const grid of grids) {
      let semesterLabel = '';
      let prev = grid.previousElementSibling;
      while (prev) {
        if (prev.classList.contains('ant-divider')) {
          const h5 = prev.querySelector('h5, .ant-typography');
          semesterLabel = (h5 ? h5.textContent : prev.textContent || '').trim();
          break;
        }
        prev = prev.previousElementSibling;
      }

      const baseCards = grid.querySelectorAll('.base-card');
      for (const bc of baseCards) {
        const antCard = bc.querySelector('.ant-card');
        const titleEl = bc.querySelector('.card-title');
        if (!antCard || !titleEl) continue;
        if (antCard.offsetParent === null) continue;

        const name = (titleEl.getAttribute('title') || titleEl.textContent || '').trim();
        const isNotStudied = titleEl.classList.contains('not-studied');
        const isRegistered = Boolean(bc.querySelector('.card-registered-text'));
        const gradeEl = bc.querySelector('.card-grade-text');
        const grade = gradeEl ? (gradeEl.textContent || '').trim() : '';
        const credits = (bc.querySelector('.card-credits-text')?.textContent || '').trim();

        if (isNotStudied || isRegistered || !grade) continue;
        if (grade === 'P' || grade === 'X') continue;

        cards.push({ element: antCard, semesterLabel, name, grade, credits });
      }
    }
    return cards;
  }

  function findButtonInModal(modalBody, textRe) {
    if (!modalBody) return null;
    const content = modalBody.closest('.ant-modal-content') || modalBody;
    const btns = content.querySelectorAll('button, a');
    for (const b of btns) {
      if (textRe.test((b.textContent || '').trim())) return b;
    }
    return content.querySelector('.ant-modal-close');
  }

  function closeModalElement(modalBody) {
    if (!modalBody) return;
    const content = modalBody.closest('.ant-modal-content') || modalBody;
    const closeBtn =
      findButtonInModal(modalBody, /^(Hủy|Đóng)$/i) ||
      content.querySelector('.ant-modal-close');
    if (closeBtn) closeBtn.click();
  }

  function summarizeTabBlock(payload, myScore) {
    if (!payload) return null;
    const lop = payload.lopTinChi && payload.lopTinChi.hasData ? payload.lopTinChi : null;
    const toan = payload.toanHocPhan && payload.toanHocPhan.hasData ? payload.toanHocPhan : null;
    if (!lop && !toan) return null;

    const myLop =
      myScore !== null && myScore !== undefined && lop && window.PPDStats
        ? window.PPDStats.computeMyPosition(lop, myScore)
        : null;
    const myToan =
      myScore !== null && myScore !== undefined && toan && window.PPDStats
        ? window.PPDStats.computeMyPosition(toan, myScore)
        : null;

    const pickStats = (b) =>
      b
        ? {
            total: b.total,
            avg: b.avg,
            median: b.median,
            doLechChuan: b.doLechChuan,
            min: b.min,
            max: b.max,
            diemNhieuNhat: b.diemNhieuNhat,
            modeCount: b.modeCount,
            q1: b.q1,
            q3: b.q3,
            passRate: b.passRate,
            failCount: b.failCount,
            brackets: b.bracketsMap,
            danhSachDiem: b.bins.map((x) => ({ diem: x.diem, soLuong: x.soLuong }))
          }
        : null;

    return {
      myScore: myScore ?? null,
      myRankLop: myLop ? `${myLop.rank}/${myLop.total}` : null,
      myRankToan: myToan ? `${myToan.rank}/${myToan.total}` : null,
      lopTinChi: pickStats(lop),
      toanHocPhan: pickStats(toan),
      rawPacket: payload.raw || null
    };
  }

  function persistCrawled() {
    try {
      if (!chrome || !chrome.storage || !chrome.storage.local) return;
      chrome.storage.local.set({ [STORAGE_KEY]: Array.from(crawledMap.values()) });
    } catch (_) {
      try {
        const slim = Array.from(crawledMap.values()).map((r) => ({
          ...r,
          diemHocPhan: r.diemHocPhan ? { ...r.diemHocPhan, rawPacket: null } : null,
          diemThi: r.diemThi ? { ...r.diemThi, rawPacket: null } : null
        }));
        chrome.storage.local.set({ [STORAGE_KEY]: slim });
      } catch (_) {}
    }
  }

  function loadCrawled() {
    try {
      if (!chrome || !chrome.storage || !chrome.storage.local) return;
      chrome.storage.local.get([STORAGE_KEY, HISTORY_KEY], (res) => {
        if (chrome.runtime && chrome.runtime.lastError) return;
        const arr = Array.isArray(res[STORAGE_KEY]) ? res[STORAGE_KEY] : [];
        crawledMap.clear();
        for (const item of arr) {
          if (item && (item.key || item.tenHocPhan || item.maHocPhan)) {
            const k = item.key || item.lopTinChi || item.tenHocPhan || item.maHocPhan;
            crawledMap.set(k, item);
          }
        }
        historyCache = Array.isArray(res[HISTORY_KEY]) ? res[HISTORY_KEY] : [];
        repairAllCrawled();
        renderUI();
      });
    } catch (_) {}
  }

  function foldNameSimple(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isValidCourseCode(str) {
    return /^[A-Z]{2,6}[0-9]{3,6}[A-Z0-9]*$/i.test(String(str || '').trim());
  }

  function isValidSemester(str) {
    const s = String(str || '').trim();
    if (!s) return false;
    if (/^(học phần|lớp tín chỉ|toàn học phần|điểm thi|điểm học phần|--)$/i.test(s)) return false;
    return /^20[1-3][0-9][1-3]$/.test(s) || /^Học kỳ\s*\d+$/i.test(s) || /^HK\s*\d+$/i.test(s);
  }

  function formatSemesterLabel(s) {
    const str = String(s || '').trim();
    if (!str) return '';
    if (/^20[1-3][0-9][1-3]$/.test(str)) return `HK ${str}`;
    return str;
  }

  function buildDomSemesterMap() {
    const map = new Map();
    const cards = collectCourseCards();
    for (const c of cards) {
      if (c.name && isValidSemester(c.semesterLabel)) {
        map.set(foldNameSimple(c.name), c.semesterLabel.trim());
      }
    }
    return map;
  }

  function extractRawMeta(tabBlock) {
    if (!tabBlock || !tabBlock.rawPacket || !window.PPDStats) return {};
    const ex = window.PPDStats.extractPayload(tabBlock.rawPacket);
    return (ex && ex.meta) || {};
  }

  function resolveCourseCode(maHP, lopTinChi, fallbackName) {
    const raw = String(maHP || '').trim();
    if (isValidCourseCode(raw)) return raw.toUpperCase();
    const ltc = String(lopTinChi || '').trim();
    if (ltc) {
      const prefix = ltc.split('-')[0].trim();
      if (isValidCourseCode(prefix)) return prefix.toUpperCase();
    }
    const nm = String(fallbackName || '').trim();
    if (nm && !/^(lớp tín chỉ|toàn học phần|học phần|học kỳ)$/i.test(nm)) return nm;
    return '';
  }

  function resolveSemester(rawHk, lopTinChi, qldtRec, rawMeta, domSem) {
    if (isValidSemester(rawHk)) return String(rawHk).trim();
    const ltc = String(lopTinChi || '').trim();
    if (ltc) {
      const parts = ltc.split('-');
      if (parts[1] && isValidSemester(parts[1])) return parts[1].trim();
    }
    if (qldtRec && isValidSemester(qldtRec.hocKyCode)) return String(qldtRec.hocKyCode).trim();
    if (rawMeta && isValidSemester(rawMeta.hocKy)) return String(rawMeta.hocKy).trim();
    if (isValidSemester(domSem)) return String(domSem).trim();
    return '';
  }

  /**
   * Auto-heal legacy crawled records whose hocKy was misparsed as "Học phần"
   * or maHocPhan was misparsed as "Lớp tín chỉ", recovering exact codes & semesters
   * from QLDT transcript, lopTinChi, rawPacket, or Tiến trình học tập DOM.
   */
  function repairAllCrawled() {
    if (crawledMap.size === 0) return false;
    const domSemMap = buildDomSemesterMap();
    const rebuilt = new Map();
    let changed = false;

    for (const [oldKey, orig] of crawledMap.entries()) {
      if (!orig) continue;
      const r = { ...orig };
      const rawMeta = extractRawMeta(r.diemHocPhan) || extractRawMeta(r.diemThi);
      const validExistingCode = isValidCourseCode(r.maHocPhan) ? r.maHocPhan.trim().toUpperCase() : '';
      const cleanName =
        r.tenHocPhan && !/^(lớp tín chỉ|toàn học phần|học phần|học kỳ)$/i.test(r.tenHocPhan)
          ? r.tenHocPhan.trim()
          : '';

      const q =
        window.PPDQldt &&
        window.PPDQldt.lookupCourse({
          maHocPhan: validExistingCode || (isValidCourseCode(rawMeta.hocPhan) ? rawMeta.hocPhan : ''),
          tenHocPhan: cleanName,
          hocKy: isValidSemester(r.hocKy) ? r.hocKy : '',
          lopTinChi: r.lopTinChi
        });

      const newCode =
        resolveCourseCode(validExistingCode || (q && q.maHocPhan) || rawMeta.hocPhan, r.lopTinChi || (q && q.lopTinChiGuess), cleanName) ||
        r.maHocPhan;
      const domSem = cleanName ? domSemMap.get(foldNameSimple(cleanName)) : '';
      const newHk = resolveSemester(r.hocKy, r.lopTinChi || (q && q.lopTinChiGuess), q, rawMeta, domSem);
      const newLtc = r.lopTinChi || (q && q.lopTinChiGuess) || rawMeta.lopTinChi || '';

      if (newCode && newCode !== r.maHocPhan) {
        r.maHocPhan = newCode;
        changed = true;
      }
      if (newHk !== (r.hocKy || '')) {
        r.hocKy = newHk;
        changed = true;
      }
      if (newLtc && newLtc !== (r.lopTinChi || '')) {
        r.lopTinChi = newLtc;
        changed = true;
      }
      if (q) {
        if (!cleanName && q.tenHocPhan) {
          r.tenHocPhan = q.tenHocPhan;
          changed = true;
        }
        if ((r.diemTongKetCuaBan === null || r.diemTongKetCuaBan === undefined) && q.diemTK10 !== null) {
          r.diemTongKetCuaBan = q.diemTK10;
          changed = true;
        }
        if ((r.diemThiCuaBan === null || r.diemThiCuaBan === undefined) && q.diemThi !== null) {
          r.diemThiCuaBan = q.diemThi;
          changed = true;
        }
        if (!r.diemChu && q.diemChu) {
          r.diemChu = q.diemChu;
          changed = true;
        }
        if (!r.soTinChi && q.soTinChi) {
          r.soTinChi = q.soTinChi;
          changed = true;
        }
      }

      const bogusKey = /^(lớp tín chỉ|toàn học phần|học phần|học kỳ)$/i.test(String(oldKey || '').trim());
      const nextKey = bogusKey
        ? r.lopTinChi || (isValidCourseCode(r.maHocPhan) ? r.maHocPhan : cleanName || oldKey)
        : oldKey;
      if (nextKey !== r.key) {
        r.key = nextKey;
        changed = true;
      }
      rebuilt.set(nextKey, r);
    }

    if (changed) {
      crawledMap.clear();
      for (const [k, v] of rebuilt.entries()) crawledMap.set(k, v);
      persistCrawled();
    }
    return changed;
  }

  function extractBinsFromTabBlock(tabBlock, scopeKey) {
    if (!tabBlock) return null;
    const direct = tabBlock[scopeKey]?.danhSachDiem;
    if (Array.isArray(direct) && direct.length) return direct;
    if (tabBlock.rawPacket && window.PPDStats) {
      const ex = window.PPDStats.extractPayload(tabBlock.rawPacket);
      if (ex && ex[scopeKey] && ex[scopeKey].hasData) return ex[scopeKey].bins;
    }
    return null;
  }

  /**
   * Build course distribution items for the Scholarship & Rank estimator
   * from crawled courses (preferred), live session store, or manually viewed S-Link history.
   * Recovers valid course codes, semesters, rawPacket bins, and letter-grade GPA fallbacks.
   */
  function collectDistributionItems() {
    const items = [];
    const seen = new Set();
    const domSemMap = buildDomSemesterMap();

    const parseCredits = (raw, maHP, tenHP) => {
      if (typeof raw === 'number' && raw > 0) return raw;
      const m = String(raw || '').match(/(\d+(?:\.\d+)?)/);
      if (m) return Number(m[1]);
      if (window.PPDQldt) {
        const q = window.PPDQldt.lookupCourse({ maHocPhan: maHP, tenHocPhan: tenHP });
        if (q && q.soTinChi) return q.soTinChi;
      }
      return 3;
    };

    // 1. From crawledMap
    for (const r of crawledMap.values()) {
      const tabBlock = r.diemHocPhan || r.diemThi;
      if (!tabBlock) continue;
      const lopBins = extractBinsFromTabBlock(tabBlock, 'lopTinChi');
      const toanBins = extractBinsFromTabBlock(tabBlock, 'toanHocPhan');
      if (!lopBins && !toanBins) continue;

      const rawMeta = extractRawMeta(tabBlock);
      const validMa = isValidCourseCode(r.maHocPhan) ? r.maHocPhan.trim().toUpperCase() : '';
      const cleanName =
        r.tenHocPhan && !/^(lớp tín chỉ|toàn học phần|học phần|học kỳ)$/i.test(r.tenHocPhan)
          ? r.tenHocPhan.trim()
          : '';

      const q =
        window.PPDQldt &&
        window.PPDQldt.lookupCourse({
          maHocPhan: validMa || (isValidCourseCode(rawMeta.hocPhan) ? rawMeta.hocPhan : ''),
          tenHocPhan: cleanName,
          hocKy: isValidSemester(r.hocKy) ? r.hocKy : '',
          lopTinChi: r.lopTinChi
        });

      const cleanCode = resolveCourseCode(
        validMa || (q && q.maHocPhan) || rawMeta.hocPhan,
        r.lopTinChi || (q && q.lopTinChiGuess),
        cleanName
      );
      if (!cleanCode) continue;

      const diemChu = r.diemChu || (q && q.diemChu) || '';
      let my10 = r.diemTongKetCuaBan ?? tabBlock.myScore ?? (q && (q.diemTK10 ?? q.diemThi)) ?? r.diemThiCuaBan ?? null;
      let my4 = q && q.diemTK4 !== null && q.diemTK4 !== undefined ? q.diemTK4 : null;
      let isApproxScore = false;

      if (my10 === null && diemChu && window.PPDStats) {
        const approx10 = window.PPDStats.letterToApproxScore10(diemChu);
        const exact4 = window.PPDStats.letterToGpa4(diemChu);
        if (approx10 !== null && exact4 !== null) {
          my10 = approx10;
          my4 = exact4;
          isApproxScore = true;
        }
      }
      if (my10 === null && my4 === null) continue;

      const domSem = cleanName ? domSemMap.get(foldNameSimple(cleanName)) : '';
      const hk = resolveSemester(r.hocKy, r.lopTinChi || (q && q.lopTinChiGuess), q, rawMeta, domSem);
      const identity = isValidCourseCode(cleanCode) ? cleanCode : foldNameSimple(cleanName || cleanCode);
      const key = `${hk || 'NOHK'}|${identity}`;
      if (seen.has(key)) continue;
      seen.add(key);

      items.push({
        maHocPhan: cleanCode,
        tenHocPhan: cleanName || (q && q.tenHocPhan) || cleanCode,
        hocKy: hk,
        diemChu,
        soTinChi: parseCredits(r.soTinChi, cleanCode, cleanName),
        myScore10: my10,
        myGpa4: my4,
        isApproxScore,
        lopBins,
        toanBins
      });
    }

    // 1b. Supplement from live courses opened in current session via bridge.getCourseStore()
    const bridge = window.__PPD_BRIDGE__;
    if (bridge && bridge.getCourseStore) {
      for (const [ck, rec] of bridge.getCourseStore().entries()) {
        if (!rec) continue;
        const entry = (rec.diemHocPhan && rec.diemHocPhan.payload) ? rec.diemHocPhan : rec.diemThi;
        if (!entry || !entry.payload) continue;
        const [rawHk = '', rawMaHP = '', ltc = ''] = String(ck).split('|');
        const cleanCode = resolveCourseCode(rawMaHP, ltc, '');
        if (!cleanCode) continue;

        const q = window.PPDQldt && window.PPDQldt.lookupCourse({ maHocPhan: cleanCode, hocKy: isValidSemester(rawHk) ? rawHk : '', lopTinChi: ltc });
        const hk = resolveSemester(rawHk, ltc, q, entry.payload.meta, '');
        const key = `${hk || 'NOHK'}|${cleanCode}`;
        if (seen.has(key)) continue;

        const lopBins = entry.payload.lopTinChi?.hasData ? entry.payload.lopTinChi.bins : null;
        const toanBins = entry.payload.toanHocPhan?.hasData ? entry.payload.toanHocPhan.bins : null;
        if (!lopBins && !toanBins) continue;

        let my10 = entry.myScore ?? null;
        if (my10 === null && q) my10 = q.diemTK10 ?? q.diemThi ?? null;
        if (my10 === null) continue;

        seen.add(key);
        items.push({
          maHocPhan: cleanCode,
          tenHocPhan: (q && q.tenHocPhan) || cleanCode,
          hocKy: hk,
          diemChu: (q && q.diemChu) || '',
          soTinChi: parseCredits(q && q.soTinChi, cleanCode, q && q.tenHocPhan),
          myScore10: my10,
          myGpa4: q && q.diemTK4 !== null && q.diemTK4 !== undefined ? q.diemTK4 : null,
          lopBins,
          toanBins
        });
      }
    }

    // 2. Supplement from manually opened S-Link history (if user hasn't run full crawl yet)
    if (window.PPDStats) {
      for (const h of historyCache) {
        if (!h || !h.raw || h.meta?.tab === 'diemThi') continue;
        const ex = window.PPDStats.extractPayload(h.raw);
        if (!ex) continue;
        const cleanCode = resolveCourseCode(h.meta?.hocPhan || ex.meta?.hocPhan, h.meta?.lopTinChi || ex.meta?.lopTinChi, '');
        if (!cleanCode) continue;

        const q =
          window.PPDQldt &&
          window.PPDQldt.lookupCourse({
            maHocPhan: cleanCode,
            hocKy: isValidSemester(h.meta?.hocKy) ? h.meta.hocKy : '',
            lopTinChi: h.meta?.lopTinChi
          });
        const hk = resolveSemester(h.meta?.hocKy, h.meta?.lopTinChi, q, ex.meta, '');
        const key = `${hk || 'NOHK'}|${cleanCode}`;
        if (seen.has(key)) continue;

        const lopBins = ex.lopTinChi?.hasData ? ex.lopTinChi.bins : null;
        const toanBins = ex.toanHocPhan?.hasData ? ex.toanHocPhan.bins : null;
        if (!lopBins && !toanBins) continue;

        let my10 = h.meta?.myScore ?? null;
        if (my10 === null && q) my10 = q.diemTK10 ?? q.diemThi ?? null;
        if (my10 === null) continue;

        seen.add(key);
        items.push({
          maHocPhan: cleanCode,
          tenHocPhan: (q && q.tenHocPhan) || cleanCode,
          hocKy: hk,
          diemChu: (q && q.diemChu) || '',
          soTinChi: parseCredits(q && q.soTinChi, cleanCode, q && q.tenHocPhan),
          myScore10: my10,
          myGpa4: q && q.diemTK4 !== null && q.diemTK4 !== undefined ? q.diemTK4 : null,
          lopBins,
          toanBins
        });
      }
    }

    return items;
  }

  function enrichCrawledWithQldt() {
    repairAllCrawled();
  }

  async function startCrawl() {
    const bridge = window.__PPD_BRIDGE__;
    if (!bridge || isRunning) return;

    const cards = collectCourseCards();
    if (cards.length === 0) {
      statusText = 'Không tìm thấy môn có điểm trên trang (hãy mở mục Tiến trình học tập).';
      renderUI();
      return;
    }

    isRunning = true;
    stopRequested = false;
    progressCur = 0;
    progressTotal = cards.length;
    renderUI();

    for (let i = 0; i < cards.length; i++) {
      if (stopRequested) break;

      const card = cards[i];
      progressCur = i + 1;

      if (skipExisting) {
        const existing = Array.from(crawledMap.values()).find(
          (r) => r.tenHocPhan === card.name && r.status === 'ok' && (!includeExamTab || r.diemThi)
        );
        if (existing) {
          statusText = `Bỏ qua (${i + 1}/${cards.length}): ${card.name} (đã có)`;
          renderUI();
          continue;
        }
      }

      statusText = `Đang mở (${i + 1}/${cards.length}): ${card.name}...`;
      renderUI();

      try {
        const strayDist = bridge.findDistributionModal();
        if (strayDist) {
          closeModalElement(strayDist);
          await sleep(250);
        }
        const strayRes = bridge.findResultModal();
        if (strayRes) {
          closeModalElement(strayRes);
          await sleep(250);
        }

        card.element.scrollIntoView({ behavior: 'instant', block: 'center' });
        await sleep(120);
        card.element.click();

        const resModal = await waitUntil(() => {
          const m = bridge.findResultModal();
          if (!m) return null;
          const spinning = m.querySelector('.ant-spin-spinning');
          if (!spinning && (m.textContent || '').includes('Mã học phần')) return m;
          return null;
        }, 4500);

        if (!resModal || stopRequested) {
          if (resModal) closeModalElement(resModal);
          continue;
        }

        await sleep(180);
        const parentInfo = bridge.readParentResultInfo();
        const maHocPhan = parentInfo.maHocPhan || card.name;
        const tenHocPhan = parentInfo.tenHocPhan || card.name;
        const qldtRec = window.PPDQldt && window.PPDQldt.lookupCourse({ maHocPhan, tenHocPhan });

        const allLinks = Array.from(resModal.querySelectorAll('a, button'));
        const phoLinks = allLinks.filter((el) =>
          (el.textContent || '').toLowerCase().includes('phổ điểm học phần')
        );
        const phoLink = phoLinks.length > 0 ? phoLinks[phoLinks.length - 1] : null;

        if (!phoLink) {
          const key = maHocPhan || tenHocPhan;
          crawledMap.set(key, {
            key,
            hocKy: qldtRec?.hocKyCode || card.semesterLabel,
            maHocPhan,
            tenHocPhan,
            lopTinChi: qldtRec?.lopTinChiGuess || '',
            soTinChi: parentInfo.soTinChi || qldtRec?.soTinChi || card.credits,
            diemChu: parentInfo.diemChu || qldtRec?.diemChu || card.grade,
            diemTongKetCuaBan: parentInfo.diemHocPhan ?? qldtRec?.diemTK10 ?? null,
            diemThiCuaBan: parentInfo.diemThi ?? qldtRec?.diemThi ?? null,
            diemHocPhan: null,
            diemThi: null,
            status: 'no_button',
            crawledAt: new Date().toISOString()
          });
          persistCrawled();
          closeModalElement(resModal);
          await waitUntil(() => !bridge.findResultModal(), 1500);
          await sleep(250);
          renderUI();
          continue;
        }

        statusText = `Đang thu phổ điểm (${i + 1}/${cards.length}): ${maHocPhan} — ${tenHocPhan}...`;
        renderUI();

        const seqBefore = bridge.getPacketSeq();
        phoLink.click();

        const distModal = await waitUntil(() => bridge.findDistributionModal(), 4000);
        if (!distModal || stopRequested) {
          if (distModal) closeModalElement(distModal);
          closeModalElement(resModal);
          await sleep(300);
          continue;
        }

        let idleSince = 0;
        await waitUntil(() => {
          if (bridge.getPacketSeq() > seqBefore) return true;
          const c = bridge.readModalContext(distModal);
          const rec = bridge.getCourseStore().get(c.courseKey);
          if (rec && rec[c.activeTab] && rec[c.activeTab].payload) return true;
          const spinning = distModal.querySelector('.ant-spin-spinning');
          if (!spinning) {
            if (!idleSince) idleSince = Date.now();
            if (Date.now() - idleSince > 1200) return true;
          } else {
            idleSince = 0;
          }
          return false;
        }, 4200);

        await sleep(220);

        const ctx1 = bridge.readModalContext(distModal);
        const storeRec = bridge.getCourseStore().get(ctx1.courseKey);

        let hpPayload = storeRec?.diemHocPhan?.payload || null;
        let hpMyScore = ctx1.myScore ?? storeRec?.diemHocPhan?.myScore ?? parentInfo.diemHocPhan ?? qldtRec?.diemTK10 ?? null;
        let thiPayload = storeRec?.diemThi?.payload || null;
        let thiMyScore = storeRec?.diemThi?.myScore ?? parentInfo.diemThi ?? qldtRec?.diemThi ?? null;

        if (ctx1.activeTab === 'diemThi' && !thiPayload && bridge.getPacketSeq() > seqBefore) {
          thiPayload = bridge.getLastPacket();
          thiMyScore = ctx1.myScore ?? parentInfo.diemThi ?? qldtRec?.diemThi ?? null;
        } else if (ctx1.activeTab === 'diemHocPhan' && !hpPayload && bridge.getPacketSeq() > seqBefore) {
          hpPayload = bridge.getLastPacket();
        }

        if (includeExamTab && !stopRequested) {
          const targetTabText = ctx1.activeTab === 'diemThi' ? 'điểm học phần' : 'điểm thi';
          const tabs = Array.from(distModal.querySelectorAll('.ant-tabs-tab, [role="tab"]'));
          const otherTabEl = tabs.find((t) => (t.textContent || '').toLowerCase().includes(targetTabText));

          if (otherTabEl) {
            const seqBeforeTab2 = bridge.getPacketSeq();
            otherTabEl.click();

            await waitUntil(() => {
              if (bridge.getPacketSeq() > seqBeforeTab2) return true;
              const c2 = bridge.readModalContext(distModal);
              const r2 = bridge.getCourseStore().get(c2.courseKey);
              return Boolean(r2 && r2[c2.activeTab] && r2[c2.activeTab].payload);
            }, 2600);

            await sleep(200);
            const ctx2 = bridge.readModalContext(distModal);
            const storeRec2 = bridge.getCourseStore().get(ctx2.courseKey);

            if (storeRec2?.diemThi?.payload) {
              thiPayload = storeRec2.diemThi.payload;
              thiMyScore = storeRec2.diemThi.myScore ?? ctx2.myScore ?? parentInfo.diemThi ?? qldtRec?.diemThi ?? null;
            } else if (ctx2.activeTab === 'diemThi' && bridge.getPacketSeq() > seqBeforeTab2) {
              thiPayload = bridge.getLastPacket();
              thiMyScore = ctx2.myScore ?? parentInfo.diemThi ?? qldtRec?.diemThi ?? null;
            }

            if (storeRec2?.diemHocPhan?.payload) {
              hpPayload = storeRec2.diemHocPhan.payload;
              hpMyScore = storeRec2.diemHocPhan.myScore ?? ctx2.myScore ?? parentInfo.diemHocPhan ?? qldtRec?.diemTK10 ?? null;
            } else if (ctx2.activeTab === 'diemHocPhan' && bridge.getPacketSeq() > seqBeforeTab2) {
              hpPayload = bridge.getLastPacket();
              hpMyScore = ctx2.myScore ?? parentInfo.diemHocPhan ?? qldtRec?.diemTK10 ?? null;
            }
          }
        }

        const hpSummary = summarizeTabBlock(hpPayload, hpMyScore);
        const thiSummary = summarizeTabBlock(thiPayload, thiMyScore);
        const finalCode =
          resolveCourseCode(ctx1.hocPhan, ctx1.lopTinChi, '') ||
          resolveCourseCode(maHocPhan, qldtRec?.lopTinChiGuess, tenHocPhan);
        const finalHk = resolveSemester(
          ctx1.hocKy,
          ctx1.lopTinChi || qldtRec?.lopTinChiGuess,
          qldtRec,
          hpPayload?.meta || thiPayload?.meta,
          card.semesterLabel
        );
        const key = ctx1.lopTinChi || (isValidCourseCode(finalCode) ? finalCode : tenHocPhan);

        crawledMap.set(key, {
          key,
          hocKy: finalHk,
          maHocPhan: finalCode || maHocPhan,
          tenHocPhan,
          lopTinChi: ctx1.lopTinChi || qldtRec?.lopTinChiGuess || '',
          soTinChi: parentInfo.soTinChi || qldtRec?.soTinChi || card.credits,
          diemChu: parentInfo.diemChu || qldtRec?.diemChu || card.grade,
          diemTongKetCuaBan: hpMyScore,
          diemThiCuaBan: thiMyScore,
          diemHocPhan: hpSummary,
          diemThi: thiSummary,
          status: hpSummary || thiSummary ? 'ok' : 'empty',
          crawledAt: new Date().toISOString()
        });
        persistCrawled();
        renderUI();

        closeModalElement(distModal);
        await waitUntil(() => !bridge.findDistributionModal(), 1500);
        await sleep(150);

        const resModalStill = bridge.findResultModal();
        if (resModalStill) {
          closeModalElement(resModalStill);
          await waitUntil(() => !bridge.findResultModal(), 1500);
        }

        await sleep(320);
      } catch (err) {
        statusText = `Lỗi ở môn ${card.name}: ${err.message || err}`;
        renderUI();
        await sleep(300);
      }
    }

    isRunning = false;
    const okCount = Array.from(crawledMap.values()).filter((r) => r.status === 'ok').length;
    statusText = stopRequested
      ? `Đã dừng crawl. Hiện có ${okCount} môn có dữ liệu phổ điểm.`
      : `Hoàn tất! Đã thu thập ${okCount}/${cards.length} môn có phổ điểm.`;
    stopRequested = false;
    renderUI();
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportJson() {
    const list = Array.from(crawledMap.values());
    if (!list.length) return;
    const payload = {
      source: 'slink.ptit.edu.vn',
      exportedAt: new Date().toISOString(),
      totalCourses: list.length,
      qldtImported: window.PPDQldt ? window.PPDQldt.getState().courses.length : 0,
      courses: list
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `ptit-pho-diem-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json;charset=utf-8'
    );
  }

  function detectSlinkRemainingCredits() {
    const el = document.querySelector('.progress-credits');
    if (!el) return null;
    const m = (el.textContent || '').match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
    if (!m) return null;
    const done = Number(m[1]);
    const total = Number(m[2]);
    if (Number.isFinite(done) && Number.isFinite(total) && total > done) {
      return Math.round((total - done) * 10) / 10;
    }
    return null;
  }

  function computeCrawlBenchmark() {
    const list = Array.from(crawledMap.values());
    let nClass = 0;
    let sumDiffClass = 0;
    let nSchool = 0;
    let sumDiffSchool = 0;
    for (const r of list) {
      const my = r.diemTongKetCuaBan;
      if (my === null || my === undefined) continue;
      const lopAvg = r.diemHocPhan?.lopTinChi?.avg;
      const toanAvg = r.diemHocPhan?.toanHocPhan?.avg;
      if (lopAvg !== null && lopAvg !== undefined) {
        sumDiffClass += my - lopAvg;
        nClass++;
      }
      if (toanAvg !== null && toanAvg !== undefined) {
        sumDiffSchool += my - toanAvg;
        nSchool++;
      }
    }
    return {
      nClass,
      avgDiffClass: nClass > 0 ? Math.round((sumDiffClass / nClass) * 100) / 100 : null,
      nSchool,
      avgDiffSchool: nSchool > 0 ? Math.round((sumDiffSchool / nSchool) * 100) / 100 : null
    };
  }

  function csvCell(v) {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function exportCsv() {
    const list = Array.from(crawledMap.values());
    if (!list.length) return;

    const headers = [
      'Học kỳ', 'Mã học phần', 'Tên học phần', 'Lớp tín chỉ', 'Tín chỉ', 'Điểm chữ',
      'Điểm tổng kết (Bạn)', 'Điểm thi (Bạn)', 'Hạng lớp (TK)', 'Hạng toàn HP (TK)',
      'SV lớp (TK)', 'TB lớp (TK)', 'Trung vị lớp (TK)', 'ĐLC lớp (TK)', 'Mode lớp (TK)',
      'Min lớp (TK)', 'Max lớp (TK)', 'Giỏi >=8.5 lớp (%)', 'Qua môn lớp (%)',
      'SV toàn HP (TK)', 'TB toàn HP (TK)', 'Trung vị toàn HP (TK)', 'ĐLC toàn HP (TK)',
      'TB lớp (Thi)', 'Trung vị lớp (Thi)', 'TB toàn HP (Thi)', 'Trung vị toàn HP (Thi)', 'Trạng thái'
    ];

    const rows = list.map((r) => {
      const hpL = r.diemHocPhan?.lopTinChi;
      const hpT = r.diemHocPhan?.toanHocPhan;
      const thL = r.diemThi?.lopTinChi;
      const thT = r.diemThi?.toanHocPhan;
      const gioiLopPct =
        hpL && hpL.total > 0 && hpL.brackets
          ? Math.round((hpL.brackets.tu8p5 / hpL.total) * 1000) / 10
          : '';

      return [
        r.hocKy, r.maHocPhan, r.tenHocPhan, r.lopTinChi, r.soTinChi, r.diemChu,
        r.diemTongKetCuaBan ?? '', r.diemThiCuaBan ?? '', r.diemHocPhan?.myRankLop || '',
        r.diemHocPhan?.myRankToan || '', hpL?.total ?? '', hpL?.avg ?? '', hpL?.median ?? '',
        hpL?.doLechChuan ?? '', hpL?.diemNhieuNhat ?? '', hpL?.min ?? '', hpL?.max ?? '',
        gioiLopPct, hpL?.passRate ?? '', hpT?.total ?? '', hpT?.avg ?? '', hpT?.median ?? '',
        hpT?.doLechChuan ?? '', thL?.avg ?? '', thL?.median ?? '', thT?.avg ?? '', thT?.median ?? '',
        r.status
      ].map(csvCell).join(',');
    });

    const csv = '\uFEFF' + [headers.map(csvCell).join(',')].concat(rows).join('\r\n');
    downloadFile(csv, `ptit-pho-diem-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8');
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
      --ppd-emerald: #047857;
      --ppd-blue: #1d4ed8;
      --ppd-font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      --ppd-font-mono: ui-monospace, "Cascadia Code", "Fira Code", Menlo, Consolas, monospace;
      --ppd-ease: 160ms cubic-bezier(0.16, 1, 0.3, 1);

      position: fixed;
      left: 16px;
      bottom: 16px;
      z-index: 2147483000;
      font-family: var(--ppd-font-sans);
      color: var(--ppd-text);
      -webkit-font-smoothing: antialiased;
    }
    :host(.ppd-dark) {
      --ppd-bg: #111827;
      --ppd-surface: #1e293b;
      --ppd-surface-hover: #273449;
      --ppd-border: #334155;
      --ppd-border-subtle: #1e293b;
      --ppd-text: #f1f5f9;
      --ppd-text-secondary: #cbd5e1;
      --ppd-text-muted: #94a3b8;
      --ppd-brand: #fb7185;
      --ppd-brand-hover: #f43f5e;
      --ppd-brand-soft: rgba(225, 29, 72, 0.16);
      --ppd-brand-border: rgba(251, 113, 133, 0.35);
      --ppd-emerald: #34d399;
      --ppd-blue: #60a5fa;
    }
    :host(.ppd-dark) .btn { border-color: #475569; }
    :host(.ppd-dark) .btn.primary { background: #e11d48; border-color: #e11d48; }
    :host(.ppd-dark) .btn.primary:hover:not(:disabled) { background: #be123c; border-color: #be123c; }
    :host(.ppd-dark) .status.ok { background: rgba(16, 185, 129, 0.14); border-color: rgba(52, 211, 153, 0.35); color: #6ee7b7; }
    :host(.ppd-dark) .status.err { background: rgba(239, 68, 68, 0.16); border-color: rgba(248, 113, 113, 0.35); color: #fca5a5; }
    :host(.ppd-dark) .hb-sel, :host(.ppd-dark) .hb-num, :host(.ppd-dark) .goal-inp, :host(.ppd-dark) .search-inp, :host(.ppd-dark) .paste-area {
      border-color: #475569;
      background: #0f172a;
      color: #f1f5f9;
    }
    :host(.ppd-dark) .hb-track { background: #334155; }
    :host(.ppd-dark) .hb-pill.ok { background: rgba(16, 185, 129, 0.16); color: #6ee7b7; border-color: rgba(52, 211, 153, 0.35); }
    :host(.ppd-dark) .hb-pill.close { background: rgba(245, 158, 11, 0.16); color: #fcd34d; border-color: rgba(251, 191, 36, 0.35); }
    :host(.ppd-dark) .hb-pill.out { background: rgba(239, 68, 68, 0.16); color: #fca5a5; border-color: rgba(248, 113, 113, 0.35); }
    :host(.ppd-dark) .hb-tag.up { background: rgba(16, 185, 129, 0.18); color: #6ee7b7; }
    :host(.ppd-dark) .hb-tag.down { background: rgba(239, 68, 68, 0.18); color: #fca5a5; }
    :host(.ppd-dark) .bench-strip { background: rgba(59, 130, 246, 0.14); border-color: rgba(96, 165, 250, 0.35); color: #bfdbfe; }
    :host(.ppd-dark) .drop-box { border-color: #475569; }
    :host(.ppd-dark) .drop-box.drag-over { border-color: #fb7185; background: rgba(225, 29, 72, 0.14); }
    *, *::before, *::after { box-sizing: border-box; }
    button:focus-visible, input:focus-visible, textarea:focus-visible {
      outline: 2px solid var(--ppd-brand);
      outline-offset: 2px;
    }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .spin { animation: spin 0.9s linear infinite; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
      }
    }

    .fab {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: var(--ppd-brand);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 999px;
      padding: 8px 14px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 8px 22px rgba(190, 18, 60, 0.32), 0 2px 6px rgba(15, 23, 42, 0.12);
      transition: background var(--ppd-ease), box-shadow var(--ppd-ease);
      font-family: inherit;
    }
    .fab:hover {
      background: var(--ppd-brand-hover);
      box-shadow: 0 10px 26px rgba(190, 18, 60, 0.4), 0 3px 8px rgba(15, 23, 42, 0.14);
    }
    .fab-badge {
      background: #ffffff;
      color: var(--ppd-brand);
      font-size: 11px;
      font-weight: 700;
      font-family: var(--ppd-font-mono);
      padding: 1px 6px;
      border-radius: 999px;
    }

    .panel {
      width: min(608px, calc(100vw - 32px));
      max-height: 86vh;
      background: var(--ppd-bg);
      border: 1px solid var(--ppd-border);
      border-top: 3px solid var(--ppd-brand);
      border-radius: 14px;
      box-shadow: 0 24px 54px rgba(15, 23, 42, 0.18), 0 4px 14px rgba(15, 23, 42, 0.06);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      margin-bottom: 10px;
    }
    .p-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 11px 16px;
      background: var(--ppd-surface);
      border-bottom: 1px solid var(--ppd-border);
      gap: 10px;
    }
    .p-tabs {
      display: inline-flex;
      background: var(--ppd-surface-hover);
      border: 1px solid var(--ppd-border);
      padding: 3px;
      border-radius: 9px;
      gap: 2px;
    }
    .p-tab {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: none;
      background: transparent;
      color: var(--ppd-text-secondary);
      font-size: 12px;
      font-weight: 600;
      padding: 5px 11px;
      border-radius: 6.5px;
      cursor: pointer;
      font-family: inherit;
      transition: background var(--ppd-ease), color var(--ppd-ease);
    }
    .p-tab:hover { color: var(--ppd-text); }
    .p-tab.active {
      background: var(--ppd-bg);
      color: var(--ppd-brand);
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
    }
    .p-tab-cnt {
      font-size: 10.5px;
      font-family: var(--ppd-font-mono);
      color: var(--ppd-text-muted);
    }
    .p-tab.active .p-tab-cnt { color: var(--ppd-brand); }
    .p-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border: 1px solid var(--ppd-border);
      background: var(--ppd-bg);
      color: var(--ppd-text-secondary);
      border-radius: 8px;
      cursor: pointer;
      transition: background var(--ppd-ease), color var(--ppd-ease);
    }
    .p-close:hover { background: var(--ppd-surface-hover); color: var(--ppd-text); }

    .p-body {
      padding: 16px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .opts {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 12px;
      color: var(--ppd-text-secondary);
    }
    .opts label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
    }
    .opts input[type="checkbox"] { accent-color: var(--ppd-brand); cursor: pointer; }

    .btn-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: 1px solid #cbd5e1;
      background: var(--ppd-bg);
      color: var(--ppd-text-secondary);
      font-size: 12px;
      font-weight: 600;
      padding: 5.5px 10px;
      border-radius: 7px;
      cursor: pointer;
      font-family: inherit;
      transition: background var(--ppd-ease), border-color var(--ppd-ease), color var(--ppd-ease);
    }
    .btn:hover:not(:disabled) {
      background: var(--ppd-surface);
      border-color: #94a3b8;
      color: var(--ppd-text);
    }
    .btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .btn.primary { background: var(--ppd-brand); border-color: var(--ppd-brand); color: #ffffff; }
    .btn.primary:hover:not(:disabled) { background: var(--ppd-brand-hover); border-color: var(--ppd-brand-hover); color: #ffffff; }
    .btn.danger { background: #0f172a; border-color: #0f172a; color: #ffffff; }
    .btn.danger:hover:not(:disabled) { background: #1e293b; color: #ffffff; }

    .status {
      font-size: 12px;
      color: var(--ppd-text-secondary);
      background: var(--ppd-surface);
      border: 1px solid var(--ppd-border);
      border-radius: 7px;
      padding: 7px 10px;
    }
    .status.ok { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
    .status.err { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
    .prog-track {
      height: 6px;
      background: var(--ppd-border);
      border-radius: 999px;
      overflow: hidden;
      margin-top: 6px;
    }
    .prog-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--ppd-brand), #e11d48);
      transition: width 200ms ease;
    }

    .drop-box {
      border: 1.5px dashed #cbd5e1;
      border-radius: 10px;
      padding: 12px 14px;
      background: var(--ppd-surface);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      transition: border-color var(--ppd-ease), background var(--ppd-ease);
    }
    .drop-box.drag-over {
      border-color: var(--ppd-brand);
      background: var(--ppd-brand-soft);
    }
    .btn.warn {
      background: #dc2626;
      border-color: #dc2626;
      color: #ffffff;
    }
    .btn.warn:hover:not(:disabled) {
      background: #b91c1c;
      border-color: #b91c1c;
      color: #ffffff;
    }
    .search-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .search-inp {
      flex: 1;
      border: 1px solid #cbd5e1;
      border-radius: 7px;
      padding: 5.5px 10px;
      font-size: 12px;
      color: var(--ppd-text);
      background: var(--ppd-bg);
      font-family: inherit;
    }
    .hb-reset-link {
      border: none;
      background: transparent;
      color: var(--ppd-blue);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      padding: 2px 4px;
      font-family: inherit;
    }
    .hb-reset-link:hover { text-decoration: underline; }
    .status-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .drop-box-txt { font-size: 11.5px; color: var(--ppd-text-secondary); line-height: 1.45; }
    .drop-box-txt b { color: var(--ppd-text); }
    .paste-area {
      width: 100%;
      min-height: 64px;
      border: 1px solid #cbd5e1;
      border-radius: 7px;
      padding: 7px 9px;
      font-size: 11.5px;
      font-family: var(--ppd-font-mono);
      resize: vertical;
    }
    .gpa-strip {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 7px;
    }
    .gpa-tile {
      background: var(--ppd-surface);
      border: 1px solid var(--ppd-border);
      border-radius: 7px;
      padding: 6px 9px;
    }
    .gpa-tile .lbl { font-size: 10.5px; color: var(--ppd-text-muted); }
    .gpa-tile .val {
      font-size: 15px;
      font-weight: 700;
      color: var(--ppd-text);
      font-family: var(--ppd-font-mono);
      font-variant-numeric: tabular-nums;
      margin-top: 1px;
    }

    .tbl-wrap {
      border: 1px solid var(--ppd-border);
      border-radius: 10px;
      max-height: 230px;
      overflow: auto;
    }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th {
      position: sticky;
      top: 0;
      background: var(--ppd-surface);
      color: var(--ppd-text-muted);
      font-weight: 600;
      font-size: 11px;
      text-align: left;
      padding: 8px 10px;
      border-bottom: 1px solid var(--ppd-border);
      white-space: nowrap;
      z-index: 1;
    }
    td {
      padding: 7.5px 10px;
      border-bottom: 1px solid var(--ppd-border-subtle);
      color: var(--ppd-text);
      vertical-align: middle;
    }
    tbody tr:hover td { background: var(--ppd-surface); }
    tr:last-child td { border-bottom: none; }
    td.num, th.num {
      text-align: right;
      font-variant-numeric: tabular-nums;
      font-family: var(--ppd-font-mono);
      font-size: 11.5px;
      white-space: nowrap;
    }
    .tag-skip { color: #94a3b8; }
    .name-cell { max-width: 165px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    /* GPA Target Planner */
    .goal-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      background: var(--ppd-surface);
      border: 1px solid var(--ppd-border);
      border-radius: 8px;
      padding: 8px 11px;
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }
    .goal-inp-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
      color: var(--ppd-text-secondary);
    }
    .goal-inp {
      width: 66px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 3.5px 6px;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--ppd-text);
      text-align: center;
      font-family: var(--ppd-font-mono);
      background: var(--ppd-bg);
    }
    .goal-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }
    .goal-card {
      border: 1px solid var(--ppd-border);
      border-top: 3px solid #cbd5e1;
      border-radius: 8px;
      padding: 8px 10px;
      background: var(--ppd-bg);
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .goal-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      font-weight: 700;
      color: var(--ppd-text-secondary);
    }
    .goal-req {
      font-size: 17px;
      font-weight: 800;
      font-family: var(--ppd-font-mono);
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.025em;
    }
    .goal-sub { font-size: 10.5px; color: var(--ppd-text-muted); }
    .goal-egg {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 7px 10px;
      border-radius: 8px;
      background: var(--ppd-brand-soft);
      border: 1px solid var(--ppd-brand-border);
      color: var(--ppd-brand);
      font-size: 12px;
      font-weight: 600;
      line-height: 1.4;
    }
    .dist-bar {
      display: flex;
      height: 10px;
      border-radius: 999px;
      overflow: hidden;
      background: var(--ppd-surface-hover);
      gap: 1px;
    }
    .dist-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 6px;
      font-size: 11px;
      color: var(--ppd-text-secondary);
      font-variant-numeric: tabular-nums;
    }
    .dist-pill {
      background: var(--ppd-surface);
      border: 1px solid var(--ppd-border);
      border-radius: 999px;
      padding: 1px 8px;
      font-family: var(--ppd-font-mono);
    }
    .bench-strip {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 7px;
      padding: 7px 10px;
      font-size: 11.5px;
      color: #1e3a8a;
      font-variant-numeric: tabular-nums;
    }
    .sec-lbl {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--ppd-text);
      margin-bottom: 5px;
    }
    .panel-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 16px;
      font-size: 11px;
      color: var(--ppd-text-muted);
      border-top: 1px solid var(--ppd-border-subtle);
      background: var(--ppd-surface);
    }
    .foot-sign {
      color: var(--ppd-text-secondary);
      font-weight: 600;
    }

    /* Scholarship & Peer Rank Estimator — Spacious Dashboard Layout */
    .hb-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: var(--ppd-surface);
      border: 1px solid var(--ppd-border);
      border-radius: 10px;
      padding: 9px 12px;
    }
    .hb-sel {
      border: 1px solid #cbd5e1;
      border-radius: 7px;
      padding: 5px 10px;
      font-size: 12px;
      font-weight: 600;
      color: var(--ppd-text);
      background: var(--ppd-bg);
      font-family: inherit;
      cursor: pointer;
    }
    .hb-inps {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .hb-field {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--ppd-text-muted);
      font-size: 11.5px;
      font-weight: 600;
    }
    .hb-num {
      width: 56px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 4px 6px;
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      text-align: center;
      color: var(--ppd-text);
      background: var(--ppd-bg);
      font-family: inherit;
    }
    .hb-cards {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    .hb-card {
      border: 1px solid var(--ppd-border);
      border-top: 3px solid var(--ppd-brand);
      border-radius: 11px;
      padding: 13px 15px;
      background: var(--ppd-bg);
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .hb-card.major { border-top-color: var(--ppd-blue); }
    .hb-card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--ppd-text-secondary);
    }
    .hb-top-chip {
      font-size: 11px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      padding: 2px 7px;
      border-radius: 999px;
      background: var(--ppd-surface-hover);
      color: var(--ppd-text);
    }
    .hb-hero {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }
    .hb-big {
      display: inline-flex;
      align-items: baseline;
      gap: 6px;
      font-size: 22px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: var(--ppd-text);
      letter-spacing: -0.03em;
      line-height: 1.1;
    }
    .hb-big-unit {
      font-size: 12px;
      font-weight: 500;
      color: var(--ppd-text-muted);
      letter-spacing: 0;
    }
    .hb-rank-chip {
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--ppd-text-secondary);
    }
    .hb-rank-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: var(--ppd-text-secondary);
      font-variant-numeric: tabular-nums;
    }
    .hb-cutoffs {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      color: var(--ppd-text-muted);
      font-variant-numeric: tabular-nums;
      border-top: 1px solid var(--ppd-border-subtle);
      padding-top: 7px;
      margin-top: 1px;
    }
    .hb-pill {
      display: inline-flex;
      align-items: center;
      font-size: 11px;
      font-weight: 600;
      padding: 3.5px 9px;
      border-radius: 999px;
      align-self: flex-start;
    }
    .hb-pill.ok { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    .hb-pill.close { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
    .hb-pill.out { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
    .hb-gauge {
      background: var(--ppd-surface);
      border: 1px solid var(--ppd-border);
      border-radius: 10px;
      padding: 12px 15px;
    }
    .hb-track {
      position: relative;
      height: 8px;
      border-radius: 999px;
      background: #e2e8f0;
      margin: 10px 0 8px;
    }
    .hb-zone {
      position: absolute;
      top: 0;
      bottom: 0;
      right: 0;
      border-radius: 0 999px 999px 0;
      background: linear-gradient(90deg, rgba(16, 185, 129, 0.35), rgba(5, 150, 105, 0.72));
    }
    .hb-pin-avg {
      position: absolute;
      top: -3px;
      width: 2px;
      height: 14px;
      border-radius: 1px;
      background: #2563eb;
      transform: translateX(-50%);
    }
    .hb-pin-me {
      position: absolute;
      top: -4px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--ppd-brand);
      border: 2.5px solid #ffffff;
      box-shadow: 0 0 0 1.5px var(--ppd-brand), 0 2px 6px rgba(190, 18, 60, 0.25);
      transform: translateX(-50%);
    }
    .hb-scale-lbls {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      font-variant-numeric: tabular-nums;
      color: var(--ppd-text-muted);
    }
    .hb-hints {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .hb-hint {
      font-size: 11px;
      color: var(--ppd-text-secondary);
      background: var(--ppd-surface);
      border: 1px solid var(--ppd-border);
      border-radius: 7px;
      padding: 5px 10px;
      line-height: 1.4;
    }
    .hb-course-sub {
      display: block;
      font-size: 10.5px;
      color: var(--ppd-text-muted);
      max-width: 132px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-top: 1px;
    }
    .hb-tag {
      display: inline-block;
      font-size: 10.5px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 999px;
      font-family: var(--ppd-font-sans);
    }
    .hb-tag.up { background: #ecfdf5; color: #047857; }
    .hb-tag.down { background: #fef2f2; color: #b91c1c; }
    .hb-tag.mid { background: var(--ppd-surface-hover); color: var(--ppd-text-muted); }
    .hb-note {
      font-size: 11px;
      color: var(--ppd-text-muted);
      line-height: 1.45;
    }
  `;

  function ensureCrawlerRoot() {
    if (rootEl && rootEl.isConnected) return;
    rootEl = document.createElement('div');
    rootEl.id = 'ppd-crawler-root';
    shadow = rootEl.attachShadow({ mode: 'open' });
    document.body.appendChild(rootEl);
  }

  function renderUI() {
    const cardsOnPage = collectCourseCards();
    const qldtState = window.PPDQldt ? window.PPDQldt.getState() : { courses: [] };
    const qldtCount = (qldtState.courses || []).length;

    const isTienTrinh = /tien-trinh-hoc-tap|ket-qua-hoc-tap|diem/i.test(location.pathname) || cardsOnPage.length > 0;
    if (!isTienTrinh && !panelOpen && !isRunning) {
      if (rootEl && rootEl.isConnected) rootEl.style.display = 'none';
      return;
    }

    ensureCrawlerRoot();
    rootEl.style.display = 'block';
    rootEl.classList.toggle('ppd-dark', detectPageDark());

    const list = Array.from(crawledMap.values());
    const okCount = list.filter((r) => r.status === 'ok').length;
    const pct = progressTotal > 0 ? Math.round((progressCur / progressTotal) * 100) : 0;
    const gpaInfo = window.PPDQldt ? window.PPDQldt.computeGpaSummary(qldtState.courses) : null;

    let bodyHtml = '';
    if (activePanelTab === 'crawl') {
      bodyHtml = `
        <div class="opts">
          <label><input type="checkbox" id="chk-exam" ${includeExamTab ? 'checked' : ''} ${isRunning ? 'disabled' : ''}/> Thu thêm tab Điểm thi</label>
          <label><input type="checkbox" id="chk-skip" ${skipExisting ? 'checked' : ''} ${isRunning ? 'disabled' : ''}/> Bỏ qua môn đã thu</label>
        </div>
        <div class="btn-row">
          ${
            isRunning
              ? `<button type="button" class="btn danger" id="btn-stop">${ICONS.stop}<span>Dừng Crawl</span></button>`
              : `<button type="button" class="btn primary" id="btn-start">${ICONS.play}<span>Crawl (${cardsOnPage.length} môn)</span></button>`
          }
          <button type="button" class="btn" id="btn-json" ${list.length === 0 ? 'disabled' : ''}>${ICONS.download}<span>JSON (${list.length})</span></button>
          <button type="button" class="btn" id="btn-csv" ${list.length === 0 ? 'disabled' : ''}>${ICONS.download}<span>CSV</span></button>
          <button type="button" class="btn" id="btn-copy" ${list.length === 0 ? 'disabled' : ''}>${ICONS.copy}<span>Copy</span></button>
          <button type="button" class="btn ${confirmClearTarget === 'crawl' ? 'warn' : ''}" id="btn-clear" ${list.length === 0 || isRunning ? 'disabled' : ''}>${ICONS.trash}<span>${confirmClearTarget === 'crawl' ? 'Xác nhận xóa?' : 'Xóa'}</span></button>
        </div>
        <div class="status">
          <div class="status-row">
            <span>${esc(statusText)}</span>
            ${
              !isRunning && okCount > 0
                ? `<button type="button" class="hb-reset-link" id="btn-crawl-goto-hb">Xem Học bổng →</button>`
                : ''
            }
          </div>
          ${
            isRunning || progressTotal > 0
              ? `<div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>`
              : ''
          }
        </div>
        ${
          list.length > 8
            ? `<div class="search-row"><input type="search" id="crawl-search" class="search-inp" placeholder="Tìm nhanh mã môn hoặc tên học phần (${list.length} môn)..." /></div>`
            : ''
        }
        ${
          list.length > 0
            ? `
          <div class="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã HP</th>
                  <th>Tên môn</th>
                  <th class="num">Bạn</th>
                  <th class="num">TB Lớp</th>
                  <th class="num">TB HP</th>
                  <th class="num">Thi TB</th>
                </tr>
              </thead>
              <tbody id="crawl-tbody">
                ${list
                  .map((r) => {
                    const hpL = r.diemHocPhan?.lopTinChi;
                    const hpT = r.diemHocPhan?.toanHocPhan;
                    const thL = r.diemThi?.lopTinChi;
                    const searchKey = foldNameSimple(`${r.maHocPhan} ${r.tenHocPhan} ${r.hocKy}`);
                    return `
                    <tr data-search="${esc(searchKey)}">
                      <td><b>${esc(r.maHocPhan)}</b></td>
                      <td class="name-cell" title="${esc(r.tenHocPhan)}">${esc(r.tenHocPhan)}</td>
                      <td class="num" style="color:var(--ppd-brand);font-weight:700">${fmt(r.diemTongKetCuaBan, 1)}</td>
                      <td class="num">${hpL ? fmt(hpL.avg, 2) : '<span class="tag-skip">—</span>'}</td>
                      <td class="num">${hpT ? fmt(hpT.avg, 2) : '<span class="tag-skip">—</span>'}</td>
                      <td class="num">${thL ? fmt(thL.avg, 2) : '<span class="tag-skip">—</span>'}</td>
                    </tr>
                  `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        `
            : ''
        }
      `;
    } else if (activePanelTab === 'qldt') {
      const gradedCourses = (qldtState.courses || []).filter(
        (c) => c.diemTK10 !== null || c.diemThi !== null
      );
      bodyHtml = `
        <div class="drop-box" id="qldt-drop-box">
          <div class="drop-box-txt">
            <b>Kéo thả hoặc chọn file bảng điểm QLDT</b><br/>
            Hỗ trợ <b>.xlsx</b>, <b>.xls</b>, <b>.csv</b> từ <b>qldt.ptit.edu.vn</b> — tự đồng bộ vào đồ thị S-Link.
          </div>
          <div class="btn-row">
            <input type="file" id="qldt-file" accept=".xlsx,.xls,.csv,.tsv,.txt" style="display:none" />
            <button type="button" class="btn primary" id="btn-pick-qldt">${ICONS.upload}<span>Chọn file</span></button>
            ${qldtCount > 0 ? `<button type="button" class="btn ${confirmClearTarget === 'qldt' ? 'warn' : ''}" id="btn-clear-qldt">${ICONS.trash}<span>${confirmClearTarget === 'qldt' ? 'Xác nhận xóa?' : `Xóa (${qldtCount})`}</span></button>` : ''}
          </div>
        </div>

        <details>
          <summary style="font-size:11.5px;color:var(--ppd-text-secondary);cursor:pointer;font-weight:600">Hoặc dán trực tiếp bảng điểm copy từ QLDT / Excel</summary>
          <div style="margin-top:6px;display:flex;flex-direction:column;gap:6px">
            <textarea class="paste-area" id="qldt-paste" placeholder="Copy bảng điểm từ qldt.ptit.edu.vn hoặc Excel rồi dán vào đây..."></textarea>
            <div><button type="button" class="btn" id="btn-parse-paste">${ICONS.check}<span>Nhập từ văn bản</span></button></div>
          </div>
        </details>

        ${qldtStatus ? `<div class="status ${qldtStatusIsError ? 'err' : 'ok'}">${esc(qldtStatus)}</div>` : ''}

        ${
          gpaInfo && qldtCount > 0
            ? `
          <div class="gpa-strip">
            <div class="gpa-tile"><div class="lbl">Môn có điểm</div><div class="val">${gpaInfo.gradedCount}/${gpaInfo.totalRows}</div></div>
            <div class="gpa-tile"><div class="lbl">GPA hệ 4</div><div class="val" style="color:var(--ppd-brand)">${fmt(gpaInfo.gpa4, 2)}</div></div>
            <div class="gpa-tile"><div class="lbl">GPA hệ 10</div><div class="val">${fmt(gpaInfo.gpa10, 2)}</div></div>
            <div class="gpa-tile"><div class="lbl">Tín chỉ GPA</div><div class="val">${gpaInfo.gpaCredits}</div></div>
          </div>
          ${
            gradedCourses.length > 8
              ? `<div class="search-row"><input type="search" id="qldt-search" class="search-inp" placeholder="Tìm nhanh mã môn, tên môn hoặc học kỳ (${gradedCourses.length} môn)..." /></div>`
              : ''
          }
          <div class="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã MH</th>
                  <th>Tên môn học</th>
                  <th class="num">HK</th>
                  <th class="num">Thi</th>
                  <th class="num">TK (10)</th>
                  <th class="num">Chữ</th>
                </tr>
              </thead>
              <tbody id="qldt-tbody">
                ${gradedCourses
                  .map(
                    (c) => `
                  <tr data-search="${esc(foldNameSimple(`${c.maHocPhan} ${c.tenHocPhan} ${c.hocKyCode}`))}">
                    <td><b>${esc(c.maHocPhan)}</b></td>
                    <td class="name-cell" title="${esc(c.tenHocPhan)}">${esc(c.tenHocPhan)}</td>
                    <td class="num">${esc(c.hocKyCode || '—')}</td>
                    <td class="num">${fmt(c.diemThi, 1)}</td>
                    <td class="num" style="color:var(--ppd-brand);font-weight:700">${fmt(c.diemTK10, 1)}</td>
                    <td class="num"><b>${esc(c.diemChu || '—')}</b></td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `
            : ''
        }
      `;
    } else if (activePanelTab === 'gpa') {
      if (!window.PPDQldt || qldtCount === 0) {
        bodyHtml = `
          <div class="status">
            Chưa có dữ liệu bảng điểm QLDT. Hãy chuyển sang tab <b>QLDT</b> để nạp file Excel từ <b>qldt.ptit.edu.vn</b> trước nhé.
          </div>
          <div><button type="button" class="btn primary" id="btn-goto-qldt">${ICONS.upload}<span>Đi tới Import QLDT</span></button></div>
        `;
      } else {
        const autoRem =
          remainingCreditsInput !== null ? remainingCreditsInput : detectSlinkRemainingCredits();
        const analysis = window.PPDQldt.analyzeGpaTargets(qldtState.courses, autoRem);
        const bench = computeCrawlBenchmark();

        const letterColors = {
          'A+': '#ca8a04', A: '#10b981', 'B+': '#2563eb', B: '#06b6d4',
          'C+': '#8b5cf6', C: '#f97316', 'D+': '#c2410c', D: '#ef4444', F: '#991b1b'
        };
        const totalGraded = Math.max(1, analysis.gradedCourseCount);
        const distSegs = analysis.letterOrder
          .filter((l) => analysis.letterCounts[l] > 0)
          .map(
            (l) =>
              `<div style="width:${(analysis.letterCounts[l] / totalGraded) * 100}%;background:${letterColors[l]}" title="${l}: ${analysis.letterCounts[l]} môn"></div>`
          )
          .join('');
        const distPills = analysis.letterOrder
          .filter((l) => analysis.letterCounts[l] > 0)
          .map((l) => `<span class="dist-pill"><b style="color:${letterColors[l]}">${l}</b> ${analysis.letterCounts[l]}</span>`)
          .join('');

        const xuatSacTarget = analysis.targets.find((t) => t.key === 'xuatSac');
        const eggBanner =
          xuatSacTarget && xuatSacTarget.easterEgg
            ? `<div class="goal-egg">${ICONS.sparkle}<span>${esc(xuatSacTarget.easterEgg)}</span></div>`
            : '';

        const benchHtml =
          bench.nClass > 0 || bench.nSchool > 0
            ? `<div class="bench-strip">
                <b>So với mặt bằng S-Link (${Math.max(bench.nClass, bench.nSchool)} môn đã crawl):</b>
                ${bench.avgDiffClass !== null ? `Lớp <b>${bench.avgDiffClass >= 0 ? '+' : ''}${bench.avgDiffClass}đ</b>` : ''}
                ${bench.avgDiffSchool !== null ? ` · Toàn trường <b>${bench.avgDiffSchool >= 0 ? '+' : ''}${bench.avgDiffSchool}đ</b>` : ''}
              </div>`
            : '';

        bodyHtml = `
          <div class="goal-bar">
            <div>
              Hiện tại: <b style="color:var(--ppd-brand);font-family:var(--ppd-font-mono)">${fmt(analysis.currentGpa4, 2)}</b>/4.0 (${fmt(analysis.currentGpa10, 2)}/10 · <b>${analysis.completedCredits}</b> TC)
            </div>
            <div class="goal-inp-wrap">
              <label for="inp-rem-tc">TC còn lại:</label>
              <input type="number" id="inp-rem-tc" class="goal-inp" min="1" max="150" step="1" value="${analysis.remainingCredits}" />
            </div>
          </div>

          <div class="goal-grid">
            ${analysis.targets
              .map((t) => {
                let reqDisplay = `${fmt(t.requiredGpa, 2)}/4`;
                let subDisplay = `Cần TB ${t.suggestedLetter}`;
                let valColor = t.color;
                if (t.status === 'achieved') {
                  reqDisplay = 'Đã chắc';
                  subDisplay = `Cần ≤ 0 (${fmt(t.requiredGpa, 2)})`;
                  valColor = '#047857';
                } else if (t.status === 'impossible') {
                  reqDisplay = `${fmt(t.requiredGpa, 2)}/4`;
                  subDisplay = 'Vượt 4.0 · Cần cải thiện';
                  valColor = '#dc2626';
                } else if (t.status === 'easy') {
                  subDisplay = `Rất nhẹ (${t.suggestedLetter})`;
                }
                return `
                  <div class="goal-card" style="border-top-color:${t.color}">
                    <div class="goal-card-top">
                      <span>${esc(t.label)}</span>
                      <span style="color:var(--ppd-text-muted);font-family:var(--ppd-font-mono)">≥ ${fmt(t.target, 1)}</span>
                    </div>
                    <div class="goal-req" style="color:${valColor}">${esc(reqDisplay)}</div>
                    <div class="goal-sub">${esc(subDisplay)}</div>
                  </div>
                `;
              })
              .join('')}
          </div>

          ${eggBanner}
          ${benchHtml}

          <div>
            <div class="sec-lbl">
              Phân bố điểm chữ cá nhân (${analysis.gradedCourseCount} môn tính GPA${analysis.excludedNonGpaCount > 0 ? ` · đã loại ${analysis.excludedNonGpaCount} môn không tính GPA` : ''})
            </div>
            <div class="dist-bar">${distSegs}</div>
            <div class="dist-pills">${distPills}</div>
          </div>

          ${
            analysis.retakeSuggestions.length > 0
              ? `
            <div>
              <div class="sec-lbl">Gợi ý môn cải thiện điểm lời GPA nhất (nếu học lại đạt A+)</div>
              <div class="tbl-wrap" style="max-height:135px">
                <table>
                  <thead>
                    <tr>
                      <th>Mã MH</th>
                      <th>Tên môn</th>
                      <th class="num">TC</th>
                      <th class="num">Hiện tại</th>
                      <th class="num">Lên A+</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${analysis.retakeSuggestions
                      .map(
                        (s) => `
                      <tr>
                        <td><b>${esc(s.maHocPhan)}</b></td>
                        <td class="name-cell" title="${esc(s.tenHocPhan)}">${esc(s.tenHocPhan)}</td>
                        <td class="num">${s.soTinChi}</td>
                        <td class="num">${esc(s.diemChu)} (${fmt(s.diemTK4, 1)})</td>
                        <td class="num" style="color:var(--ppd-emerald);font-weight:700">+${fmt(s.gainToAPlus, 3)}</td>
                      </tr>
                    `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `
              : ''
          }
        `;
      }
    } else {
      // Tab 4: Học bổng & Dự đoán xếp hạng (Lớp hành chính & Toàn ngành / khóa)
      const rawDistItems = collectDistributionItems();
      const gpaDistItems = window.PPDStats
        ? rawDistItems.filter((x) => !window.PPDStats.isNonGpaCourse(x))
        : rawDistItems;
      const semesters = Array.from(
        new Set(gpaDistItems.map((x) => x.hocKy).filter((s) => isValidSemester(s)))
      ).sort((a, b) => {
        const na = Number((a.match(/\d+/) || [0])[0]);
        const nb = Number((b.match(/\d+/) || [0])[0]);
        if (nb !== na) return nb - na;
        return b.localeCompare(a);
      });

      if (hbSemesterFilter !== 'ALL' && !semesters.includes(hbSemesterFilter)) {
        hbSemesterFilter = 'ALL';
      }

      const filteredItems =
        hbSemesterFilter === 'ALL'
          ? rawDistItems
          : rawDistItems.filter((x) => x.hocKy === hbSemesterFilter);

      const est =
        window.PPDStats && filteredItems.length > 0
          ? window.PPDStats.estimateScholarshipRank(filteredItems, {
              classSize: hbClassSize,
              majorSize: hbMajorSize,
              classTopPct: hbClassTopPct,
              majorTopPct: 10
            })
          : null;

      if (!est) {
        bodyHtml = `
          <div class="status">
            Cần ít nhất <b>1 môn tính GPA có phổ điểm + điểm của bạn</b> để ước lượng xếp hạng học bổng (các môn Kỹ năng mềm, GDTC, GDQP được tự động loại trừ). Hãy chạy <b>Crawl</b> hoặc nạp <b>QLDT</b> trước nhé.
          </div>
          <div class="btn-row">
            <button type="button" class="btn primary" id="btn-hb-goto-crawl">${ICONS.crawl}<span>Đi tới Crawl phổ điểm</span></button>
            <button type="button" class="btn" id="btn-hb-goto-qldt">${ICONS.upload}<span>Import QLDT</span></button>
          </div>
        `;
      } else {
        const ac = est.adminClass;
        const mc = est.majorCohort;

        const badgeInfo = (c, labelScope) => {
          if (c.tier === 'top5') return { cls: 'ok', text: `Rất sáng cửa HB · Top 5% (~${c.seatsTarget} suất)` };
          if (c.tier === 'inTarget') return { cls: 'ok', text: `Trong vùng HB Top ${c.targetTopPct}% (~${c.seatsTarget} suất)` };
          if (c.tier === 'close') return { cls: 'close', text: `Sát ngưỡng · Cần +${fmt(Math.max(0.01, c.deltaToTarget), 2)} GPA (${labelScope})` };
          return { cls: 'out', text: `Cần +${fmt(Math.max(0.01, c.deltaToTarget), 2)} GPA vào Top ${c.targetTopPct}%` };
        };
        const acBadge = badgeInfo(ac, 'lớp');
        const mcBadge = badgeInfo(mc, 'ngành');

        const toTrackPct = (g) => Math.max(0, Math.min(100, ((g - 2.0) / 2.0) * 100));
        const zoneLeft = toTrackPct(mc.cutoff10);
        const avgLeft = toTrackPct(mc.cohortMean4);
        const meLeft = toTrackPct(est.myGpa4);

        const hints = [];
        if (est.excludedCount > 0) {
          hints.push(`Đã tự động loại trừ <b>${est.excludedCount} môn không tính GPA</b> (Kỹ năng mềm, GDTC, GDQP).`);
        }
        if (est.isLowSample) {
          hints.push(`Đang ước lượng trên <b>${est.courseCount} môn</b> — hãy Crawl thêm môn cùng học kỳ để dự đoán sát hơn.`);
        }

        bodyHtml = `
          <div class="hb-controls">
            <select id="hb-sem-sel" class="hb-sel" aria-label="Chọn học kỳ tính học bổng">
              <option value="ALL" ${hbSemesterFilter === 'ALL' ? 'selected' : ''}>Tất cả (${gpaDistItems.length} môn GPA)</option>
              ${semesters
                .map((s) => {
                  const cnt = gpaDistItems.filter((x) => x.hocKy === s).length;
                  return `<option value="${esc(s)}" ${hbSemesterFilter === s ? 'selected' : ''}>${esc(formatSemesterLabel(s))} (${cnt} môn)</option>`;
                })
                .join('')}
            </select>
            <div class="hb-inps">
              <label class="hb-field">Lớp<input type="number" id="hb-cls-sz" class="hb-num" min="10" max="200" value="${ac.cohortSize}"/></label>
              <label class="hb-field">Ngành<input type="number" id="hb-maj-sz" class="hb-num" min="20" max="5000" value="${mc.cohortSize}"/>${hbMajorSize !== null ? `<button type="button" class="hb-reset-link" id="btn-hb-reset-maj" title="Đặt lại sĩ số ngành tự động (${est.autoMajorSize} SV)">Tự động</button>` : ''}</label>
              <label class="hb-field">HB%<input type="number" id="hb-top-pct" class="hb-num" min="2" max="20" step="1" value="${ac.targetTopPct}"/></label>
            </div>
          </div>

          <div class="hb-cards">
            <div class="hb-card">
              <div class="hb-card-head">
                <span>Lớp hành chính · ${ac.cohortSize} SV</span>
                <span class="hb-top-chip">Top ${ac.estTopPct}%</span>
              </div>
              <div class="hb-hero">
                <div class="hb-big">~${ac.estHigher}<span class="hb-big-unit">cao hơn</span></div>
                <span class="hb-rank-chip">#${ac.estRank}/${ac.cohortSize}</span>
              </div>
              <span class="hb-pill ${acBadge.cls}">${esc(acBadge.text)}</span>
              <div class="hb-cutoffs">
                <span>TB lớp <b>${fmt(ac.cohortMean4, 2)}</b></span>
                <span>Top 8%: ≥ ${fmt(ac.cutoff8, 2)} · 5%: ≥ ${fmt(ac.cutoff5, 2)}</span>
              </div>
            </div>

            <div class="hb-card major">
              <div class="hb-card-head">
                <span>Toàn ngành / khóa · ${mc.cohortSize.toLocaleString('en-US')} SV</span>
                <span class="hb-top-chip">Top ${mc.estTopPct}%</span>
              </div>
              <div class="hb-hero">
                <div class="hb-big">~${mc.estHigher.toLocaleString('en-US')}<span class="hb-big-unit">cao hơn</span></div>
                <span class="hb-rank-chip">#${mc.estRank.toLocaleString('en-US')}/${mc.cohortSize.toLocaleString('en-US')}</span>
              </div>
              <span class="hb-pill ${mcBadge.cls}">${esc(mcBadge.text)}</span>
              <div class="hb-cutoffs">
                <span>TB ngành <b>${fmt(mc.cohortMean4, 2)}</b></span>
                <span>Top 10%: ≥ ${fmt(mc.cutoff10, 2)} · 5%: ≥ ${fmt(mc.cutoff5, 2)}</span>
              </div>
            </div>
          </div>

          <div class="hb-gauge">
            <div class="hb-rank-row">
              <span>GPA nhóm chọn (${est.courseCount} môn · ${est.totalCredits} TC): <b style="color:var(--ppd-brand)">${fmt(est.myGpa4, 2)} / 4.0</b> <span style="color:var(--ppd-text-muted)">(${fmt(est.myGpa10, 2)}/10)</span></span>
              <span style="color:var(--ppd-emerald);font-weight:700">Ngưỡng HB ≥ ${fmt(mc.cutoff10, 2)}</span>
            </div>
            <div class="hb-track">
              <div class="hb-zone" style="left:${zoneLeft}%"></div>
              <div class="hb-pin-avg" style="left:${avgLeft}%" title="TB ngành: ${fmt(mc.cohortMean4, 2)}"></div>
              <div class="hb-pin-me" style="left:${meLeft}%" title="GPA của bạn: ${fmt(est.myGpa4, 2)}"></div>
            </div>
            <div class="hb-scale-lbls">
              <span>2.0</span>
              <span>TB ngành ${fmt(mc.cohortMean4, 2)}</span>
              <span>Top 10% (${fmt(mc.cutoff10, 2)})</span>
              <span>4.0</span>
            </div>
          </div>

          ${hints.length ? `<div class="hb-hints">${hints.map((h) => `<div class="hb-hint">${h}</div>`).join('')}</div>` : ''}

          <div>
            <div class="sec-lbl">Đóng góp từng môn vào thứ hạng (${est.courseCount} môn tính GPA)</div>
            <div class="tbl-wrap" style="max-height:215px">
              <table>
                <thead>
                  <tr>
                    <th>Học phần</th>
                    <th class="num">Bạn</th>
                    <th class="num">Trên (Lớp)</th>
                    <th class="num">Trên (Ngành)</th>
                    <th class="num">Tác động</th>
                  </tr>
                </thead>
                <tbody>
                  ${est.breakdown
                    .map((b) => {
                      const tag =
                        b.toanHigherPct <= 15
                          ? '<span class="hb-tag up">Kéo ↑</span>'
                          : b.diffToan < -0.1
                          ? '<span class="hb-tag down">Kéo ↓</span>'
                          : '<span class="hb-tag mid">Ổn định</span>';
                      const showSub = b.tenHocPhan && b.tenHocPhan !== b.maHocPhan;
                      return `
                        <tr>
                          <td title="${esc(b.tenHocPhan)}">
                            <b>${esc(b.maHocPhan)}</b>
                            ${showSub ? `<span class="hb-course-sub">${esc(b.tenHocPhan)}</span>` : ''}
                          </td>
                          <td class="num" style="color:var(--ppd-brand);font-weight:700">${fmt(b.myScore10, 1)} (${fmt(b.myGpa4, 1)})</td>
                          <td class="num">${b.lopHigher}/${b.lopTotal} (${b.lopHigherPct}%)</td>
                          <td class="num">${b.toanHigher.toLocaleString('en-US')}/${b.toanTotal.toLocaleString('en-US')} (${b.toanHigherPct}%)</td>
                          <td class="num">${tag}</td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="hb-note">
            Ước lượng xác suất trên thang [0–4.0] (ρ = ${est.correlation}) từ phổ điểm ẩn danh của các môn tính GPA; không thu thập thông tin cá nhân sinh viên khác.
          </div>
        `;
      }
    }

    const panelHtml = panelOpen
      ? `
        <div class="panel" role="dialog" aria-label="Bảng điều khiển PTIT S-Link Phổ Điểm">
          <div class="p-head">
            <div class="p-tabs" role="tablist">
              <button type="button" class="p-tab ${activePanelTab === 'crawl' ? 'active' : ''}" role="tab" aria-selected="${activePanelTab === 'crawl'}" data-ptab="crawl">${ICONS.crawl}<span>Crawl</span><span class="p-tab-cnt">${okCount}</span></button>
              <button type="button" class="p-tab ${activePanelTab === 'qldt' ? 'active' : ''}" role="tab" aria-selected="${activePanelTab === 'qldt'}" data-ptab="qldt">${ICONS.folder}<span>QLDT</span><span class="p-tab-cnt">${qldtCount}</span></button>
              <button type="button" class="p-tab ${activePanelTab === 'gpa' ? 'active' : ''}" role="tab" aria-selected="${activePanelTab === 'gpa'}" data-ptab="gpa">${ICONS.target}<span>Mục tiêu</span></button>
              <button type="button" class="p-tab ${activePanelTab === 'hb' ? 'active' : ''}" role="tab" aria-selected="${activePanelTab === 'hb'}" data-ptab="hb">${ICONS.trophy}<span>Học bổng</span></button>
            </div>
            <button type="button" class="p-close" id="btn-close" aria-label="Thu gọn bảng">${ICONS.close}</button>
          </div>
          <div class="p-body">${bodyHtml}</div>
          <div class="panel-foot">
            <span>PTIT S-Link Phổ Điểm · v1.9.0</span>
            <span>by <span class="foot-sign">Hoàng Anh</span> · 100% cục bộ</span>
          </div>
        </div>
      `
      : '';

    shadow.innerHTML = `
      <style>${STYLES}</style>
      ${panelHtml}
      <button type="button" class="fab" id="btn-fab" aria-expanded="${panelOpen}">
        ${isRunning ? ICONS.loader : ICONS.chart}
        <span>${isRunning ? `Crawl ${progressCur}/${progressTotal}` : 'Crawl & QLDT'}</span>
        ${okCount > 0 || qldtCount > 0 ? `<span class="fab-badge">${okCount || qldtCount}</span>` : ''}
      </button>
    `;

    shadow.getElementById('btn-fab').addEventListener('click', () => {
      panelOpen = !panelOpen;
      renderUI();
    });

    if (panelOpen) {
      shadow.getElementById('btn-close').addEventListener('click', () => {
        panelOpen = false;
        renderUI();
      });

      shadow.querySelectorAll('[data-ptab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activePanelTab = btn.getAttribute('data-ptab');
          confirmClearTarget = null;
          savePrefs();
          renderUI();
        });
      });

      if (activePanelTab === 'crawl') {
        const chkExam = shadow.getElementById('chk-exam');
        if (chkExam) chkExam.addEventListener('change', () => (includeExamTab = chkExam.checked));
        const chkSkip = shadow.getElementById('chk-skip');
        if (chkSkip) chkSkip.addEventListener('change', () => (skipExisting = chkSkip.checked));

        const btnStart = shadow.getElementById('btn-start');
        if (btnStart) btnStart.addEventListener('click', startCrawl);

        const btnStop = shadow.getElementById('btn-stop');
        if (btnStop) {
          btnStop.addEventListener('click', () => {
            stopRequested = true;
            statusText = 'Đang dừng sau môn hiện tại...';
            renderUI();
          });
        }

        const btnJson = shadow.getElementById('btn-json');
        if (btnJson) btnJson.addEventListener('click', exportJson);

        const btnCsv = shadow.getElementById('btn-csv');
        if (btnCsv) btnCsv.addEventListener('click', exportCsv);

        const btnCopy = shadow.getElementById('btn-copy');
        if (btnCopy) {
          btnCopy.addEventListener('click', () => {
            const text = JSON.stringify(Array.from(crawledMap.values()), null, 2);
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(text).then(() => {
                btnCopy.innerHTML = `${ICONS.check}<span>Đã chép</span>`;
                setTimeout(() => (btnCopy.innerHTML = `${ICONS.copy}<span>Copy</span>`), 1400);
              });
            }
          });
        }

        const btnGotoHb = shadow.getElementById('btn-crawl-goto-hb');
        if (btnGotoHb) {
          btnGotoHb.addEventListener('click', () => {
            activePanelTab = 'hb';
            savePrefs();
            renderUI();
          });
        }

        const crawlSearch = shadow.getElementById('crawl-search');
        const crawlTbody = shadow.getElementById('crawl-tbody');
        if (crawlSearch && crawlTbody) {
          crawlSearch.addEventListener('input', () => {
            const q = foldNameSimple(crawlSearch.value);
            crawlTbody.querySelectorAll('tr').forEach((tr) => {
              const key = tr.getAttribute('data-search') || '';
              tr.style.display = !q || key.includes(q) ? '' : 'none';
            });
          });
        }

        const btnClear = shadow.getElementById('btn-clear');
        if (btnClear) {
          btnClear.addEventListener('click', () => {
            if (confirmClearTarget !== 'crawl') {
              armClearConfirm('crawl');
              return;
            }
            confirmClearTarget = null;
            crawledMap.clear();
            progressCur = 0;
            progressTotal = 0;
            statusText = 'Đã xóa dữ liệu đã crawl.';
            persistCrawled();
            renderUI();
          });
        }
      } else if (activePanelTab === 'qldt') {
        const importQldtFile = async (file) => {
          if (!file || !window.PPDQldt) return;
          try {
            const parsed = await window.PPDQldt.parseQldtFile(file);
            window.PPDQldt.saveState(parsed);
            enrichCrawledWithQldt();
            if (window.__PPD_BRIDGE__) window.__PPD_BRIDGE__.forceResync();
            qldtStatusIsError = false;
            const g = window.PPDQldt.computeGpaSummary(parsed.courses);
            qldtStatus = `Đã nhập thành công ${g.gradedCount} môn có điểm (${parsed.courses.length} dòng) từ "${file.name}".`;
          } catch (err) {
            qldtStatusIsError = true;
            qldtStatus = err.message || String(err);
          }
          renderUI();
        };

        const fileInput = shadow.getElementById('qldt-file');
        const btnPick = shadow.getElementById('btn-pick-qldt');
        if (btnPick && fileInput) {
          btnPick.addEventListener('click', () => fileInput.click());
          fileInput.addEventListener('change', () => importQldtFile(fileInput.files && fileInput.files[0]));
        }

        const dropBox = shadow.getElementById('qldt-drop-box');
        if (dropBox) {
          dropBox.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropBox.classList.add('drag-over');
          });
          dropBox.addEventListener('dragleave', () => dropBox.classList.remove('drag-over'));
          dropBox.addEventListener('drop', (e) => {
            e.preventDefault();
            dropBox.classList.remove('drag-over');
            const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
            if (f) importQldtFile(f);
          });
        }

        const qldtSearch = shadow.getElementById('qldt-search');
        const qldtTbody = shadow.getElementById('qldt-tbody');
        if (qldtSearch && qldtTbody) {
          qldtSearch.addEventListener('input', () => {
            const q = foldNameSimple(qldtSearch.value);
            qldtTbody.querySelectorAll('tr').forEach((tr) => {
              const key = tr.getAttribute('data-search') || '';
              tr.style.display = !q || key.includes(q) ? '' : 'none';
            });
          });
        }

        const btnPaste = shadow.getElementById('btn-parse-paste');
        const pasteEl = shadow.getElementById('qldt-paste');
        if (btnPaste && pasteEl) {
          btnPaste.addEventListener('click', () => {
            if (!window.PPDQldt) return;
            try {
              const parsed = window.PPDQldt.parseQldtText(pasteEl.value);
              window.PPDQldt.saveState(parsed);
              enrichCrawledWithQldt();
              if (window.__PPD_BRIDGE__) window.__PPD_BRIDGE__.forceResync();
              qldtStatusIsError = false;
              const g = window.PPDQldt.computeGpaSummary(parsed.courses);
              qldtStatus = `Đã nhập thành công ${g.gradedCount} môn có điểm từ văn bản dán.`;
            } catch (err) {
              qldtStatusIsError = true;
              qldtStatus = err.message || String(err);
            }
            renderUI();
          });
        }

        const btnClearQldt = shadow.getElementById('btn-clear-qldt');
        if (btnClearQldt) {
          btnClearQldt.addEventListener('click', () => {
            if (confirmClearTarget !== 'qldt') {
              armClearConfirm('qldt');
              return;
            }
            confirmClearTarget = null;
            if (window.PPDQldt) {
              window.PPDQldt.saveState({ importedAt: null, fileName: '', courses: [] });
              if (window.__PPD_BRIDGE__) window.__PPD_BRIDGE__.forceResync();
            }
            qldtStatusIsError = false;
            qldtStatus = 'Đã xóa bảng điểm QLDT đã nhập.';
            renderUI();
          });
        }
      } else if (activePanelTab === 'gpa') {
        const btnGotoQldt = shadow.getElementById('btn-goto-qldt');
        if (btnGotoQldt) {
          btnGotoQldt.addEventListener('click', () => {
            activePanelTab = 'qldt';
            savePrefs();
            renderUI();
          });
        }
        const inpRem = shadow.getElementById('inp-rem-tc');
        if (inpRem) {
          inpRem.addEventListener('change', () => {
            const v = Number(inpRem.value);
            if (Number.isFinite(v) && v > 0) {
              remainingCreditsInput = v;
              savePrefs();
              renderUI();
            }
          });
        }
      } else {
        const btnGoCrawl = shadow.getElementById('btn-hb-goto-crawl');
        if (btnGoCrawl) btnGoCrawl.addEventListener('click', () => { activePanelTab = 'crawl'; savePrefs(); renderUI(); });
        const btnGoQldt = shadow.getElementById('btn-hb-goto-qldt');
        if (btnGoQldt) btnGoQldt.addEventListener('click', () => { activePanelTab = 'qldt'; savePrefs(); renderUI(); });

        const selSem = shadow.getElementById('hb-sem-sel');
        if (selSem) {
          selSem.addEventListener('change', () => {
            hbSemesterFilter = selSem.value;
            savePrefs();
            renderUI();
          });
        }
        const inpCls = shadow.getElementById('hb-cls-sz');
        if (inpCls) {
          inpCls.addEventListener('change', () => {
            const v = Number(inpCls.value);
            if (Number.isFinite(v) && v >= 5) { hbClassSize = Math.round(v); savePrefs(); renderUI(); }
          });
        }
        const inpMaj = shadow.getElementById('hb-maj-sz');
        if (inpMaj) {
          inpMaj.addEventListener('change', () => {
            const v = Number(inpMaj.value);
            if (Number.isFinite(v) && v >= 10) { hbMajorSize = Math.round(v); savePrefs(); renderUI(); }
          });
        }
        const btnResetMaj = shadow.getElementById('btn-hb-reset-maj');
        if (btnResetMaj) {
          btnResetMaj.addEventListener('click', () => {
            hbMajorSize = null;
            savePrefs();
            renderUI();
          });
        }
        const inpTop = shadow.getElementById('hb-top-pct');
        if (inpTop) {
          inpTop.addEventListener('change', () => {
            const v = Number(inpTop.value);
            if (Number.isFinite(v) && v >= 1 && v <= 50) { hbClassTopPct = v; savePrefs(); renderUI(); }
          });
        }
      }
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !panelOpen || isRunning) return;
    const activeEl = shadow && shadow.activeElement;
    if (activeEl && /^(INPUT|TEXTAREA|SELECT)$/i.test(activeEl.tagName)) return;
    panelOpen = false;
    confirmClearTarget = null;
    renderUI();
  });

  let routeTimer = null;
  let lastSeenCardCount = -1;
  const routeObserver = new MutationObserver((mutations) => {
    if (isRunning) return;
    for (const m of mutations) {
      if (m.target && m.target.closest && m.target.closest('#ppd-crawler-root')) return;
    }
    if (routeTimer) clearTimeout(routeTimer);
    routeTimer = setTimeout(() => {
      const count = collectCourseCards().length;
      if (count !== lastSeenCardCount) {
        lastSeenCardCount = count;
        renderUI();
      }
    }, 500);
  });
  routeObserver.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true
  });

  loadPrefs();
  if (window.PPDQldt) {
    window.PPDQldt.loadState(() => {
      repairAllCrawled();
      renderUI();
    });
  }
  loadCrawled();
  setTimeout(() => {
    repairAllCrawled();
    renderUI();
  }, 800);
})();
