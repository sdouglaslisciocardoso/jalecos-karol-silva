/* =========================================================================
   Jalecos Karol Silva — aplicação (SPA, rotas por hash)
   Toda entrada do usuário é escapada antes de ir para o HTML (anti-XSS).
   ========================================================================= */
(function () {
  const S = KS.store, F = KS.flat, E = KS.embroidery;
  const esc = F.esc, money = S.money;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');

  /* ------------------------------------------------------------- utils */
  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 2600);
  }
  const photoSrc = (f) => 'assets/fotos/' + encodeURIComponent(f);
  const photoTag = (f, alt) => `<img class="photo" src="${photoSrc(f)}" alt="${esc(alt || '')}" loading="lazy">`;
  const photos = (id) => (KS.photos && KS.photos[id]) || [];

  const fontOf = (id) => E.fonts.find((f) => f.id === id) || E.fonts[0];
  const threadOf = (id) => E.threads.find((t) => t.id === id) || E.threads[0];
  const posOf = (id) => E.positions.find((p) => p.id === id) || E.positions[0];
  const motifOf = (id) => E.models.find((m) => m.id === id) || E.models[0];

  function flatOf(p, hex, extra = {}) {
    return F.render({ ...p.flat, color: hex || p.colors[0].h, ...extra });
  }
  function cfgFlat(cfg, view = 'front', marker = false) {
    const p = S.product(cfg.productId);
    const col = S.collarById(cfg.collar || p.flat.collar);
    const e = cfg.emb || {};
    const font = fontOf(e.fontId);
    return F.render({
      ...p.flat, collar: col.shape, color: cfg.colorHex, view, showMarker: marker,
      floral: p.flat.floral && col.shape === 'classica',
      emb: e.enabled ? { text: e.text, text2: e.text2, font: font.css, fontId: font.id, upper: font.upper, thread: threadOf(e.thread).hex, position: e.position, logo: e.logo, motif: e.motif } : null,
    });
  }
  function newCfg(p) {
    return {
      productId: p.id, color: p.colors[0].n, colorHex: p.colors[0].h, size: '', collar: p.flat.collar,
      emb: { enabled: false, text: '', text2: '', fontId: 'script', thread: 'dourado', position: 'peito_esq', motif: 'nenhum', logo: '', logoName: '' },
      notes: '',
    };
  }
  /* Texto permitido no bordado: letras (com acento), números e pontuação básica */
  const EMB_RE = /^[\p{L}\p{N} .,'’\-()/ºª&]*$/u;

  function cfgSummary(cfg) {
    const col = S.collarById(cfg.collar);
    const e = cfg.emb || {};
    const out = [`<b>Cor:</b> ${esc(cfg.color)}`, `<b>Tam.:</b> ${esc(cfg.size || '—')}`, `<b>Gola:</b> ${esc(col.name)}`];
    if (e.enabled) {
      const bits = [];
      if (e.text) bits.push(`“${esc(e.text)}”`);
      if (e.text2) bits.push(esc(e.text2));
      if (e.logo) bits.push('logotipo');
      bits.push(esc(threadOf(e.thread).name.toLowerCase()), esc(posOf(e.position).name.toLowerCase()));
      out.push(`<b>Bordado:</b> ${bits.join(' · ')}`);
    }
    if (cfg.notes) out.push(`<b>Obs.:</b> ${esc(cfg.notes.slice(0, 60))}${cfg.notes.length > 60 ? '…' : ''}`);
    return out.join('<br>');
  }
  const isCustom = (cfg) => {
    const p = S.product(cfg.productId);
    return (cfg.emb && cfg.emb.enabled) || (p && cfg.collar !== p.flat.collar) || !!cfg.notes;
  };

  /* ------------------------------------------------------------- reveal */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    : null;
  const reveal = (root) => $$('.rv', root).forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  /* ------------------------------------------------------------- router */
  const routes = [];
  const route = (re, fn) => routes.push({ re, fn });
  let cleanup = null;

  function parse() {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, qs] = h.split('?');
    return { path: path || '', q: new URLSearchParams(qs || '') };
  }
  function go(h) { location.hash = h; }

  let first = true;
  function navigate() {
    const { path, q } = parse();
    for (const r of routes) {
      const m = path.match(r.re);
      if (m) {
        const swap = () => {
          if (cleanup) { cleanup(); cleanup = null; }
          const res = r.fn(m.slice(1).map(decodeURIComponent), q);
          if (!res) return;
          app.innerHTML = `<div class="page">${res.html}</div>`;
          document.title = (res.title ? res.title + ' · ' : '') + 'Jalecos Karol Silva · Moda Branca';
          if (!res.keepScroll) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
          res.bind && (cleanup = res.bind(app) || null);
          reveal(app);
          $$('.nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#/' + path + (q.toString() ? '?' + q : '')));
          closeMenu();
          closeDrawer();
        };
        const cur = $('.page', app);
        if (cur && !first) { cur.classList.add('out'); setTimeout(swap, 220); } else swap();
        first = false;
        return;
      }
    }
    go('#/');
  }
  window.addEventListener('hashchange', navigate);

  /* ------------------------------------------------------------- header */
  const hdr = $('#hdr');
  addEventListener('scroll', () => hdr.classList.toggle('scrolled', scrollY > 10), { passive: true });
  const mnav = $('#mnav'), menuBtn = $('#menuBtn');
  function closeMenu() { mnav.classList.remove('open'); mnav.setAttribute('aria-hidden', 'true'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => {
    const open = !mnav.classList.contains('open');
    mnav.classList.toggle('open', open); mnav.setAttribute('aria-hidden', String(!open)); menuBtn.setAttribute('aria-expanded', String(open));
  });
  $('#year').textContent = new Date().getFullYear();

  /* ------------------------------------------------------------- card */
  function card(p, i = 0) {
    const ph = photos(p.id);
    return `<a class="pc rv" style="--d:${(i % 4) * 0.08}s" href="#/produto/${p.id}">
      <div class="pc-img">
        ${p.badge ? `<span class="pc-badge">${esc(p.badge)}</span>` : ''}
        <div class="v v1">${ph[0] ? photoTag(ph[0], p.name) : flatOf(p)}</div>
        <div class="v v2">${ph[1] ? photoTag(ph[1], p.name) : flatOf(p, null, { view: 'back' })}</div>
        <span class="pc-quick" data-quick="${p.id}" role="button" tabindex="0">Personalizar</span>
      </div>
      <div class="pc-info">
        <div>
          <div class="pc-name">${esc(p.name)}</div>
          <div class="pc-sub">${esc(p.tagline)}</div>
          <div class="pc-sw">${p.colors.map((c) => `<i style="background:${c.h}" title="${esc(c.n)}"></i>`).join('')}</div>
        </div>
        <div class="pc-price">${money(p.price)}</div>
      </div>
    </a>`;
  }
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-quick]');
    if (q) { e.preventDefault(); go('#/personalizar/' + q.dataset.quick); }
  });
  document.addEventListener('keydown', (e) => {
    const q = e.target.closest && e.target.closest('[data-quick]');
    if (q && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go('#/personalizar/' + q.dataset.quick); }
  });

  const ICON = {
    needle: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M8 32L30 10M27 8l5 5"/><path d="M12 20c-6 2-6 10 2 10s12-8 18-6"/></svg>',
    collar: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M12 8l8 6 8-6M12 8L8 22l8-2 4-6M28 8l4 14-8-2-4-6M20 14v20"/></svg>',
    box: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M6 13l14-7 14 7v15l-14 7-14-7z M6 13l14 7 14-7 M20 20v15"/></svg>',
    card: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="5" y="10" width="30" height="20" rx="2"/><path d="M5 16h30M10 25h7"/></svg>',
    scissors: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="11" cy="28" r="4"/><circle cx="11" cy="12" r="4"/><path d="M14.5 14.5L34 30M14.5 25.5L34 10"/></svg>',
    gem: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M6 15l6-8h16l6 8-14 18z M6 15h28 M16 7l4 26 4-26 M12 7l4 8 4-8 4 8 4-8"/></svg>',
  };

  /* =============================================================== HOME */
  route(/^$/, () => {
    const featured = KS.products.filter((p) => p.featured).slice(0, 8);
    const hero = KS.products[0];
    const heroPhoto = KS.photos && KS.photos.hero;
    const cats = ['brancos', 'coloridos', 'estampados', 'scrubs'].map((id) => KS.categories.find((c) => c.id === id));
    const catArt = { brancos: 'renda', coloridos: 'rose', estampados: 'docinho', scrubs: 'scrub-rose' };
    const collars = S.collars().slice(0, 6);
    const mq = ['Bordados personalizados', 'Golas sob medida', 'Enviamos para todo o Brasil', 'Aceitamos cartões e PIX', 'Encomendas'];
    const html = `
    <section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <div class="eyebrow">Jalecos profissionais · Moda branca</div>
          <h1 class="h1"><span><i style="--i:0">Elegância</i></span><span><i style="--i:1">que veste a</i></span><span><i style="--i:2"><em>sua profissão.</em></i></span></h1>
          <p class="lead">Jalecos feitos sob encomenda, com bordados e golas personalizados para quem cuida de pessoas e não abre mão dos detalhes.</p>
          <div class="hero-ctas">
            <a class="btn btn-dark" href="#/loja">Ver coleção <span class="arr">→</span></a>
            <a class="btn btn-ghost" href="#/personalizar/aurora">Personalizar meu jaleco</a>
          </div>
          <div class="hero-meta">
            <div><b>Bordado</b>com o seu nome</div>
            <div><b>Golas</b>personalizáveis</div>
            <div><b>Brasil</b>enviamos para todo</div>
          </div>
        </div>
        <div class="hero-art">
          <div class="arch">${heroPhoto ? photoTag(heroPhoto, 'Jaleco Karol Silva') : `<div class="hero-flat">${F.render({ ...hero.flat, color: '#ffffff', emb: { text: 'Dra. Karol Silva', text2: 'Dermatologista', font: fontOf('script').css, fontId: 'script', thread: '#b8925a', position: 'peito_esq' } })}</div>`}</div>
          <div class="hero-tag t1"><span class="lbl">Bordado personalizado</span><b>Dra. Karol Silva</b>Linha dourada · peito esquerdo</div>
          <div class="hero-tag t2"><span class="lbl">Cores da coleção</span><div class="sw"><i style="background:#fff"></i><i style="background:#f6f1ea"></i><i style="background:#e7c3bb"></i><i style="background:#1f5a4c"></i><i style="background:#283550"></i></div></div>
        </div>
      </div>
    </section>

    <div class="marquee" aria-hidden="true"><div class="marquee-track">${[...mq, ...mq, ...mq, ...mq].map((t) => `<span>${t}</span>`).join('')}</div></div>

    <section class="sec">
      <div class="wrap">
        <div class="sec-hd rv"><div><span class="eyebrow">Coleções</span><h2 class="h2">Encontre o <em>seu</em> jaleco</h2></div><a class="ulink" href="#/loja">Ver tudo</a></div>
        <div class="cats">
          ${cats.map((c, i) => `<a class="cat rv" style="--d:${i * 0.08}s" href="#/loja?cat=${c.id}">
            <div class="cat-art">${photos('cat-' + c.id)[0] ? photoTag(photos('cat-' + c.id)[0], c.name) : flatOf(S.product(catArt[c.id]))}</div>
            <h3>${c.name}</h3><p>${c.desc}</p>
            <span class="arrow" aria-hidden="true">→</span></a>`).join('')}
        </div>
      </div>
    </section>

    <section class="sec sec-cream">
      <div class="wrap">
        <div class="sec-hd rv"><div><span class="eyebrow">Destaques</span><h2 class="h2">Peças mais <em>desejadas</em></h2></div><a class="ulink" href="#/loja">Ir para a loja</a></div>
        <div class="grid-p">${featured.map(card).join('')}</div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap cust">
        <div class="cust-stage rv" id="teaserStage"></div>
        <div class="rv" style="--d:.1s">
          <span class="eyebrow">Configurador exclusivo</span>
          <h2 class="h2" style="margin-top:18px">Seu nome, <em>bordado</em> no seu jaleco.</h2>
          <div class="cust-try">
            <div class="field"><label for="tName">Experimente: digite seu nome</label><input class="inp" id="tName" maxlength="${E.maxChars}" value="Dra. Karol Silva" autocomplete="off"></div>
            <div class="threads" role="radiogroup" aria-label="Cor da linha">${E.threads.slice(0, 6).map((t, i) => `<button class="thread${i === 0 ? ' on' : ''}" data-t="${t.id}" style="background:${t.hex}" aria-label="Linha ${t.name}" role="radio" aria-checked="${i === 0}"></button>`).join('')}</div>
          </div>
          <ul class="cust-list">
            <li><b>i.</b>Escolha o modelo, a cor e o tamanho</li>
            <li><b>ii.</b>Defina a gola entre os estilos disponíveis</li>
            <li><b>iii.</b>Personalize o bordado: nome, fonte, cor, posição ou logotipo</li>
            <li><b>iv.</b>Revise tudo antes de adicionar à sacola</li>
          </ul>
          <a class="btn btn-dark" href="#/personalizar/aurora" id="teaserGo">Começar a personalizar <span class="arr">→</span></a>
        </div>
      </div>
    </section>

    <section class="sec sec-cream">
      <div class="wrap">
        <div class="sec-hd rv"><div><span class="eyebrow">Golas personalizáveis</span><h2 class="h2">Cada detalhe, <em>do seu jeito</em></h2></div><p class="lead" style="max-width:38ch">As golas também são personalizáveis. Veja os estilos e escolha o que combina com você.</p></div>
        <div class="collar-row">${collars.map((c, i) => `<a class="collar-card rv" style="--d:${i * 0.06}s" href="#/personalizar/aurora?gola=${encodeURIComponent(c.id)}">
          <div class="cc-art">${c.image ? `<img src="${c.image}" alt="">` : F.collarThumb(c.shape)}</div><h4>${esc(c.name)}</h4><p>${esc(c.desc)}</p></a>`).join('')}</div>
      </div>
    </section>

    <section class="sec sec-ink">
      <div class="wrap emb-grid">
        <div class="emb-board rv">
          <div class="emb-tile"><div><div class="stitch" style="color:#b8925a">Dra. Ana Luíza</div><small style="color:#b8925a">Pediatra</small></div><span class="note" style="color:#2b2523">Linha dourada</span></div>
          <div class="emb-tile"><div><div class="stitch" style="color:#fff;font-family:'Cormorant Garamond';font-style:italic">Enf. Mariana</div><small style="color:#fff">COREN 000000</small></div><span class="note" style="color:#2b2523">Linha branca</span></div>
          <div class="emb-tile"><div><div class="stitch" style="color:#e9d5c4;font:400 18px/1.2 Jost;letter-spacing:.2em">DR. RAFAEL</div><small style="color:#e9d5c4">Ortodontia</small></div><span class="note" style="color:#fff">Linha nude</span></div>
          <div class="emb-tile"><div><div class="stitch" style="color:#c98f86">Dra. Beatriz</div><small style="color:#c98f86">Dermatologia</small></div><span class="note" style="color:#2b2523">Linha rosé</span></div>
        </div>
        <div class="rv" style="--d:.1s">
          <span class="eyebrow">Bordados personalizados</span>
          <h2 class="h2" style="margin:18px 0 22px">A sua <em>assinatura</em>, em linha e agulha.</h2>
          <p style="color:#cfc2ba;max-width:46ch">Todos os nossos bordados são personalizáveis. Nome, profissão, número de registro ou o logotipo da sua clínica, na cor e posição que você preferir.</p>
          <div class="emb-points">
            <div><span>Fontes</span><span>${E.fonts.map((f) => f.name).join(' · ')}</span></div>
            <div><span>Cores de linha</span><span>${E.threads.length} opções</span></div>
            <div><span>Posições</span><span>${E.positions.map((p) => p.name).join(' · ')}</span></div>
            <div><span>Logotipo</span><span>Envie sua imagem</span></div>
          </div>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="sec-hd rv"><div><span class="eyebrow">Por que Karol Silva</span><h2 class="h2">Feito para <em>durar</em> e para impressionar</h2></div></div>
        <div class="diffs">
          <div class="diff rv">${ICON.scissors}<h4>Produção própria</h4><p>Peças confeccionadas sob encomenda, com acompanhamento de cada etapa.</p></div>
          <div class="diff rv" style="--d:.08s">${ICON.needle}<h4>Bordado personalizado</h4><p>Nome, profissão ou logotipo, do jeito que você imaginou.</p></div>
          <div class="diff rv" style="--d:.16s">${ICON.box}<h4>Todo o Brasil</h4><p>Enviamos para todas as regiões, com rastreio do pedido.</p></div>
          <div class="diff rv" style="--d:.24s">${ICON.card}<h4>Pagamento seguro</h4><p>PIX e cartão de crédito em ambiente protegido.</p></div>
        </div>
      </div>
    </section>

    <section class="sec sec-cream">
      <div class="wrap ig">
        <div class="rv">
          <span class="eyebrow">Instagram</span>
          <a class="ig-handle" href="${KS.instagram}" target="_blank" rel="noopener noreferrer">${KS.handle}</a>
          <p class="lead">Lançamentos, bastidores da produção e clientes vestindo Karol Silva. Acompanhe e marque a gente.</p>
          <a class="btn btn-ghost" style="margin-top:26px" href="${KS.instagram}" target="_blank" rel="noopener noreferrer">Seguir no Instagram</a>
        </div>
        <div class="ig-tiles rv" style="--d:.1s">
          ${['aurora', 'rose', 'marinho', 'renda', 'scrub-rose', 'esmeralda'].map((id, i) => { const p = S.product(id); const ph = photos('ig-' + (i + 1))[0]; return `<a href="${KS.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Ver no Instagram">${ph ? photoTag(ph, '') : flatOf(p)}</a>`; }).join('')}
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <div class="sec-hd rv" style="justify-content:center;text-align:center"><div><span class="eyebrow">Dúvidas</span><h2 class="h2">Perguntas <em>frequentes</em></h2></div></div>
        <div class="faq rv">${faqHtml()}</div>
      </div>
    </section>`;

    return {
      html,
      bind(root) {
        const stage = $('#teaserStage', root);
        const input = $('#tName', root);
        let thread = 'dourado';
        const draw = () => {
          let v = input.value;
          if (!EMB_RE.test(v)) v = v.replace(/[^\p{L}\p{N} .,'’\-()/ºª&]/gu, '');
          stage.innerHTML = F.render({ ...hero.flat, color: '#ffffff', emb: { text: v, font: fontOf('script').css, fontId: 'script', thread: threadOf(thread).hex, position: 'peito_esq' } });
        };
        input.addEventListener('input', draw);
        $$('.thread', root).forEach((b) => b.addEventListener('click', () => {
          thread = b.dataset.t;
          $$('.thread', root).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); });
          draw();
        }));
        $('#teaserGo', root).addEventListener('click', (e) => {
          e.preventDefault();
          sessionStorage.setItem('ks_teaser', JSON.stringify({ text: input.value.slice(0, E.maxChars), thread }));
          go('#/personalizar/aurora');
        });
        draw();
      },
    };
  });

  function faqHtml(list = KS.faq) {
    return list.map((f) => `<details><summary>${esc(f.q)}<i aria-hidden="true"></i></summary><div class="ans">${esc(f.a)}</div></details>`).join('');
  }

  /* =============================================================== LOJA */
  route(/^loja$/, (_, q) => {
    const cat = q.get('cat') || '';
    const c = KS.categories.find((x) => x.id === cat);
    const html = `
      <div class="wrap">
        <div class="shop-hd"><span class="eyebrow">${c ? 'Coleção' : 'Loja'}</span><h1 class="h2" style="margin-top:14px">${c ? esc(c.name) : 'Todos os <em>jalecos</em>'}</h1><p class="lead">${c ? esc(c.desc) : 'Modelos femininos e masculinos, brancos, coloridos e estampados. Todos personalizáveis.'}</p></div>
        <div class="filters">
          <div class="chips" role="tablist">
            <button class="chip${!cat ? ' on' : ''}" data-cat="">Todos</button>
            ${KS.categories.map((x) => `<button class="chip${x.id === cat ? ' on' : ''}" data-cat="${x.id}">${x.name}</button>`).join('')}
          </div>
          <div style="display:flex;gap:10px">
            <input class="search" id="q" type="search" placeholder="Buscar modelo…" aria-label="Buscar modelo" maxlength="40">
            <select class="sel" id="sort" aria-label="Ordenar"><option value="">Relevância</option><option value="asc">Menor preço</option><option value="desc">Maior preço</option><option value="az">A–Z</option></select>
          </div>
        </div>
        <div class="grid-p" id="grid"></div>
        <p class="small muted" style="text-align:center;margin:60px 0 90px">Preços demonstrativos. Valores oficiais serão informados pela loja.</p>
      </div>`;
    return {
      html, title: c ? c.name : 'Loja',
      bind(root) {
        const grid = $('#grid', root);
        let cur = cat;
        const draw = () => {
          const term = $('#q', root).value.trim().toLowerCase();
          let list = KS.products.filter((p) => (!cur || p.cats.includes(cur)) && (!term || (p.name + ' ' + p.tagline + ' ' + p.desc).toLowerCase().includes(term)));
          const s = $('#sort', root).value;
          if (s === 'asc') list.sort((a, b) => a.price - b.price);
          if (s === 'desc') list.sort((a, b) => b.price - a.price);
          if (s === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
          grid.innerHTML = list.length ? list.map(card).join('') : '<p class="empty" style="grid-column:1/-1">Nenhum modelo encontrado.</p>';
          reveal(grid);
        };
        $$('.chip', root).forEach((b) => b.addEventListener('click', () => {
          cur = b.dataset.cat;
          $$('.chip', root).forEach((x) => x.classList.toggle('on', x === b));
          history.replaceState(null, '', '#/loja' + (cur ? '?cat=' + cur : ''));
          const cc = KS.categories.find((x) => x.id === cur);
          $('.shop-hd h1', root).innerHTML = cc ? esc(cc.name) : 'Todos os <em>jalecos</em>';
          $('.shop-hd .lead', root).textContent = cc ? cc.desc : 'Modelos femininos e masculinos, brancos, coloridos e estampados. Todos personalizáveis.';
          draw();
        }));
        $('#q', root).addEventListener('input', draw);
        $('#sort', root).addEventListener('change', draw);
        draw();
      },
    };
  });

  /* ============================================================ PRODUTO */
  route(/^produto\/([\w-]+)$/, ([id]) => {
    const p = S.product(id);
    if (!p) { go('#/loja'); return null; }
    const ph = photos(p.id);
    const related = KS.products.filter((x) => x.id !== p.id && x.cats.some((c) => p.cats.includes(c))).slice(0, 4);
    const html = `
      <div class="wrap">
        <nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a> / <a href="#/loja">Loja</a> / <a href="#/loja?cat=${p.cats[0]}">${esc(KS.categories.find((c) => c.id === p.cats[0]).name)}</a> / ${esc(p.name)}</nav>
        <div class="pdp">
          <div class="gallery">
            <div class="thumbs" id="thumbs"></div>
            <div class="main-img" id="mainImg"></div>
          </div>
          <div class="pdp-info">
            <span class="eyebrow">${esc(p.tagline)}</span>
            <h1 class="h2">${esc(p.name)}</h1>
            <div class="price">${money(p.price)} <span class="tag-demo">preço demonstrativo</span></div>
            <div class="inst">ou em até 3x sem juros no cartão (condição demonstrativa)</div>
            <p class="pdp-desc">${esc(p.desc)}</p>
            <div class="opt"><div class="opt-lbl">Cor <span id="colorName">${esc(p.colors[0].n)}</span></div>
              <div class="colors">${p.colors.map((c, i) => `<button class="color${i === 0 ? ' on' : ''}" data-i="${i}" style="background:${c.h}" aria-label="${esc(c.n)}"></button>`).join('')}</div></div>
            <div class="opt"><div class="opt-lbl">Tamanho <span><a href="#medidas" id="toMeasures" style="text-decoration:underline">Tabela de medidas</a></span></div>
              <div class="sizes">${KS.sizes.map((s) => `<button class="size" data-s="${s}">${s}</button>`).join('')}</div>
              <div class="err" id="sizeErr" aria-live="polite"></div></div>
            <div class="opt"><div class="opt-lbl">Disponibilidade</div><span class="avail">${esc(p.stock)}</span><div class="small muted" style="margin-top:6px">${esc(p.leadTime)}</div></div>
            <div class="buy-row">
              <div class="qty"><button type="button" data-d="-1" aria-label="Diminuir">−</button><input id="qty" type="number" value="1" min="1" max="20" aria-label="Quantidade"><button type="button" data-d="1" aria-label="Aumentar">+</button></div>
              <button class="btn btn-dark" id="addBtn">Adicionar à sacola</button>
            </div>
            <a class="cust-cta" href="#/personalizar/${p.id}" id="custLink">
              ${ICON.needle}
              <div><h4>Personalize este jaleco</h4><p>Bordado com seu nome ou logotipo e escolha da gola, com prévia ilustrada.</p></div>
              <span class="arr" style="margin-left:auto">→</span>
            </a>
            <div class="specs">
              <details open><summary>Detalhes</summary><div class="in"><ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div></details>
              <details><summary>Tecido e cuidados</summary><div class="in"><p style="margin:0 0 8px">${esc(KS.fabricDemo)}</p><p class="small muted" style="margin:0">Instruções de lavagem serão informadas pela fábrica.</p></div></details>
              <details id="medidas"><summary>Tabela de medidas</summary><div class="in">
                <table class="mtable"><tr><th></th>${KS.sizes.map((s) => `<th>${s}</th>`).join('')}</tr>
                <tr><td>Busto</td><td>84</td><td>88</td><td>94</td><td>100</td><td>106</td><td>112</td></tr>
                <tr><td>Cintura</td><td>66</td><td>70</td><td>76</td><td>82</td><td>88</td><td>94</td></tr>
                <tr><td>Quadril</td><td>92</td><td>96</td><td>102</td><td>108</td><td>114</td><td>120</td></tr></table>
                <p class="small muted" style="margin:10px 0 0">Medidas em cm — <b>valores demonstrativos</b>, a confirmar com a fábrica.</p></div></details>
              <details><summary>Personalização</summary><div class="in">Bordado de nome (+${money(E.prices.text)}), segunda linha (+${money(E.prices.secondLine)}), logotipo (+${money(E.prices.logo)}) e golas especiais. <span class="tag-demo">valores demonstrativos</span></div></details>
              <details><summary>Entrega e trocas</summary><div class="in">Enviamos para todo o Brasil. Calcule o frete na sacola. Consulte a <a href="#/politicas/trocas" style="text-decoration:underline">política de trocas</a> e as <a href="#/politicas/personalizados" style="text-decoration:underline">regras de produtos personalizados</a>.</div></details>
            </div>
          </div>
        </div>
        ${related.length ? `<section style="padding:40px 0 110px"><div class="sec-hd"><div><span class="eyebrow">Combine também</span><h2 class="h2">Você também <em>pode gostar</em></h2></div></div><div class="grid-p">${related.map(card).join('')}</div></section>` : ''}
      </div>`;
    return {
      html, title: p.name,
      bind(root) {
        let ci = 0, size = '', view = 0;
        const views = () => [
          ...ph.map((f) => ({ html: photoTag(f, p.name), cap: 'Foto' })),
          { html: flatOf(p, p.colors[ci].h), cap: 'Croqui ilustrativo · frente' },
          { html: flatOf(p, p.colors[ci].h, { view: 'back' }), cap: 'Croqui ilustrativo · costas' },
        ];
        const draw = () => {
          const v = views();
          $('#thumbs', root).innerHTML = v.map((x, i) => `<button class="${i === view ? 'on' : ''}" data-v="${i}" aria-label="Imagem ${i + 1}">${x.html}</button>`).join('');
          $('#mainImg', root).innerHTML = v[view].html + `<span class="cap">${v[view].cap}</span>`;
          $$('#thumbs button', root).forEach((b) => b.addEventListener('click', () => { view = +b.dataset.v; draw(); }));
        };
        $$('.color', root).forEach((b) => b.addEventListener('click', () => {
          ci = +b.dataset.i;
          $$('.color', root).forEach((x) => x.classList.toggle('on', x === b));
          $('#colorName', root).textContent = p.colors[ci].n;
          draw();
        }));
        $$('.size', root).forEach((b) => b.addEventListener('click', () => {
          size = b.dataset.s;
          $$('.size', root).forEach((x) => x.classList.toggle('on', x === b));
          $('#sizeErr', root).textContent = '';
        }));
        const qty = $('#qty', root);
        $$('.qty button', root).forEach((b) => b.addEventListener('click', () => { qty.value = Math.max(1, Math.min(20, (+qty.value || 1) + +b.dataset.d)); }));
        $('#toMeasures', root).addEventListener('click', (e) => { e.preventDefault(); const d = $('#medidas', root); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
        $('#custLink', root).addEventListener('click', () => sessionStorage.setItem('ks_pre', JSON.stringify({ ci, size })));
        $('#addBtn', root).addEventListener('click', () => {
          if (!size) { $('#sizeErr', root).textContent = 'Selecione um tamanho.'; return; }
          const cfg = newCfg(p);
          cfg.color = p.colors[ci].n; cfg.colorHex = p.colors[ci].h; cfg.size = size;
          S.cart.add(cfg, Math.max(1, Math.min(20, +qty.value || 1)));
          openDrawer();
        });
        $('#mainImg', root).addEventListener('click', (e) => e.currentTarget.classList.toggle('zoom'));
        draw();
      },
    };
  });

  /* ======================================================= PERSONALIZAR */
  route(/^personalizar\/([\w-]+)$/, ([id], q) => {
    let p = S.product(id);
    if (!p) { go('#/loja'); return null; }
    const editId = q.get('edit');
    const line = editId && S.cart.items().find((i) => i.lineId === editId);
    let cfg = line ? JSON.parse(JSON.stringify(line.cfg)) : newCfg(p);
    if (line) p = S.product(cfg.productId);
    if (!line) {
      try {
        const pre = JSON.parse(sessionStorage.getItem('ks_pre') || 'null');
        if (pre && p.colors[pre.ci]) { cfg.color = p.colors[pre.ci].n; cfg.colorHex = p.colors[pre.ci].h; cfg.size = pre.size || ''; }
        const t = JSON.parse(sessionStorage.getItem('ks_teaser') || 'null');
        if (t && t.text) { cfg.emb.enabled = true; cfg.emb.text = String(t.text).slice(0, E.maxChars); cfg.emb.thread = t.thread || 'dourado'; }
      } catch { /* ignore */ }
      sessionStorage.removeItem('ks_pre'); sessionStorage.removeItem('ks_teaser');
      const g = q.get('gola');
      if (g && S.collars().some((c) => c.id === g)) cfg.collar = g;
    }
    let step = line ? 3 : (q.get('gola') ? 1 : 0);
    let view = cfg.emb.position === 'costas' && cfg.emb.enabled ? 'back' : 'front';
    let confirmed = false;
    const STEPS = ['Modelo', 'Gola', 'Bordado', 'Revisão'];

    const html = `
      <div class="cfg">
        <div class="cfg-stage">
          <div class="cfg-stage-top">
            <div><span class="eyebrow">Prévia ilustrativa</span><div class="h3" id="stageName">${esc(p.name)}</div></div>
            <div class="views" role="tablist" aria-label="Vista"><button data-view="front">Frente</button><button data-view="back">Costas</button></div>
          </div>
          <div class="cfg-canvas" id="canvas"></div>
          <div class="loupe" id="loupe" aria-hidden="true"></div>
          <p class="cfg-disclaimer">Croqui ilustrativo para conferência das escolhas. Cores, proporções e o traço do bordado na peça real podem variar. Nossa equipe confere cada personalização antes da produção.</p>
        </div>
        <div class="cfg-panel">
          <span class="eyebrow">${line ? 'Editando item da sacola' : 'Personalize seu jaleco'}</span>
          <h1 class="h2" style="margin-top:12px">Monte o <em>seu</em> jaleco</h1>
          <div class="steps" id="steps" role="tablist"></div>
          <div id="pane"></div>
          <p class="cfg-note-m">A prévia é um croqui ilustrativo para conferência das escolhas. Nossa equipe confere cada personalização antes da produção.</p>
          <div class="cfg-foot">
            <div class="tot" id="tot"></div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-ghost btn-sm" id="prev">Voltar</button>
              <button class="btn btn-dark btn-sm" id="next">Continuar</button>
            </div>
          </div>
        </div>
      </div>`;

    return {
      html, title: 'Personalizar',
      bind(root) {
        const canvas = $('#canvas', root);
        const drawPreview = (anim) => {
          canvas.innerHTML = cfgFlat(cfg, view, step === 2 && cfg.emb.enabled);
          const e = cfg.emb, loupe = $('#loupe', root);
          const visible = e.enabled && (e.text || e.text2 || e.logo || e.motif !== 'nenhum') && ((e.position === 'costas') === (view === 'back'));
          loupe.classList.toggle('on', !!visible);
          if (visible) loupe.innerHTML = F.embZoom(cfgFlat(cfg, view, false), e.position, p.flat) + '<span>Detalhe do bordado</span>';
          if (anim) { canvas.classList.remove('swap'); void canvas.offsetWidth; canvas.classList.add('swap'); }
          $$('.views button', root).forEach((b) => b.classList.toggle('on', b.dataset.view === view));
          $('#stageName', root).textContent = p.name;
        };
        const drawTotal = () => {
          const cp = S.customizationPrice(cfg);
          $('#tot', root).innerHTML = `${money(S.unitPrice(cfg))}<small>${cp.total ? 'inclui ' + money(cp.total) + ' de personalização' : 'preço demonstrativo'}</small>`;
        };
        const refresh = (anim) => { drawPreview(anim); drawTotal(); };
        $$('.views button', root).forEach((b) => b.addEventListener('click', () => { view = b.dataset.view; drawPreview(true); }));

        const drawSteps = () => {
          $('#steps', root).innerHTML = STEPS.map((s, i) => `<button class="${i === step ? 'on' : i < step ? 'done' : ''}" data-step="${i}" role="tab" aria-selected="${i === step}"><b>${i + 1}</b>${s}</button>`).join('');
          $$('#steps button', root).forEach((b) => b.addEventListener('click', () => { const t = +b.dataset.step; if (t > step && !validate(step)) return; setStep(t); }));
          $('#prev', root).style.visibility = step === 0 ? 'hidden' : 'visible';
          $('#next', root).innerHTML = step === 3 ? (line ? 'Salvar alterações' : 'Adicionar à sacola') : 'Continuar <span class="arr">→</span>';
        };
        const setStep = (s) => {
          step = s;
          if (step === 2 && cfg.emb.enabled) view = cfg.emb.position === 'costas' ? 'back' : 'front';
          drawSteps(); drawPane(); refresh(true);
          const st = $('#steps', root);
          const y = innerWidth <= 1080 ? st.getBoundingClientRect().top + scrollY - hdr.offsetHeight - $('.cfg-stage', root).offsetHeight - 8 : 0;
          if (Math.abs(scrollY - y) > 40) window.scrollTo({ top: y, behavior: 'smooth' });
        };

        function validate(s) {
          if (s === 0 && !cfg.size) { const el = $('#sizeErr', root); if (el) el.textContent = 'Selecione um tamanho para continuar.'; toast('Selecione um tamanho'); return false; }
          if (s === 2 && cfg.emb.enabled) {
            if (!cfg.emb.text && !cfg.emb.logo) { toast('Informe o nome ou envie um logotipo para o bordado'); return false; }
            if (!EMB_RE.test(cfg.emb.text) || !EMB_RE.test(cfg.emb.text2)) { toast('O bordado contém caracteres não permitidos'); return false; }
          }
          return true;
        }

        function drawPane() {
          const pane = $('#pane', root);
          if (step === 0) {
            pane.innerHTML = `<div class="step-pane">
              <div class="opt"><div class="opt-lbl">Modelo <span>${KS.products.length} opções</span></div>
                <div class="models">${KS.products.map((x) => `<button class="model${x.id === p.id ? ' on' : ''}" data-p="${x.id}"><div class="m-art" aria-hidden="true">${flatOf(x)}</div><span>${esc(x.name.replace(/^Jaleco |^Pijama Cirúrgico /, ''))}</span><small>${money(x.price)}</small></button>`).join('')}</div></div>
              <div class="opt"><div class="opt-lbl">Cor <span>${esc(cfg.color)}</span></div><div class="colors">${p.colors.map((c) => `<button class="color${c.n === cfg.color ? ' on' : ''}" data-c="${esc(c.n)}" style="background:${c.h}" aria-label="${esc(c.n)}"></button>`).join('')}</div></div>
              <div class="opt"><div class="opt-lbl">Tamanho <span><a href="#/produto/${p.id}" style="text-decoration:underline">Ver medidas</a></span></div><div class="sizes">${KS.sizes.map((s) => `<button class="size${s === cfg.size ? ' on' : ''}" data-s="${s}">${s}</button>`).join('')}</div><div class="err" id="sizeErr"></div></div>
            </div>`;
            $$('.model', pane).forEach((b) => b.addEventListener('click', () => {
              const np = S.product(b.dataset.p);
              if (np.id === p.id) return;
              p = np;
              const keepColor = p.colors.find((c) => c.n === cfg.color) || p.colors[0];
              cfg = { ...cfg, productId: p.id, color: keepColor.n, colorHex: keepColor.h, collar: p.flat.collar };
              if (cfg.emb.position === 'manga' && p.flat.sleeve === 'sem') cfg.emb.position = 'peito_esq';
              drawPane(); refresh(true);
            }));
            $$('.color', pane).forEach((b) => b.addEventListener('click', () => {
              const c = p.colors.find((x) => x.n === b.dataset.c);
              cfg.color = c.n; cfg.colorHex = c.h; drawPane(); refresh(true);
            }));
            $$('.size', pane).forEach((b) => b.addEventListener('click', () => { cfg.size = b.dataset.s; drawPane(); }));
          }
          if (step === 1) {
            const list = S.collars();
            pane.innerHTML = `<div class="step-pane">
              <p class="muted" style="margin-top:0">Escolha o estilo de gola. A prévia ao lado mostra como ela fica na peça.</p>
              <div class="collars">${list.map((c) => `<button class="collar-opt${c.id === cfg.collar ? ' on' : ''}" data-g="${esc(c.id)}" aria-pressed="${c.id === cfg.collar}">
                <div class="co-art" aria-hidden="true">${c.image ? `<img src="${c.image}" alt="">` : F.collarThumb(c.shape, cfg.colorHex)}</div>
                <b>${esc(c.name)}</b><small>${esc(c.desc)}</small>
                <span class="co-price">${c.id === p.flat.collar ? 'Original do modelo' : c.price ? '+ ' + money(c.price) : 'Sem custo adicional'}</span></button>`).join('')}</div>
            </div>`;
            $$('.collar-opt', pane).forEach((b) => b.addEventListener('click', () => { cfg.collar = b.dataset.g; view = 'front'; drawPane(); refresh(true); }));
          }
          if (step === 2) {
            const e = cfg.emb;
            const noSleeve = p.flat.sleeve === 'sem';
            pane.innerHTML = `<div class="step-pane">
              <div class="toggle"><div><b>Quero bordado</b><p>Nome, profissão, registro ou logotipo.</p></div>
                <label class="switch"><input type="checkbox" id="embOn" ${e.enabled ? 'checked' : ''} aria-label="Adicionar bordado"><span></span></label></div>
              <div class="emb-fields" id="embFields" aria-disabled="${!e.enabled}">
                <div class="field"><label for="embText">Nome a bordar <span class="cnt" id="c1"></span></label><input class="inp" id="embText" maxlength="${E.maxChars}" value="${esc(e.text)}" placeholder="Ex.: Dra. Karol Silva" autocomplete="off"><div class="err" id="e1"></div></div>
                <div class="field"><label for="embText2">Segunda linha (opcional) <span class="cnt" id="c2"></span></label><input class="inp" id="embText2" maxlength="${E.maxChars2}" value="${esc(e.text2)}" placeholder="Ex.: Dermatologista · CRM 00000" autocomplete="off"><div class="err" id="e2"></div></div>
                <div class="opt"><div class="opt-lbl">Fonte</div><div class="fonts">${E.fonts.map((f) => `<button class="font-opt${f.id === e.fontId ? ' on' : ''}" data-f="${f.id}"><span class="fs" style="font-family:${f.css}${f.upper ? ';font-size:14px;letter-spacing:.12em' : ''}">${esc(f.upper ? (e.text || f.sample).toUpperCase() : e.text || f.sample)}</span><small>${f.name}</small></button>`).join('')}</div></div>
                <div class="opt"><div class="opt-lbl">Cor da linha <span id="thName">${threadOf(e.thread).name}</span></div><div class="threads">${E.threads.map((t) => `<button class="thread${t.id === e.thread ? ' on' : ''}" data-t="${t.id}" style="background:${t.hex}" aria-label="Linha ${t.name}"></button>`).join('')}</div></div>
                <div class="opt"><div class="opt-lbl">Posição</div><div class="pos">${E.positions.map((x) => `<button class="${x.id === e.position ? 'on' : ''}" data-pos="${x.id}" ${x.id === 'manga' && noSleeve ? 'disabled title="Indisponível em modelos sem manga"' : ''}>${x.name}</button>`).join('')}</div></div>
                <div class="opt"><div class="opt-lbl">Modelo de bordado <span>opcional</span></div><div class="motifs">${E.models.map((m) => `<button class="motif${m.id === e.motif ? ' on' : ''}" data-m="${m.id}">${m.name}</button>`).join('')}</div></div>
                <div class="opt"><div class="opt-lbl">Logotipo <span>PNG, JPG ou WEBP · até 2 MB</span></div>
                  <label class="upload">${e.logo ? `<img src="${e.logo}" alt="Logotipo enviado">` : `<span style="width:56px;height:56px;display:grid;place-items:center;background:var(--cream);font-size:22px;color:var(--rose)">+</span>`}
                    <div><b style="font-weight:400">${e.logo ? esc(e.logoName || 'Logotipo enviado') : 'Enviar imagem do logotipo'}</b><p>A arte é conferida pela nossa equipe antes de bordar.${e.logo ? ' <button class="linklike" id="rmLogo" type="button" style="text-decoration:underline;color:var(--err)">Remover</button>' : ''}</p></div>
                    <input type="file" id="logo" accept="image/png,image/jpeg,image/webp"></label>
                  <div class="err" id="eLogo"></div></div>
              </div>
              <div class="field" style="margin-top:20px"><label for="notes">Observações especiais <span class="cnt" id="c3"></span></label><textarea class="inp" id="notes" maxlength="400" placeholder="Ex.: bordar o nome um pouco mais acima do bolso.">${esc(cfg.notes)}</textarea></div>
            </div>`;
            const cnt = () => {
              $('#c1', pane).textContent = `${e.text.length}/${E.maxChars}`;
              $('#c2', pane).textContent = `${e.text2.length}/${E.maxChars2}`;
              $('#c3', pane).textContent = `${cfg.notes.length}/400`;
            };
            cnt();
            $('#embOn', pane).addEventListener('change', (ev) => {
              e.enabled = ev.target.checked;
              $('#embFields', pane).setAttribute('aria-disabled', String(!e.enabled));
              if (e.enabled && e.position === 'costas') view = 'back';
              refresh(true);
            });
            const bindText = (sel, key, errSel) => $(sel, pane).addEventListener('input', (ev) => {
              const v = ev.target.value;
              const ok = EMB_RE.test(v);
              $(errSel, pane).textContent = ok ? '' : 'Use apenas letras, números e pontuação simples.';
              ev.target.classList.toggle('bad', !ok);
              e[key] = v; cnt();
              if (key === 'text') $$('.font-opt .fs', pane).forEach((s, i) => { const f = E.fonts[i]; const t = v || f.sample; s.textContent = f.upper ? t.toUpperCase() : t; });
              refresh(false);
            });
            bindText('#embText', 'text', '#e1');
            bindText('#embText2', 'text2', '#e2');
            $$('.font-opt', pane).forEach((b) => b.addEventListener('click', () => { e.fontId = b.dataset.f; $$('.font-opt', pane).forEach((x) => x.classList.toggle('on', x === b)); refresh(false); }));
            $$('.thread', pane).forEach((b) => b.addEventListener('click', () => { e.thread = b.dataset.t; $$('.thread', pane).forEach((x) => x.classList.toggle('on', x === b)); $('#thName', pane).textContent = threadOf(e.thread).name; refresh(false); }));
            $$('.pos button', pane).forEach((b) => b.addEventListener('click', () => {
              e.position = b.dataset.pos; $$('.pos button', pane).forEach((x) => x.classList.toggle('on', x === b));
              view = e.position === 'costas' ? 'back' : 'front'; refresh(true);
            }));
            $$('.motif', pane).forEach((b) => b.addEventListener('click', () => { e.motif = b.dataset.m; $$('.motif', pane).forEach((x) => x.classList.toggle('on', x === b)); drawTotal(); refresh(false); }));
            $('#logo', pane).addEventListener('change', async (ev) => {
              const f = ev.target.files[0];
              const err = $('#eLogo', pane);
              err.textContent = '';
              if (!f) return;
              try {
                e.logo = await readLogo(f); e.logoName = f.name.slice(0, 60);
                drawPane(); refresh(false);
              } catch (x) { err.textContent = x.message; }
            });
            const rm = $('#rmLogo', pane);
            if (rm) rm.addEventListener('click', (ev) => { ev.preventDefault(); e.logo = ''; e.logoName = ''; drawPane(); refresh(false); });
            $('#notes', pane).addEventListener('input', (ev) => { cfg.notes = ev.target.value; cnt(); });
          }
          if (step === 3) {
            const col = S.collarById(cfg.collar);
            const e = cfg.emb;
            const cp = S.customizationPrice(cfg);
            const row = (k, v, s) => `<div class="review-row"><dt>${k}</dt><dd>${v}</dd>${s !== undefined ? `<button data-go="${s}">Alterar</button>` : '<span></span>'}</div>`;
            pane.innerHTML = `<div class="step-pane">
              <p class="muted" style="margin-top:0">Confira cada escolha antes de ${line ? 'salvar' : 'adicionar à sacola'}.</p>
              <dl class="review" style="margin:0">
                ${row('Modelo', esc(p.name), 0)}
                ${row('Tamanho', esc(cfg.size), 0)}
                ${row('Cor', esc(cfg.color), 0)}
                ${row('Gola', esc(col.name), 1)}
                ${row('Bordado', e.enabled ? 'Sim' : 'Sem bordado', 2)}
                ${e.enabled ? row('Nome / texto', (e.text ? `<span style="font-family:${fontOf(e.fontId).css};font-size:${e.fontId === 'script' ? 22 : 17}px">${esc(fontOf(e.fontId).upper ? e.text.toUpperCase() : e.text)}</span>` : '—') + (e.text2 ? `<br><small class="muted">${esc(e.text2)}</small>` : ''), 2) : ''}
                ${e.enabled ? row('Fonte · linha', `${fontOf(e.fontId).name} · ${threadOf(e.thread).name}`, 2) : ''}
                ${e.enabled ? row('Posição', posOf(e.position).name, 2) : ''}
                ${e.enabled && e.motif !== 'nenhum' && !e.logo ? row('Modelo', motifOf(e.motif).name, 2) : ''}
                ${e.enabled && e.logo ? row('Logotipo', `<img src="${e.logo}" alt="">${esc(e.logoName || 'imagem enviada')}`, 2) : ''}
                ${row('Observações', cfg.notes ? esc(cfg.notes) : '—', 2)}
              </dl>
              <div class="price-break">
                <div><span>${esc(p.name)}</span><span>${money(p.price)}</span></div>
                ${cp.parts.map((x) => `<div><span>${esc(x.n)}</span><span>+ ${money(x.v)}</span></div>`).join('')}
                <div class="t"><span>Total por unidade</span><span>${money(S.unitPrice(cfg))}</span></div>
              </div>
              <p class="small muted">Valores demonstrativos. ${esc(p.leadTime)}.</p>
              ${isCustom(cfg) ? `<label class="check"><input type="checkbox" id="ok" ${confirmed ? 'checked' : ''}> Revisei as informações da personalização e estou ciente de que a peça será produzida exclusivamente para mim, conforme as <a href="#/politicas/personalizados" style="text-decoration:underline">regras de produtos personalizados</a>.</label>` : ''}
            </div>`;
            $$('[data-go]', pane).forEach((b) => b.addEventListener('click', () => setStep(+b.dataset.go)));
            const ok = $('#ok', pane);
            if (ok) ok.addEventListener('change', () => { confirmed = ok.checked; });
          }
        }

        $('#prev', root).addEventListener('click', () => step > 0 && setStep(step - 1));
        $('#next', root).addEventListener('click', () => {
          if (step < 3) { if (validate(step)) setStep(step + 1); return; }
          for (let s = 0; s < 3; s++) if (!validate(s)) { setStep(s); return; }
          if (isCustom(cfg) && !confirmed) { toast('Confirme a revisão da personalização'); $('#ok', root)?.focus(); return; }
          const clean = JSON.parse(JSON.stringify(cfg));
          if (!clean.emb.enabled) clean.emb = { ...newCfg(p).emb };
          if (line) { S.cart.update(line.lineId, clean); toast('Personalização atualizada'); go('#/sacola'); }
          else { S.cart.add(clean, 1); openDrawer(); }
        });

        drawSteps(); drawPane(); refresh(false);
      },
    };
  });

  /* Valida e reduz a imagem do logotipo no navegador (demo).
     Em produção: upload para o servidor, checagem de tipo real (magic bytes),
     antivírus, armazenamento privado e URL assinada. SVG não é aceito. */
  function readLogo(file) {
    return new Promise((res, rej) => {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return rej(new Error('Formato não aceito. Envie PNG, JPG ou WEBP.'));
      if (file.size > 2 * 1024 * 1024) return rej(new Error('Arquivo maior que 2 MB.'));
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const m = 320, k = Math.min(1, m / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL('image/png'));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Não foi possível ler a imagem.')); };
      img.src = url;
    });
  }

  /* ============================================================== SACOLA */
  function lineHtml(it, full) {
    const p = S.product(it.cfg.productId);
    if (!p) return '';
    const unit = S.unitPrice(it.cfg);
    return `<div class="line" data-line="${it.lineId}">
      <a class="line-img" href="#/produto/${p.id}">${cfgFlat(it.cfg)}</a>
      <div>
        ${isCustom(it.cfg) ? '<span class="cust-chip">Personalizado</span>' : ''}
        <h4>${esc(p.name)}</h4>
        <div class="meta">${cfgSummary(it.cfg)}</div>
        <div class="line-act">
          <div class="qty"><button type="button" data-q="-1" aria-label="Diminuir">−</button><input type="number" value="${it.qty}" min="1" max="20" aria-label="Quantidade" data-qi><button type="button" data-q="1" aria-label="Aumentar">+</button></div>
          <div class="line-links"><a href="#/personalizar/${p.id}?edit=${it.lineId}" data-close>Editar</a><button type="button" data-rm>Remover</button></div>
          ${full ? '' : `<span class="line-price">${money(unit * it.qty)}</span>`}
        </div>
      </div>
      ${full ? `<div class="line-price" style="text-align:right">${money(unit * it.qty)}<div class="small muted">${money(unit)} cada</div></div>` : ''}
    </div>`;
  }
  function bindLines(root) {
    $$('[data-line]', root).forEach((el) => {
      const id = el.dataset.line;
      const inp = $('[data-qi]', el);
      $$('[data-q]', el).forEach((b) => b.addEventListener('click', () => S.cart.qty(id, (+inp.value || 1) + +b.dataset.q)));
      inp.addEventListener('change', () => S.cart.qty(id, +inp.value || 1));
      $('[data-rm]', el).addEventListener('click', () => { S.cart.remove(id); toast('Item removido'); });
      $('[data-close]', el).addEventListener('click', closeDrawer);
    });
  }
  function freeBar() {
    const sub = S.cart.subtotal(), lim = KS.shipping.freeAbove;
    const pct = Math.min(100, (sub / lim) * 100);
    return `<div class="free-bar">${sub >= lim ? 'Você ganhou <b>frete econômico grátis</b>.' : `Faltam <b>${money(lim - sub)}</b> para frete econômico grátis.`}<div class="bar"><i style="width:${pct}%"></i></div></div>`;
  }

  const drawer = $('#drawer'), dbg = $('#drawerBg');
  function openDrawer() { renderDrawer(); drawer.classList.add('on'); dbg.classList.add('on'); drawer.setAttribute('aria-hidden', 'false'); $('#drawerClose').focus(); }
  function closeDrawer() { drawer.classList.remove('on'); dbg.classList.remove('on'); drawer.setAttribute('aria-hidden', 'true'); }
  $('#cartBtn').addEventListener('click', openDrawer);
  $('#drawerClose').addEventListener('click', closeDrawer);
  dbg.addEventListener('click', closeDrawer);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrawer(); closeMenu(); } });

  function renderDrawer() {
    const items = S.cart.items();
    const body = $('#drawerBody'), ft = $('#drawerFt');
    if (!items.length) {
      body.innerHTML = `<div class="empty"><p style="font:italic 400 24px/1.3 var(--serif);color:var(--ink)">Sua sacola está vazia.</p><p>Que tal começar pelo seu jaleco personalizado?</p></div>`;
      ft.innerHTML = `<a class="btn btn-dark btn-block" href="#/loja" data-close>Explorar a loja</a>`;
    } else {
      body.innerHTML = items.map((it) => lineHtml(it, false)).join('');
      ft.innerHTML = `${freeBar()}<div class="sum-row t"><span>Subtotal</span><span>${money(S.cart.subtotal())}</span></div>
        <p class="small muted" style="margin:6px 0 16px">Frete e cupons calculados na próxima etapa.</p>
        <div style="display:grid;gap:8px"><a class="btn btn-dark btn-block" href="#/checkout" data-close>Finalizar compra</a><a class="btn btn-ghost btn-block" href="#/sacola" data-close>Ver sacola</a></div>`;
      bindLines(body);
    }
    $$('[data-close]', ft).forEach((a) => a.addEventListener('click', closeDrawer));
  }

  let lastCount = S.cart.count();
  function updateCount() {
    const n = S.cart.count();
    const el = $('#cartCount');
    el.textContent = n;
    el.classList.toggle('on', n > 0);
    if (n > lastCount) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    lastCount = n;
  }
  S.on(() => {
    updateCount();
    if (drawer.classList.contains('on')) renderDrawer();
    const { path } = parse();
    if (path === 'sacola') rerenderCart && rerenderCart();
  });
  updateCount();

  let rerenderCart = null;
  route(/^sacola$/, () => {
    const html = `<div class="wrap"><div class="shop-hd" style="text-align:left;padding-bottom:10px"><span class="eyebrow">Sacola</span><h1 class="h2" style="margin-top:12px">Sua <em>sacola</em></h1></div><div id="cartWrap"></div></div>`;
    return {
      html, title: 'Sacola',
      bind(root) {
        const wrap = $('#cartWrap', root);
        rerenderCart = () => {
          const items = S.cart.items();
          if (!items.length) {
            wrap.innerHTML = `<div class="empty"><p style="font:italic 400 28px/1.3 var(--serif);color:var(--ink)">Sua sacola está vazia.</p><a class="btn btn-dark" href="#/loja" style="margin-top:18px">Explorar a loja</a></div>`;
            return;
          }
          const sh = S.ship.get();
          const qt = sh && S.ship.quote(sh.cep);
          const t = S.totals();
          const cp = S.coupon.get();
          wrap.innerHTML = `<div class="cart-page">
            <div>${items.map((it) => lineHtml(it, true)).join('')}<a class="ulink" href="#/loja" style="display:inline-block;margin-top:24px">Continuar comprando</a></div>
            <aside class="box">
              <h3>Resumo</h3>
              ${freeBar()}
              <div class="field" style="margin-bottom:6px"><label for="cep">Calcular frete</label>
                <div class="inline-form"><input class="inp" id="cep" inputmode="numeric" placeholder="00000-000" maxlength="9" value="${sh ? esc(sh.cep.replace(/(\d{5})(\d{3})/, '$1-$2')) : ''}" autocomplete="postal-code"><button class="btn btn-ghost btn-sm" id="cepBtn">Calcular</button></div></div>
              <div class="msg bad" id="cepMsg"></div>
              ${qt ? `<div class="ship-opts">${qt.options.map((o) => `<label class="ship-opt${sh.option === o.id ? ' on' : ''}"><input type="radio" name="ship" value="${o.id}" ${sh.option === o.id ? 'checked' : ''}><span>${o.name}<small>${o.days} · ${esc(qt.region)}</small></span><span>${o.price ? money(o.price) : 'Grátis'}</span></label>`).join('')}</div><p class="small muted" style="margin:0 0 12px">Frete demonstrativo. Em produção, calculado pela transportadora.</p>` : ''}
              <div class="field" style="margin:16px 0 6px"><label for="cup">Cupom</label>
                ${cp ? `<div class="msg ok">Cupom <b>${esc(cp)}</b> aplicado. <button class="linklike" id="rmCup" style="text-decoration:underline">remover</button></div>` : `<div class="inline-form"><input class="inp" id="cup" placeholder="Código do cupom" maxlength="20" autocomplete="off"><button class="btn btn-ghost btn-sm" id="cupBtn">Aplicar</button></div><div class="small muted">Para testar: BEMVINDA10</div>`}
                <div class="msg" id="cupMsg"></div></div>
              <div style="margin-top:18px">
                <div class="sum-row"><span>Subtotal</span><span>${money(t.sub)}</span></div>
                ${t.disc ? `<div class="sum-row"><span>Desconto</span><span>− ${money(t.disc)}</span></div>` : ''}
                <div class="sum-row"><span>Frete</span><span>${t.ship === null ? 'Calcule acima' : t.ship ? money(t.ship) : 'Grátis'}</span></div>
                <div class="sum-row t"><span>Total</span><span>${money(t.total)}</span></div>
              </div>
              <a class="btn btn-dark btn-block" href="#/checkout" style="margin-top:20px">Finalizar compra</a>
              <p class="small muted" style="text-align:center;margin:12px 0 0">Pagamento via PIX ou cartão em ambiente seguro</p>
            </aside></div>`;
          bindLines(wrap);
          const cep = $('#cep', wrap);
          cep.addEventListener('input', () => { let v = cep.value.replace(/\D/g, '').slice(0, 8); if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5); cep.value = v; });
          const calc = () => {
            const q = S.ship.quote(cep.value);
            if (!q) { $('#cepMsg', wrap).textContent = 'Informe um CEP válido com 8 dígitos.'; return; }
            S.ship.set({ cep: q.cep, option: 'pac' });
          };
          $('#cepBtn', wrap).addEventListener('click', calc);
          cep.addEventListener('keydown', (e) => e.key === 'Enter' && calc());
          $$('input[name=ship]', wrap).forEach((r) => r.addEventListener('change', () => S.ship.set({ cep: sh.cep, option: r.value })));
          const cb = $('#cupBtn', wrap);
          if (cb) {
            const apply = () => { const r = S.coupon.apply($('#cup', wrap).value); if (!r.ok) { const m = $('#cupMsg', wrap); m.className = 'msg bad'; m.textContent = r.msg; } else toast('Cupom aplicado'); };
            cb.addEventListener('click', apply);
            $('#cup', wrap).addEventListener('keydown', (e) => e.key === 'Enter' && apply());
          }
          const rc = $('#rmCup', wrap);
          if (rc) rc.addEventListener('click', () => S.coupon.clear());
        };
        rerenderCart();
        return () => { rerenderCart = null; };
      },
    };
  });

  /* ============================================================ CHECKOUT */
  const onlyDigits = (s) => String(s || '').replace(/\D/g, '');
  function validCPF(v) {
    const c = onlyDigits(v);
    if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
    const dv = (n) => { let s = 0; for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
    return dv(9) === +c[9] && dv(10) === +c[10];
  }
  const masks = {
    cpf: (v) => onlyDigits(v).slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'),
    phone: (v) => { const d = onlyDigits(v).slice(0, 11); return d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3') : d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/[-\s(]+$/, ''); },
    cep: (v) => onlyDigits(v).slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2'),
  };

  route(/^checkout$/, () => {
    const items = S.cart.items();
    if (!items.length) { go('#/sacola'); return null; }
    const sh = S.ship.get();
    const UF = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
    const html = `<div class="wrap">
      <div class="shop-hd" style="text-align:left;padding-bottom:20px"><span class="eyebrow">Finalizar compra</span><h1 class="h2" style="margin-top:12px">Quase <em>lá</em></h1></div>
      <div class="co-steps"><span>Sacola</span><i></i><span class="on">Dados e entrega</span><i></i><span class="on">Pagamento</span><i></i><span>Confirmação</span></div>
      <form class="co" id="coForm" novalidate>
        <div>
          <section class="co-sec"><h3><b>01</b>Seus dados</h3>
            <div class="field"><label for="f_name">Nome completo</label><input class="inp" id="f_name" name="name" autocomplete="name" maxlength="80" required><div class="err"></div></div>
            <div class="row2">
              <div class="field"><label for="f_email">E-mail</label><input class="inp" id="f_email" name="email" type="email" autocomplete="email" maxlength="120" required><div class="err"></div></div>
              <div class="field"><label for="f_phone">Celular / WhatsApp</label><input class="inp" id="f_phone" name="phone" inputmode="tel" autocomplete="tel" required><div class="err"></div></div>
            </div>
            <div class="field"><label for="f_cpf">CPF <span class="cnt">para emissão da nota fiscal</span></label><input class="inp" id="f_cpf" name="cpf" inputmode="numeric" required><div class="err"></div></div>
          </section>
          <section class="co-sec"><h3><b>02</b>Endereço de entrega</h3>
            <div class="row3">
              <div class="field"><label for="f_cep">CEP</label><input class="inp" id="f_cep" name="cep" inputmode="numeric" autocomplete="postal-code" value="${sh ? masks.cep(sh.cep) : ''}" required><div class="err"></div></div>
              <div class="field" style="grid-column:span 2"><label for="f_street">Rua</label><input class="inp" id="f_street" name="street" autocomplete="address-line1" maxlength="120" required><div class="err"></div></div>
            </div>
            <div class="row3">
              <div class="field"><label for="f_num">Número</label><input class="inp" id="f_num" name="num" maxlength="10" required><div class="err"></div></div>
              <div class="field" style="grid-column:span 2"><label for="f_comp">Complemento</label><input class="inp" id="f_comp" name="comp" autocomplete="address-line2" maxlength="60"></div>
            </div>
            <div class="row3">
              <div class="field"><label for="f_bairro">Bairro</label><input class="inp" id="f_bairro" name="bairro" maxlength="60" required><div class="err"></div></div>
              <div class="field"><label for="f_city">Cidade</label><input class="inp" id="f_city" name="city" autocomplete="address-level2" maxlength="60" required><div class="err"></div></div>
              <div class="field"><label for="f_uf">UF</label><select class="inp" id="f_uf" name="uf" required><option value="">—</option>${UF.map((u) => `<option>${u}</option>`).join('')}</select><div class="err"></div></div>
            </div>
          </section>
          <section class="co-sec"><h3><b>03</b>Envio</h3><div id="shipBox" class="ship-opts"><p class="small muted">Informe o CEP para ver as opções.</p></div><div class="err" id="shipErr"></div></section>
          <section class="co-sec"><h3><b>04</b>Pagamento</h3>
            <div class="pay-tabs">
              <button type="button" class="pay-tab on" data-pay="pix"><b>PIX</b><small>Aprovação imediata</small></button>
              <button type="button" class="pay-tab" data-pay="card"><b>Cartão de crédito</b><small>Em até 3x (demonstrativo)</small></button>
            </div>
            <div id="payBox"></div>
          </section>
          <section class="co-sec">
            <label class="check"><input type="checkbox" id="f_terms" required> Li e concordo com os <a href="#/politicas/termos" target="_blank" style="text-decoration:underline">Termos de uso</a> e a <a href="#/politicas/privacidade" target="_blank" style="text-decoration:underline">Política de privacidade</a>, inclusive com o tratamento dos meus dados para processar o pedido.</label>
            <div class="err" id="termsErr"></div>
            <label class="check"><input type="checkbox" id="f_mkt"> Quero receber novidades e ofertas por e-mail e WhatsApp (opcional, posso cancelar quando quiser).</label>
          </section>
        </div>
        <aside class="box">
          <h3>Seu pedido</h3>
          ${items.map((it) => { const p = S.product(it.cfg.productId); return `<div class="mini-line"><div class="line-img">${cfgFlat(it.cfg)}</div><div><b>${esc(p.name)}</b><small>${esc(it.cfg.size)} · ${esc(it.cfg.color)}${isCustom(it.cfg) ? ' · personalizado' : ''} · ${it.qty}x</small></div><span>${money(S.unitPrice(it.cfg) * it.qty)}</span></div>`; }).join('')}
          <div style="margin-top:16px" id="coTotals"></div>
          <button class="btn btn-dark btn-block" type="submit" style="margin-top:20px" id="payBtn">Finalizar pedido</button>
          <p class="small muted" style="text-align:center;margin:12px 0 0">Demonstração: nenhum valor será cobrado.</p>
        </aside>
      </form></div>`;
    return {
      html, title: 'Finalizar compra',
      bind(root) {
        const form = $('#coForm', root);
        let pay = 'pix';
        const f = (n) => form.elements[n];
        f('cpf').addEventListener('input', (e) => (e.target.value = masks.cpf(e.target.value)));
        f('phone').addEventListener('input', (e) => (e.target.value = masks.phone(e.target.value)));
        const drawTotals = () => {
          const t = S.totals();
          $('#coTotals', root).innerHTML = `<div class="sum-row"><span>Subtotal</span><span>${money(t.sub)}</span></div>
            ${t.disc ? `<div class="sum-row"><span>Desconto (${esc(S.coupon.get())})</span><span>− ${money(t.disc)}</span></div>` : ''}
            <div class="sum-row"><span>Frete</span><span>${t.ship === null ? '—' : t.ship ? money(t.ship) : 'Grátis'}</span></div>
            <div class="sum-row t"><span>Total</span><span>${money(t.total)}</span></div>`;
        };
        const drawShip = () => {
          const s = S.ship.get();
          const q = s && S.ship.quote(s.cep);
          const box = $('#shipBox', root);
          if (!q) { box.innerHTML = '<p class="small muted">Informe o CEP para ver as opções.</p>'; drawTotals(); return; }
          box.innerHTML = q.options.map((o) => `<label class="ship-opt${s.option === o.id ? ' on' : ''}"><input type="radio" name="ship" value="${o.id}" ${s.option === o.id ? 'checked' : ''}><span>${o.name}<small>${o.days} após a produção</small></span><span>${o.price ? money(o.price) : 'Grátis'}</span></label>`).join('');
          $$('input[name=ship]', box).forEach((r) => r.addEventListener('change', () => { S.ship.set({ cep: q.cep, option: r.value }); drawShip(); }));
          drawTotals();
        };
        const lookup = async (focus = true) => {
          const d = onlyDigits(f('cep').value);
          if (d.length !== 8) return;
          const cur = S.ship.get();
          if (!cur || cur.cep !== d) S.ship.set({ cep: d, option: 'pac' });
          drawShip();
          try {
            const ctl = new AbortController(); setTimeout(() => ctl.abort(), 5000);
            const r = await fetch(`https://viacep.com.br/ws/${d}/json/`, { signal: ctl.signal });
            const j = await r.json();
            if (j && !j.erro) {
              if (!f('street').value) f('street').value = String(j.logradouro || '').slice(0, 120);
              if (!f('bairro').value) f('bairro').value = String(j.bairro || '').slice(0, 60);
              if (!f('city').value) f('city').value = String(j.localidade || '').slice(0, 60);
              if (UF.includes(j.uf)) f('uf').value = j.uf;
              if (focus) f('num').focus();
            }
          } catch { /* preenchimento manual */ }
        };
        f('cep').addEventListener('input', (e) => { e.target.value = masks.cep(e.target.value); if (onlyDigits(e.target.value).length === 8) lookup(); });
        const drawPay = () => {
          $$('.pay-tab', root).forEach((b) => b.classList.toggle('on', b.dataset.pay === pay));
          $('#payBox', root).innerHTML = pay === 'pix'
            ? `<div class="gateway-box"><h5>PIX</h5>Ao finalizar, geramos o QR Code e o código copia-e-cola. O pedido é confirmado automaticamente quando o banco avisa o nosso servidor do pagamento.</div>`
            : `<div class="gateway-box"><h5>Área segura do gateway de pagamento</h5>
                Na versão final, os campos do cartão aparecem aqui dentro de um formulário seguro do próprio gateway (ex.: Mercado Pago, Pagar.me ou Stripe). Os dados do cartão vão direto para o gateway e são <b>tokenizados</b>: a loja nunca recebe nem armazena o número do cartão.
                <ul><li>Nenhum dado de cartão é coletado nesta demonstração.</li><li>A aprovação é confirmada pelo servidor, nunca apenas pela tela.</li></ul></div>`;
        };
        $$('.pay-tab', root).forEach((b) => b.addEventListener('click', () => { pay = b.dataset.pay; drawPay(); }));
        drawPay(); drawShip();
        if (onlyDigits(f('cep').value).length === 8) lookup(false);

        const setErr = (el, msg) => {
          el.classList.toggle('bad', !!msg);
          const e = el.parentElement.querySelector('.err');
          if (e) e.textContent = msg || '';
          return !msg;
        };
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          let ok = true;
          const req = ['name', 'street', 'num', 'bairro', 'city', 'uf'];
          req.forEach((n) => { ok = setErr(f(n), f(n).value.trim() ? '' : 'Campo obrigatório.') && ok; });
          ok = setErr(f('name'), f('name').value.trim().split(/\s+/).length >= 2 ? '' : 'Informe nome e sobrenome.') && ok;
          ok = setErr(f('email'), /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f('email').value.trim()) ? '' : 'E-mail inválido.') && ok;
          ok = setErr(f('phone'), onlyDigits(f('phone').value).length >= 10 ? '' : 'Telefone inválido.') && ok;
          ok = setErr(f('cpf'), validCPF(f('cpf').value) ? '' : 'CPF inválido.') && ok;
          ok = setErr(f('cep'), onlyDigits(f('cep').value).length === 8 ? '' : 'CEP inválido.') && ok;
          const shipOk = S.ship.price() !== null;
          $('#shipErr', root).textContent = shipOk ? '' : 'Escolha uma opção de envio.';
          ok = shipOk && ok;
          const terms = $('#f_terms', root).checked;
          $('#termsErr', root).textContent = terms ? '' : 'É necessário aceitar os termos para continuar.';
          ok = terms && ok;
          if (!ok) { const b = $('.bad, .err:not(:empty)', root); b && b.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }

          /* Em produção: POST /api/orders (com token CSRF). O servidor recalcula
             preços, frete e cupom, cria a cobrança no gateway e devolve o PIX ou
             o status do cartão. Aqui apenas simulamos. */
          const t = S.totals();
          const id = 'KS' + Date.now().toString().slice(-7);
          S.orders.add({
            id, at: Date.now(), pay, status: 'aguardando',
            history: [{ at: Date.now(), status: 'aguardando' }],
            items: S.cart.items(), totals: t, coupon: S.coupon.get(),
            /* minimização de dados: a demonstração guarda só o essencial */
            customer: { first: f('name').value.trim().split(/\s+/)[0].slice(0, 30), city: f('city').value.trim().slice(0, 60), uf: f('uf').value, marketing: $('#f_mkt', root).checked },
          });
          S.cart.clear();
          go('#/pedido/' + id);
        });
      },
    };
  });

  /* ============================================================== PEDIDO */
  function fakeQR(seed) {
    let s = 0; for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((s = (s * 1103515245 + 12345) >>> 0) / 2 ** 32);
    const n = 25; let r = '';
    const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#2b2523"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#2b2523"/>`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && rnd() > 0.52) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    return `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" shape-rendering="crispEdges"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/><g fill="#2b2523">${r}</g>${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}</svg>`;
  }
  const STATUS = { aguardando: 'Aguardando pagamento', pago: 'Pagamento confirmado', producao: 'Em produção', enviado: 'Enviado', entregue: 'Entregue', cancelado: 'Cancelado' };

  route(/^pedido\/(KS\d+)$/, ([id]) => {
    const o = S.orders.get(id);
    if (!o) { go('#/'); return null; }
    const html = `<div class="wrap"><div class="order" id="orderBox"></div></div>`;
    return {
      html, title: 'Pedido ' + id,
      bind(root) {
        const draw = () => {
          const o2 = S.orders.get(id);
          const paid = o2.status !== 'aguardando' && o2.status !== 'cancelado';
          $('#orderBox', root).innerHTML = `
            <div class="seal">${ICON.gem}</div>
            <span class="eyebrow">Pedido ${esc(o2.id)}</span>
            <h1 class="h2" style="margin:14px 0 10px">${paid ? `Obrigada, <em>${esc(o2.customer.first)}</em>!` : `Falta pouco, <em>${esc(o2.customer.first)}</em>.`}</h1>
            <p class="lead" style="margin:0 auto">${paid ? 'Seu pagamento foi confirmado e o pedido segue para a produção.' : o2.pay === 'pix' ? 'Pague com PIX para confirmar o pedido.' : 'Estamos aguardando a confirmação do gateway de pagamento.'}</p>
            <div style="margin:22px 0"><span class="status ${paid ? 'paid' : ''}">${STATUS[o2.status]}</span></div>
            ${!paid && o2.pay === 'pix' ? `<div class="pix">
                <div class="pix-qr">${fakeQR(o2.id)}<div class="stamp"><span>DEMONSTRAÇÃO</span></div></div>
                <div><b style="font:400 22px/1.2 var(--serif)">Total: ${money(o2.totals.total)}</b>
                  <p class="small muted">QR Code ilustrativo, sem valor de pagamento. Na versão final, ele é gerado pelo gateway e o pedido é confirmado automaticamente pelo servidor (webhook com assinatura validada).</p>
                  <div class="copy"><input readonly value="DEMONSTRACAO-SEM-VALOR-${esc(o2.id)}" aria-label="Código PIX copia e cola"><button class="btn btn-ghost btn-sm" id="copyBtn" type="button">Copiar</button></div>
                </div></div>` : ''}
            ${!paid ? `<button class="btn btn-dark" id="simPay">Simular confirmação do pagamento</button><p class="small muted" style="margin-top:10px">Somente para demonstração: simula o aviso do gateway ao servidor.</p>` : ''}
            <div class="box" style="position:static;text-align:left;margin-top:34px">
              <h3>Resumo</h3>
              ${o2.items.map((it) => { const p = S.product(it.cfg.productId); return `<div class="mini-line"><div class="line-img">${cfgFlat(it.cfg)}</div><div><b>${esc(p ? p.name : '')}</b><small>${cfgSummary(it.cfg)}</small></div><span>${it.qty}x</span></div>`; }).join('')}
              <div style="margin-top:14px"><div class="sum-row"><span>Subtotal</span><span>${money(o2.totals.sub)}</span></div>${o2.totals.disc ? `<div class="sum-row"><span>Desconto</span><span>− ${money(o2.totals.disc)}</span></div>` : ''}<div class="sum-row"><span>Frete</span><span>${o2.totals.ship ? money(o2.totals.ship) : 'Grátis'}</span></div><div class="sum-row t"><span>Total</span><span>${money(o2.totals.total)}</span></div></div>
              <div class="timeline">${o2.history.map((h) => `<div>${STATUS[h.status]} · ${new Date(h.at).toLocaleString('pt-BR')}</div>`).join('')}</div>
            </div>
            <a class="ulink" href="#/loja" style="display:inline-block;margin-top:34px">Voltar à loja</a>`;
          const sp = $('#simPay', root);
          if (sp) sp.addEventListener('click', () => { S.orders.setStatus(id, 'pago'); toast('Pagamento confirmado (simulação)'); draw(); });
          const cb = $('#copyBtn', root);
          if (cb) cb.addEventListener('click', () => { navigator.clipboard && navigator.clipboard.writeText($('.copy input', root).value); toast('Código copiado'); });
        };
        draw();
      },
    };
  });

  /* =========================================================== POLÍTICAS */
  const LEGAL_NOTE = '<div class="note"><b>Modelo para revisão jurídica.</b> Este texto é uma estrutura inicial baseada na LGPD (Lei 13.709/2018) e no Código de Defesa do Consumidor. Antes da publicação, deve ser revisado por profissional jurídico e completado com os dados oficiais da empresa (razão social, CNPJ, endereço e canais de atendimento).</div>';
  const POL = {
    privacidade: ['Política de privacidade', `
      <p>A Karol Silva Moda Branca ("nós") respeita a sua privacidade. Esta política explica quais dados pessoais coletamos, por que, como os protegemos e quais são os seus direitos.</p>
      <h3>1. Controlador</h3><p>[Razão social], CNPJ [a informar], com sede em [endereço]. Encarregado de dados (DPO): [nome] — [e-mail de privacidade].</p>
      <h3>2. Dados que coletamos</h3><ul><li><b>Cadastro e pedido:</b> nome, e-mail, telefone, CPF (para nota fiscal) e endereço de entrega.</li><li><b>Personalização:</b> textos de bordado, imagens/logotipos enviados e observações.</li><li><b>Pagamento:</b> processado pelo gateway de pagamento. <b>Não armazenamos dados de cartão.</b> Recebemos apenas a confirmação e os quatro últimos dígitos, quando aplicável.</li><li><b>Navegação:</b> cookies essenciais e, se você autorizar, cookies de análise e marketing.</li></ul>
      <h3>3. Finalidades e bases legais</h3><ul><li>Processar e entregar pedidos (execução de contrato).</li><li>Emitir nota fiscal e cumprir obrigações legais (obrigação legal).</li><li>Prevenir fraudes e garantir a segurança (legítimo interesse).</li><li>Enviar novidades e ofertas, somente com o seu consentimento, que pode ser revogado a qualquer momento.</li></ul>
      <h3>4. Compartilhamento</h3><p>Compartilhamos dados apenas com quem é necessário para concluir o seu pedido: gateway de pagamento, transportadoras, provedor de hospedagem e emissor de nota fiscal, todos sob obrigação de confidencialidade.</p>
      <h3>5. Retenção</h3><p>Mantemos os dados pelo tempo necessário para as finalidades acima e pelos prazos legais (por exemplo, fiscais). Depois disso, eles são eliminados ou anonimizados.</p>
      <h3>6. Segurança</h3><p>Usamos conexão criptografada (HTTPS), controle de acesso, senhas com hash seguro, registros de atividade e backups. Arquivos enviados ficam em armazenamento privado.</p>
      <h3>7. Seus direitos</h3><p>Você pode solicitar confirmação, acesso, correção, anonimização, portabilidade, eliminação, informação sobre compartilhamento e revogação de consentimento pela página <a href="#/privacidade" style="text-decoration:underline">Seus dados (LGPD)</a> ou pelo e-mail [privacidade@dominio].</p>`],
    cookies: ['Política de cookies', `
      <p>Cookies são pequenos arquivos guardados no seu navegador. Usamos:</p>
      <ul><li><b>Essenciais:</b> mantêm sua sacola, sessão e segurança (proteção contra fraudes e CSRF). Não podem ser desativados.</li><li><b>Análise (opcional):</b> ajudam a entender como o site é usado, de forma agregada.</li><li><b>Marketing (opcional):</b> permitem mostrar anúncios relevantes em outras plataformas.</li></ul>
      <p>Você escolhe os opcionais no aviso de cookies e pode mudar a escolha a qualquer momento em “Preferências de cookies”, no rodapé.</p>`],
    termos: ['Termos de uso', `
      <h3>1. Sobre a loja</h3><p>Este site é operado por [razão social], CNPJ [a informar]. Ao usá-lo, você concorda com estes termos.</p>
      <h3>2. Produtos e preços</h3><p>As fotos são ilustrativas e pode haver pequenas variações de tom entre telas e tecido. Preços e condições valem para compras pelo site e podem mudar sem aviso, respeitados os pedidos já confirmados.</p>
      <h3>3. Personalização</h3><p>Você é responsável pelos textos e imagens enviados para bordado e declara ter direito de usá-los (por exemplo, logotipos de clínicas). Podemos recusar conteúdos ofensivos ou que violem direitos de terceiros.</p>
      <h3>4. Pagamento</h3><p>O pedido é confirmado somente após a aprovação do pagamento pelo gateway e a confirmação pelo nosso servidor.</p>
      <h3>5. Conta e segurança</h3><p>Mantenha sua senha em sigilo. Podemos bloquear tentativas de acesso suspeitas.</p>
      <h3>6. Foro</h3><p>Aplica-se a legislação brasileira, assegurado ao consumidor o foro do seu domicílio.</p>`],
    trocas: ['Trocas e devoluções', `
      <h3>Direito de arrependimento</h3><p>Em compras pela internet, o consumidor pode desistir em até <b>7 dias corridos</b> a partir do recebimento (art. 49 do CDC), com devolução integral dos valores pagos, inclusive o frete.</p>
      <h3>Produtos com defeito</h3><p>Defeitos de fabricação podem ser reclamados em até <b>90 dias</b> (produtos duráveis, art. 26 do CDC). Analisamos e, em até 30 dias, fazemos o reparo, a troca ou a devolução do valor (art. 18).</p>
      <h3>Trocas por tamanho</h3><p>Peças <b>sem personalização</b>, sem uso e com etiqueta podem ser trocadas por outro tamanho em até [X] dias. [Condições a definir pela loja.]</p>
      <h3>Peças personalizadas</h3><p>Veja as <a href="#/politicas/personalizados" style="text-decoration:underline">regras para produtos personalizados</a>.</p>
      <h3>Como solicitar</h3><p>Fale com a gente por [WhatsApp/e-mail] informando o número do pedido.</p>`],
    entrega: ['Política de entrega', `
      <p>Enviamos para todo o Brasil.</p>
      <h3>Prazo</h3><p>O prazo total é a soma do <b>prazo de produção</b> (informado na página do produto e maior para peças personalizadas) com o <b>prazo de transporte</b> (mostrado no cálculo do frete).</p>
      <h3>Frete</h3><p>Calculado pelo CEP no carrinho. [Regras de frete grátis a definir pela loja.]</p>
      <h3>Rastreio</h3><p>Você recebe o código de rastreio por e-mail/WhatsApp assim que o pedido é postado.</p>
      <h3>Ausência ou endereço incorreto</h3><p>Confira o endereço antes de finalizar. Reenvios por endereço incorreto podem ter custo adicional.</p>`],
    personalizados: ['Produtos personalizados', `
      <p>Bordados e golas personalizadas são produzidos <b>exclusivamente para você</b>, a partir das informações que você revisa e confirma no resumo do pedido.</p>
      <h3>Antes da produção</h3><ul><li>Você revisa modelo, tamanho, cor, gola, texto, fonte, cor da linha, posição e observações.</li><li>Nossa equipe confere a arte. Se houver qualquer dúvida (por exemplo, logotipo com baixa resolução), entramos em contato antes de bordar.</li><li>A prévia do site é uma <b>ilustração</b>: o resultado real pode ter pequenas diferenças de proporção e traço.</li></ul>
      <h3>Erros e defeitos</h3><p>Se o bordado ou a gola estiverem diferentes do que foi confirmado, ou houver defeito de fabricação, refazemos a peça sem custo.</p>
      <h3>Arrependimento</h3><p>[Ponto que exige orientação jurídica: definir como será aplicado o direito de arrependimento do art. 49 do CDC a peças feitas sob medida, e informar isso de forma clara antes da compra.]</p>`],
  };
  route(/^politicas\/(\w+)$/, ([slug]) => {
    const d = POL[slug];
    if (!d) { go('#/'); return null; }
    return {
      title: d[0],
      html: `<div class="wrap"><article class="doc"><span class="eyebrow">Políticas da loja</span><h1 class="h2">${d[0]}</h1>
        <div class="doc-nav">${Object.entries(POL).map(([k, v]) => `<a class="chip${k === slug ? ' on' : ''}" style="display:inline-flex;align-items:center" href="#/politicas/${k}">${v[0]}</a>`).join('')}</div>
        ${LEGAL_NOTE}${d[1]}<p class="small muted" style="margin-top:40px">Última atualização: [data].</p></article></div>`,
    };
  });

  /* ============================================================ LGPD form */
  route(/^privacidade$/, () => ({
    title: 'Seus dados',
    html: `<div class="wrap"><article class="doc"><span class="eyebrow">LGPD</span><h1 class="h2">Seus <em>dados</em></h1>
      <p>Use este canal para exercer os seus direitos como titular de dados pessoais. Respondemos em até 15 dias.</p>
      <form id="lgpd" novalidate style="margin-top:30px">
        <div class="row2"><div class="field"><label for="l_name">Nome</label><input class="inp" id="l_name" maxlength="80" required><div class="err"></div></div>
        <div class="field"><label for="l_email">E-mail usado nas compras</label><input class="inp" id="l_email" type="email" maxlength="120" required><div class="err"></div></div></div>
        <div class="field"><label for="l_type">Solicitação</label><select class="inp" id="l_type"><option>Confirmar e acessar meus dados</option><option>Corrigir dados</option><option>Excluir meus dados</option><option>Portabilidade</option><option>Revogar consentimento de marketing</option><option>Outra</option></select></div>
        <div class="field"><label for="l_msg">Detalhes</label><textarea class="inp" id="l_msg" maxlength="1000"></textarea></div>
        <button class="btn btn-dark" type="submit">Enviar solicitação</button>
        <div class="msg ok" id="lgpdOk" style="margin-top:14px"></div>
      </form>
      <h3>Dados desta demonstração</h3><p>Nesta demonstração, sacola e pedidos ficam apenas neste navegador. Você pode apagá-los agora.</p>
      <button class="btn btn-ghost btn-sm" id="wipe">Apagar dados deste navegador</button></article></div>`,
    bind(root) {
      $('#lgpd', root).addEventListener('submit', (e) => {
        e.preventDefault();
        const n = $('#l_name', root), m = $('#l_email', root);
        const okN = !!n.value.trim(), okM = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.value.trim());
        n.classList.toggle('bad', !okN); m.classList.toggle('bad', !okM);
        n.nextElementSibling.textContent = okN ? '' : 'Informe seu nome.';
        m.nextElementSibling.textContent = okM ? '' : 'E-mail inválido.';
        if (!okN || !okM) return;
        $('#lgpdOk', root).textContent = 'Solicitação registrada (demonstração, nada foi enviado). Protocolo: LGPD-' + Date.now().toString().slice(-6);
        e.target.reset();
      });
      $('#wipe', root).addEventListener('click', () => {
        ['ks_cart', 'ks_orders', 'ks_coupon', 'ks_ship', 'ks_consent'].forEach((k) => localStorage.removeItem(k));
        S.cart.set([]); toast('Dados da demonstração apagados');
      });
    },
  }));

  /* ============================================================ SOBRE / CONTATO */
  route(/^sobre$/, () => ({
    title: 'A marca',
    html: `<div class="wrap">
      <section class="about-hero">
        <div class="rv"><span class="eyebrow">A marca</span><h1 class="h2" style="margin:16px 0 20px">Moda branca com <em>alma</em> de ateliê.</h1>
          <p class="lead">A Karol Silva Moda Branca cria jalecos profissionais com bordados e golas personalizados, produzidos sob encomenda e enviados para todo o Brasil.</p>
          <p class="small muted" style="margin-top:20px">[Espaço para a história da marca, contada pela proprietária: como começou, a fábrica, a equipe e os valores.]</p></div>
        <div class="rv" style="--d:.1s"><div class="cust-stage" style="aspect-ratio:4/5">${flatOf(S.product('renda'))}</div></div>
      </section>
      <section class="sec" style="padding-top:20px"><div class="sec-hd"><div><span class="eyebrow">Dúvidas</span><h2 class="h2">Perguntas <em>frequentes</em></h2></div></div><div class="faq">${faqHtml()}</div></section>
    </div>`,
  }));
  route(/^contato$/, () => ({
    title: 'Contato',
    html: `<div class="wrap"><article class="doc"><span class="eyebrow">Fale conosco</span><h1 class="h2">Vamos <em>conversar</em></h1>
      <p>Dúvidas sobre tamanhos, bordados ou encomendas para equipes? Fale com a gente.</p>
      <div class="diffs" style="grid-template-columns:repeat(3,1fr);margin:30px 0 40px">
        <div class="diff"><h4>Instagram</h4><p><a href="${KS.instagram}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">${KS.handle}</a></p></div>
        <div class="diff"><h4>WhatsApp</h4><p>[a informar]</p></div>
        <div class="diff"><h4>E-mail</h4><p>[a informar]</p></div>
      </div>
      <form id="ct" novalidate>
        <div class="row2"><div class="field"><label for="c_name">Nome</label><input class="inp" id="c_name" maxlength="80"></div><div class="field"><label for="c_email">E-mail</label><input class="inp" id="c_email" type="email" maxlength="120"></div></div>
        <div class="field"><label for="c_msg">Mensagem</label><textarea class="inp" id="c_msg" maxlength="1500"></textarea></div>
        <label class="check" style="margin:0 0 18px"><input type="checkbox" id="c_ok"> Concordo com o uso dos meus dados para responder a esta mensagem, conforme a <a href="#/politicas/privacidade" style="text-decoration:underline">Política de privacidade</a>.</label>
        <button class="btn btn-dark" type="submit">Enviar mensagem</button><div class="msg" id="ctMsg" style="margin-top:12px"></div>
      </form></article></div>`,
    bind(root) {
      $('#ct', root).addEventListener('submit', (e) => {
        e.preventDefault();
        const m = $('#ctMsg', root);
        if (!$('#c_name', root).value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('#c_email', root).value.trim()) || !$('#c_msg', root).value.trim()) { m.className = 'msg bad'; m.textContent = 'Preencha nome, e-mail válido e mensagem.'; return; }
        if (!$('#c_ok', root).checked) { m.className = 'msg bad'; m.textContent = 'É necessário concordar com o uso dos dados.'; return; }
        m.className = 'msg ok'; m.textContent = 'Mensagem registrada (demonstração, nada foi enviado).'; e.target.reset();
      });
    },
  }));

  /* ============================================================== ADMIN */
  route(/^admin$/, () => {
    const html = `<div class="wrap admin">
      <span class="eyebrow">Painel administrativo</span><h1 class="h2" style="margin:12px 0 24px">Gestão da <em>loja</em></h1>
      <div class="warn"><b>Painel demonstrativo.</b> Nesta versão as alterações ficam salvas apenas neste navegador. Na versão final o painel exige login no servidor (senha com hash, 2FA, bloqueio por tentativas), permissões por função e registro de cada alteração.</div>
      <div class="admin-grid">
        <section>
          <h3 class="h3" style="margin-bottom:16px">Nova opção de gola</h3>
          <form id="colForm" novalidate>
            <div class="field"><label for="a_name">Nome</label><input class="inp" id="a_name" maxlength="40" placeholder="Ex.: Gola padre com vivo rosé"><div class="err"></div></div>
            <div class="field"><label for="a_desc">Descrição</label><input class="inp" id="a_desc" maxlength="90"></div>
            <div class="row2">
              <div class="field"><label for="a_price">Valor adicional (R$)</label><input class="inp" id="a_price" type="number" min="0" max="500" step="0.01" value="0"></div>
              <div class="field"><label for="a_shape">Desenho na prévia</label><select class="inp" id="a_shape">${KS.collarShapes.map((s) => `<option value="${s.id}">${s.name}</option>`).join('')}</select></div>
            </div>
            <div class="field"><label>Foto ou ilustração (opcional)</label><label class="upload"><span id="a_prev" style="width:56px;height:56px;display:grid;place-items:center;background:var(--cream);color:var(--rose);font-size:22px">+</span><div><b style="font-weight:400">Enviar imagem</b><p>PNG, JPG ou WEBP até 2 MB</p></div><input type="file" id="a_img" accept="image/png,image/jpeg,image/webp"></label><div class="err" id="a_imgErr"></div></div>
            <button class="btn btn-dark" type="submit">Cadastrar gola</button>
          </form>
        </section>
        <section>
          <div style="display:flex;justify-content:space-between;align-items:end;margin-bottom:16px"><h3 class="h3">Golas cadastradas</h3><button class="linklike small" id="resetCol" style="text-decoration:underline">Restaurar padrão</button></div>
          <table><thead><tr><th>Imagem</th><th>Gola</th><th>Adicional</th><th></th></tr></thead><tbody id="colList"></tbody></table>
          <h3 class="h3" style="margin:46px 0 16px">Pedidos recentes</h3>
          <table><thead><tr><th>Pedido</th><th>Cliente</th><th>Total</th><th>Status</th></tr></thead><tbody id="ordList"></tbody></table>
        </section>
      </div></div>`;
    return {
      html, title: 'Painel',
      bind(root) {
        let img = '';
        const draw = () => {
          const list = S.collars();
          $('#colList', root).innerHTML = list.map((c) => `<tr><td><div class="co-art">${c.image ? `<img src="${c.image}" alt="">` : F.collarThumb(c.shape)}</div></td><td><b style="font-weight:400">${esc(c.name)}</b><br><small class="muted">${esc(c.desc)}</small></td><td>${c.price ? money(c.price) : '—'}</td><td><button class="linklike small" data-del="${esc(c.id)}" style="color:var(--err);text-decoration:underline">Excluir</button></td></tr>`).join('');
          $$('[data-del]', root).forEach((b) => b.addEventListener('click', () => {
            const l = S.collars();
            if (l.length <= 1) return toast('Mantenha ao menos uma gola');
            S.admin.saveCollars(l.filter((c) => c.id !== b.dataset.del)); draw(); toast('Gola removida');
          }));
          const ords = S.orders.all();
          $('#ordList', root).innerHTML = ords.length ? ords.map((o) => `<tr><td><a href="#/pedido/${o.id}" style="text-decoration:underline">${o.id}</a><br><small class="muted">${new Date(o.at).toLocaleDateString('pt-BR')}</small></td><td>${esc(o.customer.first)}<br><small class="muted">${esc(o.customer.city)}/${esc(o.customer.uf)}</small></td><td>${money(o.totals.total)}</td><td><select class="sel" data-o="${o.id}">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${k === o.status ? 'selected' : ''}>${v}</option>`).join('')}</select></td></tr>`).join('') : '<tr><td colspan="4" class="muted">Nenhum pedido ainda. Faça um pedido de teste pela loja.</td></tr>';
          $$('[data-o]', root).forEach((s) => s.addEventListener('change', () => { S.orders.setStatus(s.dataset.o, s.value); toast('Status atualizado'); }));
        };
        $('#a_img', root).addEventListener('change', async (e) => {
          $('#a_imgErr', root).textContent = '';
          try { img = await readLogo(e.target.files[0]); $('#a_prev', root).outerHTML = `<img id="a_prev" src="${img}" alt="" style="width:56px;height:56px;object-fit:cover">`; }
          catch (x) { $('#a_imgErr', root).textContent = x.message; }
        });
        $('#colForm', root).addEventListener('submit', (e) => {
          e.preventDefault();
          const name = $('#a_name', root).value.trim();
          if (!name) { $('#a_name', root).classList.add('bad'); $('#a_name', root).nextElementSibling.textContent = 'Informe o nome.'; return; }
          const price = Math.max(0, Math.min(500, +$('#a_price', root).value || 0));
          const list = S.collars();
          list.push({ id: 'g' + S.uid(), name: name.slice(0, 40), desc: $('#a_desc', root).value.trim().slice(0, 90), price, shape: $('#a_shape', root).value, image: img });
          S.admin.saveCollars(list);
          e.target.reset(); img = '';
          const prev = $('#a_prev', root); prev.outerHTML = '<span id="a_prev" style="width:56px;height:56px;display:grid;place-items:center;background:var(--cream);color:var(--rose);font-size:22px">+</span>';
          draw(); toast('Gola cadastrada: já aparece no configurador');
        });
        $('#resetCol', root).addEventListener('click', () => { S.admin.resetCollars(); draw(); toast('Golas restauradas'); });
        draw();
      },
    };
  });

  /* ============================================================== COOKIES */
  const ck = $('#cookie');
  const saveCk = (a, m) => { S.consent.set({ essential: true, analytics: a, marketing: m }); ck.hidden = true; };
  if (!S.consent.get()) ck.hidden = false;
  $('#ckAll').addEventListener('click', () => saveCk(true, true));
  $('#ckEssential').addEventListener('click', () => saveCk(false, false));
  $('#ckCustomize').addEventListener('click', () => {
    const o = $('#cookieOpts');
    if (o.hidden) { o.hidden = false; $('#ckCustomize').textContent = 'Salvar escolhas'; }
    else saveCk($('#ckAnalytics').checked, $('#ckMarketing').checked);
  });
  $('#cookiePrefs').addEventListener('click', () => {
    const c = S.consent.get() || {};
    $('#ckAnalytics').checked = !!c.analytics; $('#ckMarketing').checked = !!c.marketing;
    $('#cookieOpts').hidden = false; $('#ckCustomize').textContent = 'Salvar escolhas'; ck.hidden = false;
  });

  navigate();
})();
