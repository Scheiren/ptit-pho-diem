/**
 * PTIT S-Link Phổ Điểm - Content Script (ISOLATED World)
 * Mounts cleanly inside S-Link's "Phổ điểm" modal, reliably parses course metadata
 * and student scores (from modal, parent modal, or imported QLDT transcript),
 * and exposes window.__PPD_BRIDGE__ for the auto-crawler & QLDT panel.
 */
(function () {
  'use strict';

  if (window.__PTIT_PHO_DIEM_CONTENT_LOADED__) return;
  window.__PTIT_PHO_DIEM_CONTENT_LOADED__ = true;

  const MSG_SOURCE_INJECT = 'PTIT_PHO_DIEM_INJECT';
  const MSG_SOURCE_CONTENT = 'PTIT_PHO_DIEM_CONTENT';
  const STORAGE_KEY = 'ppd_history_v1';
  const MANUAL_SCORES_KEY = 'ppd_manual_scores_v1';
  const MAX_HISTORY = 30;

  // In-memory state
  const seenPacketIds = new Set();
  // effectiveCourseKey -> { diemThi: { payload, myScore }, diemHocPhan: { payload, myScore } }
  const courseStore = new Map();
  let manualScoreStore = {};
  const unboundPackets = [];
  const packetListeners = new Set();
  const lastPacketByTab = { diemThi: null, diemHocPhan: null };
  let packetSeq = 0;
  let lastExtractedPacket = null;
  let lastRenderSig = '';
  let scheduledTimer = null;

  function loadManualScores() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get([MANUAL_SCORES_KEY], (res) => {
          if (!chrome.runtime?.lastError && res && res[MANUAL_SCORES_KEY] && typeof res[MANUAL_SCORES_KEY] === 'object') {
            manualScoreStore = res[MANUAL_SCORES_KEY];
            scheduleSync();
          }
        });
      }
    } catch (_) {}
  }

  function saveManualScore(courseKey, tab, val) {
    if (!courseKey || courseKey === '__active__') return;
    manualScoreStore[`${courseKey}::${tab}`] = val;
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [MANUAL_SCORES_KEY]: manualScoreStore });
      }
    } catch (_) {}
  }

  function ensureHostStyle() {
    if (document.getElementById('ppd-host-style')) return;
    const style = document.createElement('style');
    style.id = 'ppd-host-style';
    style.textContent = `
      .ppd-hide-empty {
        display: none !important;
      }
      .ppd-inline-mount {
        width: 100%;
        margin: 6px 0 4px;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const wrap = el.closest('.ant-modal-wrap, .ant-drawer');
    if (wrap) {
      const ws = window.getComputedStyle(wrap);
      if (ws.display === 'none' || ws.visibility === 'hidden') return false;
    }
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  /**
   * Check whether a modal body is specifically the "Phổ điểm" modal
   * (Explicitly rejects the parent "Kết quả học tập" modal!)
   */
  function isPhoDiemModalBody(bodyEl) {
    if (!isVisible(bodyEl)) return false;

    const modalContent = bodyEl.closest('.ant-modal-content');
    if (modalContent) {
      const titleEl = modalContent.querySelector('.ant-modal-title');
      if (titleEl && (titleEl.textContent || '').trim() === 'Kết quả học tập') {
        return false;
      }
    }

    const txt = bodyEl.textContent || '';
    const hasScopeSwitch = txt.includes('Lớp tín chỉ') && txt.includes('Toàn học phần');
    const hasTabs = txt.includes('Điểm thi') && txt.includes('Điểm học phần');
    const hasMyScoreLabel = txt.includes('Điểm của bạn');

    return hasScopeSwitch || (hasTabs && hasMyScoreLabel);
  }

  function findDistributionModal() {
    const bodies = Array.from(document.querySelectorAll('.ant-modal-body, .ant-drawer-body'));
    for (let i = bodies.length - 1; i >= 0; i--) {
      if (isPhoDiemModalBody(bodies[i])) {
        return bodies[i];
      }
    }

    const walker = document.createTreeWalker(
      document.body || document.documentElement,
      NodeFilter.SHOW_ELEMENT
    );
    let node;
    while ((node = walker.nextNode())) {
      if (node.childElementCount > 0) continue;
      if ((node.textContent || '').trim() !== 'Toàn học phần') continue;
      if (!isVisible(node)) continue;

      let cur = node.parentElement;
      for (let depth = 0; depth < 12 && cur && cur !== document.body; depth++) {
        const txt = cur.textContent || '';
        if (txt.includes('Lớp tín chỉ') && (txt.includes('Phổ điểm') || txt.includes('Điểm của bạn'))) {
          return cur;
        }
        cur = cur.parentElement;
      }
    }
    return null;
  }

  function findResultModal(preferredHocPhan) {
    const bodies = Array.from(document.querySelectorAll('.ant-modal-body'));
    // First look for visible "Kết quả học tập" modal
    for (let i = bodies.length - 1; i >= 0; i--) {
      const b = bodies[i];
      if (!isVisible(b)) continue;
      const mc = b.closest('.ant-modal-content');
      const title = mc && mc.querySelector('.ant-modal-title');
      if (title && (title.textContent || '').trim() === 'Kết quả học tập') {
        return b;
      }
    }
    // Fallback: search any mounted modal body matching Kết quả học tập or the current course code
    for (let i = bodies.length - 1; i >= 0; i--) {
      const b = bodies[i];
      const txt = b.textContent || '';
      if (txt.includes('Điểm hệ') && (!preferredHocPhan || txt.includes(preferredHocPhan))) {
        return b;
      }
    }
    return null;
  }

  function cleanupStrayMounts(activeModalEl) {
    document
      .querySelectorAll('.ppd-inline-mount, .ppd-diag-box, #ppd-inline-mount, #ppd-diag-box')
      .forEach((el) => {
        if (
          el.classList.contains('ppd-diag-box') ||
          el.id === 'ppd-diag-box' ||
          !activeModalEl ||
          !activeModalEl.contains(el)
        ) {
          el.remove();
        }
      });
  }

  function findEmptyPlaceholder(modalEl) {
    const antEmpty = modalEl.querySelector('.ant-empty');
    if (antEmpty) return antEmpty;

    const walker = document.createTreeWalker(modalEl, NodeFilter.SHOW_ELEMENT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.childElementCount > 0) continue;
      if ((node.textContent || '').trim() === 'Không có dữ liệu') {
        let wrap = node.parentElement;
        if (wrap && wrap.parentElement && (wrap.parentElement.textContent || '').trim() === 'Không có dữ liệu') {
          wrap = wrap.parentElement;
        }
        return wrap || node;
      }
    }
    return null;
  }

  /**
   * Read label -> value even across 1-2 nested wrapper divs
   */
  function readHeaderValue(modalEl, labelText) {
    const walker = document.createTreeWalker(modalEl, NodeFilter.SHOW_ELEMENT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.childElementCount > 0) continue;
      const t = (node.textContent || '').trim();
      if (t !== labelText) continue;

      // Try direct nextElementSibling, then parent's nextElementSibling
      let cur = node;
      for (let up = 0; up < 3 && cur && cur !== modalEl; up++) {
        if (cur.nextElementSibling) {
          const val = (cur.nextElementSibling.textContent || '').trim();
          if (val && val !== labelText) return val;
        }
        cur = cur.parentElement;
      }
    }
    return null;
  }

  /**
   * Read course info & student's exam/final scores from the parent "Kết quả học tập" modal
   */
  function readParentResultInfo(preferredHocPhan) {
    const info = {
      tenHocPhan: null,
      maHocPhan: null,
      soTinChi: null,
      diemThi: null,
      diemHocPhan: null,
      diemChu: null
    };
    const b = findResultModal(preferredHocPhan);
    if (!b) return info;

    const parseByLabel = (re) => {
      const labels = b.querySelectorAll('th, .ant-descriptions-item-label');
      for (const lbl of labels) {
        const lt = (lbl.textContent || '').replace(/\s+/g, ' ').trim();
        if (!re.test(lt)) continue;
        const valEl =
          lbl.nextElementSibling ||
          (lbl.parentElement && lbl.parentElement.querySelector('.ant-descriptions-item-content'));
        if (valEl) {
          const vt = (valEl.textContent || '').replace(/\s+/g, ' ').trim();
          if (vt && vt !== '--') return vt;
        }
      }
      return null;
    };

    const parseScore = (str) => {
      if (!str) return null;
      const m = str.replace(',', '.').match(/\b(10(?:\.0+)?|[0-9](?:\.\d+)?)\b/);
      if (!m) return null;
      const n = Number(m[1]);
      return Number.isFinite(n) && n >= 0 && n <= 10 ? n : null;
    };

    info.tenHocPhan = parseByLabel(/^Tên học phần$/i);
    info.maHocPhan = parseByLabel(/^Mã học phần$/i);
    info.soTinChi = parseByLabel(/^Số tín chỉ$/i);
    info.diemChu = parseByLabel(/^Điểm chữ$/i);
    info.diemHocPhan = parseScore(parseByLabel(/Điểm hệ\s*10/i));
    info.diemThi =
      parseScore(parseByLabel(/^Điểm cuối/i)) ??
      parseScore(parseByLabel(/^Thi lần 1$/i));

    return info;
  }

  /**
   * Extract active tab, active scope, course metadata, and student's score robustly
   * using innerText regex FIRST (immune to nested Ant Design DOM wrappers),
   * with fallbacks to parent modal & imported QLDT transcript.
   */
  function readModalContext(modalEl) {
    let activeTab = 'diemHocPhan';
    const activeTabEl = modalEl.querySelector(
      '.ant-tabs-tab-active, [role="tab"][aria-selected="true"]'
    );
    if (activeTabEl) {
      const t = (activeTabEl.textContent || '').toLowerCase();
      if (t.includes('điểm thi')) activeTab = 'diemThi';
      else if (t.includes('học phần')) activeTab = 'diemHocPhan';
    }

    let activeScope = 'lopTinChi';
    const activeSegEl = modalEl.querySelector(
      '.ant-segmented-item-selected, .ant-radio-button-wrapper-checked, [aria-checked="true"]'
    );
    if (activeSegEl) {
      const s = (activeSegEl.textContent || '').toLowerCase();
      if (s.includes('toàn')) activeScope = 'toanHocPhan';
      else if (s.includes('lớp')) activeScope = 'lopTinChi';
    } else {
      const checkedInput = modalEl.querySelector('input[type="radio"]:checked');
      if (checkedInput && checkedInput.closest('label')) {
        const s = (checkedInput.closest('label').textContent || '').toLowerCase();
        if (s.includes('toàn')) activeScope = 'toanHocPhan';
      }
    }

    // Search full .ant-modal-content (not just body) so header & score card are always included
    const modalRoot = modalEl.closest('.ant-modal-content') || modalEl;
    const inner = (modalRoot.innerText || modalRoot.textContent || '').replace(/\u00A0/g, ' ');
    const headerZone = inner.split(/Điểm của bạn|Điểm thi|Điểm học phần/i)[0] || inner.slice(0, 260);

    // 1. Canonical PTIT Lớp tín chỉ token (e.g. TEL1447-20261-02 or BAS1225-20252-05)
    // Works reliably even in 2-row tables where "Học kỳ | Học phần | Lớp tín chỉ" sit on row 1
    // and "20261 | TEL1447 | TEL1447-20261-02" sit on row 2!
    const ltcFullMatch = inner.match(/\b([A-Z]{2,6}[0-9]{3,6}[A-Z0-9]*)-([0-9]{4,6})-([A-Z0-9]{1,6})\b/);
    const hkMatch =
      inner.match(/Học kỳ\s*[:\-]?\s*([0-9]{4,6})\b/i) ||
      headerZone.match(/\b(20[1-3][0-9][1-3])\b/);
    const hpMatch =
      inner.match(/Học phần\s*[:\-]?\s*([A-Z]{2,6}[0-9]{3,6}[A-Z0-9]*)\b/i) ||
      headerZone.match(/\b([A-Z]{2,6}[0-9]{3,6}[A-Z0-9]*)\b/);
    const ltcMatch = inner.match(/Lớp tín chỉ\s*[:\-]?\s*([A-Z0-9]+-[A-Z0-9]+-[A-Z0-9]+)\b/i);

    const guessedHp = (ltcFullMatch && ltcFullMatch[1]) || (hpMatch && hpMatch[1]) || null;
    const parentInfo = readParentResultInfo(guessedHp);

    const rawHkHeader = (readHeaderValue(modalRoot, 'Học kỳ') || '').trim();
    const rawHpHeader = (readHeaderValue(modalRoot, 'Học phần') || '').trim();
    const rawLtcHeader = (readHeaderValue(modalRoot, 'Lớp tín chỉ') || '').trim();

    const lopTinChi =
      (ltcFullMatch && ltcFullMatch[0]) ||
      (ltcMatch && ltcMatch[1]) ||
      (rawLtcHeader.match(/^[A-Z]{2,6}[0-9]{3,6}[A-Z0-9]*-[0-9]{4,6}-[A-Z0-9]+$/i)?.[0] || '');

    const ltcParts = lopTinChi ? lopTinChi.split('-') : [];
    const validHpHeader = /^[A-Z]{2,6}[0-9]{3,6}[A-Z0-9]*$/i.test(rawHpHeader) ? rawHpHeader : '';
    const validHkHeader = /^20[1-3][0-9][1-3]$/.test(rawHkHeader) ? rawHkHeader : '';

    const hocKy =
      (ltcFullMatch && ltcFullMatch[2]) ||
      (hkMatch && hkMatch[1]) ||
      validHkHeader ||
      (ltcParts[1] && /^20[1-3][0-9][1-3]$/.test(ltcParts[1]) ? ltcParts[1] : '') ||
      '';
    const hocPhan =
      (ltcFullMatch && ltcFullMatch[1]) ||
      (hpMatch && hpMatch[1]) ||
      validHpHeader ||
      (ltcParts[0] && /^[A-Z]{2,6}[0-9]{3,6}[A-Z0-9]*$/i.test(ltcParts[0]) ? ltcParts[0] : '') ||
      parentInfo.maHocPhan ||
      '';

    // Parse "Điểm của bạn" — Layer 1: Flexible innerText regex (supports commas like 6,3 and nested labels)
    let myScore = null;
    const myMatch = inner.match(/Điểm của bạn[^\d]{0,35}?(10(?:[.,]0+)?|[0-9](?:[.,]\d+)?)(?!\d)/i);
    if (myMatch) {
      const n = Number(myMatch[1].replace(',', '.'));
      if (Number.isFinite(n) && n >= 0 && n <= 10) myScore = n;
    }

    // Layer 2: DOM sibling walker around "Điểm của bạn"
    if (myScore === null) {
      const rawVal = readHeaderValue(modalRoot, 'Điểm của bạn');
      if (rawVal) {
        const m = rawVal.replace(',', '.').match(/\b(10(?:\.0+)?|[0-9](?:\.\d+)?)\b/);
        if (m) {
          const n = Number(m[1]);
          if (Number.isFinite(n) && n >= 0 && n <= 10) myScore = n;
        }
      }
    }

    // Layer 3: Parent "Kết quả học tập" modal
    if (myScore === null) {
      myScore = activeTab === 'diemThi' ? parentInfo.diemThi : parentInfo.diemHocPhan;
    }

    // Layer 4: Imported QLDT transcript
    const qldtRec =
      window.PPDQldt &&
      window.PPDQldt.lookupCourse({
        maHocPhan: hocPhan,
        tenHocPhan: parentInfo.tenHocPhan,
        hocKy,
        lopTinChi
      });

    if (myScore === null && qldtRec) {
      myScore = activeTab === 'diemThi' ? qldtRec.diemThi : qldtRec.diemTK10;
    }

    const rawKey = [hocKy, hocPhan, lopTinChi].join('|');
    const courseKey = rawKey !== '||' ? rawKey : '__active__';

    // Layer 5: Previously entered manual score (in-memory or persisted) or cached score for this course+tab
    if (myScore === null) {
      const savedManual = manualScoreStore[`${courseKey}::${activeTab}`];
      if (savedManual !== undefined && savedManual !== null && Number.isFinite(Number(savedManual))) {
        myScore = Number(savedManual);
      } else {
        const existingRec = courseStore.get(courseKey);
        const cachedScore = existingRec && existingRec[activeTab] && existingRec[activeTab].myScore;
        if (cachedScore !== null && cachedScore !== undefined) myScore = cachedScore;
      }
    }

    return {
      activeTab,
      activeScope,
      hocKy,
      hocPhan,
      lopTinChi,
      tenHocPhan: parentInfo.tenHocPhan || (qldtRec && qldtRec.tenHocPhan) || '',
      myScore,
      qldtRec,
      parentInfo,
      courseKey
    };
  }

  function getOrCreateCourseRecord(courseKey) {
    const key = courseKey || '__active__';
    if (!courseStore.has(key)) {
      courseStore.set(key, { diemThi: null, diemHocPhan: null });
    }
    return courseStore.get(key);
  }

  function resolveTabPayload(payload, activeTab) {
    if (!payload) return null;
    if (payload.byTab && payload.byTab[activeTab]) {
      const pair = payload.byTab[activeTab];
      if ((pair.lopTinChi && pair.lopTinChi.hasData) || (pair.toanHocPhan && pair.toanHocPhan.hasData)) {
        return {
          ...payload,
          lopTinChi: pair.lopTinChi || payload.lopTinChi,
          toanHocPhan: pair.toanHocPhan || payload.toanHocPhan
        };
      }
    }
    return payload;
  }

  function inferTabMyScore(tab, explicitScore, ctx) {
    if (explicitScore !== null && explicitScore !== undefined) return explicitScore;
    if (ctx && ctx.parentInfo) {
      const ps = tab === 'diemThi' ? ctx.parentInfo.diemThi : ctx.parentInfo.diemHocPhan;
      if (ps !== null && ps !== undefined) return ps;
    }
    if (ctx && ctx.qldtRec) {
      const qs = tab === 'diemThi' ? ctx.qldtRec.diemThi : ctx.qldtRec.diemTK10;
      if (qs !== null && qs !== undefined) return qs;
    }
    return null;
  }

  function bindPacketToCourse(courseKey, tab, payload, myScore, ctx) {
    const key = courseKey || '__active__';
    const rec = getOrCreateCourseRecord(key);
    const resolved = resolveTabPayload(payload, tab);
    const resolvedScore =
      inferTabMyScore(tab, myScore, ctx) ?? resolved.meta?.myScore ?? null;

    rec[tab] = {
      payload: resolved,
      myScore: resolvedScore
    };
    payload.__boundKey = `${key}::${tab}`;
    lastPacketByTab[tab] = resolved;

    if (payload.byTab) {
      for (const t of ['diemThi', 'diemHocPhan']) {
        const pair = payload.byTab[t];
        if (pair && ((pair.lopTinChi && pair.lopTinChi.hasData) || (pair.toanHocPhan && pair.toanHocPhan.hasData))) {
          const tPayload = { ...payload, lopTinChi: pair.lopTinChi, toanHocPhan: pair.toanHocPhan };
          rec[t] = {
            payload: tPayload,
            myScore: t === tab ? resolvedScore : inferTabMyScore(t, rec[t]?.myScore ?? null, ctx)
          };
          lastPacketByTab[t] = tPayload;
        }
      }
    }
  }

  function saveToHistory(payload, ctx) {
    try {
      if (!chrome || !chrome.storage || !chrome.storage.local) return;
      const primary = payload.lopTinChi || payload.toanHocPhan;
      if (!primary || !primary.hasData) return;

      const meta = {
        hocKy: (ctx && ctx.hocKy) || payload.meta?.hocKy || '',
        hocPhan: (ctx && ctx.hocPhan) || payload.meta?.hocPhan || 'Học phần',
        lopTinChi: (ctx && ctx.lopTinChi) || payload.meta?.lopTinChi || '',
        tab: (ctx && ctx.activeTab) || payload.tabHint || 'diemHocPhan',
        myScore: ctx && ctx.myScore !== null ? ctx.myScore : payload.meta?.myScore ?? null
      };

      const entryKey = `${meta.hocKy}|${meta.hocPhan}|${meta.lopTinChi}|${meta.tab}`;
      const record = {
        key: entryKey,
        meta,
        timestamp: payload.timestamp || Date.now(),
        raw: payload.raw,
        summary: {
          lopTotal: payload.lopTinChi ? payload.lopTinChi.total : 0,
          lopAvg: payload.lopTinChi ? payload.lopTinChi.avg : null,
          lopMedian: payload.lopTinChi ? payload.lopTinChi.median : null,
          toanTotal: payload.toanHocPhan ? payload.toanHocPhan.total : 0,
          toanAvg: payload.toanHocPhan ? payload.toanHocPhan.avg : null
        }
      };

      chrome.storage.local.get([STORAGE_KEY], (res) => {
        if (chrome.runtime && chrome.runtime.lastError) return;
        const list = Array.isArray(res[STORAGE_KEY]) ? res[STORAGE_KEY] : [];
        const filtered = list.filter((item) => item.key !== entryKey);
        filtered.unshift(record);
        if (filtered.length > MAX_HISTORY) filtered.length = MAX_HISTORY;
        chrome.storage.local.set({ [STORAGE_KEY]: filtered });
      });
    } catch (_) {
      // Ignore storage errors
    }
  }

  function handleIncomingPacket(record) {
    if (!record || !record.data || !window.PPDStats) return;
    if (record.id && seenPacketIds.has(record.id)) return;
    if (record.id) seenPacketIds.add(record.id);

    const extracted = window.PPDStats.extractPayload(record.data, {
      url: record.url,
      requestBody: record.requestBody,
      timestamp: record.timestamp
    });
    if (!extracted) return;

    packetSeq++;
    lastExtractedPacket = extracted;

    const modalEl = findDistributionModal();
    if (modalEl) {
      const ctx = readModalContext(modalEl);
      const tab = extracted.tabHint || ctx.activeTab;
      bindPacketToCourse(ctx.courseKey, tab, extracted, ctx.myScore, ctx);
      saveToHistory(extracted, ctx);
    } else {
      unboundPackets.push(extracted);
      if (unboundPackets.length > 10) unboundPackets.shift();
      if (extracted.tabHint) lastPacketByTab[extracted.tabHint] = extracted;
      saveToHistory(extracted, null);
    }

    for (const cb of packetListeners) {
      try {
        cb(extracted, packetSeq);
      } catch (_) {}
    }

    scheduleSync();
    // Catch async React text updates (e.g. "Điểm của bạn" rendering a beat after API response)
    setTimeout(() => syncUI(false), 300);
    setTimeout(() => syncUI(false), 800);
  }

  function consumeUnboundPacketsForContext(ctx) {
    if (unboundPackets.length === 0) return;
    const now = Date.now();
    for (let i = unboundPackets.length - 1; i >= 0; i--) {
      const p = unboundPackets[i];
      if (now - p.timestamp > 20000 || p.__boundKey) {
        unboundPackets.splice(i, 1);
        continue;
      }
      const tab = p.tabHint || ctx.activeTab;
      const rec = getOrCreateCourseRecord(ctx.courseKey);
      if (!rec[tab] || !rec[tab].payload) {
        bindPacketToCourse(ctx.courseKey, tab, p, tab === ctx.activeTab ? ctx.myScore : null, ctx);
        unboundPackets.splice(i, 1);
      }
    }
  }

  function findPayloadForContext(ctx) {
    consumeUnboundPacketsForContext(ctx);

    const rec = courseStore.get(ctx.courseKey);
    if (rec && rec[ctx.activeTab] && rec[ctx.activeTab].payload) {
      if (ctx.myScore !== null) rec[ctx.activeTab].myScore = ctx.myScore;
      return rec[ctx.activeTab].payload;
    }

    // Fallback: if courseKey changed after packet bound to '__active__', migrate it
    if (ctx.courseKey !== '__active__') {
      const tempRec = courseStore.get('__active__');
      if (tempRec && tempRec[ctx.activeTab] && tempRec[ctx.activeTab].payload) {
        const p = tempRec[ctx.activeTab].payload;
        if (Date.now() - p.timestamp < 15000) {
          bindPacketToCourse(ctx.courseKey, ctx.activeTab, p, ctx.myScore, ctx);
          tempRec[ctx.activeTab] = null;
          return p;
        }
      }
    }

    // Final safety fallback: ONLY use an UNBOUND fresh packet (< 8s) so courses never cross-contaminate
    if (
      lastExtractedPacket &&
      !lastExtractedPacket.__boundKey &&
      Date.now() - lastExtractedPacket.timestamp < 8000 &&
      (!lastExtractedPacket.tabHint || lastExtractedPacket.tabHint === ctx.activeTab)
    ) {
      const hasAnyBound = rec && (rec.diemThi?.payload || rec.diemHocPhan?.payload);
      if (!hasAnyBound) {
        bindPacketToCourse(ctx.courseKey, ctx.activeTab, lastExtractedPacket, ctx.myScore, ctx);
        return resolveTabPayload(lastExtractedPacket, ctx.activeTab);
      }
    }

    return null;
  }

  function getOrCreateMount(modalEl, emptyEl) {
    const existing = modalEl.querySelector('.ppd-inline-mount');
    if (existing && existing.isConnected) return existing;

    const mount = document.createElement('div');
    mount.className = 'ppd-inline-mount';

    if (emptyEl && emptyEl.parentElement) {
      emptyEl.parentElement.insertBefore(mount, emptyEl.nextSibling);
      return mount;
    }

    const walker = document.createTreeWalker(modalEl, NodeFilter.SHOW_ELEMENT);
    let node;
    let headingEl = null;
    while ((node = walker.nextNode())) {
      if (node.childElementCount === 0 && (node.textContent || '').trim() === 'Phổ điểm') {
        headingEl = node;
      }
    }
    if (headingEl && headingEl.parentElement) {
      headingEl.parentElement.insertBefore(mount, headingEl.nextSibling);
      return mount;
    }

    modalEl.appendChild(mount);
    return mount;
  }

  function syncUI(force) {
    ensureHostStyle();
    const modalEl = findDistributionModal();
    cleanupStrayMounts(modalEl);

    if (!modalEl) {
      lastRenderSig = '';
      return;
    }

    const ctx = readModalContext(modalEl);
    const emptyEl = findEmptyPlaceholder(modalEl);
    const payload = findPayloadForContext(ctx);

    if (!payload) {
      if (emptyEl) emptyEl.classList.remove('ppd-hide-empty');
      const oldMount = modalEl.querySelector('.ppd-inline-mount');
      if (oldMount) oldMount.style.display = 'none';
      lastRenderSig = '';
      return;
    }

    const activeBlock =
      ctx.activeScope === 'toanHocPhan'
        ? payload.toanHocPhan || payload.lopTinChi
        : payload.lopTinChi || payload.toanHocPhan;

    if (!activeBlock || !activeBlock.hasData) {
      if (emptyEl) emptyEl.classList.remove('ppd-hide-empty');
      const oldMount = modalEl.querySelector('.ppd-inline-mount');
      if (oldMount) oldMount.style.display = 'none';
      lastRenderSig = '';
      return;
    }

    const courseRec = courseStore.get(ctx.courseKey) || null;
    // Enrich stored myScore from QLDT / parent modal for both tabs
    if (courseRec) {
      for (const t of ['diemThi', 'diemHocPhan']) {
        if (courseRec[t] && (courseRec[t].myScore === null || courseRec[t].myScore === undefined)) {
          courseRec[t].myScore = inferTabMyScore(t, null, ctx);
        }
      }
    }

    const otherTabKey = ctx.activeTab === 'diemThi' ? 'diemHocPhan' : 'diemThi';
    const hasOtherTab = Boolean(courseRec && courseRec[otherTabKey] && courseRec[otherTabKey].payload);

    const sig = [
      ctx.courseKey,
      ctx.activeTab,
      ctx.activeScope,
      ctx.myScore,
      payload.timestamp,
      activeBlock.total,
      hasOtherTab ? '2tabs' : '1tab'
    ].join('::');

    const mount = getOrCreateMount(modalEl, emptyEl);
    mount.style.display = 'block';
    if (emptyEl) emptyEl.classList.add('ppd-hide-empty');

    if (force || sig !== lastRenderSig) {
      lastRenderSig = sig;
      window.PPDRenderer.renderWidget(mount, {
        payload,
        scope: ctx.activeScope,
        activeTab: ctx.activeTab,
        allowScopeSwitch: false,
        allowTabSwitch: false,
        tabDatasets: courseRec,
        myScore: ctx.myScore,
        onManualScore: (val) => {
          const rec = getOrCreateCourseRecord(ctx.courseKey);
          if (rec[ctx.activeTab]) rec[ctx.activeTab].myScore = val;
          saveManualScore(ctx.courseKey, ctx.activeTab, val);
          syncUI(true);
        },
        meta: {
          hocKy: ctx.hocKy || payload.meta?.hocKy,
          hocPhan: ctx.hocPhan || payload.meta?.hocPhan,
          lopTinChi: ctx.lopTinChi || payload.meta?.lopTinChi
        }
      });
    }
  }

  function scheduleSync() {
    if (scheduledTimer) clearTimeout(scheduledTimer);
    scheduledTimer = setTimeout(() => {
      scheduledTimer = null;
      syncUI(false);
    }, 50);
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window || !event.data) return;
    if (event.data.source !== MSG_SOURCE_INJECT) return;

    if (event.data.type === 'API_RESPONSE' && event.data.payload) {
      handleIncomingPacket(event.data.payload);
    } else if (event.data.type === 'BUFFER_REPLAY' && Array.isArray(event.data.payloads)) {
      for (const rec of event.data.payloads) handleIncomingPacket(rec);
      scheduleSync();
    }
  });

  loadManualScores();
  window.postMessage({ source: MSG_SOURCE_CONTENT, type: 'REQUEST_BUFFER' }, '*');

  function isRelevantMutation(m) {
    const t = m.target;
    const el = t && t.nodeType === 1 ? t : t && t.parentElement;
    if (!el) return false;
    if (el.closest && (el.closest('.ppd-inline-mount') || el.closest('#ppd-crawler-root'))) {
      return false;
    }
    if (el.closest && el.closest('.ant-modal-root, .ant-modal-wrap, .ant-drawer')) {
      return true;
    }
    if (m.type === 'childList' && m.addedNodes && m.addedNodes.length > 0) {
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (
          (n.classList && (n.classList.contains('ant-modal-root') || n.classList.contains('ant-drawer'))) ||
          (n.querySelector && n.querySelector('.ant-modal-body, .ant-drawer-body'))
        ) {
          return true;
        }
      }
    }
    return false;
  }

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (isRelevantMutation(m)) {
        scheduleSync();
        break;
      }
    }
  });
  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['class', 'aria-selected', 'aria-checked', 'style']
  });

  document.addEventListener(
    'click',
    (e) => {
      const target = e.target;
      if (
        target &&
        target.closest &&
        target.closest('.ant-tabs-tab, .ant-segmented-item, .ant-radio-button-wrapper, [role="tab"]')
      ) {
        setTimeout(() => syncUI(false), 40);
        setTimeout(() => syncUI(false), 200);
      }
    },
    true
  );

  // Also re-sync once persisted QLDT scores finish loading from chrome.storage
  if (window.PPDQldt) {
    window.PPDQldt.loadState(() => scheduleSync());
  }

  window.__PPD_BRIDGE__ = {
    getPacketSeq: () => packetSeq,
    getLastPacket: () => lastExtractedPacket,
    getCourseStore: () => courseStore,
    findDistributionModal,
    findResultModal,
    readModalContext,
    readParentResultInfo,
    isVisible,
    forceResync: () => syncUI(true),
    onPacket: (fn) => {
      packetListeners.add(fn);
      return () => packetListeners.delete(fn);
    }
  };

  scheduleSync();
})();
