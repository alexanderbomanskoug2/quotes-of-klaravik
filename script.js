(() => {
  'use strict';

  /* ── Settings ─────────────────────────────────────────── */
  const params = new URLSearchParams(location.search);
  const SLIDE_MS = Math.max(5, Number(params.get('play')) || 30) * 1000; // ?play=20 → 20 s
  const FADE_MS = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380;
  const IDLE_MS = 2500;
  const OFFICE = { from: 8, to: 17 };
  const KEY = { pools: 'qok.pools', watershed: 'qok.watershed' };

  /* ── Storage that never throws (private mode, file://) ── */
  const store = {
    get(k, fallback) {
      try { const v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); }
      catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
  };

  // Carry over the old setting, drop the old index-based pool.
  if (store.get('watershedOverride', null) !== null) {
    store.set(KEY.watershed, store.get('watershedOverride', false) === true);
    store.del('watershedOverride');
  }
  store.del('quotePool');
  store.del('quoteIndex');

  /* ── Data ─────────────────────────────────────────────── */
  function hashId(str) {
    let h = 5381;
    for (const ch of str) h = ((h << 5) + h + ch.codePointAt(0)) | 0;
    return (h >>> 0).toString(36);
  }

  function joinNames(names) {
    if (names.length <= 1) return names[0] || 'Okänd';
    return names.slice(0, -1).join(', ') + ' & ' + names[names.length - 1];
  }

  function splitAuthors(author) {
    return String(author || 'Okänd')
      .split(/\s*(?:&|,|\boch\b)\s*/)
      .map(s => s.trim())
      .filter(Boolean);
  }

  const seen = new Set();
  const quotes = (window.quotes || []).map((q, i) => {
    const lines = Array.isArray(q.lines) && q.lines.length
      ? q.lines.map(l => ({ by: String(l.by || '').trim(), text: String(l.text || '') }))
      : null;
    const authors = lines
      ? [...new Set(lines.map(l => l.by).filter(Boolean))]
      : splitAuthors(q.author);
    let id = q.id || hashId(lines ? lines.map(l => l.by + ':' + l.text).join('|') : String(q.text));
    while (seen.has(id)) id += 'x';
    seen.add(id);
    return {
      n: i + 1,
      id,
      text: lines ? null : String(q.text || ''),
      lines,
      authors,
      byline: q.author || joinNames(authors),
      explicitAuthor: Boolean(q.author),
      context: q.context || '',
      year: q.year || '',
      watershed: q.watershed === true,
    };
  });
  const byId = new Map(quotes.map(q => [q.id, q]));

  /* ── Elements ─────────────────────────────────────────── */
  const $ = id => document.getElementById(id);
  const el = {
    body: document.body,
    edition: $('edition'), today: $('today'),
    lot: $('lotNumber'), lotTag: $('lotTag'),
    quote: $('quote'), quoteBody: $('quoteBody'), author: $('quoteAuthor'),
    chip: $('filterChip'), chipName: $('filterName'), clearFilter: $('clearFilter'),
    prev: $('prevBtn'), next: $('nextBtn'), play: $('playBtn'),
    watershed: $('watershedBtn'), registerBtn: $('registerBtn'), share: $('shareBtn'),
    progress: $('progressBar'), toast: $('toast'),
    register: $('register'), registerList: $('registerList'),
    registerTotal: $('registerTotal'), closeRegister: $('closeRegister'),
  };

  /* ── Watershed & edition ──────────────────────────────── */
  function isAfterHours(d = new Date()) {
    const day = d.getDay();
    const h = d.getHours();
    return day === 0 || day === 6 || h < OFFICE.from || h >= OFFICE.to;
  }
  const watershedOverride = () => store.get(KEY.watershed, false) === true;
  const watershedOn = () => isAfterHours() || watershedOverride();

  function renderEdition() {
    const evening = watershedOn();
    el.body.dataset.edition = evening ? 'evening' : 'day';
    el.edition.textContent = evening ? 'Kvällsupplagan' : 'Dagupplagan';
    const now = new Date();
    const date = now.toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    el.today.textContent = date;
    el.today.dateTime = now.toISOString().slice(0, 10);
    document.querySelector('meta[name="theme-color"]')
      .setAttribute('content', evening ? '#14281C' : '#F3EFE6');

    const auto = isAfterHours();
    el.watershed.setAttribute('aria-pressed', String(evening));
    el.watershed.classList.toggle('is-auto', auto);
    el.watershed.setAttribute('aria-label', auto
      ? 'Kvällsupplagan visas automatiskt efter kontorstid'
      : evening ? 'Stäng av kvällsupplagan' : 'Visa kvällsupplagan');
    el.watershed.title = auto
      ? 'Kvällsupplagan: på automatiskt efter kl. 17 och på helger'
      : 'Kvällsupplagan: allt material, även det olämpliga (W)';
  }

  /* ── Selection: shuffled pools, one per view ─────────── */
  let filterAuthor = null;

  function eligible() {
    const ws = watershedOn();
    return quotes.filter(q =>
      (ws || !q.watershed) && (!filterAuthor || q.authors.includes(filterAuthor)));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Each view (watershed on/off, author filter) keeps its own deck, so every
  // quote is shown once before any repeats, across reloads too.
  function drawNext(avoidId) {
    const list = eligible();
    if (!list.length) return null;
    const ids = list.map(q => q.id);
    const valid = new Set(ids);
    const sig = (watershedOn() ? 'ws' : 'day') + (filterAuthor ? ':' + filterAuthor : '');
    const pools = store.get(KEY.pools, {});
    let deck = pools[sig] || { ids: [], pos: 0 };

    // Keep the deck in step with the data: drop removed quotes, slot new ones into the unread part.
    let pos = deck.ids.slice(0, deck.pos).filter(id => valid.has(id)).length;
    let deckIds = deck.ids.filter(id => valid.has(id));
    const fresh = ids.filter(id => !deckIds.includes(id));
    for (const id of fresh) {
      const at = pos + Math.floor(Math.random() * (deckIds.length - pos + 1));
      deckIds.splice(at, 0, id);
    }

    if (pos >= deckIds.length) {
      deckIds = shuffle(ids);
      // Never repeat across the reshuffle seam.
      if (deckIds.length > 1 && deckIds[0] === avoidId) deckIds.push(deckIds.shift());
      pos = 0;
    }

    const id = deckIds[pos];
    pools[sig] = { ids: deckIds, pos: pos + 1 };
    store.set(KEY.pools, pools);
    return byId.get(id);
  }

  /* ── History (back / forward through what you've read) ─ */
  const trail = [];
  let trailPos = -1;
  let current = null;

  function next() {
    if (trailPos < trail.length - 1) {
      trailPos++;
      return show(byId.get(trail[trailPos]), { record: false });
    }
    const q = drawNext(current && current.id);
    if (q) show(q);
  }

  function prev() {
    if (trailPos <= 0) return toast('Det finns inget tidigare citat i den här läsningen');
    trailPos--;
    show(byId.get(trail[trailPos]), { record: false });
  }

  /* ── Rendering ────────────────────────────────────────── */
  const pad = n => String(n).padStart(2, '0');

  function make(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function render(q) {
    el.quoteBody.replaceChildren();
    let length;
    if (q.lines) {
      el.quote.classList.add('is-dialogue');
      const list = make('div', 'dialogue');
      for (const line of q.lines) {
        const row = make('p', 'line');
        row.append(make('span', 'speaker', line.by || '—'), make('span', 'line-text', line.text));
        list.append(row);
      }
      el.quoteBody.append(list);
      length = q.lines.reduce((s, l) => s + l.text.length, 0);
    } else {
      el.quote.classList.remove('is-dialogue');
      el.quoteBody.append(make('p', 'quote-text', q.text));
      length = q.text.length;
    }
    el.quote.dataset.size = length > 200 ? 'xl' : length > 110 ? 'l' : length < 40 ? 's' : 'm';

    // A dialogue already names its speakers; only sign it when there is more to say.
    const extra = [q.context, q.year].filter(Boolean).join(', ');
    el.author.replaceChildren();
    if (!q.lines || q.explicitAuthor || extra) {
      el.author.append(document.createTextNode('— ' + q.byline));
      if (extra) el.author.append(make('span', 'author-context', ', ' + extra));
    }

    el.lot.textContent = 'Objekt nr. ' + pad(q.n);
    el.lotTag.hidden = !q.watershed;

    document.title = (q.text ? `”${q.text.slice(0, 60)}${q.text.length > 60 ? '…' : ''}”` : 'Ett samtal')
      + ` — ${q.byline} · Quotes of Klaravik`;
  }

  let swapToken = 0;
  function show(q, { record = true, instant = false } = {}) {
    if (!q) return;
    if (record) {
      trail.splice(trailPos + 1);
      trail.push(q.id);
      trailPos = trail.length - 1;
    }
    current = q;
    history.replaceState(null, '', '#' + q.id);
    restartSlideTimer();

    const token = ++swapToken;
    if (instant || !FADE_MS) { render(q); return; }
    el.body.classList.add('is-swapping');
    setTimeout(() => {
      if (token !== swapToken) return;
      render(q);
      requestAnimationFrame(() => el.body.classList.remove('is-swapping'));
    }, FADE_MS);
  }

  /* ── Author filter & register ─────────────────────────── */
  function setFilter(name) {
    filterAuthor = name;
    el.chip.hidden = !name;
    el.chipName.textContent = name || '';
    next();
  }

  function openRegister() {
    const counts = new Map();
    const ws = watershedOn();
    for (const q of quotes) {
      if (!ws && q.watershed) continue;
      for (const a of q.authors) counts.set(a, (counts.get(a) || 0) + 1);
    }
    const names = [...counts.keys()].sort((a, b) => a.localeCompare(b, 'sv'));
    el.registerList.replaceChildren();
    let letter = '';
    for (const name of names) {
      const first = name[0].toLocaleUpperCase('sv');
      const li = make('li', first !== letter ? 'entry new-letter' : 'entry');
      if (first !== letter) li.dataset.letter = (letter = first);
      const btn = make('button', 'entry-btn');
      btn.type = 'button';
      if (name === filterAuthor) btn.setAttribute('aria-current', 'true');
      btn.append(make('span', 'entry-name', name), make('span', 'entry-dots'), make('span', 'entry-count', counts.get(name)));
      btn.addEventListener('click', () => { el.register.close(); setFilter(name); });
      li.append(btn);
      el.registerList.append(li);
    }
    const total = quotes.filter(q => ws || !q.watershed).length;
    el.registerTotal.textContent = `${total} yttranden av ${names.length} personer`
      + (ws ? '' : ' · kvällsmaterialet ej medräknat');
    stopSlideshow();
    el.register.showModal();
  }

  /* ── Slideshow ────────────────────────────────────────── */
  let playing = false;
  let slideTimer = null;

  function restartSlideTimer() {
    clearTimeout(slideTimer);
    el.progress.classList.remove('run');
    if (!playing || document.hidden) return;
    void el.progress.offsetWidth; // restart the CSS animation
    el.progress.style.animationDuration = SLIDE_MS + 'ms';
    el.progress.classList.add('run');
    slideTimer = setTimeout(next, SLIDE_MS);
  }

  function startSlideshow() {
    playing = true;
    el.body.classList.add('is-playing');
    el.play.setAttribute('aria-pressed', 'true');
    el.play.setAttribute('aria-label', 'Pausa bildspelet');
    restartSlideTimer();
  }

  function stopSlideshow() {
    playing = false;
    el.body.classList.remove('is-playing', 'is-idle');
    el.play.setAttribute('aria-pressed', 'false');
    el.play.setAttribute('aria-label', 'Starta bildspel');
    restartSlideTimer();
  }

  const toggleSlideshow = () => {
    if (playing) { stopSlideshow(); toast('Bildspelet pausat'); }
    else { startSlideshow(); toast(`Bildspel · nytt citat var ${SLIDE_MS / 1000}:e sekund`); }
  };

  /* ── Idle: hide controls and cursor while a slideshow runs ── */
  let idleTimer = null;
  function wake() {
    el.body.classList.remove('is-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { if (playing) el.body.classList.add('is-idle'); }, IDLE_MS);
  }

  /* ── Small helpers ────────────────────────────────────── */
  let toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2200);
  }

  async function copyLink() {
    if (!current) return;
    const url = location.href.split('#')[0].split('?')[0] + '#' + current.id;
    try {
      await navigator.clipboard.writeText(url);
      toast('Länken är kopierad · klubbad och klar');
    } catch {
      window.prompt('Kopiera länken:', url);
    }
  }

  function toggleWatershed() {
    if (isAfterHours()) {
      toast('Efter kontorstid är kvällsupplagan alltid framme');
      return;
    }
    store.set(KEY.watershed, !watershedOverride());
    renderEdition();
    toast(watershedOn() ? 'Kvällsupplagan · nu utan censur' : 'Dagupplagan · arbetsplatsvänligt');
    if (current && current.watershed && !watershedOn()) next();
  }

  /* ── Wiring ───────────────────────────────────────────── */
  const on = (node, ev, fn) => node.addEventListener(ev, e => { e.stopPropagation(); fn(e); });
  on(el.prev, 'click', prev);
  on(el.next, 'click', next);
  on(el.play, 'click', toggleSlideshow);
  on(el.watershed, 'click', toggleWatershed);
  on(el.registerBtn, 'click', openRegister);
  on(el.share, 'click', copyLink);
  on(el.clearFilter, 'click', () => setFilter(null));
  on(el.closeRegister, 'click', () => el.register.close());
  el.register.addEventListener('click', e => { if (e.target === el.register) el.register.close(); });

  // Click anywhere on the page to read on, but not when selecting text or using controls.
  document.addEventListener('click', e => {
    if (el.register.open) return;
    if (e.target.closest('button, a, dialog')) return;
    if (String(getSelection()).length) return;
    next();
  });

  document.addEventListener('keydown', e => {
    if (el.register.open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('button') && (e.code === 'Space' || e.code === 'Enter')) return;
    const keys = {
      Space: next, ArrowRight: next, ArrowDown: next, KeyJ: next,
      ArrowLeft: prev, ArrowUp: prev, KeyK: prev,
      KeyP: toggleSlideshow, KeyW: toggleWatershed, KeyR: openRegister, KeyC: copyLink,
      Escape: () => { if (filterAuthor) setFilter(null); else if (playing) stopSlideshow(); },
    };
    const fn = keys[e.code];
    if (fn) { e.preventDefault(); wake(); fn(); }
  });

  // Swipe on touch screens.
  let touchX = null;
  document.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 60) { e.preventDefault(); dx < 0 ? next() : prev(); }
  });

  ['mousemove', 'pointerdown', 'focusin'].forEach(ev => document.addEventListener(ev, wake, { passive: true }));
  document.addEventListener('visibilitychange', restartSlideTimer);

  // Following a shared link while the page is open.
  window.addEventListener('hashchange', () => {
    const q = byId.get(location.hash.slice(1));
    if (q && q !== current) show(q);
  });

  // Office hours turn over while the page sits on a screen all day.
  let lastAuto = isAfterHours();
  setInterval(() => {
    renderEdition();
    const auto = isAfterHours();
    if (auto !== lastAuto) {
      lastAuto = auto;
      if (current && current.watershed && !watershedOn()) next();
    }
  }, 60 * 1000);

  /* ── Start ────────────────────────────────────────────── */
  renderEdition();
  const linked = byId.get(location.hash.slice(1));
  const first = linked || drawNext();
  if (first) show(first, { instant: true });
  if (params.has('play')) startSlideshow();
  wake();
})();
