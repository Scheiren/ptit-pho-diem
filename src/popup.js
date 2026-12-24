(function () {
  'use strict';

  const HISTORY_KEY = 'ppd_history_v1';
  const CRAWL_KEY = 'ppd_crawled_courses_v1';
  const QLDT_KEY = 'ppd_qldt_scores_v1';

  const historyListEl = document.getElementById('history-list');
  const valQldt = document.getElementById('val-qldt');
  const valGpa = document.getElementById('val-gpa');
  const valCrawl = document.getElementById('val-crawl');
  const btnClear = document.getElementById('btn-clear');
  const btnOpenSlink = document.getElementById('btn-open-slink');

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderHistory(list) {
    if (!Array.isArray(list) || list.length === 0) {
      historyListEl.innerHTML = '<div class="empty">Chưa có môn nào được mở trên S-Link.</div>';
      return;
    }

    historyListEl.innerHTML = list
      .map((item) => {
        const rawLtc = String(item.meta?.lopTinChi || '').trim();
        const rawHp = String(item.meta?.hocPhan || '').trim();
        const isBogus = (s) => !s || /^(lớp tín chỉ|học phần|toàn học phần|học kỳ)$/i.test(s);
        const title = !isBogus(rawLtc) ? rawLtc : !isBogus(rawHp) ? rawHp : 'Học phần';
        const tabLabel = item.meta?.tab === 'diemThi' ? 'Điểm thi' : 'Điểm học phần';
        const avg = item.summary?.lopAvg ?? '—';
        const med = item.summary?.lopMedian ?? '—';
        const total = item.summary?.lopTotal || item.summary?.toanTotal || 0;
        const my = item.meta?.myScore !== null && item.meta?.myScore !== undefined
          ? ` · <b style="color:#c8102e">Bạn: ${esc(item.meta.myScore)}</b>`
          : '';
        return `
          <div class="history-item">
            <div class="item-top">
              <span class="item-title">${esc(title)}</span>
              <span class="item-tab">${esc(tabLabel)}</span>
            </div>
            <div class="item-sub">
              TB: <b>${esc(avg)}</b> · TV: <b>${esc(med)}</b> · ${total} SV${my}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function load() {
    if (!chrome || !chrome.storage || !chrome.storage.local) return;
    chrome.storage.local.get([HISTORY_KEY, CRAWL_KEY, QLDT_KEY], (res) => {
      if (chrome.runtime && chrome.runtime.lastError) return;

      renderHistory(res[HISTORY_KEY] || []);

      const crawled = Array.isArray(res[CRAWL_KEY]) ? res[CRAWL_KEY] : [];
      const crawledOk = crawled.filter((c) => c.status === 'ok').length;
      valCrawl.textContent = `${crawledOk} môn`;

      const qldt = res[QLDT_KEY];
      if (qldt && Array.isArray(qldt.courses) && window.PPDQldt) {
        const g = window.PPDQldt.computeGpaSummary(qldt.courses);
        valQldt.textContent = `${g.gradedCount} môn`;
        valGpa.textContent = g.gpa4 !== null ? `${g.gpa4} / ${g.gpa10}` : '—';
      }
    });
  }

  btnClear.addEventListener('click', () => {
    chrome.storage.local.set({ [HISTORY_KEY]: [] }, () => renderHistory([]));
  });

  btnOpenSlink.addEventListener('click', () => {
    chrome.tabs.create({ url: 'https://slink.ptit.edu.vn/hoc-tap/tien-trinh-hoc-tap' });
  });

  load();
})();
