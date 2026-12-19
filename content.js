(function () {
  const log = (...a) => console.log('[Nexus Autoclick]', ...a);

  // Nur aktiv, wenn die Seite (oder ihr Eltern-Tab) eine file_id in der URL hat
  let topSearch = location.search;
  try { topSearch = window.top.location.search; } catch (e) {}
  if (!/[?&]file_id=/.test(topSearch) && !/DownloadPopUp/i.test(location.pathname)) return;

  // Suche auch in Shadow-DOM
  function deepAll(root, sel, out) {
    out = out || [];
    root.querySelectorAll(sel).forEach(e => out.push(e));
    root.querySelectorAll('*').forEach(e => { if (e.shadowRoot) deepAll(e.shadowRoot, sel, out); });
    return out;
  }
  const textOf = e => (e.textContent || '').replace(/\s+/g, ' ').trim();

  let done = false, tries = 0, triedManual = false;
  log('aktiv in Frame', location.href);

  const timer = setInterval(() => {
    if (done) return;
    tries++;
    const clickables = deepAll(document, 'button, a, [role=button]');
    let btn = clickables.find(e => /slow download/i.test(textOf(e)));
    if (!btn) {
      const boxes = deepAll(document, 'div, li, section, span')
        .filter(e => /free speed/i.test(textOf(e)) && !/premium|unlimited/i.test(textOf(e)))
        .sort((a, b) => textOf(a).length - textOf(b).length);
      if (boxes[0]) btn = boxes[0].closest('button, a, [role=button]') || boxes[0];
    }
    if (btn) {
      done = true; clearInterval(timer);
      log('klicke', textOf(btn).slice(0, 60));
      btn.click();
      setTimeout(() => chrome.runtime.sendMessage({ type: 'close-me' }), 15000);
      return;
    }
    if (tries > 10 && !triedManual) {
      const man = clickables.find(e => /manual download/i.test(textOf(e)));
      if (man) { triedManual = true; log('klicke Manual download'); man.click(); }
    }
    if (tries > 60) {
      clearInterval(timer);
      log('nichts gefunden. Buttons hier:', clickables.map(textOf).filter(Boolean).slice(0, 30));
    }
  }, 500);
})();
