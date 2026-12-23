/**
 * PTIT S-Link Phổ Điểm - MAIN World Network Interceptor
 * Lightweight hook for fetch() and XMLHttpRequest on slink.ptit.edu.vn.
 * Only parses and emits responses containing grade distribution markers.
 */
(function () {
  'use strict';

  if (window.__PTIT_PHO_DIEM_INJECTED__) return;
  window.__PTIT_PHO_DIEM_INJECTED__ = true;

  const MSG_SOURCE_INJECT = 'PTIT_PHO_DIEM_INJECT';
  const MSG_SOURCE_CONTENT = 'PTIT_PHO_DIEM_CONTENT';
  const MAX_BUFFER = 30;
  const buffer = [];

  function postToContent(type, extra) {
    try {
      window.postMessage(Object.assign({ source: MSG_SOURCE_INJECT, type }, extra || {}), '*');
    } catch (_) {}
  }

  function hasDistributionMarker(text) {
    if (typeof text !== 'string' || text.length < 16) return false;
    return (
      text.indexOf('danhSachDiem') !== -1 ||
      text.indexOf('thongKeToanTruong') !== -1 ||
      text.indexOf('diemNhieuNhat') !== -1 ||
      text.indexOf('doLechChuan') !== -1
    );
  }

  function emitPayload(json, meta) {
    const record = {
      id: 'ppd_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
      url: meta.url || '',
      method: meta.method || 'GET',
      requestBody: meta.requestBody || null,
      timestamp: Date.now(),
      data: json
    };
    buffer.push(record);
    if (buffer.length > MAX_BUFFER) buffer.shift();
    postToContent('API_RESPONSE', { payload: record });
  }

  function processText(text, meta) {
    if (!hasDistributionMarker(text)) return;
    try {
      const json = JSON.parse(text);
      if (json && typeof json === 'object') emitPayload(json, meta);
    } catch (_) {}
  }

  function processObject(obj, meta) {
    if (!obj || typeof obj !== 'object') return;
    try {
      if (hasDistributionMarker(JSON.stringify(obj))) emitPayload(obj, meta);
    } catch (_) {}
  }

  function serializeBody(body) {
    if (!body) return null;
    if (typeof body === 'string') return body.slice(0, 1000);
    try {
      if (body instanceof URLSearchParams) return body.toString().slice(0, 1000);
    } catch (_) {}
    return null;
  }

  // 1. Hook window.fetch
  const origFetch = window.fetch;
  if (typeof origFetch === 'function') {
    window.fetch = function (input, init) {
      let url = '';
      let method = 'GET';
      let requestBody = null;
      try {
        if (typeof input === 'string') url = input;
        else if (input instanceof URL) url = input.href;
        else if (input && typeof input.url === 'string') {
          url = input.url;
          if (input.method) method = input.method;
        }
        if (init) {
          if (init.method) method = init.method;
          if (init.body) requestBody = serializeBody(init.body);
        }
      } catch (_) {}

      const promise = origFetch.apply(this, arguments);
      promise
        .then(function (response) {
          try {
            if (!response || !response.ok) return;
            response
              .clone()
              .text()
              .then(function (text) {
                processText(text, { url, method, requestBody });
              })
              .catch(function () {});
          } catch (_) {}
        })
        .catch(function () {});

      return promise;
    };
  }

  // 2. Hook XMLHttpRequest
  const XHRProto = window.XMLHttpRequest && window.XMLHttpRequest.prototype;
  if (XHRProto) {
    const origOpen = XHRProto.open;
    const origSend = XHRProto.send;

    XHRProto.open = function (method, url) {
      try {
        this.__ppdMeta = {
          method: typeof method === 'string' ? method.toUpperCase() : 'GET',
          url: typeof url === 'string' ? url : String(url || ''),
          requestBody: null
        };
      } catch (_) {}
      return origOpen.apply(this, arguments);
    };

    XHRProto.send = function (body) {
      try {
        if (!this.__ppdMeta) this.__ppdMeta = { method: 'GET', url: '', requestBody: null };
        this.__ppdMeta.requestBody = serializeBody(body);

        if (!this.__ppdListenerBound) {
          this.__ppdListenerBound = true;
          this.addEventListener('load', function () {
            try {
              if (this.status < 200 || this.status >= 300) return;
              const meta = this.__ppdMeta || {};
              const rt = this.responseType;
              if (rt === '' || rt === 'text') {
                processText(this.responseText, meta);
              } else if (rt === 'json') {
                processObject(this.response, meta);
              } else if (rt === 'blob' && this.response instanceof Blob && this.response.size < 2 * 1024 * 1024) {
                const reader = new FileReader();
                reader.onload = function () {
                  if (typeof reader.result === 'string') processText(reader.result, meta);
                };
                reader.readAsText(this.response);
              }
            } catch (_) {}
          });
        }
      } catch (_) {}
      return origSend.apply(this, arguments);
    };
  }

  // 3. Replay buffered packets to content script on startup
  window.addEventListener('message', function (event) {
    if (event.source !== window || !event.data) return;
    if (event.data.source === MSG_SOURCE_CONTENT && event.data.type === 'REQUEST_BUFFER') {
      postToContent('BUFFER_REPLAY', { payloads: buffer.slice() });
    }
  });
})();
