// Dimuat di <head> index.html dan semua modul: satu tema dan satu bahasa untuk semua halaman, tab bar, dan arah transisi.
(() => {
  const root = document.documentElement, key = document.currentScript.dataset.key, inModule = location.pathname.includes('/modules/');
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* penyimpanan diblokir: tema tetap jalan tanpa disimpan */ } };
  const sys = matchMedia('(prefers-color-scheme: dark)');
  const wanted = () => get('kfr-theme') || (sys.matches ? 'dark' : 'light');

  // Modul membaca temanya sendiri saat mulai, jadi isi kunci modul lebih dulu.
  const apply = () => { const t = wanted(); if (key) set(key + 'theme', JSON.stringify(t)); if (root.dataset.theme !== t) root.dataset.theme = t; };
  const meta = document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'theme-color' }));
  const paint = () => { const dark = root.dataset.theme === 'dark'; meta.content = inModule ? (dark ? '#1d0f2a' : '#f8f1f5') : '#4a2266'; };
  apply(); paint();
  new MutationObserver(() => { if (root.dataset.theme !== wanted()) set('kfr-theme', root.dataset.theme); paint(); })
    .observe(root, { attributeFilter: ['data-theme'] });
  sys.addEventListener('change', apply);
  addEventListener('pageshow', e => { if (e.persisted) apply(); });

  // Bahasa: pilihan terakhir (ID/EN) berlaku di semua halaman. Modul membaca kunci bahasanya sendiri saat mulai.
  const lang = get('kfr-lang');
  if (lang && key) set(key + 'lang', JSON.stringify(lang));
  if (lang && !key) root.lang = lang;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-lang],[data-set],#bLang');
    if (b) set('kfr-lang', b.dataset.lang || b.dataset.set || (root.lang === 'en' ? 'id' : 'en'));
  }, true);
  addEventListener('pageshow', e => { if (e.persisted && get('kfr-lang') && get('kfr-lang') !== root.lang) location.reload(); });

  // Menu dan Dokumen: tombol ID/EN dan judul tab.
  if (!key) document.addEventListener('DOMContentLoaded', () => {
    const btns = document.querySelectorAll('[data-lang]'), title = document.querySelector('title[data-en]'), id = document.title;
    if (!btns.length) return;
    const show = l => { root.lang = l; document.title = l === 'en' ? title.dataset.en : id; btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l)); };
    btns.forEach(b => b.addEventListener('click', () => show(b.dataset.lang)));
    show(root.lang);
  });

  // Transisi antarhalaman: ikon baris di menu berubah menjadi ikon di bilah modul.
  const tag = url => {
    if (inModule || !url) return;
    const file = new URL(url).pathname.split('/').pop();
    document.querySelectorAll('.row .tile').forEach(t => { t.style.viewTransitionName = file && t.closest('a').getAttribute('href').endsWith('/' + file) ? 'kfr-tile' : ''; });
  };
  addEventListener('pageswap', e => { if (e.viewTransition) tag(e.activation?.entry?.url); });
  addEventListener('pagereveal', e => {
    if (!e.viewTransition) return;
    e.viewTransition.types.add(inModule ? 'push' : 'pop');
    tag(window.navigation?.activation?.from?.url);
  });

  if (!key) return;

  // Transisi di dalam modul: maju dari kanan, kembali dari kiri.
  const path = () => (location.hash || '#/').split('?')[0];
  const trail = [path()];
  addEventListener('hashchange', () => {
    const now = path(); mark();
    if (now === trail.at(-1)) return;
    const back = now === '#/' || now === trail.at(-2);
    if (now === '#/') trail.length = 0; else if (back) trail.length -= 2;
    trail.push(now);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => document.querySelector('#view,#app')?.animate(
      [{ opacity: 0, transform: still ? 'none' : `translateX(${back ? -36 : 36}px)` }, { opacity: 1, transform: 'none' }],
      { duration: still ? 150 : 340, easing: 'cubic-bezier(.32,.72,0,1)' }));
  });

  const ICON = [
    "<path d=\"M5 12l-2 0l9 -9l9 9l-2 0\"/><path d=\"M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7\"/><path d=\"M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6\"/>",
    "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\"/><path d=\"M12 16v.01\"/><path d=\"M12 13a2 2 0 0 0 .914 -3.782a1.98 1.98 0 0 0 -2.414 .483\"/>",
    "<path d=\"M3.604 7.197l7.138 -3.109a.96 .96 0 0 1 1.27 .527l4.924 11.902a1 1 0 0 1 -.514 1.304l-7.137 3.109a.96 .96 0 0 1 -1.271 -.527l-4.924 -11.903a1 1 0 0 1 .514 -1.304l0 .001\"/><path d=\"M15 4h1a1 1 0 0 1 1 1v3.5\"/><path d=\"M20 6c.264 .112 .52 .217 .768 .315a1 1 0 0 1 .53 1.311l-2.298 5.374\"/>",
    "<path d=\"M6 4h-1a2 2 0 0 0 -2 2v3.5a5.5 5.5 0 0 0 11 0v-3.5a2 2 0 0 0 -2 -2h-1\"/><path d=\"M8 15a6 6 0 1 0 12 0v-3\"/><path d=\"M11 3v2\"/><path d=\"M6 3v2\"/><path d=\"M18 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/>",
    "<path d=\"M9 6l11 0\"/><path d=\"M9 12l11 0\"/><path d=\"M9 18l11 0\"/><path d=\"M5 6l0 .01\"/><path d=\"M5 12l0 .01\"/><path d=\"M5 18l0 .01\"/>"
  ];
  const TABS = [['#/', 'Beranda', 'Home'], ['#/quiz', 'Kuis', 'Quiz'], ['#/flash', 'Kartu', 'Cards'], ['#/case', 'Kasus', 'Cases'], ['', 'Isi', 'Contents']];
  let bar;
  function mark() {
    if (!bar) return;
    const now = path();
    bar.querySelectorAll('a').forEach(a => a.getAttribute('href') === now ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  }
  function draw() {
    const en = root.lang === 'en';
    bar.setAttribute('aria-label', en ? 'Main navigation' : 'Navigasi utama');
    bar.innerHTML = TABS.map(([h, id, eng], i) => `<${h ? `a href="${h}"` : 'button type="button"'}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i]}</svg>${en ? eng : id}</${h ? 'a' : 'button'}>`).join('');
    mark();
  }
  document.addEventListener('DOMContentLoaded', () => {
    bar = document.createElement('nav'); bar.id = 'kfrTabs';
    document.body.append(bar); draw();
    bar.addEventListener('click', e => { if (e.target.closest('button')) { e.stopPropagation(); document.querySelector('#fabToc,#fToc')?.click(); } });
    new MutationObserver(draw).observe(root, { attributeFilter: ['lang'] });
  });
})();
