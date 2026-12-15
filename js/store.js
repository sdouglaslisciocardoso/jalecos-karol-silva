/* =========================================================================
   Estado da demonstração (carrinho, pedidos, golas cadastradas).
   Na demonstração tudo fica no localStorage deste navegador.
   Em produção: carrinho/pedidos no servidor, preços SEMPRE recalculados
   no backend (ver ARQUITETURA.md). O cliente nunca define o preço final.
   ========================================================================= */
(function () {
  const K = { cart: 'ks_cart', orders: 'ks_orders', collars: 'ks_collars', consent: 'ks_consent', coupon: 'ks_coupon', ship: 'ks_ship' };

  const load = (k, d) => {
    try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; }
  };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* quota (ex.: logotipos grandes) */ } };

  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn());

  const money = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const uidGen = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

  const collars = () => load(K.collars, null) || KS.defaultCollars.slice();
  const collarById = (id) => collars().find((c) => c.id === id) || KS.defaultCollars[0];
  const product = (id) => KS.products.find((p) => p.id === id);

  /** Preço unitário de uma configuração (mesma regra que o servidor aplicaria). */
  function unitPrice(cfg) {
    const p = product(cfg.productId);
    if (!p) return 0;
    return p.price + customizationPrice(cfg).total;
  }
  function customizationPrice(cfg) {
    const pr = KS.embroidery.prices;
    const parts = [];
    const p = product(cfg.productId);
    const col = cfg.collar ? collarById(cfg.collar) : null;
    if (col && p && col.id !== p.flat.collar && col.price) parts.push({ n: 'Gola ' + col.name, v: col.price });
    const e = cfg.emb;
    if (e && e.enabled) {
      if (e.text) parts.push({ n: 'Bordado do nome', v: pr.text });
      if (e.text2) parts.push({ n: 'Segunda linha', v: pr.secondLine });
      if (e.logo) parts.push({ n: 'Bordado de logotipo', v: pr.logo });
      else if (e.motif && e.motif !== 'nenhum') parts.push({ n: 'Modelo de bordado', v: 15 });
    }
    return { parts, total: parts.reduce((s, x) => s + x.v, 0) };
  }

  const cart = {
    items: () => load(K.cart, []),
    set(items) { save(K.cart, items); emit(); },
    add(cfg, qty = 1) {
      const items = cart.items();
      const sig = JSON.stringify({ ...cfg, lineId: undefined });
      const same = items.find((i) => JSON.stringify({ ...i.cfg, lineId: undefined }) === sig);
      if (same) same.qty = Math.min(20, same.qty + qty);
      else items.push({ lineId: uidGen(), cfg, qty });
      cart.set(items);
    },
    update(lineId, cfg) {
      const items = cart.items();
      const it = items.find((i) => i.lineId === lineId);
      if (it) it.cfg = cfg;
      cart.set(items);
    },
    qty(lineId, q) {
      const items = cart.items().map((i) => (i.lineId === lineId ? { ...i, qty: Math.max(1, Math.min(20, q)) } : i));
      cart.set(items);
    },
    remove(lineId) { cart.set(cart.items().filter((i) => i.lineId !== lineId)); },
    clear() { cart.set([]); save(K.coupon, null); save(K.ship, null); },
    count: () => cart.items().reduce((s, i) => s + i.qty, 0),
    subtotal: () => cart.items().reduce((s, i) => s + unitPrice(i.cfg) * i.qty, 0),
  };

  const coupon = {
    get: () => load(K.coupon, null),
    apply(code) {
      code = String(code || '').trim().toUpperCase();
      const c = KS.coupons[code];
      if (!c) return { ok: false, msg: 'Cupom inválido ou expirado.' };
      if (c.min && cart.subtotal() < c.min) return { ok: false, msg: `Este cupom vale para compras acima de ${money(c.min)}.` };
      save(K.coupon, code); emit();
      return { ok: true, msg: c.label };
    },
    clear() { save(K.coupon, null); emit(); },
    discount(sub) {
      const code = coupon.get();
      const c = code && KS.coupons[code];
      if (!c) return 0;
      if (c.min && sub < c.min) return 0;
      return c.type === 'pct' ? +(sub * c.value / 100).toFixed(2) : Math.min(sub, c.value);
    },
  };

  /* Frete DEMONSTRATIVO por região do CEP. Em produção: API dos Correios /
     Melhor Envio / transportadora, calculada no servidor. */
  const REGION = { 0: 'SP', 1: 'SP', 2: 'RJ/ES', 3: 'MG', 4: 'BA/SE', 5: 'PE/AL/PB/RN', 6: 'Norte/CE/PI/MA', 7: 'Centro-Oeste/DF/TO', 8: 'PR/SC', 9: 'RS' };
  function quote(cep) {
    const d = String(cep || '').replace(/\D/g, '');
    if (d.length !== 8) return null;
    const r = +d[0];
    const far = [6, 5, 4].includes(r) ? 1.6 : [7, 9].includes(r) ? 1.3 : 1;
    const sub = cart.subtotal();
    const free = sub >= KS.shipping.freeAbove;
    return {
      cep: d, region: REGION[r],
      options: [
        { id: 'pac', name: 'Econômico', days: Math.round(6 * far) + '–' + Math.round(9 * far) + ' dias úteis', price: free ? 0 : +(24.9 * far).toFixed(2) },
        { id: 'sedex', name: 'Expresso', days: Math.round(2 * far) + '–' + Math.round(4 * far) + ' dias úteis', price: +(44.9 * far).toFixed(2) },
      ],
    };
  }
  const ship = {
    get: () => load(K.ship, null),
    set(v) { save(K.ship, v); emit(); },
    quote,
    price() {
      const s = ship.get();
      if (!s) return null;
      const q = quote(s.cep);
      const o = q && q.options.find((x) => x.id === s.option);
      return o ? o.price : null;
    },
  };

  function totals() {
    const sub = cart.subtotal();
    const disc = coupon.discount(sub);
    const sh = ship.price();
    return { sub, disc, ship: sh, total: Math.max(0, sub - disc + (sh || 0)) };
  }

  const orders = {
    all: () => load(K.orders, []),
    add(o) { const a = orders.all(); a.unshift(o); save(K.orders, a.slice(0, 30)); },
    get: (id) => orders.all().find((o) => o.id === id),
    setStatus(id, status) {
      const a = orders.all(); const o = a.find((x) => x.id === id);
      if (o) { o.status = status; o.history = (o.history || []).concat({ at: Date.now(), status }); save(K.orders, a); emit(); }
    },
  };

  const admin = {
    saveCollars(list) { save(K.collars, list); emit(); },
    resetCollars() { localStorage.removeItem(K.collars); emit(); },
  };

  const consent = { get: () => load(K.consent, null), set: (v) => save(K.consent, { ...v, at: Date.now() }) };

  KS.store = { cart, coupon, ship, orders, admin, consent, collars, collarById, product, unitPrice, customizationPrice, totals, money, uid: uidGen, on: (fn) => listeners.add(fn) };
})();
