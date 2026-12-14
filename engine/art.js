/* VIBESTUCK art engine: procedural pixel panels as inline SVG.
 * Every scene draws on a 160x100 pixel grid, scaled up crisp.
 * Usage in an episode: art: { scene: "terminal", lines: [...], caption: "..." }
 * Also accepted: art: { svg: "<svg ...>" } or art: { img: "path/or/url.png", alt: "..." }
 */
(function () {
  const W = 160, H = 100;
  const P = {
    bg: '#15121d', bg2: '#221a33', bg3: '#33284d', ink: '#0a0910',
    g: '#3dff8a', gd: '#1c6e45', m: '#ff3d8b', md: '#7a1d48',
    y: '#ffd23d', yd: '#8a6a12', c: '#3dd9ff', cd: '#1a5f73',
    w: '#ece9e0', gr: '#8d8aa0', gk: '#4a4660', sk: '#f2c9a0', skd: '#c9946a', r: '#ff4b3d',
  };
  const FONT = "'VT323','IBM Plex Mono',ui-monospace,monospace";
  let uid = 0;

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const rect = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
  const text = (x, y, s, size, fill, extra = '') =>
    `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;

  // Bitmap sprite: rows of chars, '.' is transparent. Runs merged into one rect.
  function sprite(x, y, rows, map, s = 1) {
    let o = '';
    rows.forEach((row, j) => {
      let i = 0;
      while (i < row.length) {
        const ch = row[i];
        if (ch === '.' || !map[ch]) { i++; continue; }
        let k = i;
        while (k < row.length && row[k] === ch) k++;
        o += rect(x + i * s, y + j * s, (k - i) * s, s, map[ch]);
        i = k;
      }
    });
    return o;
  }

  function wrap(str, max) {
    const words = String(str ?? '').split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > max) { if (cur) lines.push(cur); cur = w; }
      else cur = (cur + ' ' + w).trim();
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // Background: flat top, 2x2 dither band, flat bottom. Plus optional stars.
  function backdrop(id, top, bottom, opts = {}) {
    let o = `<defs>
      <pattern id="d${id}" width="2" height="2" patternUnits="userSpaceOnUse">${rect(0, 0, 2, 2, top)}${rect(0, 0, 1, 1, bottom)}${rect(1, 1, 1, 1, bottom)}</pattern>
      <pattern id="s${id}" width="1" height="2" patternUnits="userSpaceOnUse">${rect(0, 1, 1, 1, '#000', 'opacity=".08"')}</pattern>
    </defs>`;
    o += rect(0, 0, W, H, top);
    o += rect(0, 46, W, 20, `url(#d${id})`);
    o += rect(0, 66, W, 34, bottom);
    if (opts.stars) {
      let seed = 7 + (opts.seed || 0);
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let n = 0; n < 26; n++) o += rect(Math.floor(rnd() * W), Math.floor(rnd() * 44), 1, 1, rnd() > 0.7 ? P.c : P.gr, n % 5 === 0 ? 'class="vs-twinkle"' : '');
    }
    return o;
  }
  const scan = (id) => rect(0, 0, W, H, `url(#s${id})`, 'pointer-events="none"');

  function captionBar(s) {
    if (!s) return '';
    const t = String(s).toUpperCase();
    const w = Math.min(W - 8, t.length * 3.4 + 8);
    return rect(4, H - 13, w, 9, P.ink) + rect(4, H - 13, 2, 9, P.m) + text(9, H - 6.2, t, 7.6, P.w, 'letter-spacing=".3"');
  }

  function bubble(x, y, s, max = 24) {
    const lines = wrap(s, max).slice(0, 4);
    if (!lines.length) return '';
    const w = Math.max(...lines.map((l) => l.length)) * 3.05 + 8;
    const h = lines.length * 7 + 5;
    let o = rect(x - 1, y - 1, w + 2, h + 2, P.ink) + rect(x, y, w, h, P.w);
    o += sprite(x + 10, y + h, ['KWWK', '.KWK', '..KK', '...K'], { K: P.ink, W: P.w });
    lines.forEach((l, i) => (o += text(x + 4, y + 7.5 + i * 7, l, 7.5, P.ink)));
    return o;
  }

  /* ---------- operator: the person at the laptop ---------- */
  const FACES = {
    neutral: ['..SSSSSSSS..', '..SESSSSES..', '..SSSSSSSS..', '..SSSMMSSS..'],
    smug:    ['..SSSSSSSS..', '..SKKSSESS..', '..SSSSSSSS..', '..SSSSSMMS..'],
    tired:   ['..SKKSSKKS..', '..SSSSSSSS..', '..SSSSSSSS..', '..SSSMMMSS..'],
    panic:   ['..SWWSSWWS..', '..SWESSWES..', '..SSSSSSSS..', '..SSSMMSSS..'],
    happy:   ['..SSSSSSSS..', '..SESSSSES..', '..SMSSSSMS..', '..SSMMMMSS..'],
  };
  function operator(o, id) {
    const mood = FACES[o.mood] ? o.mood : 'neutral';
    const hood = o.color ? (P[o.color] || o.color) : P.m;
    let s = backdrop(id, P.bg2, P.bg, { stars: true, seed: 3 });
    // window frame behind
    s += rect(112, 10, 36, 28, P.ink) + rect(114, 12, 32, 24, P.bg3) + rect(129, 12, 2, 24, P.ink) + rect(114, 23, 32, 2, P.ink);
    s += rect(118, 15, 2, 2, P.y, 'class="vs-twinkle"');
    const face = FACES[mood];
    const rows = [
      '...HHHHHH...', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HH' + face[0].slice(3, 9) + 'HH.',
      '.H' + face[1].slice(2, 10) + 'H.', '..' + face[2].slice(2, 10) + '..', '..' + face[3].slice(2, 10) + '..',
      '...SSSSSS...', '..JJJJJJJJ..', '.JJJJJJJJJJ.', 'JJJJJJJJJJJJ', 'JJJJJJJJJJJJ', 'JJJJJJJJJJJJ',
    ];
    s += sprite(62, 26, rows, { H: P.ink, S: P.sk, E: P.ink, W: P.w, K: P.skd, M: P.md, J: hood }, 3);
    if (mood === 'panic') s += rect(97, 34, 2, 4, P.c, 'class="vs-drip"') + rect(58, 40, 2, 3, P.c, 'class="vs-drip"');
    if (mood === 'tired') s += text(100, 28, 'z', 8, P.gr, 'class="vs-float"') + text(106, 22, 'Z', 10, P.gr, 'class="vs-float"');
    if (mood === 'smug') s += rect(96, 30, 2, 2, P.y, 'class="vs-twinkle"');
    // desk + laptop (lid faces viewer)
    s += rect(0, 72, W, 4, P.gk) + rect(0, 76, W, 24, P.ink);
    s += rect(56, 54, 48, 18, P.gr) + rect(57, 55, 46, 16, '#b8b5c8') + rect(54, 71, 52, 2, P.gr);
    s += rect(76, 59, 8, 8, P.w) + text(77.2, 65.6, o.sticker || 'λ', 8, P.m);
    s += rect(60, 52, 40, 2, P.c, 'opacity=".35" class="vs-glow"');
    // mug
    s += rect(116, 64, 8, 8, P.w) + rect(124, 66, 2, 4, P.w) + rect(117, 65, 6, 2, '#5a3a22');
    if (o.say) s += bubble(4, 6, o.say, 20);
    s += captionBar(o.caption) + scan(id);
    return s;
  }

  /* ---------- terminal: CRT with green lines ---------- */
  function terminal(o, id) {
    let s = backdrop(id, P.bg, P.bg2);
    const lines = (o.lines || []).slice(0, 8);
    s += rect(22, 6, 116, 80, P.gk) + rect(24, 8, 112, 76, P.gr) + rect(28, 12, 104, 64, P.ink);
    s += rect(28, 12, 104, 64, P.g, 'opacity=".05" class="vs-glow"');
    lines.forEach((l, i) => {
      const str = String(l);
      const col = str.startsWith('!') ? P.r : str.startsWith('?') ? P.y : str.startsWith('#') ? P.gr : P.g;
      const clean = str.replace(/^[!?#]\s?/, '');
      s += text(32, 20 + i * 7.4, clean.slice(0, 33), 7.5, col);
    });
    const last = lines.length ? String(lines[lines.length - 1]).replace(/^[!?#]\s?/, '').slice(0, 33) : '';
    const cx = 32 + last.length * 3.05 + 1;
    s += rect(cx, 14 + (Math.max(lines.length, 1) - 1) * 7.4, 3, 6, P.g, 'class="vs-blink"');
    s += rect(70, 86, 20, 4, P.gk) + rect(60, 90, 40, 3, P.gk) + rect(122, 79, 4, 2, P.g, 'class="vs-blink"');
    s += captionBar(o.caption) + scan(id);
    return s;
  }

  /* ---------- alert: hazard stripes + warning sign ---------- */
  function alert(o, id) {
    let s = `<defs><pattern id="h${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">${rect(0, 0, 4, 8, P.y)}${rect(4, 0, 4, 8, P.ink)}</pattern>
      <pattern id="s${id}" width="1" height="2" patternUnits="userSpaceOnUse">${rect(0, 1, 1, 1, '#000', 'opacity=".08"')}</pattern></defs>`;
    s += rect(0, 0, W, H, P.md) + rect(0, 0, W, 6, `url(#h${id})`) + rect(0, 94, W, 6, `url(#h${id})`);
    s += `<g class="vs-shake">`;
    s += `<polygon points="80,12 112,66 48,66" fill="${P.ink}"/><polygon points="80,17 107,63 53,63" fill="${P.y}"/>`;
    s += rect(78, 30, 5, 20, P.ink) + rect(78, 54, 5, 5, P.ink);
    s += `</g>`;
    const t = String(o.title || 'WARNING').toUpperCase();
    s += text(81, 82, t, 13, P.c, 'text-anchor="middle" opacity=".7"') + text(80, 81, t, 13, P.w, 'text-anchor="middle"');
    if (o.caption) s += text(80, 90, String(o.caption).toUpperCase(), 6.5, P.y, 'text-anchor="middle"');
    s += scan(id);
    return s;
  }

  /* ---------- chart: bars from data ---------- */
  function chart(o, id) {
    let s = backdrop(id, P.bg, P.bg2);
    const data = (o.data || []).slice(0, 6);
    const max = Math.max(1, ...data.map((d) => Number(d[1]) || 0));
    const cols = [P.g, P.m, P.c, P.y, P.r, P.w];
    if (o.title) s += text(8, 12, String(o.title).toUpperCase(), 8, P.w);
    const base = o.caption ? 74 : 82;
    s += rect(8, base, 144, 1, P.gr);
    const n = data.length || 1;
    const slot = 144 / n;
    const bw = Math.min(18, slot - 6);
    data.forEach(([label, v, hl], i) => {
      const h = Math.max(1, Math.round(((Number(v) || 0) / max) * (base - 28)));
      const x = Math.round(8 + i * slot + (slot - bw) / 2);
      const col = hl ? (P[hl] || hl) : cols[i % cols.length];
      s += `<g class="vs-rise" style="animation-delay:${i * 90}ms">` + rect(x, base - h, bw, h, col) + rect(x, base - h, bw, 1, P.w, 'opacity=".5"') + `</g>`;
      s += text(x + bw / 2, base - h - 2, String(o.unit ? v + o.unit : v), 8, P.w, 'text-anchor="middle"');
      s += text(x + bw / 2, base + 7, String(label).slice(0, 14), 8, P.w, 'text-anchor="middle"');
    });
    if (o.caption) s += captionBar(o.caption);
    s += scan(id);
    return s;
  }

  /* ---------- checklist: clipboard with items ---------- */
  function checklist(o, id) {
    let s = backdrop(id, P.bg2, P.bg);
    const items = (o.items || []).slice(0, 6);
    s += rect(30, 6, 100, 90, P.ink) + rect(32, 8, 96, 86, P.w) + rect(66, 3, 28, 8, P.gr) + rect(70, 5, 20, 4, P.gk);
    if (o.title) s += text(38, 21, String(o.title).toUpperCase(), 7.5, P.ink);
    items.forEach((it, i) => {
      const [state, label] = Array.isArray(it) ? it : ['x', it];
      const y = 28 + i * 10.5;
      s += rect(38, y, 7, 7, P.ink) + rect(39, y + 1, 5, 5, P.w);
      if (state === 'x') s += sprite(39, y + 1, ['....G', '...G.', 'G.G..', '.G...'], { G: P.gd }, 1.25);
      if (state === '!') s += rect(39, y + 1, 5, 5, P.r);
      if (state === '~') s += rect(39, y + 3, 5, 1.5, P.yd);
      s += text(49, y + 6.2, String(label).slice(0, 24), 7.5, state === 'x' ? P.gk : P.ink);
    });
    s += scan(id);
    return s;
  }

  /* ---------- fork: doors for choices ---------- */
  function fork(o, id) {
    let s = backdrop(id, P.bg, P.bg2, { stars: true, seed: 11 });
    const doors = (o.doors || ['A', 'B']).slice(0, 4);
    const cols = [P.g, P.m, P.c, P.y];
    const slot = 150 / doors.length;
    s += rect(0, 78, W, 22, P.ink);
    doors.forEach((d, i) => {
      const [k, label] = Array.isArray(d) ? d : [d, ''];
      const x = Math.round(5 + i * slot + slot / 2 - 13);
      s += rect(x - 2, 26, 30, 54, P.ink) + rect(x, 28, 26, 50, cols[i]) + rect(x + 3, 31, 20, 44, P.bg3);
      s += rect(x + 3, 31, 20, 44, cols[i], `opacity=".18" class="vs-glow" style="animation-delay:${i * 300}ms"`);
      s += rect(x + 19, 52, 2, 3, cols[i]);
      s += text(x + 13, 22, String(k), 12, cols[i], 'text-anchor="middle"');
      if (label) s += text(x + 13, 89, String(label).slice(0, 13), 7.5, P.w, 'text-anchor="middle"');
    });
    if (o.caption) s += text(80, 10, String(o.caption).toUpperCase(), 7, P.gr, 'text-anchor="middle"');
    s += scan(id);
    return s;
  }

  /* ---------- bigtext: glitchy title card ---------- */
  function bigtext(o, id) {
    let s = backdrop(id, P.bg, P.bg3, { stars: true, seed: 5 });
    const t = String(o.title || '...');
    const size = t.length > 12 ? 14 : t.length > 7 ? 20 : 28;
    s += `<g class="vs-glitch">` + text(81.5, 54, t, size, P.m, 'text-anchor="middle"') + text(78.5, 54, t, size, P.c, 'text-anchor="middle"') + `</g>`;
    s += text(80, 54, t, size, P.w, 'text-anchor="middle"');
    if (o.sub) s += text(80, 68, String(o.sub).toUpperCase(), 7, P.y, 'text-anchor="middle"');
    s += captionBar(o.caption) + scan(id);
    return s;
  }

  /* ---------- bug ---------- */
  function bug(o, id) {
    let s = backdrop(id, P.bg2, P.bg);
    const rows = ['.K......K.', '..K....K..', '...RRRR...', 'K.RRRRRR.K', '.KRWRRWRK.', '..RRRRRR..', 'K.RRKKRR.K', '.KRRKKRRK.', '..RRRRRR..', 'K..RRRR..K'];
    s += `<g class="vs-scuttle">` + sprite(62, 18, rows, { K: P.ink, R: o.color ? (P[o.color] || o.color) : P.r, W: P.w }, 4) + `</g>`;
    s += rect(58, 60, 48, 2, P.ink, 'opacity=".5"');
    if (o.severity) s += rect(112, 16, 40, 11, P.ink) + text(132, 24, String(o.severity).toUpperCase(), 7, P.y, 'text-anchor="middle"');
    if (o.say) s += bubble(4, 6, o.say, 14);
    s += captionBar(o.caption) + scan(id);
    return s;
  }

  /* ---------- ship: rocket launch ---------- */
  function ship(o, id) {
    let s = backdrop(id, P.bg, P.bg2, { stars: true, seed: 9 });
    const rows = ['....WW....', '...WWWW...', '..WWWWWW..', '..WWCCWW..', '..WWCCWW..', '..WWWWWW..', '..WWWWWW..', '.MWWWWWWM.', 'MMWWWWWWMM', 'MM.GGGG.MM'];
    s += `<g class="vs-lift">` + sprite(68, 14, rows, { W: P.w, C: P.c, M: P.m, G: P.gk }, 3);
    s += `<g class="vs-flame">` + sprite(74, 44, ['YYYYYY', '.YRRY.', '..RR..', '..R...'], { Y: P.y, R: P.r }, 3) + `</g></g>`;
    s += rect(0, 80, W, 20, P.ink) + rect(50, 76, 60, 4, P.gk);
    if (o.say) s += bubble(4, 6, o.say, 18);
    s += captionBar(o.caption) + scan(id);
    return s;
  }

  const SCENES = { operator, terminal, alert, chart, checklist, fork, bigtext, bug, ship };

  function render(art) {
    if (!art) art = { scene: 'bigtext', title: '...' };
    if (art.img) return `<img class="vs-img" src="${esc(art.img)}" alt="${esc(art.alt || '')}">`;
    if (art.svg) return art.svg;
    const fn = SCENES[art.scene] || bigtext;
    const id = ++uid;
    const label = esc(art.alt || art.caption || art.title || art.scene || 'panel');
    return `<svg class="vs-svg" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${fn(art, id)}</svg>`;
  }

  window.VSArt = { render, scenes: Object.keys(SCENES), palette: P };
})();
