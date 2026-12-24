/**
 * PTIT S-Link Phổ Điểm - Statistics & Packet Normalizer
 * Parses S-Link grade distribution packets of any wrapper shape and computes
 * rich descriptive statistics, quartiles, PTIT letter grade brackets, and rankings.
 */
(function (root) {
  'use strict';

  const DEFAULT_SCORES = [
    0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10
  ];

  function toNum(v, fallback = null) {
    if (v === null || v === undefined || v === '') return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function round(v, digits = 2) {
    if (!Number.isFinite(v)) return 0;
    const f = Math.pow(10, digits);
    return Math.round(v * f) / f;
  }

  function isStatsBlock(obj) {
    return !!(
      obj &&
      typeof obj === 'object' &&
      !Array.isArray(obj) &&
      Array.isArray(obj.danhSachDiem)
    );
  }

  /**
   * PTIT standard 10-point -> Letter Grade conversion
   */
  function scoreToLetter(score) {
    const s = toNum(score, -1);
    if (s < 0) return '—';
    if (s >= 9.0) return 'A+';
    if (s >= 8.5) return 'A';
    if (s >= 8.0) return 'B+';
    if (s >= 7.0) return 'B';
    if (s >= 6.5) return 'C+';
    if (s >= 5.5) return 'C';
    if (s >= 5.0) return 'D+';
    if (s >= 4.0) return 'D';
    return 'F';
  }

  /**
   * Semantic grade band matching S-Link's 5 brackets
   */
  function scoreToBandKey(score) {
    const s = toNum(score, 0);
    if (s < 4) return 'duoi4';
    if (s < 5.5) return 'tu4DenDuoi5p5';
    if (s < 7) return 'tu5p5DenDuoi7';
    if (s < 8.5) return 'tu7DenDuoi8p5';
    return 'tu8p5';
  }

  /**
   * Compute quantile (linear interpolation, Type 7 / standard R & Excel)
   */
  function quantile(sortedArr, p) {
    if (!sortedArr.length) return 0;
    if (sortedArr.length === 1) return sortedArr[0];
    const idx = (sortedArr.length - 1) * p;
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    if (lo === hi) return sortedArr[lo];
    return sortedArr[lo] + (sortedArr[hi] - sortedArr[lo]) * (idx - lo);
  }

  /**
   * Normalize a single stats block (either Lớp tín chỉ or Toàn học phần)
   */
  function normalizeBlock(raw) {
    if (!isStatsBlock(raw)) return null;

    // Build bin map preserving exact bins and ensuring 0..10 step 0.5 coverage
    const binMap = new Map();
    for (const s of DEFAULT_SCORES) {
      binMap.set(s, 0);
    }

    for (const item of raw.danhSachDiem) {
      if (!item || typeof item !== 'object') continue;
      const d = toNum(item.diem);
      const sl = Math.max(0, Math.round(toNum(item.soLuong, 0)));
      if (d === null) continue;
      const key = round(d, 2);
      binMap.set(key, (binMap.get(key) || 0) + sl);
    }

    const sortedScoresKeys = Array.from(binMap.keys()).sort((a, b) => a - b);
    const bins = sortedScoresKeys.map((diem) => ({
      diem,
      soLuong: binMap.get(diem) || 0,
      band: scoreToBandKey(diem),
      letter: scoreToLetter(diem)
    }));

    const sumFromBins = bins.reduce((acc, b) => acc + b.soLuong, 0);
    const serverTotal = toNum(raw.total);
    const total = serverTotal !== null && serverTotal > 0 ? serverTotal : sumFromBins;

    // Expand sorted sample array for accurate quartile/percentile calculation
    const expanded = [];
    for (const b of bins) {
      for (let i = 0; i < b.soLuong; i++) {
        expanded.push(b.diem);
      }
    }

    // Add percentage and cumulative counts to bins
    let running = 0;
    for (const b of bins) {
      running += b.soLuong;
      b.pct = total > 0 ? round((b.soLuong / total) * 100, 2) : 0;
      b.cumCount = running;
      b.cumPct = total > 0 ? round((running / total) * 100, 2) : 0;
      b.higherCount = Math.max(0, total - running);
    }

    // Derived descriptive stats (fallbacks if backend omits any field)
    let calcAvg = 0;
    let calcMedian = 0;
    let calcStd = 0;
    let calcMin = 0;
    let calcMax = 0;
    let calcQ1 = 0;
    let calcQ3 = 0;

    if (expanded.length > 0) {
      const sum = expanded.reduce((a, x) => a + x, 0);
      calcAvg = sum / expanded.length;
      calcMedian = quantile(expanded, 0.5);
      calcQ1 = quantile(expanded, 0.25);
      calcQ3 = quantile(expanded, 0.75);
      calcMin = expanded[0];
      calcMax = expanded[expanded.length - 1];
      const variance =
        expanded.reduce((acc, x) => acc + Math.pow(x - calcAvg, 2), 0) / expanded.length;
      calcStd = Math.sqrt(variance);
    }

    // Mode calculation (handle ties gracefully)
    let maxCount = 0;
    for (const b of bins) {
      if (b.soLuong > maxCount) maxCount = b.soLuong;
    }
    const modeBins = maxCount > 0 ? bins.filter((b) => b.soLuong === maxCount) : [];
    const calcMode = modeBins.length > 0 ? modeBins[modeBins.length - 1].diem : 0;

    const avg = toNum(raw.avg, null) !== null && total > 0 ? round(toNum(raw.avg), 2) : round(calcAvg, 2);
    const median =
      toNum(raw.median, null) !== null && total > 0 ? round(toNum(raw.median), 2) : round(calcMedian, 2);
    const doLechChuan =
      toNum(raw.doLechChuan, null) !== null && total > 0
        ? round(toNum(raw.doLechChuan), 2)
        : round(calcStd, 2);
    const min =
      toNum(raw.min, null) !== null && (toNum(raw.min) > 0 || calcMin === 0)
        ? round(toNum(raw.min), 2)
        : round(calcMin, 2);
    const max =
      toNum(raw.max, null) !== null && (toNum(raw.max) > 0 || calcMax === 0)
        ? round(toNum(raw.max), 2)
        : round(calcMax, 2);
    const diemNhieuNhat =
      toNum(raw.diemNhieuNhat, null) !== null && maxCount > 0
        ? round(toNum(raw.diemNhieuNhat), 2)
        : round(calcMode, 2);

    const modeBinExact = bins.find((b) => Math.abs(b.diem - diemNhieuNhat) < 0.001);
    const modeCount = modeBinExact ? modeBinExact.soLuong : maxCount;

    // 5 PTIT score brackets: prefer server counts if they sum to total
    const srvBrackets = {
      duoi4: toNum(raw.duoi4, 0),
      tu4DenDuoi5p5: toNum(raw.tu4DenDuoi5p5, 0),
      tu5p5DenDuoi7: toNum(raw.tu5p5DenDuoi7, 0),
      tu7DenDuoi8p5: toNum(raw.tu7DenDuoi8p5, 0),
      tu8p5: toNum(raw.tu8p5, 0)
    };
    const srvBracketSum =
      srvBrackets.duoi4 +
      srvBrackets.tu4DenDuoi5p5 +
      srvBrackets.tu5p5DenDuoi7 +
      srvBrackets.tu7DenDuoi8p5 +
      srvBrackets.tu8p5;

    const calcBrackets = {
      duoi4: 0,
      tu4DenDuoi5p5: 0,
      tu5p5DenDuoi7: 0,
      tu7DenDuoi8p5: 0,
      tu8p5: 0
    };
    for (const b of bins) {
      calcBrackets[b.band] += b.soLuong;
    }

    const bracketsRaw = srvBracketSum === total && total > 0 ? srvBrackets : calcBrackets;

    // Split all 9 official PTIT letter grades separately from danhSachDiem
    const letterDefs = [
      { key: 'A+', label: 'Xuất sắc', range: '≥9', letter: 'A+', color: '#eab308' },
      { key: 'A', label: 'Giỏi', range: '8.5', letter: 'A', color: '#10b981' },
      { key: 'B+', label: 'Khá giỏi', range: '8.0', letter: 'B+', color: '#2563eb' },
      { key: 'B', label: 'Khá', range: '7–7.5', letter: 'B', color: '#06b6d4' },
      { key: 'C+', label: 'TB khá', range: '6.5', letter: 'C+', color: '#8b5cf6' },
      { key: 'C', label: 'Trung bình', range: '5.5–6', letter: 'C', color: '#f97316' },
      { key: 'D+', label: 'TB yếu', range: '5.0', letter: 'D+', color: '#c2410c' },
      { key: 'D', label: 'Yếu', range: '4–4.5', letter: 'D', color: '#ef4444' },
      { key: 'F', label: 'Không đạt', range: '<4', letter: 'F', color: '#991b1b' }
    ];
    const letterCounts = {};
    for (const d of letterDefs) letterCounts[d.key] = 0;
    for (const b of bins) {
      if (letterCounts[b.letter] !== undefined) letterCounts[b.letter] += b.soLuong;
    }
    const letterTotal = sumFromBins > 0 ? sumFromBins : total;
    const letterBrackets = letterDefs.map((d) => ({
      ...d,
      count: letterCounts[d.key],
      pct: letterTotal > 0 ? round((letterCounts[d.key] / letterTotal) * 100, 1) : 0
    }));

    const brackets = [
      {
        key: 'tu8p5',
        label: 'Giỏi / Xuất sắc',
        range: '≥ 8.5',
        letter: 'A / A+',
        count: bracketsRaw.tu8p5,
        pct: total > 0 ? round((bracketsRaw.tu8p5 / total) * 100, 1) : 0,
        color: '#10b981'
      },
      {
        key: 'tu7DenDuoi8p5',
        label: 'Khá',
        range: '7.0 – < 8.5',
        letter: 'B / B+',
        count: bracketsRaw.tu7DenDuoi8p5,
        pct: total > 0 ? round((bracketsRaw.tu7DenDuoi8p5 / total) * 100, 1) : 0,
        color: '#2563eb'
      },
      {
        key: 'tu5p5DenDuoi7',
        label: 'Trung bình',
        range: '5.5 – < 7.0',
        letter: 'C / C+',
        count: bracketsRaw.tu5p5DenDuoi7,
        pct: total > 0 ? round((bracketsRaw.tu5p5DenDuoi7 / total) * 100, 1) : 0,
        color: '#f97316'
      },
      {
        key: 'tu4DenDuoi5p5',
        label: 'TB yếu',
        range: '4.0 – < 5.5',
        letter: 'D / D+',
        count: bracketsRaw.tu4DenDuoi5p5,
        pct: total > 0 ? round((bracketsRaw.tu4DenDuoi5p5 / total) * 100, 1) : 0,
        color: '#ef4444'
      },
      {
        key: 'duoi4',
        label: 'Không đạt',
        range: '< 4.0',
        letter: 'F',
        count: bracketsRaw.duoi4,
        pct: total > 0 ? round((bracketsRaw.duoi4 / total) * 100, 1) : 0,
        color: '#991b1b'
      }
    ];

    const failCount = bracketsRaw.duoi4;
    const passCount = Math.max(0, total - failCount);
    const passRate = total > 0 ? round((passCount / total) * 100, 1) : 0;
    const failRate = total > 0 ? round((failCount / total) * 100, 1) : 0;

    // Attendance metrics (populated mostly on exam tab)
    const attendance = {
      duDieuKien: toNum(raw.duDieuKien, 0),
      thamGiaThi: toNum(raw.thamGiaThi, 0),
      khongDuThi: toNum(raw.khongDuThi, 0)
    };
    attendance.hasData =
      attendance.duDieuKien > 0 || attendance.thamGiaThi > 0 || attendance.khongDuThi > 0;

    return {
      bins,
      total,
      avg,
      median,
      doLechChuan,
      min,
      max,
      diemNhieuNhat,
      modeCount,
      modeScores: modeBins.map((b) => b.diem),
      q1: round(calcQ1, 2),
      q2: median,
      q3: round(calcQ3, 2),
      iqr: round(calcQ3 - calcQ1, 2),
      brackets,
      bracketsMap: bracketsRaw,
      letterBrackets,
      letterCounts,
      passCount,
      passRate,
      failCount,
      failRate,
      attendance,
      maxBinCount: maxCount,
      hasData: total > 0 && sumFromBins > 0
    };
  }

  /**
   * Compute a student's standing within a normalized stats block
   */
  function computeMyPosition(block, rawScore) {
    const score = toNum(rawScore);
    if (!block || !block.hasData || score === null) return null;

    let higherCount = 0;
    let equalCount = 0;
    let lowerCount = 0;

    // Find exact or nearest bin for the student's score
    const exactBin = block.bins.find((b) => Math.abs(b.diem - score) < 0.001) || null;
    let matchedBin = exactBin;
    if (!matchedBin && block.bins.length > 0) {
      let bestDist = Infinity;
      for (const b of block.bins) {
        const dist = Math.abs(b.diem - score);
        if (dist < bestDist) {
          bestDist = dist;
          matchedBin = b;
        }
      }
    }

    const isApproximateBin = !exactBin && Boolean(matchedBin);
    const refDiem = matchedBin ? matchedBin.diem : score;

    for (const b of block.bins) {
      if (b.diem > refDiem + 0.001) {
        higherCount += b.soLuong;
      } else if (Math.abs(b.diem - refDiem) <= 0.001) {
        equalCount += b.soLuong;
      } else {
        lowerCount += b.soLuong;
      }
    }

    const total = block.total || 1;
    const rank = higherCount + 1;
    const beatPct = round((lowerCount / total) * 100, 1);
    const atOrAbovePct = round(((lowerCount + equalCount) / total) * 100, 1);
    const topPct = round((rank / total) * 100, 1);
    const diffAvg = round(score - block.avg, 2);
    const diffMedian = round(score - block.median, 2);
    const zScore = block.doLechChuan > 0 ? round((score - block.avg) / block.doLechChuan, 2) : 0;

    return {
      score: round(score, 2),
      matchedBinScore: matchedBin ? matchedBin.diem : round(score, 2),
      isApproximateBin,
      letter: scoreToLetter(score),
      rank,
      total,
      higherCount,
      equalCount,
      lowerCount,
      beatPct,
      atOrAbovePct,
      topPct,
      diffAvg,
      diffMedian,
      zScore
    };
  }

  /**
   * Infer whether a URL/key refers to Điểm thi vs Điểm học phần
   */
  function inferTabHint(text) {
    if (!text) return null;
    const s = String(text).toLowerCase();
    if (/(diem[-_]?thi|cuoi[-_]?ky|ket[-_]?thuc|exam|loai=thi|type=thi|thongkediemthi)/i.test(s)) {
      return 'diemThi';
    }
    if (/(diem[-_]?hoc[-_]?phan|hoc[-_]?phan|tong[-_]?ket|loai=hp|type=hp|thongkediemhocphan|thongketongket)/i.test(s)) {
      return 'diemHocPhan';
    }
    return null;
  }

  /**
   * Extract course/class metadata from response object or URL
   */
  function extractMetaFromObj(rootObj, url) {
    const meta = {
      hocKy: null,
      hocPhan: null,
      tenHocPhan: null,
      lopTinChi: null,
      myScore: null
    };

    function scan(node, depth) {
      if (!node || typeof node !== 'object' || depth > 5) return;
      if (Array.isArray(node)) return;

      for (const [k, v] of Object.entries(node)) {
        if (v === null || v === undefined) continue;
        if (typeof v === 'string' || typeof v === 'number') {
          const kl = k.toLowerCase();
          if (!meta.hocKy && /^(ma)?(hoc|ky)ky|kyhoc$/.test(kl)) meta.hocKy = String(v);
          if (!meta.hocPhan && /^(ma)?(mon|hoc)phan$|^mamonhoc$/.test(kl)) meta.hocPhan = String(v);
          if (!meta.tenHocPhan && /^ten(mon|hoc)phan$|^tenmonhoc$/.test(kl)) meta.tenHocPhan = String(v);
          if (!meta.lopTinChi && /^(ma)?loptinchi$/.test(kl)) meta.lopTinChi = String(v);
          if (
            meta.myScore === null &&
            /^(diemcuaban|diemsinhvien|diemsv|diemtongket|diemhe10|diemhocphan|diemthi|diemcuauser|myscore|userscore|studentscore)$/.test(kl) &&
            toNum(v) !== null &&
            toNum(v) >= 0 &&
            toNum(v) <= 10
          ) {
            meta.myScore = toNum(v);
          }
        } else if (typeof v === 'object' && !Array.isArray(v)) {
          scan(v, depth + 1);
        }
      }
    }

    scan(rootObj, 0);

    // Also inspect URL query params if present
    if (url) {
      try {
        const parsed = new URL(url, 'https://slink.ptit.edu.vn');
        const sp = parsed.searchParams;
        if (!meta.hocKy) meta.hocKy = sp.get('maKyHoc') || sp.get('kyHoc') || sp.get('hocKy');
        if (!meta.hocPhan) meta.hocPhan = sp.get('maHocPhan') || sp.get('maMonHoc') || sp.get('hocPhan');
        if (!meta.lopTinChi) meta.lopTinChi = sp.get('maLopTinChi') || sp.get('lopTinChi');
      } catch (_) {
        // Ignore URL parse issues
      }
    }

    return meta;
  }

  /**
   * Extract grade distribution structure from any S-Link API response JSON.
   * Supports:
   *  - Direct stats block with sibling `thongKeToanTruong` (user's exact packet)
   *  - Wrapped in `{ data: ... }` or `{ result: ... }`
   *  - Separate `thongKeLopTinChi` / `thongKeToanTruong`
   *  - Dual-tab responses containing both `diemThi` and `diemHocPhan`
   */
  function extractPayload(rawJson, requestMeta = {}) {
    if (!rawJson || typeof rawJson !== 'object') return null;

    const rootObj =
      rawJson.data && typeof rawJson.data === 'object' && !Array.isArray(rawJson.data)
        ? rawJson.data
        : rawJson.result && typeof rawJson.result === 'object' && !Array.isArray(rawJson.result)
        ? rawJson.result
        : rawJson;

    const meta = extractMetaFromObj(rawJson, requestMeta.url);
    const urlTabHint = inferTabHint((requestMeta.url || '') + ' ' + (requestMeta.requestBody || ''));

    // Collect all candidate stats blocks in the object tree
    const found = [];
    function walk(node, path, depth) {
      if (!node || typeof node !== 'object' || depth > 6) return;
      if (Array.isArray(node)) {
        node.forEach((item, idx) => walk(item, path.concat(String(idx)), depth + 1));
        return;
      }

      if (isStatsBlock(node)) {
        found.push({ path: path.join('.'), key: path[path.length - 1] || 'root', block: node });
      }

      for (const [k, v] of Object.entries(node)) {
        if (k === 'danhSachDiem') continue;
        if (v && typeof v === 'object') {
          walk(v, path.concat(k), depth + 1);
        }
      }
    }

    walk(rootObj, [], 0);
    if (found.length === 0) return null;

    const isSchoolKey = (str) => /toantruong|toanhocphan|toanmon|school|all|course/i.test(str);

    // Check if response explicitly separates diemThi and diemHocPhan
    const tabBuckets = {
      diemThi: { lopTinChi: null, toanHocPhan: null },
      diemHocPhan: { lopTinChi: null, toanHocPhan: null }
    };
    let hasExplicitTabs = false;

    for (const item of found) {
      const th = inferTabHint(item.path);
      if (th) {
        hasExplicitTabs = true;
        const norm = normalizeBlock(item.block);
        if (isSchoolKey(item.path)) {
          tabBuckets[th].toanHocPhan = norm;
        } else {
          tabBuckets[th].lopTinChi = norm;
        }
      }
    }

    // Default pair extraction (matches user's exact JSON shape!)
    let lopTinChi = null;
    let toanHocPhan = null;

    for (const item of found) {
      const norm = normalizeBlock(item.block);
      if (!norm) continue;
      if (isSchoolKey(item.key) || isSchoolKey(item.path)) {
        if (!toanHocPhan) toanHocPhan = norm;
      } else {
        if (!lopTinChi) lopTinChi = norm;
      }
    }

    // Fallback: if only one block existed under a school key, expose it cleanly
    if (!lopTinChi && toanHocPhan) {
      lopTinChi = toanHocPhan;
    }

    return {
      lopTinChi,
      toanHocPhan,
      byTab: hasExplicitTabs ? tabBuckets : null,
      tabHint: urlTabHint,
      meta,
      raw: rawJson,
      url: requestMeta.url || '',
      timestamp: requestMeta.timestamp || Date.now()
    };
  }

  /**
   * PTIT standard 10-point -> 4.0 GPA scale conversion
   */
  function foldVi(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * PTIT non-GPA courses:
   * - Soft-skill courses (Kỹ năng thuyết trình, Kỹ năng làm việc nhóm, Kỹ năng đổi mới sáng tạo, SKD/KNM...)
   * - Physical Education (Giáo dục thể chất, BAS1106..BAS1111, GDTC)
   * - National Defense Education (Giáo dục quốc phòng, BAS1105, GDQP)
   * - Pass/Exempt/Incomplete grades (P, X, W, I, M, R)
   */
  function isNonGpaCourse(course) {
    if (!course) return false;
    const grade = String(course.diemChu || '').trim().toUpperCase();
    if (grade && /^(P|X|W|I|M|R)$/.test(grade)) return true;

    const code = String(course.maHocPhan || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code) {
      // Soft-skill 1-credit codes (exclude SKD1108 "Phương pháp luận nghiên cứu khoa học" which is 2 TC & counts in GPA)
      if (/^(KNM|GDTC|GDQP)\d*/.test(code)) return true;
      if (/^SKD110[1-4]$/.test(code) || /^SKD1111$/.test(code)) return true;
      if (/^BAS110[5-9]$/.test(code) || /^BAS111[01]$/.test(code)) return true;
    }

    const name = foldVi(course.tenHocPhan || course.name || '');
    if (name) {
      if (/^k[iy]\s*nang\b/.test(name)) return true;
      if (/\bk[iy]\s*nang\s*(mem|thuyet\s*trinh|lam\s*viec\s*nhom|doi\s*moi|sang\s*tao|giao\s*tiep|tao\s*lap|khoi\s*nghiep|hoc\s*tap|nghe\s*nghiep|tu\s*duy|quan\s*ly|so)\b/.test(name)) {
        return true;
      }
      if (/giao\s*duc\s*(the\s*chat|quoc\s*phong)/.test(name)) return true;
      if (/quoc\s*phong\s*(va\s*)?an\s*ninh/.test(name)) return true;
      if (/\bthe\s*chat\s*\d/.test(name)) return true;
    }

    return false;
  }

  const LETTER_TO_GPA4 = {
    'A+': 4.0,
    A: 3.7,
    'B+': 3.5,
    B: 3.0,
    'C+': 2.5,
    C: 2.0,
    'D+': 1.5,
    D: 1.0,
    F: 0.0
  };

  const LETTER_TO_APPROX_10 = {
    'A+': 9.5,
    A: 8.7,
    'B+': 8.2,
    B: 7.5,
    'C+': 6.7,
    C: 6.0,
    'D+': 5.2,
    D: 4.5,
    F: 2.5
  };

  function letterToGpa4(letter) {
    const k = String(letter || '').trim().toUpperCase();
    return LETTER_TO_GPA4[k] !== undefined ? LETTER_TO_GPA4[k] : null;
  }

  function letterToApproxScore10(letter) {
    const k = String(letter || '').trim().toUpperCase();
    return LETTER_TO_APPROX_10[k] !== undefined ? LETTER_TO_APPROX_10[k] : null;
  }

  function scoreToGpa4(score) {
    const s = toNum(score, -1);
    if (s < 0) return null;
    if (s >= 9.0) return 4.0;
    if (s >= 8.5) return 3.7;
    if (s >= 8.0) return 3.5;
    if (s >= 7.0) return 3.0;
    if (s >= 6.5) return 2.5;
    if (s >= 5.5) return 2.0;
    if (s >= 5.0) return 1.5;
    if (s >= 4.0) return 1.0;
    return 0.0;
  }

  /**
   * Standard Normal CDF Phi(z) — Abramowitz & Stegun 7.1.26 (error < 1.5e-7)
   */
  function normalCdf(z) {
    if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
    const sign = z < 0 ? -1 : 1;
    const x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const y =
      1 -
      (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
        0.254829592) *
        t) *
        Math.exp(-x * x);
    return 0.5 * (1 + sign * y);
  }

  /**
   * Inverse Standard Normal CDF Phi^-1(p) — Acklam's rational approximation
   */
  function normalInv(p) {
    if (p <= 0) return -8;
    if (p >= 1) return 8;
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pLow = 0.02425;
    const pHigh = 1 - pLow;
    let q, r;
    if (p < pLow) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (p <= pHigh) {
      q = p - 0.5;
      r = q * q;
      return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
        (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    }
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }

  /**
   * Compute 4.0-scale GPA mean, stdDev, and empirical standing from a danhSachDiem array
   */
  function computeGpa4Moments(bins, myScore10) {
    if (!Array.isArray(bins) || !bins.length) return null;
    let total = 0;
    let sum = 0;
    for (const b of bins) {
      const sl = Math.max(0, Math.round(toNum(b.soLuong, 0)));
      const g4 = scoreToGpa4(b.diem);
      if (sl <= 0 || g4 === null) continue;
      total += sl;
      sum += sl * g4;
    }
    if (total <= 0) return null;
    const mean = sum / total;
    let varSum = 0;
    for (const b of bins) {
      const sl = Math.max(0, Math.round(toNum(b.soLuong, 0)));
      const g4 = scoreToGpa4(b.diem);
      if (sl <= 0 || g4 === null) continue;
      varSum += sl * Math.pow(g4 - mean, 2);
    }
    const sd = Math.sqrt(varSum / total);

    // Compute empirical discrete 4.0 quantiles for single-course accuracy
    const empQuantile4 = (q) => {
      const target = Math.max(1, Math.ceil(q * total));
      let acc = 0;
      const sorted = bins.slice().sort((a, b) => toNum(a.diem, 0) - toNum(b.diem, 0));
      for (const b of sorted) {
        const sl = Math.max(0, Math.round(toNum(b.soLuong, 0)));
        const g4 = scoreToGpa4(b.diem);
        if (sl <= 0 || g4 === null) continue;
        acc += sl;
        if (acc >= target) return g4;
      }
      return 4.0;
    };

    let higherCount = 0;
    let equalCount = 0;
    if (myScore10 !== null && myScore10 !== undefined) {
      const myG4 = scoreToGpa4(myScore10);
      // Compare using bin 10-point score (with nearest 0.5 bin for decimals)
      let matched = bins.find((b) => Math.abs(toNum(b.diem, -9) - myScore10) < 0.001);
      if (!matched) {
        let best = Infinity;
        for (const b of bins) {
          const dist = Math.abs(toNum(b.diem, -9) - myScore10);
          if (dist < best) {
            best = dist;
            matched = b;
          }
        }
      }
      const refDiem = matched ? toNum(matched.diem, myScore10) : myScore10;
      for (const b of bins) {
        const sl = Math.max(0, Math.round(toNum(b.soLuong, 0)));
        const bd = toNum(b.diem, 0);
        if (bd > refDiem + 0.001) higherCount += sl;
        else if (Math.abs(bd - refDiem) <= 0.001) equalCount += sl;
      }
      return {
        total,
        mean,
        sd,
        myG4,
        higherCount,
        equalCount,
        higherPct: round((higherCount / total) * 100, 1),
        empQ95: empQuantile4(0.95),
        empQ92: empQuantile4(0.92),
        empQ90: empQuantile4(0.9)
      };
    }

    return {
      total,
      mean,
      sd,
      myG4: null,
      higherCount: 0,
      equalCount: 0,
      higherPct: 0,
      empQ95: empQuantile4(0.95),
      empQ92: empQuantile4(0.92),
      empQ90: empQuantile4(0.9)
    };
  }

  /**
   * Truncated Normal on [0, 4.0] helper for realistic cohort GPA rank & scholarship cutoffs
   */
  function evalTruncatedCohort(myGpa4, mean, sd, cohortSize, targetTopPct, singleCourseMoments) {
    const N = Math.max(2, Math.round(toNum(cohortSize, 50)));
    const pctTarget = Math.max(1, Math.min(50, toNum(targetTopPct, 8)));

    // Handle degenerate zero-variance case
    const effSd = Math.max(0.08, sd);
    const phi0 = normalCdf((0 - mean) / effSd);
    const phi4 = normalCdf((4.0 - mean) / effSd);
    const denom = Math.max(1e-6, phi4 - phi0);

    const cdfTrunc = (x) => {
      if (x <= 0) return 0;
      if (x >= 4.0) return 1;
      return Math.max(0, Math.min(1, (normalCdf((x - mean) / effSd) - phi0) / denom));
    };

    const invTrunc = (q) => {
      const clampedQ = Math.max(0.0001, Math.min(0.9999, q));
      const pRaw = phi0 + clampedQ * denom;
      const val = mean + effSd * normalInv(pRaw);
      return round(Math.max(0, Math.min(4.0, val)), 2);
    };

    // For a single course, use empirical standing & blend empirical discrete cutoffs with smooth model
    let probHigher = 1 - cdfTrunc(myGpa4);
    let cutoff5 = invTrunc(0.95);
    let cutoff8 = invTrunc(0.92);
    let cutoff10 = invTrunc(0.90);
    let cutoffTarget = invTrunc(1 - pctTarget / 100);

    if (singleCourseMoments && singleCourseMoments.total > 0) {
      probHigher = singleCourseMoments.higherCount / singleCourseMoments.total;
      if (singleCourseMoments.empQ95 !== undefined) {
        cutoff5 = round(Math.min(4.0, (cutoff5 + singleCourseMoments.empQ95) / 2), 2);
        cutoff8 = round(Math.min(cutoff5, (cutoff8 + singleCourseMoments.empQ92) / 2), 2);
        cutoff10 = round(Math.min(cutoff8, (cutoff10 + singleCourseMoments.empQ90) / 2), 2);
        const empTarget =
          pctTarget <= 5
            ? singleCourseMoments.empQ95
            : pctTarget <= 8
            ? singleCourseMoments.empQ92
            : singleCourseMoments.empQ90;
        cutoffTarget = round(Math.min(4.0, (cutoffTarget + empTarget) / 2), 2);
      }
    }
    if (myGpa4 >= 4.0) probHigher = 0;

    // Guarantee monotonic cutoffs
    cutoff8 = Math.min(cutoff5, cutoff8);
    cutoff10 = Math.min(cutoff8, cutoff10);

    const estHigher = Math.max(0, Math.min(N - 1, Math.round(probHigher * (N - 1))));
    const estRank = estHigher + 1;
    const estTopPct = round((estRank / N) * 100, 1);

    const deltaToTarget = round(Math.max(0, cutoffTarget - myGpa4), 2);
    const seatsTarget = Math.max(1, Math.round((N * pctTarget) / 100));

    let tier = 'outside';
    if (estTopPct <= 5 || myGpa4 >= cutoff5) tier = 'top5';
    else if (estTopPct <= pctTarget || myGpa4 >= cutoffTarget) tier = 'inTarget';
    else if (deltaToTarget <= 0.15) tier = 'close';

    return {
      cohortSize: N,
      targetTopPct: pctTarget,
      seatsTarget,
      cohortMean4: round(mean, 2),
      cohortSd4: round(effSd, 2),
      probHigherPct: round(probHigher * 100, 1),
      estHigher,
      estRank,
      estTopPct,
      cutoff5,
      cutoff8,
      cutoff10,
      cutoffTarget,
      deltaToTarget,
      tier
    };
  }

  /**
   * Estimate how many peers rank higher in both the administrative class (e.g. 50 SV)
   * and the full major/cohort (e.g. 300 SV), plus required GPA cutoffs for scholarships.
   * Excludes PTIT non-GPA courses (soft skills, GDTC, GDQP).
   * Uses anonymous aggregate grade distributions only (inter-course correlation rho = 0.50).
   */
  function estimateScholarshipRank(courseItems, options = {}) {
    const rho = toNum(options.correlation, 0.5);
    const classSize = Math.max(5, Math.round(toNum(options.classSize, 50)));
    const classTopPct = toNum(options.classTopPct, 8);
    const majorTopPct = toNum(options.majorTopPct, 10);

    const valid = [];
    const excludedCourses = [];
    const schoolTotals = [];

    for (const item of courseItems || []) {
      if (isNonGpaCourse(item)) {
        excludedCourses.push(item.tenHocPhan || item.maHocPhan || 'Môn không tính GPA');
        continue;
      }

      let my10 = toNum(item.myScore10);
      let my4 = item.myGpa4 !== undefined && item.myGpa4 !== null ? toNum(item.myGpa4) : null;
      if (my4 === null && item.diemChu) my4 = letterToGpa4(item.diemChu);
      if (my10 === null && item.diemChu) my10 = letterToApproxScore10(item.diemChu);
      if (my4 === null && my10 !== null) my4 = scoreToGpa4(my10);
      if (my10 === null || my4 === null) continue;

      const tc = Math.max(1, toNum(item.soTinChi, 3));
      const lopM = computeGpa4Moments(item.lopBins, my10);
      const toanM = computeGpa4Moments(item.toanBins, my10);
      if (!lopM && !toanM) continue;

      if (toanM && toanM.total > 0) schoolTotals.push(toanM.total);

      valid.push({
        maHocPhan: item.maHocPhan || '',
        tenHocPhan: item.tenHocPhan || '',
        hocKy: item.hocKy || '',
        soTinChi: tc,
        myScore10: round(my10, 2),
        myGpa4: my4,
        isApproxScore: Boolean(item.isApproxScore),
        lopM: lopM || toanM,
        toanM: toanM || lopM
      });
    }

    if (!valid.length) return null;

    // Smart major/cohort size estimate:
    // Specialized courses usually have 60–700 SV (true major/cohort size).
    // University-wide general courses (1,500–4,500 SV) represent ALL majors, so default to 300 SV (~6 classes).
    let autoMajorSize = 300;
    const majorSizedTotals = schoolTotals.filter((t) => t >= classSize && t <= 700);
    if (majorSizedTotals.length) {
      const sortedTotals = majorSizedTotals.slice().sort((a, b) => a - b);
      autoMajorSize = sortedTotals[Math.floor(sortedTotals.length / 2)];
    } else if (schoolTotals.length) {
      const minTotal = Math.min(...schoolTotals);
      autoMajorSize = minTotal <= 700 ? Math.max(classSize, minTotal) : 300;
    }
    const majorSize =
      options.majorSize !== null && options.majorSize !== undefined && toNum(options.majorSize) > 0
        ? Math.max(5, Math.round(toNum(options.majorSize)))
        : autoMajorSize;

    // Compute weighted user GPA and correlated cohort mean & variance for a distribution accessor
    function aggregate(accessor) {
      let wSum = 0;
      let myG4Sum = 0;
      let my10Sum = 0;
      let muSum = 0;

      for (const c of valid) {
        const m = accessor(c);
        wSum += c.soTinChi;
        myG4Sum += c.soTinChi * c.myGpa4;
        my10Sum += c.soTinChi * c.myScore10;
        muSum += c.soTinChi * m.mean;
      }

      let varNum = 0;
      for (let i = 0; i < valid.length; i++) {
        const wi = valid[i].soTinChi;
        const si = accessor(valid[i]).sd;
        varNum += wi * wi * si * si;
        for (let j = i + 1; j < valid.length; j++) {
          const wj = valid[j].soTinChi;
          const sj = accessor(valid[j]).sd;
          varNum += 2 * rho * wi * wj * si * sj;
        }
      }

      return {
        totalCredits: wSum,
        myGpa4: round(myG4Sum / wSum, 2),
        myGpa10: round(my10Sum / wSum, 2),
        mean: muSum / wSum,
        sd: Math.sqrt(varNum) / wSum
      };
    }

    const lopAgg = aggregate((c) => c.lopM);
    const toanAgg = aggregate((c) => c.toanM);

    const adminClass = evalTruncatedCohort(
      lopAgg.myGpa4,
      lopAgg.mean,
      lopAgg.sd,
      classSize,
      classTopPct,
      valid.length === 1 ? valid[0].lopM : null
    );
    const majorCohort = evalTruncatedCohort(
      toanAgg.myGpa4,
      toanAgg.mean,
      toanAgg.sd,
      majorSize,
      majorTopPct,
      valid.length === 1 ? valid[0].toanM : null
    );

    const breakdown = valid
      .map((c) => {
        const diffLop = round(c.myGpa4 - c.lopM.mean, 2);
        const diffToan = round(c.myGpa4 - c.toanM.mean, 2);
        return {
          maHocPhan: c.maHocPhan,
          tenHocPhan: c.tenHocPhan,
          hocKy: c.hocKy,
          soTinChi: c.soTinChi,
          myScore10: c.myScore10,
          myGpa4: c.myGpa4,
          lopHigher: c.lopM.higherCount,
          lopTotal: c.lopM.total,
          lopHigherPct: c.lopM.higherPct,
          toanHigher: c.toanM.higherCount,
          toanTotal: c.toanM.total,
          toanHigherPct: c.toanM.higherPct,
          diffLop,
          diffToan
        };
      })
      .sort((a, b) => a.toanHigherPct - b.toanHigherPct);

    return {
      courseCount: valid.length,
      excludedCount: excludedCourses.length,
      excludedCourses,
      isLowSample: valid.length < 3,
      totalCredits: lopAgg.totalCredits,
      myGpa4: lopAgg.myGpa4,
      myGpa10: lopAgg.myGpa10,
      correlation: rho,
      autoMajorSize,
      adminClass,
      majorCohort,
      breakdown
    };
  }

  const api = {
    DEFAULT_SCORES,
    isStatsBlock,
    isNonGpaCourse,
    letterToGpa4,
    letterToApproxScore10,
    scoreToLetter,
    scoreToGpa4,
    scoreToBandKey,
    normalizeBlock,
    computeMyPosition,
    estimateScholarshipRank,
    extractPayload,
    inferTabHint,
    round
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.PPDStats = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
