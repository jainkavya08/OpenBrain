// ==UserScript==
// @name         Send link to OpenCode chat
// @namespace    openbrain
// @version      1.0.0
// @description  Press Alt+L on any page to send its URL to the OpenCode bookmark chat
// @match        *://*/*
// @connect      5b08de6439f9a40a.kg4deuj7ogcg.opentunnel.xyz
// @connect      127.0.0.1
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_notice
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // ---------- CONFIG (edit here) ----------
  const SESSION_ID = 'ses_d3a0f033bffd52jMcnkC1bZmdR'; // this chat
  const PASSWORD = 'M58xTXbmsZlQVMX9VKtTO6D15OZq_LJc4FoKVMNd6hI';
  const USER = 'opencode';
  const SHORTCUT = { ctrl: false, alt: true, key: 'l' }; // Alt+L
  const START_AGENT = true; // false = queue into inbox without running the agent
  const LOCAL_PORT = GM_getValue('localPort', '49374'); // fast path; auto-falls back to tunnel
  // -----------------------------------------

  const TUNNEL = 'https://5b08de6439f9a40a.kg4deuj7ogcg.opentunnel.xyz';
  const AUTH = 'Basic ' + btoa(USER + ':' + PASSWORD);

  function post(base, path, body) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'POST',
        url: base + path,
        headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
        data: JSON.stringify(body),
        timeout: 8000,
        onload: (r) => (r.status >= 200 && r.status < 300 ? resolve(r) : reject(new Error(base + ' -> HTTP ' + r.status))),
        onerror: () => reject(new Error(base + ' -> network error')),
        ontimeout: () => reject(new Error(base + ' -> timeout')),
      });
    });
  }

  async function send(text) {
    const body = { text };
    if (!START_AGENT) body.resume = false;
    const targets = ['http://127.0.0.1:' + LOCAL_PORT, TUNNEL];
    let lastErr;
    for (const base of targets) {
      try {
        await post(base, '/api/session/' + SESSION_ID + '/prompt', body);
        return base;
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr;
  }

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.ctrlKey === SHORTCUT.ctrl && e.altKey === SHORTCUT.alt && e.key.toLowerCase() === SHORTCUT.key && !e.shiftKey) {
        e.preventDefault();
        const url = location.href;
        send(url)
          .then((base) => GM_notice('✅ Sent to OpenCode chat\n' + url + '\n(via ' + (base.startsWith('http://127') ? 'local ' + LOCAL_PORT : 'tunnel') + ')', 4000))
          .catch((err) => GM_notice('❌ OpenCode send failed\n' + err.message, 6000));
      }
    },
    true
  );
})();
