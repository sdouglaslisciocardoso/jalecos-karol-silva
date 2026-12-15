/* =========================================================================
   Croqui técnico (desenho plano) do jaleco em SVG.
   É uma ILUSTRAÇÃO de referência — não uma simulação fotográfica — usada
   para mostrar gola, cor, comprimento e a posição do bordado.
   ========================================================================= */
(function () {
  let uid = 0;

  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, amt) {
    const [r, g, b] = hexToRgb(hex);
    const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
    return '#' + [f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, '0')).join('');
  }
  function lum(hex) {
    const [r, g, b] = hexToRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const MIRROR = 'matrix(-1 0 0 1 400 0)';

  /* Motivos de bordado (traço simples) */
  const MOTIFS = {
    estetoscopio: '<path d="M-6,-8 v6 a6,6 0 0 0 12,0 v-6 M0,4 v4 a5,5 0 0 0 10,0 v-3" fill="none"/><circle cx="10" cy="3" r="2.4" fill="none"/>',
    dente: '<path d="M-7,-6 c0,-5 5,-5 7,-3 c2,-2 7,-2 7,3 c0,4 -2,6 -2,10 c0,3 -1,5 -2,5 c-2,0 -2,-6 -3,-6 c-1,0 -1,6 -3,6 c-1,0 -2,-2 -2,-5 c0,-4 -2,-6 -2,-10z" fill="none"/>',
    folha: '<path d="M-10,6 Q0,-2 10,-8 M-4,3 q-2,-6 3,-8 q1,5 -3,8 M3,-1 q0,-6 5,-6 q0,5 -5,6" fill="none"/>',
    coracao: '<path d="M0,7 C-9,0 -9,-8 -3.5,-8 C-1.5,-8 0,-6 0,-5 C0,-6 1.5,-8 3.5,-8 C9,-8 9,0 0,7z" fill="none"/>',
    caduceu: '<path d="M0,-10 v20 M-5,-7 h10 M-4,-3 c6,2 6,4 0,6 c-6,2 -6,4 0,6 M4,-3 c-6,2 -6,4 0,6 c6,2 6,4 0,6" fill="none"/>',
  };

  function bodyPath(H, cinched, view) {
    const neck = view === 'back' ? 'Q200,58 230,50' : 'Q200,66 230,50';
    const wy = Math.round(170 + (H - 170) * 0.5);
    const inR = cinched ? 280 : 290;
    const inL = cinched ? 120 : 110;
    return `M170,50 ${neck} L288,70 C292,110 290,140 290,172 Q${inR},${wy} ${cinched ? 298 : 294},${H} Q200,${H + 6} ${cinched ? 102 : 106},${H} Q${inL},${wy} 110,172 C110,140 108,110 112,70 Z`;
  }

  function sleevePath(type) {
    switch (type) {
      case 'longa':
        return { d: 'M112,70 C90,78 76,92 70,112 L46,372 Q66,382 88,378 L104,206 Q108,188 110,172 C110,140 108,110 112,70 Z', cuff: 'M48,350 Q68,358 90,356' };
      case 'curta':
        return { d: 'M112,70 C90,78 76,92 70,112 L56,196 Q80,206 104,200 L108,184 Q110,178 110,172 C110,140 108,110 112,70 Z', cuff: 'M58,184 Q81,194 105,188' };
      case 'petala':
        return { d: 'M112,70 C88,76 70,96 62,124 C56,150 60,170 70,178 C84,166 100,170 110,172 C110,140 108,110 112,70 Z', cuff: '', extra: 'M112,74 C96,90 82,130 92,176' };
      default:
        return null;
    }
  }

  function collarFront(shape, fill, stroke, opts) {
    const inner = opts.innerFill;
    const sw = 1.6;
    const P = (d, f = fill) => `<path d="${d}" fill="${f}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    const both = (d, f) => P(d, f) + `<g transform="${MIRROR}">${P(d, f)}</g>`;
    switch (shape) {
      case 'padre':
        return { svg: P('M166,50 Q200,66 234,50 L233,36 Q200,50 167,36 Z'), openTo: 60 };
      case 'xale':
        return {
          svg: P(`M172,52 Q200,70 228,52 L200,${opts.vDepth} Z`, inner) + both(`M171,50 C140,92 150,160 200,${opts.vDepth + 8} L174,56 Z`),
          openTo: opts.vDepth,
        };
      case 'classica':
        return {
          svg: P(`M172,52 Q200,70 228,52 L200,${opts.vDepth} Z`, inner) + both(`M172,50 L148,90 L161,99 L146,118 L200,${opts.vDepth + 6} L174,55 Z`),
          openTo: opts.vDepth,
          floralPts: [[156, 92], [151, 104], [158, 114], [166, 128], [174, 144], [182, 160], [244, 92], [249, 104], [242, 114], [234, 128], [226, 144], [218, 160]],
        };
      case 'esporte':
        return {
          svg: P('M172,52 Q200,72 228,52 L200,86 Z', inner) + both('M170,46 L154,96 L196,82 L200,66 Q186,62 172,50 Z'),
          openTo: 82,
        };
      case 'bebe':
        return { svg: both('M171,48 C148,54 144,94 174,98 C192,98 200,82 200,66 Q186,62 171,48 Z'), openTo: 66 };
      case 'v':
        return {
          svg: P('M170,50 Q186,96 200,122 Q214,96 230,50 Q200,66 170,50 Z', inner) +
            `<path d="M170,50 Q186,96 200,122 Q214,96 230,50" fill="none" stroke="${stroke}" stroke-width="${sw}"/>` +
            `<path d="M164,52 Q182,104 200,134 Q218,104 236,52" fill="none" stroke="${stroke}" stroke-width="1" stroke-dasharray="2 3"/>`,
          openTo: 134, noPlacket: true,
        };
      default:
        return collarFront('padre', fill, stroke, opts);
    }
  }

  function collarBack(shape, fill, stroke) {
    const P = (d) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>`;
    switch (shape) {
      case 'padre': return P('M166,50 Q200,60 234,50 L233,36 Q200,44 167,36 Z');
      case 'xale':
      case 'classica':
      case 'esporte': return P('M166,46 Q200,58 234,46 L240,74 Q200,90 160,74 Z');
      case 'bebe': return P('M168,46 Q200,58 232,46 C246,64 236,86 200,86 C164,86 154,64 168,46 Z');
      default: return '';
    }
  }

  /**
   * @param {object} o
   *  color, collar(shape), sleeve, length, lace, pattern, closure, buttons, double, cinched, floral,
   *  view: 'front'|'back', emb: {text, text2, font(css), upper, thread(hex), position, logo(dataURL), motif}
   *  showMarker: posição destacada
   */
  function render(o) {
    const id = 'ks' + (++uid);
    const color = o.color || '#ffffff';
    const view = o.view || 'front';
    const H = o.length === 'curto' ? 300 : o.length === 'medio' ? 400 : 468;
    const dark = lum(color) < 0.45;
    const stroke = dark ? shade(color, -0.45) : shade(color, -0.42 + (lum(color) > 0.92 ? 0.06 : 0));
    const strokeSoft = dark ? shade(color, 0.25) : shade(color, -0.22);
    const inner = '#efe7e1';
    const fillBody = o.pattern ? `url(#${id}pat)` : `url(#${id}g)`;
    const sleeveFill = o.lace ? `url(#${id}lace)` : fillBody;
    const vDepth = o.length === 'curto' ? 150 : 196;

    let defs = `
      <linearGradient id="${id}g" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="${shade(color, 0.12)}"/>
        <stop offset=".55" stop-color="${color}"/>
        <stop offset="1" stop-color="${shade(color, -0.07)}"/>
      </linearGradient>
      <pattern id="${id}lace" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${shade(color, 0.05)}"/>
        <circle cx="6" cy="6" r="3.4" fill="none" stroke="${strokeSoft}" stroke-width=".7"/>
        <circle cx="0" cy="0" r="1.6" fill="none" stroke="${strokeSoft}" stroke-width=".6"/>
        <circle cx="12" cy="12" r="1.6" fill="none" stroke="${strokeSoft}" stroke-width=".6"/>
        <path d="M6,2.6 v6.8 M2.6,6 h6.8" stroke="${strokeSoft}" stroke-width=".4"/>
      </pattern>`;
    if (o.pattern === 'coracoes') {
      defs += `<pattern id="${id}pat" width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="22" height="22" fill="${color}"/>
        <path transform="translate(6,7) scale(.38)" d="M0,7 C-9,0 -9,-8 -3.5,-8 C-1.5,-8 0,-6 0,-5 C0,-6 1.5,-8 3.5,-8 C9,-8 9,0 0,7z" fill="#e59aac"/>
        <path transform="translate(17,17) scale(.3)" d="M0,7 C-9,0 -9,-8 -3.5,-8 C-1.5,-8 0,-6 0,-5 C0,-6 1.5,-8 3.5,-8 C9,-8 9,0 0,7z" fill="#8fb3dc"/>
        <circle cx="17" cy="5" r="1.1" fill="#e8c36d"/><circle cx="5" cy="17" r="1" fill="#e59aac"/>
      </pattern>`;
    }

    const sl = o.sleeve !== 'sem' ? sleevePath(o.sleeve || 'longa') : null;
    const sleeveSvg = (s) => s
      ? `<path d="${s.d}" fill="${sleeveFill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>` +
        (s.cuff ? `<path d="${s.cuff}" fill="none" stroke="${stroke}" stroke-width="1.1"/>` : '') +
        (s.extra ? `<path d="${s.extra}" fill="none" stroke="${stroke}" stroke-width="1.1"/>` : '')
      : '';

    let g = '';
    // mangas (atrás do corpo)
    g += sleeveSvg(sl) + `<g transform="${MIRROR}">${sleeveSvg(sl)}</g>`;
    // corpo
    g += `<path d="${bodyPath(H, o.cinched, view)}" fill="${fillBody}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>`;
    if (!sl) {
      // cava sem manga
      g += `<path d="M112,70 C118,110 118,150 110,172" fill="none" stroke="${stroke}" stroke-width="1.1"/>` +
        `<g transform="${MIRROR}"><path d="M112,70 C118,110 118,150 110,172" fill="none" stroke="${stroke}" stroke-width="1.1"/></g>`;
    }

    const btnColor = { dourado: '#c6a46a', perola: '#f4efe8', tecido: shade(color, -0.12) }[o.buttons || 'tecido'];
    const btn = (x, y) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${btnColor}" stroke="${shade(btnColor, -0.35)}" stroke-width=".8"/>`;

    if (view === 'front') {
      const c = collarFront(o.collar || 'padre', fillBody, stroke, { innerFill: inner, vDepth });
      // vista frontal: abertura
      const top = c.openTo;
      if (!c.noPlacket) {
        if (o.closure === 'ziper') {
          g += `<path d="M200,${top} V${H + 3}" stroke="${stroke}" stroke-width="1.3"/>` +
            `<path d="M203,${top} V${H}" stroke="${strokeSoft}" stroke-width="2" stroke-dasharray="1 2"/>` +
            `<rect x="198" y="${top + 2}" width="7" height="12" rx="2" fill="#c6a46a" stroke="${shade('#c6a46a', -0.35)}" stroke-width=".7"/>`;
        } else if (o.double) {
          g += `<path d="M222,${top} V${H + 3}" stroke="${stroke}" stroke-width="1.3"/>`;
          for (let y = top + 24; y < Math.min(H - 40, 340); y += 46) g += btn(184, y) + btn(214, y);
        } else {
          g += `<path d="M200,${top} V${H + 3}" stroke="${stroke}" stroke-width="1.3"/>` +
            `<path d="M207,${top} V${H}" stroke="${strokeSoft}" stroke-width=".8" stroke-dasharray="3 3"/>`;
          const step = (H - top - 40) / 5;
          for (let i = 0; i < 5; i++) g += btn(204, Math.round(top + 18 + i * step));
        }
      }
      // bolsos
      if (o.length === 'curto') {
        g += `<path d="M134,226 h46 v42 q0,6 -6,6 h-34 q-6,0 -6,-6 z" fill="none" stroke="${stroke}" stroke-width="1.1"/>` +
          `<g transform="${MIRROR}"><path d="M134,226 h46 v42 q0,6 -6,6 h-34 q-6,0 -6,-6 z" fill="none" stroke="${stroke}" stroke-width="1.1"/></g>`;
      } else {
        const py = H - 168;
        g += `<path d="M132,${py} q24,-4 50,0" fill="none" stroke="${stroke}" stroke-width="1.3"/>` +
          `<g transform="${MIRROR}"><path d="M132,${py} q24,-4 50,0" fill="none" stroke="${stroke}" stroke-width="1.3"/></g>`;
      }
      // pences (acinturado)
      if (o.cinched) {
        g += `<path d="M150,170 Q146,250 152,330" fill="none" stroke="${strokeSoft}" stroke-width=".9"/>` +
          `<g transform="${MIRROR}"><path d="M150,170 Q146,250 152,330" fill="none" stroke="${strokeSoft}" stroke-width=".9"/></g>`;
      }
      g += c.svg;
      // bordado floral na gola
      if (o.floral && c.floralPts) {
        const cols = ['#e58fa6', '#f0c15c', '#7fb0e0', '#9acb8f'];
        c.floralPts.forEach(([x, y], i) => {
          const col = cols[i % cols.length];
          g += `<g transform="translate(${x},${y})">` +
            [0, 72, 144, 216, 288].map((a) => `<circle cx="${(2.4 * Math.cos(a * Math.PI / 180)).toFixed(2)}" cy="${(2.4 * Math.sin(a * Math.PI / 180)).toFixed(2)}" r="1.6" fill="${col}"/>`).join('') +
            `<circle r="1" fill="#f4d27a"/></g>`;
        });
      }
    } else {
      // costas
      g += collarBack(o.collar || 'padre', fillBody, stroke);
      g += `<path d="M200,${o.collar === 'v' ? 58 : 76} V${H + 3}" stroke="${strokeSoft}" stroke-width=".9"/>`;
      if (o.cinched && o.length !== 'curto') {
        const by = Math.round(170 + (H - 170) * 0.42);
        g += `<rect x="160" y="${by}" width="80" height="14" rx="3" fill="${fillBody}" stroke="${stroke}" stroke-width="1.2"/>` + btn(168, by + 7) + btn(232, by + 7);
      }
      if (H > 400) g += `<path d="M200,${H - 70} V${H + 3}" stroke="${stroke}" stroke-width="1.3"/>`;
    }

    // ---------------- Bordado
    const e = o.emb;
    if (e && (e.text || e.text2 || e.logo || (e.motif && e.motif !== 'nenhum'))) {
      let pos = e.position || 'peito_esq';
      if (pos === 'manga' && !sl) pos = 'peito_esq';
      const onBack = pos === 'costas';
      if ((view === 'back') === onBack) {
        const P = {
          peito_esq: { x: 248, y: 128, s: 1, r: 0, w: 76 },
          peito_dir: { x: 152, y: 128, s: 1, r: 0, w: 76 },
          manga: { x: 318, y: sl && o.sleeve === 'longa' ? 158 : 128, s: 0.78, r: 80, w: 70 },
          costas: { x: 200, y: 128, s: 1.75, r: 0, w: 150 },
        }[pos];
        const t1 = e.upper ? (e.text || '').toUpperCase() : e.text || '';
        const t2 = e.upper ? (e.text2 || '').toUpperCase() : e.text2 || '';
        const base = e.fontId === 'script' ? 15 : e.fontId === 'sans' ? 8.5 : 12;
        const fit = (t, b) => Math.min(b, (P.w / Math.max(1, t.length)) * (e.fontId === 'script' ? 2.1 : e.fontId === 'sans' ? 1.55 : 1.9));
        const fs1 = fit(t1, base) * P.s;
        const fs2 = fit(t2, 6.4) * P.s;
        const thread = e.thread || '#b8925a';
        const halo = lum(thread) > 0.8 && !dark ? `stroke="${shade(thread, -0.25)}" stroke-width=".25"` : '';
        let inner = '';
        let y = 0;
        const hasMotif = e.motif && e.motif !== 'nenhum' && MOTIFS[e.motif];
        if (e.logo) {
          const ls = 22 * P.s;
          inner += `<image href="${e.logo}" x="${-ls / 2}" y="${-ls - 4}" width="${ls}" height="${ls}" preserveAspectRatio="xMidYMid meet"/>`;
        } else if (hasMotif) {
          inner += `<g transform="translate(0,${-12 * P.s}) scale(${0.9 * P.s})" stroke="${thread}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${MOTIFS[e.motif]}</g>`;
        }
        if (t1) {
          inner += `<text x="0" y="${y}" text-anchor="middle" font-family="${esc(e.font)}" font-size="${fs1.toFixed(2)}" fill="${thread}" ${halo} ${e.upper ? 'letter-spacing="1"' : ''}>${esc(t1)}</text>`;
          y += fs2 + 5 * P.s;
        }
        if (t2) {
          inner += `<text x="0" y="${t1 ? y : 0}" text-anchor="middle" font-family="'Jost', sans-serif" font-size="${fs2.toFixed(2)}" fill="${thread}" ${halo} letter-spacing="${0.6 * P.s}">${esc(t2.toUpperCase())}</text>`;
        }
        g += `<g class="emb" transform="translate(${P.x},${P.y}) rotate(${P.r})">${inner}</g>`;
        if (o.showMarker) {
          g += `<g transform="translate(${P.x},${P.y - 4}) rotate(${P.r})"><rect class="emb-marker" x="${-P.w * P.s / 2 - 6}" y="${-26 * P.s}" width="${P.w * P.s + 12}" height="${40 * P.s}" rx="6"/></g>`;
        }
      }
    }

    const label = view === 'front' ? 'Vista frontal' : 'Vista de costas';
    return `<svg class="flat" viewBox="20 18 360 ${H + 18}" role="img" aria-label="Croqui ilustrativo do jaleco — ${label}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${g}</svg>`;
  }

  /* Miniatura só da gola, para os cartões de escolha */
  function collarThumb(shape, color = '#ffffff') {
    const svg = render({ color, collar: shape, sleeve: 'longa', length: 'longo', buttons: 'dourado' });
    return svg.replace(/viewBox="[^"]+"/, 'viewBox="118 26 164 150"');
  }

  /* Recorte (viewBox) ampliado na região do bordado, para a lupa do configurador */
  function embZoom(svg, position, o) {
    const sl = o.sleeve && o.sleeve !== 'sem';
    let pos = position === 'manga' && !sl ? 'peito_esq' : position;
    const c = { peito_esq: [248, 122, 104], peito_dir: [152, 122, 104], manga: [318, o.sleeve === 'longa' ? 158 : 128, 110], costas: [200, 120, 190] }[pos] || [248, 122, 104];
    const w = c[2];
    return svg.replace(/viewBox="[^"]+"/, `viewBox="${c[0] - w / 2} ${c[1] - w / 2} ${w} ${w}"`).replace('class="flat"', 'class="flat-zoom"');
  }

  KS.flat = { render, collarThumb, embZoom, shade, lum, esc };
})();
