/**
 * PTIT S-Link Phổ Điểm - QLDT Transcript Importer & GPA Target Analyzer
 * Pure-JS, zero-dependency parser for qldt.ptit.edu.vn exports:
 *  - .xlsx (ZIP + XML parsed using native DecompressionStream & DOMParser)
 *  - .xls (HTML table exports from QLDT)
 *  - .csv / .tsv / direct copy-paste from QLDT web page or Excel
 */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'ppd_qldt_scores_v1';

  let cachedState = {
    importedAt: null,
    fileName: '',
    courses: []
  };

  function toNum(v) {
    if (v === null || v === undefined) return null;
    const s = String(v).trim().replace(',', '.');
    if (!s || s === '--' || s === '-') return null;
    const n = Number(s);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
  }

  function normCode(s) {
    return String(s || '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '');
  }

  function normName(s) {
    return String(s || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  /**
   * Convert QLDT semester header like "Học kỳ 2 - Năm học 2025 - 2026" -> "20252"
   */
  function parseSemesterHeader(text) {
    const t = String(text || '').trim();
    if (!t) return null;
    const m = t.match(/Học kỳ\s*(\d|hè|phụ)\s*[-–]\s*Năm học\s*(\d{4})\s*[-–]\s*(\d{4})/i);
    if (m) {
      const termNum = /^\d$/.test(m[1]) ? m[1] : '3';
      return {
        hocKyLabel: t,
        hocKyCode: `${m[2]}${termNum}`
      };
    }
    if (/^bảo lưu$/i.test(t)) {
      return { hocKyLabel: 'Bảo lưu', hocKyCode: 'BAOLUU' };
    }
    return null;
  }

  /**
   * Pure-JS minimal ZIP reader using DecompressionStream('deflate-raw')
   */
  async function unzipXlsx(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);

    // Locate End of Central Directory (EOCD: 0x06054b50)
    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) {
      throw new Error('Không đọc được cấu trúc ZIP của file .xlsx');
    }

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    let cdOffset = view.getUint32(eocdOffset + 16, true);
    const decoder = new TextDecoder('utf-8');
    const files = new Map();

    for (let idx = 0; idx < totalEntries; idx++) {
      if (view.getUint32(cdOffset, true) !== 0x02014b50) break;

      const compressionMethod = view.getUint16(cdOffset + 10, true);
      const compSize = view.getUint32(cdOffset + 20, true);
      const nameLen = view.getUint16(cdOffset + 28, true);
      const extraLen = view.getUint16(cdOffset + 30, true);
      const commentLen = view.getUint16(cdOffset + 32, true);
      const localHeaderOffset = view.getUint32(cdOffset + 42, true);

      const rawFileName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
      const fileName = rawFileName.replace(/\\/g, '/').replace(/^\//, '').toLowerCase();
      cdOffset += 46 + nameLen + extraLen + commentLen;

      // Only extract XML files needed for spreadsheet parsing
      if (!/\.xml$/i.test(fileName)) continue;

      const lNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
      const compData = bytes.subarray(dataStart, dataStart + compSize);

      if (compressionMethod === 0) {
        files.set(fileName, decoder.decode(compData));
      } else if (compressionMethod === 8) {
        if (typeof DecompressionStream !== 'function') {
          throw new Error('Trình duyệt không hỗ trợ DecompressionStream để giải nén .xlsx');
        }
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(compData);
        writer.close();
        const decompressed = await new Response(ds.readable).arrayBuffer();
        files.set(fileName, decoder.decode(decompressed));
      }
    }

    return files;
  }

  function colLettersToIndex(letters) {
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  /**
   * Convert an .xlsx ArrayBuffer into a 2D array of strings
   */
  async function parseXlsxToRows(arrayBuffer) {
    const files = await unzipXlsx(arrayBuffer);
    const parser = new DOMParser();

    // 1. Parse sharedStrings.xml if present
    const sharedStrings = [];
    const ssXml = files.get('xl/sharedstrings.xml');
    if (ssXml) {
      const ssDoc = parser.parseFromString(ssXml, 'application/xml');
      const siNodes = ssDoc.getElementsByTagName('si');
      for (let i = 0; i < siNodes.length; i++) {
        const tNodes = siNodes[i].getElementsByTagName('t');
        let str = '';
        for (let j = 0; j < tNodes.length; j++) {
          str += tNodes[j].textContent || '';
        }
        sharedStrings.push(str);
      }
    }

    // 2. Find first worksheet XML
    let sheetXml = files.get('xl/worksheets/sheet1.xml');
    if (!sheetXml) {
      for (const [k, v] of files.entries()) {
        if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(k)) {
          sheetXml = v;
          break;
        }
      }
    }
    if (!sheetXml) {
      throw new Error('Không tìm thấy dữ liệu sheet trong file .xlsx');
    }

    const sheetDoc = parser.parseFromString(sheetXml, 'application/xml');
    const rowNodes = sheetDoc.getElementsByTagName('row');
    const rows = [];

    for (let r = 0; r < rowNodes.length; r++) {
      const cellNodes = rowNodes[r].getElementsByTagName('c');
      const rowArr = [];

      for (let c = 0; c < cellNodes.length; c++) {
        const cell = cellNodes[c];
        const ref = cell.getAttribute('r') || '';
        const colMatch = ref.match(/^([A-Z]+)/i);
        const colIdx = colMatch ? colLettersToIndex(colMatch[1].toUpperCase()) : c;
        const type = cell.getAttribute('t') || '';

        let val = '';
        if (type === 's') {
          const vNode = cell.getElementsByTagName('v')[0];
          const sIdx = vNode ? Number(vNode.textContent) : -1;
          val = sIdx >= 0 && sIdx < sharedStrings.length ? sharedStrings[sIdx] : '';
        } else if (type === 'inlineStr') {
          const tNodes = cell.getElementsByTagName('t');
          for (let j = 0; j < tNodes.length; j++) val += tNodes[j].textContent || '';
        } else {
          const vNode = cell.getElementsByTagName('v')[0];
          val = vNode ? vNode.textContent || '' : '';
        }

        while (rowArr.length <= colIdx) rowArr.push('');
        rowArr[colIdx] = val.trim();
      }

      rows.push(rowArr);
    }

    return rows;
  }

  /**
   * Parse HTML table (.xls exported from QLDT) into 2D rows
   */
  function parseHtmlTableToRows(htmlText) {
    const doc = new DOMParser().parseFromString(htmlText, 'text/html');
    const trs = doc.querySelectorAll('tr');
    const rows = [];
    trs.forEach((tr) => {
      const cells = Array.from(tr.querySelectorAll('th, td')).map((td) =>
        (td.textContent || '').replace(/\s+/g, ' ').trim()
      );
      if (cells.length) rows.push(cells);
    });
    return rows;
  }

  /**
   * Parse CSV or TSV (also supports direct copy-paste from QLDT web table or Excel)
   */
  function parseDelimitedToRows(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '');
    const lines = clean.split(/\r?\n/);
    const sample = lines.slice(0, 10).join('\n');
    const sep = sample.includes('\t') ? '\t' : ',';

    const rows = [];
    for (const line of lines) {
      if (!line.trim()) continue;
      if (sep === '\t') {
        rows.push(line.split('\t').map((c) => c.trim()));
      } else {
        // Basic RFC-4180 CSV line parser
        const cols = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (inQuotes) {
            if (ch === '"' && line[i + 1] === '"') {
              cur += '"';
              i++;
            } else if (ch === '"') {
              inQuotes = false;
            } else {
              cur += ch;
            }
          } else if (ch === '"') {
            inQuotes = true;
          } else if (ch === ',') {
            cols.push(cur.trim());
            cur = '';
          } else {
            cur += ch;
          }
        }
        cols.push(cur.trim());
        rows.push(cols);
      }
    }
    return rows;
  }

  /**
   * Extract structured PTIT QLDT courses from normalized 2D rows
   */
  function extractCoursesFromRows(rows) {
    // Detect column indices from header row if present, defaulting to standard QLDT PTIT layout
    let col = {
      stt: 0,
      maMH: 1,
      nhom: 2,
      tenMH: 3,
      tinChi: 4,
      diemThi: 5,
      diemTK10: 6,
      diemTK4: 7,
      diemChu: 8
    };

    for (let i = 0; i < Math.min(rows.length, 8); i++) {
      const r = rows[i].map((c) => normName(c));
      const maIdx = r.findIndex((c) => c === 'ma mh' || c === 'ma hoc phan' || c === 'ma mon hoc');
      if (maIdx !== -1) {
        col.maMH = maIdx;
        const tenIdx = r.findIndex((c) => c.includes('ten mon') || c.includes('ten hoc phan'));
        const nhomIdx = r.findIndex((c) => c.includes('nhom'));
        const tcIdx = r.findIndex((c) => c.includes('tin chi'));
        const thiIdx = r.findIndex((c) => c === 'diem thi' || c.includes('diem thi'));
        const tk10Idx = r.findIndex((c) => c.includes('tk 10') || c.includes('he 10') || c.includes('diem tk 10'));
        const tk4Idx = r.findIndex((c) => c.includes('tk 4') || c.includes('he 4'));
        const chuIdx = r.findIndex((c) => c.includes('tk c') || c.includes('diem chu'));

        if (tenIdx !== -1) col.tenMH = tenIdx;
        if (nhomIdx !== -1) col.nhom = nhomIdx;
        if (tcIdx !== -1) col.tinChi = tcIdx;
        if (thiIdx !== -1) col.diemThi = thiIdx;
        if (tk10Idx !== -1) col.diemTK10 = tk10Idx;
        if (tk4Idx !== -1) col.diemTK4 = tk4Idx;
        if (chuIdx !== -1) col.diemChu = chuIdx;
        break;
      }
    }

    let currentSem = { hocKyLabel: '', hocKyCode: '' };
    const courses = [];

    for (const row of rows) {
      if (!row || !row.length) continue;
      const firstCell = String(row[0] || '').trim();
      const joined = row.join(' ').trim();
      if (!joined) continue;

      // Check semester header row
      const sem = parseSemesterHeader(firstCell) || parseSemesterHeader(joined);
      if (sem) {
        currentSem = sem;
        continue;
      }

      // Skip summary lines ("- Điểm trung bình...") and header lines
      if (firstCell.startsWith('-') || /^stt$/i.test(firstCell)) continue;

      const maMH = normCode(row[col.maMH]);
      // PTIT course code pattern: e.g., BAS1225, INT13173, TEL1447, BAS1105M, SKD1108
      if (!/^[A-Z]{2,6}\d{3,6}[A-Z0-9]*$/.test(maMH)) continue;

      const tenMH = String(row[col.tenMH] || '').trim();
      const nhom = String(row[col.nhom] || '').trim();
      const tinChi = toNum(row[col.tinChi]);
      const diemThi = toNum(row[col.diemThi]);
      const diemTK10 = toNum(row[col.diemTK10]);
      const diemTK4 = toNum(row[col.diemTK4]);
      const diemChu = String(row[col.diemChu] || '').trim().toUpperCase();

      // Build canonical S-Link class code when group & semester exist (e.g. BAS1225-20252-05)
      let lopTinChiGuess = '';
      if (currentSem.hocKyCode && currentSem.hocKyCode !== 'BAOLUU' && nhom && /^\d+$/.test(nhom)) {
        lopTinChiGuess = `${maMH}-${currentSem.hocKyCode}-${nhom.padStart(2, '0')}`;
      }

      courses.push({
        maHocPhan: maMH,
        tenHocPhan: tenMH,
        nhom,
        hocKyCode: currentSem.hocKyCode,
        hocKyLabel: currentSem.hocKyLabel,
        lopTinChiGuess,
        soTinChi: tinChi,
        diemThi,
        diemTK10,
        diemTK4,
        diemChu
      });
    }

    return courses;
  }

  /**
   * Parse an uploaded File (.xlsx, .xls, .csv, .tsv, .txt)
   */
  async function parseQldtFile(file) {
    if (!file) throw new Error('Chưa chọn tệp.');
    const name = file.name || '';
    const buf = await file.arrayBuffer();
    const head = new Uint8Array(buf.slice(0, 4));
    const isZip = head[0] === 0x50 && head[1] === 0x4b; // "PK"

    let rows;
    if (isZip || /\.xlsx$/i.test(name)) {
      rows = await parseXlsxToRows(buf);
    } else {
      const text = new TextDecoder('utf-8').decode(buf);
      if (/<table[\s>]/i.test(text) || /<tr[\s>]/i.test(text)) {
        rows = parseHtmlTableToRows(text);
      } else {
        rows = parseDelimitedToRows(text);
      }
    }

    const courses = extractCoursesFromRows(rows);
    if (!courses.length) {
      throw new Error('Không tìm thấy môn học nào đúng định dạng bảng điểm QLDT PTIT.');
    }

    return {
      importedAt: new Date().toISOString(),
      fileName: name,
      courses
    };
  }

  /**
   * Parse pasted QLDT text (copied directly from qldt.ptit.edu.vn or Excel)
   */
  function parseQldtText(text) {
    const rows = /<table[\s>]/i.test(text)
      ? parseHtmlTableToRows(text)
      : parseDelimitedToRows(text);
    const courses = extractCoursesFromRows(rows);
    if (!courses.length) {
      throw new Error('Không nhận diện được dòng điểm môn học nào từ văn bản đã dán.');
    }
    return {
      importedAt: new Date().toISOString(),
      fileName: 'Dán trực tiếp từ QLDT',
      courses
    };
  }

  function saveState(state) {
    cachedState = state || { importedAt: null, fileName: '', courses: [] };
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [STORAGE_KEY]: cachedState });
      }
    } catch (_) {}
    return cachedState;
  }

  function loadState(callback) {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get([STORAGE_KEY], (res) => {
          if (!chrome.runtime?.lastError && res && res[STORAGE_KEY]) {
            cachedState = res[STORAGE_KEY];
          }
          if (typeof callback === 'function') callback(cachedState);
        });
        return;
      }
    } catch (_) {}
    if (typeof callback === 'function') callback(cachedState);
  }

  function getState() {
    return cachedState;
  }

  /**
   * Look up imported QLDT record for a course by maHocPhan + hocKy / lopTinChi / tenHocPhan
   */
  function lookupCourse({ maHocPhan, tenHocPhan, hocKy, lopTinChi } = {}) {
    const list = cachedState && Array.isArray(cachedState.courses) ? cachedState.courses : [];
    if (!list.length) return null;

    const code = normCode(maHocPhan);
    const hk = String(hocKy || '').trim();
    const ltc = normCode(lopTinChi);
    const nm = normName(tenHocPhan);

    // 1. Exact match by lopTinChiGuess
    if (ltc) {
      const exactLtc = list.find((c) => c.lopTinChiGuess && normCode(c.lopTinChiGuess) === ltc);
      if (exactLtc) return exactLtc;
    }

    // 2. Match by maHocPhan + hocKyCode
    if (code && hk) {
      const exactSem = list.find(
        (c) => normCode(c.maHocPhan) === code && c.hocKyCode === hk && (c.diemTK10 !== null || c.diemThi !== null)
      );
      if (exactSem) return exactSem;
    }

    // 3. Match by maHocPhan (prefer non-Bảo lưu with scores, then any with scores)
    if (code) {
      const byCode = list.filter((c) => normCode(c.maHocPhan) === code);
      if (byCode.length) {
        return (
          byCode.find((c) => c.hocKyCode !== 'BAOLUU' && (c.diemTK10 !== null || c.diemThi !== null)) ||
          byCode.find((c) => c.diemTK10 !== null || c.diemThi !== null) ||
          byCode[0]
        );
      }
    }

    // 4. Fallback match by normalized Vietnamese course name
    if (nm) {
      const byName = list.filter((c) => normName(c.tenHocPhan) === nm);
      if (byName.length) {
        return (
          byName.find((c) => c.hocKyCode !== 'BAOLUU' && (c.diemTK10 !== null || c.diemThi !== null)) ||
          byName.find((c) => c.diemTK10 !== null || c.diemThi !== null) ||
          byName[0]
        );
      }
    }

    return null;
  }

  function isExcludedFromGpa(c) {
    if (!c) return true;
    if (root.PPDStats && typeof root.PPDStats.isNonGpaCourse === 'function') {
      if (root.PPDStats.isNonGpaCourse(c)) return true;
    } else {
      const g = String(c.diemChu || '').trim().toUpperCase();
      if (g && /^(P|X|W|I|M|R)$/.test(g)) return true;
      const code = normCode(c.maHocPhan);
      if (
        /^(KNM|GDTC|GDQP)\d*/.test(code) ||
        /^SKD110[1-4]$/.test(code) ||
        /^SKD1111$/.test(code) ||
        /^BAS110[5-9]$/.test(code) ||
        /^BAS111[01]$/.test(code)
      ) {
        return true;
      }
      const nm = normName(c.tenHocPhan);
      if (/^k[iy]\s*nang\b/.test(nm) || /giao\s*duc\s*(the\s*chat|quoc\s*phong)/.test(nm)) return true;
    }
    return false;
  }

  /**
   * Compute overall GPA summary from imported QLDT courses
   * (excludes non-GPA PTIT courses: GDTC, GDQP, Kỹ năng mềm / SKD...)
   */
  function computeGpaSummary(courses) {
    const list = Array.isArray(courses) ? courses : cachedState.courses || [];
    const best = new Map();
    let gradedCount = 0;
    let excludedNonGpaCount = 0;

    for (const c of list) {
      if (c.diemTK10 === null && c.diemThi === null) continue;
      gradedCount++;
      if (isExcludedFromGpa(c)) {
        excludedNonGpaCount++;
        continue;
      }
      if (!c.soTinChi || c.diemTK4 === null) continue;
      const prev = best.get(c.maHocPhan);
      if (!prev || (c.diemTK10 || 0) > (prev.diemTK10 || 0)) {
        best.set(c.maHocPhan, c);
      }
    }

    let tcSum = 0;
    let sum4 = 0;
    let sum10 = 0;
    for (const c of best.values()) {
      tcSum += c.soTinChi;
      sum4 += c.diemTK4 * c.soTinChi;
      sum10 += (c.diemTK10 || 0) * c.soTinChi;
    }

    return {
      totalRows: list.length,
      gradedCount,
      excludedNonGpaCount,
      gpaCredits: tcSum,
      gpa4: tcSum > 0 ? Math.round((sum4 / tcSum) * 100) / 100 : null,
      gpa10: tcSum > 0 ? Math.round((sum10 / tcSum) * 100) / 100 : null
    };
  }

  function gpa4ToApproxLetter(g) {
    if (g <= 0) return 'Đã đạt';
    if (g > 4.0) return '> 4.0';
    if (g >= 3.85) return '~A+';
    if (g >= 3.6) return '~A / A+';
    if (g >= 3.25) return '~B+ / A';
    if (g >= 2.8) return '~B / B+';
    if (g >= 2.25) return '~C+ / B';
    if (g >= 1.75) return '~C';
    if (g >= 1.25) return '~D+';
    return '~D';
  }

  /**
   * Compute required GPA over remaining credits to reach PTIT graduation tiers
   * (Khá >= 2.5, Giỏi >= 3.2, Xuất sắc >= 3.6) + top retake ROI recommendations.
   */
  function analyzeGpaTargets(courses, remainingCreditsOverride) {
    const list = Array.isArray(courses) ? courses : cachedState.courses || [];
    const bestGraded = new Map();
    const ungradedMap = new Map();
    const letterOrder = ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F'];
    const letterCounts = {};
    for (const l of letterOrder) letterCounts[l] = 0;

    let excludedNonGpaCount = 0;

    for (const c of list) {
      const code = normCode(c.maHocPhan);
      if (!code) continue;
      if (isExcludedFromGpa(c)) {
        if (c.diemTK10 !== null || c.diemThi !== null) excludedNonGpaCount++;
        continue;
      }
      if (c.diemTK10 === null && c.diemThi === null) {
        if (!bestGraded.has(code) && !ungradedMap.has(code) && c.soTinChi) {
          ungradedMap.set(code, c);
        }
        continue;
      }
      if (!c.soTinChi || c.diemTK4 === null) continue;
      const prev = bestGraded.get(code);
      if (!prev || (c.diemTK10 || 0) > (prev.diemTK10 || 0)) {
        bestGraded.set(code, c);
      }
    }

    // Remove any course from ungradedMap if it already has a graded record
    for (const code of bestGraded.keys()) ungradedMap.delete(code);

    let completedCredits = 0;
    let sum4 = 0;
    let sum10 = 0;
    for (const c of bestGraded.values()) {
      completedCredits += c.soTinChi;
      sum4 += c.diemTK4 * c.soTinChi;
      sum10 += (c.diemTK10 || 0) * c.soTinChi;
      if (letterCounts[c.diemChu] !== undefined) letterCounts[c.diemChu]++;
    }

    let ungradedCredits = 0;
    for (const c of ungradedMap.values()) ungradedCredits += c.soTinChi || 0;

    const currentGpa4 = completedCredits > 0 ? Math.round((sum4 / completedCredits) * 100) / 100 : 0;
    const currentGpa10 = completedCredits > 0 ? Math.round((sum10 / completedCredits) * 100) / 100 : 0;

    const remainingCredits =
      remainingCreditsOverride !== null &&
      remainingCreditsOverride !== undefined &&
      Number.isFinite(Number(remainingCreditsOverride)) &&
      Number(remainingCreditsOverride) > 0
        ? Math.round(Number(remainingCreditsOverride) * 10) / 10
        : ungradedCredits > 0
        ? ungradedCredits
        : Math.max(10, 120 - completedCredits);

    const totalCredits = completedCredits + remainingCredits;

    const tierDefs = [
      { key: 'kha', label: 'Khá', target: 2.5, color: '#3b82f6' },
      { key: 'gioi', label: 'Giỏi', target: 3.2, color: '#10b981' },
      { key: 'xuatSac', label: 'Xuất sắc', target: 3.6, color: '#c8102e' }
    ];

    const targets = tierDefs.map((t) => {
      const reqRaw = (t.target * totalCredits - sum4) / remainingCredits;
      const requiredGpa = Math.round(reqRaw * 100) / 100;
      let status = 'possible';
      if (requiredGpa <= 0) status = 'achieved';
      else if (requiredGpa > 4.0) status = 'impossible';
      else if (requiredGpa < 2.0) status = 'easy';

      const easterEgg =
        t.key === 'xuatSac' && requiredGpa < 2.0
          ? 'idk maybe vẽ hoa vào bài thi rồi nộp thôi:D'
          : '';

      return {
        key: t.key,
        label: t.label,
        target: t.target,
        color: t.color,
        requiredGpa,
        status,
        suggestedLetter: gpa4ToApproxLetter(requiredGpa),
        easterEgg
      };
    });

    // Top retake ROI candidates (improving lowest-GPA high-credit courses to A+ / 4.0)
    const retakeSuggestions = Array.from(bestGraded.values())
      .filter((c) => c.diemTK4 < 3.7)
      .map((c) => {
        const gainToAPlus =
          completedCredits > 0
            ? Math.round((((4.0 - c.diemTK4) * c.soTinChi) / completedCredits) * 1000) / 1000
            : 0;
        const gainToA =
          completedCredits > 0
            ? Math.round((((3.7 - c.diemTK4) * c.soTinChi) / completedCredits) * 1000) / 1000
            : 0;
        return {
          maHocPhan: c.maHocPhan,
          tenHocPhan: c.tenHocPhan,
          soTinChi: c.soTinChi,
          diemChu: c.diemChu,
          diemTK4: c.diemTK4,
          diemTK10: c.diemTK10,
          gainToAPlus,
          gainToA
        };
      })
      .sort((a, b) => b.gainToAPlus - a.gainToAPlus)
      .slice(0, 4);

    return {
      completedCredits,
      ungradedCredits,
      remainingCredits,
      totalCredits,
      currentGpa4,
      currentGpa10,
      gradedCourseCount: bestGraded.size,
      excludedNonGpaCount,
      letterOrder,
      letterCounts,
      targets,
      retakeSuggestions
    };
  }

  // Auto-load persisted QLDT data on script init
  loadState();

  const api = {
    parseQldtFile,
    parseQldtText,
    parseXlsxToRows,
    extractCoursesFromRows,
    saveState,
    loadState,
    getState,
    lookupCourse,
    computeGpaSummary,
    analyzeGpaTargets
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.PPDQldt = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
