/* GENTLEMAN: aplicativo web (sem etapa de build). Backend: Supabase. */
(function () {
  'use strict';
  const C = window.GENTLEMAN_CONFIG;
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  // ---------- utilidades ----------
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 3200); }
  const pd = (s) => { if (!s) return null; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const fmt = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  const fmtShort = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  const today0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const dayDiff = (a, b) => Math.round((a - b) / 86400000);
  const REL = ['esposa/namorada/companheira', 'mãe', 'pai', 'filho(a)', 'irmão(ã)', 'avô/avó', 'amigo(a)', 'colega/profissional', 'outro'];
  const KINDS = { aniversario: 'Aniversário', relacionamento: 'Data de relacionamento', comemorativa: 'Data comemorativa', compromisso: 'Compromisso', lembrete: 'Lembrete personalizado' };
  const CATS = ['Bom dia', 'Boa noite', 'Aniversário', 'Agradecimento', 'Pedido de desculpas', 'Demonstração de carinho', 'Conquista', 'Data comemorativa', 'Mensagem espontânea', 'Apoio em momento difícil', 'Convite', 'Declaração'];
  const ICONS = {
    home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    ai: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.3.6 3.5 2.4 3.5 6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    plan: '<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7S9 7 8 5.5 9 2.5 10.5 3.5 12 7 12 7zm0 0s3 0 4-1.5S15 2.5 13.5 3.5 12 7 12 7z"/>',
    msg: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    club: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    cfg: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    admin: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'
  };
  const ico = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;
  const errMsg = (e) => (e && (e.message || e.error_description)) || 'Algo deu errado. Tente novamente.';
  const traduz = (m) => ({
    'Invalid login credentials': 'E-mail ou senha incorretos.',
    'User already registered': 'Este e-mail já tem uma conta. Entre ou recupere a senha.',
    'Email not confirmed': 'Confirme seu e-mail pelo link que enviamos antes de entrar.',
    'Password should be at least 6 characters.': 'A senha precisa ter pelo menos 8 caracteres.'
  }[m] || m);
  // markdown mínimo e seguro (escapa antes)
  function md(t) {
    const lines = esc(t).split('\n'); let out = '', ul = false;
    for (const l of lines) {
      const li = l.match(/^\s*[-*]\s+(.*)/);
      if (li) { if (!ul) { out += '<ul>'; ul = true; } out += `<li>${inl(li[1])}</li>`; continue; }
      if (ul) { out += '</ul>'; ul = false; }
      if (/^###\s/.test(l)) out += `<h3>${inl(l.slice(4))}</h3>`;
      else if (/^##\s/.test(l)) out += `<h2>${inl(l.slice(3))}</h2>`;
      else if (/^#\s/.test(l)) out += `<h2>${inl(l.slice(2))}</h2>`;
      else if (l.trim()) out += `<p>${inl(l)}</p>`;
    }
    return out + (ul ? '</ul>' : '');
  }
  const inl = (s) => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
  async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Copiado.'); } catch { toast('Não foi possível copiar. Selecione o texto manualmente.'); } }

  // ---------- estado ----------
  const S = { user: null, profile: null, plans: [], people: [], events: [], route: 'inicio', recovery: false, busy: false, chat: [], aiUsed: 0 };

  // ---------- autenticação ----------
  function authView(mode = 'login', note = '') {
    const t = { login: 'Entrar', signup: 'Criar conta', forgot: 'Recuperar senha', recovery: 'Nova senha' }[mode];
    app.innerHTML = `<div class="auth"><div class="card">
      <div class="brand"><img class="mark" src="img/logo.png" alt=""><span class="logo">GENTLEMAN</span><p class="brandline">ATENÇÃO · PRESENÇA · AÇÃO</p><p class="tagline">Esteja presente. Demonstre. Surpreenda.</p></div>
      <h2>${t}</h2>
      <form id="af" novalidate>
        ${mode === 'signup' ? '<label for="nm">Seu nome</label><input id="nm" autocomplete="name" required>' : ''}
        ${mode !== 'recovery' ? '<label for="em">E-mail</label><input id="em" type="email" autocomplete="email" required>' : ''}
        ${mode === 'login' || mode === 'signup' || mode === 'recovery' ? `<label for="pw">${mode === 'recovery' ? 'Nova senha' : 'Senha'}</label><input id="pw" type="password" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" minlength="8" required>` : ''}
        ${mode === 'signup' ? '<p class="small muted">Mínimo de 8 caracteres. Seus dados são privados e só você os acessa. Ao criar a conta você concorda com o tratamento dos dados descrito em <a href="#privacidade" id="pv">Privacidade</a>.</p>' : ''}
        <div id="am">${note ? `<div class="msg ok">${esc(note)}</div>` : ''}</div>
        <p><button class="btn" style="width:100%" id="ab">${t}</button></p>
      </form>
      <p class="small" style="text-align:center">
        ${mode === 'login' ? '<a href="#" data-m="signup">Criar conta</a> · <a href="#" data-m="forgot">Esqueci a senha</a>' : '<a href="#" data-m="login">Voltar para entrar</a>'}
      </p></div></div>`;
    app.querySelectorAll('[data-m]').forEach((a) => a.onclick = (e) => { e.preventDefault(); authView(a.dataset.m); });
    const pv = $('#pv'); if (pv) pv.onclick = (e) => { e.preventDefault(); privacyModal(); };
    $('#af').onsubmit = async (e) => {
      e.preventDefault();
      const am = $('#am'), ab = $('#ab'); const g = (id) => ($('#' + id) ? $('#' + id).value.trim() : '');
      const email = g('em'), pw = $('#pw') ? $('#pw').value : '';
      const bad = (m) => { am.innerHTML = `<div class="msg err">${esc(m)}</div>`; };
      if (mode !== 'recovery' && !/^\S+@\S+\.\S+$/.test(email)) return bad('Informe um e-mail válido.');
      if (['signup', 'recovery'].includes(mode) && pw.length < 8) return bad('A senha precisa ter pelo menos 8 caracteres.');
      if (mode === 'login' && !pw) return bad('Informe sua senha.');
      if (mode === 'signup' && !g('nm')) return bad('Informe seu nome.');
      ab.disabled = true; ab.innerHTML = '<span class="spin"></span>';
      try {
        if (mode === 'login') { const { error } = await sb.auth.signInWithPassword({ email, password: pw }); if (error) throw error; }
        else if (mode === 'signup') {
          const { data, error } = await sb.auth.signUp({ email, password: pw, options: { data: { full_name: g('nm') }, emailRedirectTo: location.origin + location.pathname } });
          if (error) throw error;
          if (!data.session) return authView('login', 'Conta criada. Enviamos um link de confirmação para o seu e-mail. Confirme e depois entre.');
        } else if (mode === 'forgot') {
          const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
          if (error) throw error;
          return authView('login', 'Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha.');
        } else if (mode === 'recovery') {
          const { error } = await sb.auth.updateUser({ password: pw }); if (error) throw error;
          S.recovery = false; toast('Senha alterada.'); await boot();
        }
      } catch (er) { bad(traduz(errMsg(er))); ab.disabled = false; ab.textContent = t; }
    };
  }

  function privacyModal() {
    modal(`<h2>Privacidade e seus dados</h2>
      <p>O Gentleman guarda as informações que você cadastra (pessoas, datas, planos e mensagens) em um banco protegido. Cada conta só acessa os próprios dados.</p>
      <p>Quando você usa a IA, o texto que você escreve e, se você permitir nas Configurações, os dados <b>da pessoa selecionada</b> (nome, gostos, preferências) são enviados a um provedor externo de inteligência artificial para gerar a resposta. Datas de nascimento e observações pessoais não são enviadas.</p>
      <p>No plano gratuito do provedor de IA (Google Gemini), o conteúdo enviado pode ser usado pelo Google para melhorar os produtos dele. Evite escrever informações sensíveis nas conversas com a IA.</p>
      <p>Em <b>Achados Gentleman</b>, o texto da sua busca e os gostos de consumo da pessoa escolhida (perfume, marcas, estilo) são enviados à IA para entender o pedido. Registramos suas buscas e os cliques em ofertas para auditoria e relatórios. O administrador vê apenas totais por categoria, nunca o texto que você digitou. Os links de compra podem ser de afiliados: podemos receber uma comissão se você comprar, sem custo adicional para você.</p>
      <p>Nenhum dado pessoal é compartilhado com parceiros comerciais. Ao gerar um cupom, o parceiro recebe apenas o código e a oferta. Você pode editar ou excluir tudo, e excluir sua conta inteira em Configurações, conforme a LGPD.</p>
      <p><button class="btn" data-close>Entendi</button></p>`);
  }
  function modal(html) {
    const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
    m.onclick = (e) => { if (e.target === m || (e.target.closest && e.target.closest('[data-close]'))) m.remove(); };
    document.body.appendChild(m); return m;
  }
  function confirmBox(text, onYes, yes = 'Excluir') {
    const m = modal(`<p>${esc(text)}</p><div class="row"><button class="btn danger" id="cy">${yes}</button><button class="btn ghost" data-close>Cancelar</button></div>`);
    $('#cy', m).onclick = async () => { m.remove(); await onYes(); };
  }

  // ---------- dados ----------
  async function loadAll() {
    const [p, pe, ev, pl] = await Promise.all([
      sb.from('profiles').select('*').eq('id', S.user.id).single(),
      sb.from('people').select('*').order('name'),
      sb.from('events').select('*').order('event_date'),
      sb.from('subscription_plans').select('*').order('sort_order')
    ]);
    if (p.error) throw p.error;
    S.profile = p.data; S.people = pe.data || []; S.events = ev.data || []; S.plans = pl.data || [];
    const u = await sb.rpc('ai_usage_this_month'); S.aiUsed = u.data || 0;
    await signUrls([S.profile.avatar_path, ...S.people.map((x) => x.photo_path)]);
  }
  const plan = () => S.plans.find((x) => x.id === S.profile.plan_id) || { name: 'Free', monthly_ai_limit: 20 };
  const person = (id) => S.people.find((p) => p.id === id);

  // próximas ocorrências (aniversários, datas da pessoa e eventos)
  function occurrences(horizon = 60) {
    const t = today0(), out = [];
    const push = (title, date, who, kind, rem, key) => {
      if (!date) return; const yearly = key.yearly;
      let d = new Date(date);
      if (yearly) { d = new Date(t.getFullYear(), date.getMonth(), date.getDate()); if (d < t) d = new Date(t.getFullYear() + 1, date.getMonth(), date.getDate()); }
      const diff = dayDiff(d, t); if (diff < 0 || diff > horizon) return;
      out.push({ title, date: d, diff, who, kind, alert: rem.includes(diff), id: key.id });
    };
    for (const p of S.people) {
      const rem = S.profile.default_reminder_days || [7, 1, 0];
      push(`Aniversário de ${p.nickname || p.name}`, pd(p.birth_date), p, 'aniversario', rem, { yearly: true });
      push(`Data de relacionamento com ${p.nickname || p.name}`, pd(p.relationship_date), p, 'relacionamento', rem, { yearly: true });
    }
    for (const e of S.events) push(e.title, pd(e.event_date), person(e.person_id), e.kind, e.reminder_days || [], { yearly: e.recurs_yearly, id: e.id });
    return out.sort((a, b) => a.diff - b.diff);
  }
  const dueTxt = (d) => (d === 0 ? 'Hoje' : d === 1 ? 'Amanhã' : `Em ${d} dias`);

  // ---------- shell ----------
  // ---------- fotos (perfil e pessoas) ----------
  const PH = { ai: 'realize', pessoas: 'cuide', planejador: 'planeje', mensagens: 'surpreenda', achados: 'evolua', clube: 'conecte' };
  S.urls = {};
  async function signUrls(paths) {
    const need = [...new Set(paths.filter((p) => p && !S.urls[p]))];
    if (!need.length) return;
    const { data } = await sb.storage.from('photos').createSignedUrls(need, 3600);
    (data || []).forEach((d) => { if (d.signedUrl && d.path) S.urls[d.path] = d.signedUrl; });
  }
  const initialsOf = (n) => String(n || '?').split(' ').filter(Boolean).map((s) => s[0]).slice(0, 2).join('').toUpperCase();
  const avatar = (path, name, cls = '') => (path && S.urls[path] ? `<span class="avatar ${cls}"><img src="${esc(S.urls[path])}" alt=""></span>` : `<span class="avatar ${cls}">${esc(initialsOf(name))}</span>`);
  function resizePhoto(file, max = 640) {
    return new Promise((res, rej) => {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return rej(new Error('Use uma foto JPG, PNG ou WebP.'));
      if (file.size > 15 * 1024 * 1024) return rej(new Error('A foto é muito grande (máximo de 15 MB).'));
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => (b ? res(b) : rej(new Error('Não foi possível processar a foto.'))), 'image/jpeg', 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Não foi possível ler esta imagem.')); };
      img.src = url;
    });
  }
  async function uploadPhoto(blob) {
    const path = `${S.user.id}/${crypto.randomUUID()}.jpg`;
    const { error } = await sb.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
    if (error) throw error;
    await signUrls([path]); return path;
  }
  async function dropPhoto(path) { if (path) { await sb.storage.from('photos').remove([path]); delete S.urls[path]; } }
  function photoFieldHTML(id, path, name) {
    return `<div class="photofield"><div id="${id}_pv">${avatar(path, name, 'lg')}</div><div><input type="file" id="${id}_f" accept="image/jpeg,image/png,image/webp" hidden>
      <button type="button" class="btn ghost sm" id="${id}_b">Escolher foto</button> <button type="button" class="btn danger sm" id="${id}_r" ${path ? '' : 'hidden'}>Remover</button>
      <p class="small muted" style="margin:.4rem 0 0">JPG, PNG ou WebP. A foto é reduzida automaticamente e fica privada na sua conta.</p><div id="${id}_m"></div></div></div>`;
  }
  function bindPhotoField(root, id, name) {
    const st = { blob: null, remove: false };
    const f = $('#' + id + '_f', root), pv = $('#' + id + '_pv', root), rm = $('#' + id + '_r', root);
    $('#' + id + '_b', root).onclick = () => f.click();
    f.onchange = async () => {
      const file = f.files[0]; if (!file) return;
      try { st.blob = await resizePhoto(file); st.remove = false; pv.innerHTML = `<span class="avatar lg"><img src="${URL.createObjectURL(st.blob)}" alt=""></span>`; rm.hidden = false; $('#' + id + '_m', root).innerHTML = ''; }
      catch (e) { $('#' + id + '_m', root).innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
      f.value = '';
    };
    rm.onclick = () => { st.blob = null; st.remove = true; pv.innerHTML = avatar(null, name, 'lg'); rm.hidden = true; };
    return st;
  }
  // devolve o novo caminho, null (removida) ou undefined (sem mudança)
  async function applyPhoto(st, oldPath) {
    if (st.blob) { const p = await uploadPhoto(st.blob); if (oldPath) await dropPhoto(oldPath); return p; }
    if (st.remove) { if (oldPath) await dropPhoto(oldPath); return null; }
    return undefined;
  }

  // ---------- ilustrações originais (traço dourado) ----------
  const ART = {
    watch: '<svg viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><rect x="86" y="6" width="68" height="40" rx="10"/><rect x="86" y="194" width="68" height="40" rx="10"/><circle cx="120" cy="120" r="78"/><circle cx="120" cy="120" r="68"/><circle cx="120" cy="120" r="3" fill="currentColor"/>' +
      Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, r1 = i % 3 ? 58 : 54, r2 = 63; return `<path d="M${120 + r1 * Math.sin(a)} ${120 - r1 * Math.cos(a)}L${120 + r2 * Math.sin(a)} ${120 - r2 * Math.cos(a)}"/>`; }).join('') +
      '<path d="M120 120L120 78"/><path d="M120 120L150 138"/><path d="M120 120L96 150" stroke-width="0.8"/><path d="M198 120h8M34 120h8"/></svg>',
    glass: '<svg viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M52 70h136l-14 130a10 10 0 0 1-10 9H76a10 10 0 0 1-10-9z"/><path d="M58 120h124"/><rect x="82" y="132" width="34" height="34" rx="5" transform="rotate(-8 99 149)"/><rect x="118" y="146" width="30" height="30" rx="5" transform="rotate(10 133 161)"/><path d="M52 70c0-14 10-24 24-24h88c14 0 24 10 24 24"/></svg>'
  };

  // ---------- notificações push ----------
  const PUSH_OK = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const b64 = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
  async function pushSub() { if (!PUSH_OK) return null; try { const reg = await navigator.serviceWorker.getRegistration(); return reg ? await reg.pushManager.getSubscription() : null; } catch { return null; } }
  async function pushCard() {
    if (!PUSH_OK) return `<div class="card"><h3>Notificações push</h3><p class="small muted">${isIOS && !standalone ? 'No iPhone, toque em Compartilhar e escolha "Adicionar à Tela de Início". Depois abra o Gentleman pelo ícone e ative as notificações aqui.' : 'Este navegador não oferece notificações push. Use o Chrome, o Edge ou o Firefox atualizados.'}</p></div>`;
    if (isIOS && !standalone) return `<div class="card"><h3>Notificações push</h3><p class="small muted">No iPhone, as notificações só funcionam com o app instalado: toque em <b>Compartilhar</b>, escolha <b>Adicionar à Tela de Início</b>, abra o Gentleman pelo ícone e volte a esta tela.</p></div>`;
    const sub = await pushSub(); const perm = Notification.permission;
    return `<div class="card ${sub ? 'gold' : ''}"><h3>Notificações push</h3>
      <p class="small muted">Receba os lembretes de aniversários, datas e tarefas no celular ou no computador, todos os dias por volta das 8h (horário de Brasília), mesmo com o app fechado.</p>
      ${perm === 'denied' ? '<div class="msg err">As notificações estão bloqueadas neste navegador. Libere nas configurações do site e volte aqui.</div>' : ''}
      <div class="row" style="margin-top:.7rem">${sub ? '<button class="btn ghost sm" id="pt">Enviar notificação de teste</button><button class="btn danger sm" id="pd">Desativar neste aparelho</button><span class="tag ok">Ativas neste aparelho</span>' : '<button class="btn sm" id="pe">Ativar notificações</button>'}</div><div id="pm"></div></div>`;
  }
  function bindPush(root) {
    const m = (h) => { const el = $('#pm', root); if (el) el.innerHTML = h; };
    const e = $('#pe', root), t = $('#pt', root), d = $('#pd', root);
    if (e) e.onclick = async () => {
      e.disabled = true;
      try {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') { e.disabled = false; return m('<div class="msg err">Permissão não concedida. Sem ela não é possível enviar notificações.</div>'); }
        await navigator.serviceWorker.register('sw.js');
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(C.VAPID_PUBLIC) });
        const j = sub.toJSON();
        const { error } = await sb.from('push_subscriptions').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, user_agent: navigator.userAgent.slice(0, 200) }, { onConflict: 'endpoint' });
        if (error) throw error;
        toast('Notificações ativadas.'); render();
      } catch (er) { e.disabled = false; m(`<div class="msg err">Não foi possível ativar: ${esc(errMsg(er))}</div>`); }
    };
    if (t) t.onclick = async () => {
      t.disabled = true;
      const { data, error } = await sb.functions.invoke('send-push', { body: { test: true } });
      t.disabled = false;
      if (error || (data && data.error)) { let msg = (data && data.error) || 'Não foi possível enviar o teste.'; try { const j = await error.context.json(); if (j.error) msg = j.error; } catch { /* mantém */ } return m(`<div class="msg err">${esc(msg)}</div>`); }
      m(`<div class="msg ok">Teste enviado para ${data.sent} de ${data.devices} aparelho(s). Se nada aparecer em alguns segundos, verifique as permissões do navegador.</div>`);
    };
    if (d) d.onclick = async () => {
      const sub = await pushSub(); if (sub) { const ep = sub.endpoint; await sub.unsubscribe().catch(() => {}); await sb.from('push_subscriptions').delete().eq('endpoint', ep); }
      toast('Notificações desativadas neste aparelho.'); render();
    };
  }

  ICONS.shop = '<path d="M6 7h12l1 13H5z"/><path d="M9 7a3 3 0 0 1 6 0"/>';
  ICONS.task = '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>';
  ICONS.more = '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>';
  const NAV = [['inicio', 'Início', 'home'], ['ai', 'Gentleman AI', 'ai'], ['pessoas', 'Pessoas importantes', 'people'], ['calendario', 'Calendário', 'cal'], ['tarefas', 'Tarefas', 'task'], ['planejador', 'Planejador', 'plan'], ['mensagens', 'Mensagens', 'msg'], ['achados', 'Achados Gentleman', 'shop'], ['clube', 'Gentleman Club', 'club'], ['perfil', 'Meu perfil', 'user'], ['config', 'Configurações', 'cfg']];
  const PRIMARY = ['inicio', 'ai', 'pessoas', 'calendario'];
  function shell() {
    const nav = [...NAV]; if (S.profile.is_admin) { nav.push(['admin', 'Administração', 'admin']); nav.push(['adminshop', 'Admin · Achados', 'shop']); }
    const link = ([k, l, i]) => `<a href="#${k}" class="${S.route === k ? 'on' : ''}">${ico(i)}<span>${l}</span></a>`;
    const short = { pessoas: 'Pessoas', ai: 'IA', calendario: 'Agenda' };
    const prim = nav.filter((n) => PRIMARY.includes(n[0])).map(([k, l, i]) => link([k, short[k] || l, i])).join('');
    const initials = (S.profile.full_name || '?').split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase();
    app.innerHTML = `<div class="shell"><aside class="side"><a class="brand-side" href="#inicio"><img class="mark" src="img/logo.png" alt=""><span class="logo">GENTLEMAN</span></a><span class="rule" style="margin-top:.9rem"></span><nav class="nav">${nav.map(link).join('')}</nav>
      <a class="chipuser" href="#perfil">${avatar(S.profile.avatar_path, S.profile.full_name)}<span><b>${esc((S.profile.full_name || '').split(' ')[0])}</b><small>${esc(plan().name)}</small></span></a></aside>
      <main class="main" id="view" tabindex="-1"></main></div>
      <nav class="bottom" aria-label="Navegação">${prim}<a href="#" id="more" class="${PRIMARY.includes(S.route) ? '' : 'on'}">${ico('more')}<span>Mais</span></a></nav>`;
    $('#more').onclick = (e) => {
      e.preventDefault();
      const m = modal(`<div class="sheet-title">Mais opções</div><div class="sheet">${nav.filter((n) => !PRIMARY.includes(n[0])).map(([k, l, i]) => `<a href="#${k}" data-close>${PH[k] ? `<span class="th" style="background-image:url(img/${PH[k]}.jpg)"></span>` : ico(i)}<span>${l}</span></a>`).join('')}</div>`);
      m.classList.add('bottomsheet');
    };
  }
  const VIEWS = {};
  async function render() {
    if (!S.user) return;
    const r = (location.hash || '#inicio').slice(1).split('?')[0];
    S.route = VIEWS[r] && (!['admin', 'adminshop'].includes(r) || S.profile.is_admin) ? r : 'inicio';
    document.querySelectorAll('.modal').forEach((m) => m.remove());
    shell();
    const v = $('#view');
    try { await VIEWS[S.route](v); const tp = v.querySelector('.top'); if (tp && PH[S.route]) tp.insertAdjacentHTML('beforeend', `<div class="headphoto" style="background-image:url(img/${PH[S.route]}.jpg)" role="img" aria-label=""></div>`); } catch (e) { v.innerHTML = `<div class="msg err">Não foi possível carregar esta área. ${esc(errMsg(e))}</div>`; }
    window.scrollTo(0, 0);
  }
  const head = (t, sub, extra = '') => `<div class="top"><div><h1>${t}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div>${extra}</div>`;

  // ---------- início ----------
  async function hourQuote() {
    if (!S.quotes) { const { data } = await sb.from('quotes').select('text').order('id'); S.quotes = (data || []).map((q) => q.text); }
    if (!S.quotes.length) return '';
    return S.quotes[Math.floor(Date.now() / 3600000) % S.quotes.length];
  }
  VIEWS.inicio = async (v) => {
    const occ = occurrences(60), alerts = occ.filter((o) => o.alert);
    const name = (S.profile.full_name || '').split(' ')[0];
    const quote = await hourQuote();
    const hr = new Date().getHours(); const greet = hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
    const next = occ[0];
    const { data: openTasks } = await sb.from('tasks').select('id,title,due_date').eq('done', false).order('due_date', { ascending: true, nullsFirst: false }).limit(3);
    v.innerHTML = `<div class="hello"><p class="eyebrow">${greet}</p><h1>${esc(name)}</h1></div>` +
      (quote ? `<figure class="quote"><blockquote>${esc(quote)}</blockquote><figcaption>Frase da hora</figcaption></figure>` : '') +
      (next ? `<section class="hero"><div class="art"><img src="img/relogio.jpg" alt=""></div><div class="count"><span class="num">${next.diff}</span><span class="unit">${next.diff === 1 ? 'dia' : 'dias'}</span></div>
        <div class="heroTxt"><p class="eyebrow">Próximo momento importante</p><h2>${esc(next.title)}</h2><p class="muted">${fmt(next.date)}</p>
        <div class="row"><a class="btn" href="#planejador${next.who ? '?p=' + next.who.id : ''}">Planejar surpresa</a><a class="btn ghost" href="#mensagens">Escrever mensagem</a></div></div></section>` :
        `<section class="hero"><div class="art"><img src="img/relogio.jpg" alt=""></div><div class="heroTxt"><p class="eyebrow">Comece por aqui</p><h2>Cadastre quem importa para você</h2><p class="muted">Com as datas e os gostos de cada pessoa, o Gentleman avisa e sugere algo exclusivo.</p><div class="row"><a class="btn" href="#pessoas">Cadastrar pessoa</a></div></div></section>`) +
      (alerts.length ? `<div class="card gold" style="margin-top:1rem"><h3>Lembretes de hoje</h3>${alerts.map((o) => `<div class="item"><div><b>${esc(o.title)}</b><div class="small muted">${dueTxt(o.diff)} · ${fmt(o.date)}</div></div><a class="btn sm" href="#planejador${o.who ? '?p=' + o.who.id : ''}">Planejar</a></div>`).join('')}</div>` : '') +
      `<div class="grid kpis">
        <div class="card"><div class="stat">${S.people.length}</div><p class="muted">pessoas importantes</p></div>
        <div class="card"><div class="stat">${occ.length}</div><p class="muted">momentos nos próximos 60 dias</p></div>
        <div class="card"><div class="stat">${S.aiUsed}<small>/${plan().monthly_ai_limit}</small></div><p class="muted">usos de IA no mês · ${esc(plan().name)}</p></div></div>
      <div class="grid" style="margin-top:1rem">
        <div class="card"><h3>Próximos acontecimentos</h3>${occ.length ? occ.slice(0, 5).map((o) => `<div class="item"><div><b>${esc(o.title)}</b><div class="small muted">${fmt(o.date)}</div></div><span class="tag ${o.diff <= 7 ? 'gold' : ''}">${dueTxt(o.diff)}</span></div>`).join('') : '<p class="muted small">Nada nos próximos 60 dias.</p>'}</div>
        <div class="card"><h3>Tarefas em aberto</h3>${openTasks && openTasks.length ? openTasks.map((t) => `<div class="item"><div><b>${esc(t.title)}</b>${t.due_date ? `<div class="small muted">${fmt(pd(t.due_date))}</div>` : ''}</div></div>`).join('') + '<p style="margin-top:.6rem"><a class="btn sm ghost" href="#tarefas">Ver todas</a></p>' : '<p class="muted small">Nenhuma tarefa. Crie uma por texto ou por voz.</p><p><a class="btn sm ghost" href="#tarefas">Criar tarefa</a></p>'}</div></div>
      <div class="grid" style="margin-top:1rem">
        <a class="card tile photo" href="#ai" style="--ph:url(img/realize.jpg)"><h3>Gentleman AI</h3><p class="muted">Converse sobre uma situação e receba um caminho prático.</p></a>
        <a class="card tile photo" href="#planejador" style="--ph:url(img/planeje.jpg)"><h3>Planejar uma surpresa</h3><p class="muted">Ocasião, orçamento e gostos viram um plano exclusivo.</p></a>
        <a class="card tile photo" href="#achados" style="--ph:url(img/evolua.jpg)"><h3>Achados Gentleman</h3><p class="muted">Diga o que procura e veja onde comprar.</p></a>
        <a class="card tile photo" href="#mensagens" style="--ph:url(img/surpreenda.jpg)"><h3>Escrever uma mensagem</h3><p class="muted">Três versões naturais, prontas para enviar.</p></a></div>
      <div id="pushbox" style="margin-top:1rem"></div>`;
    $('#pushbox').innerHTML = await pushCard(); bindPush($('#pushbox'));
  };

  // ---------- pessoas ----------
  const PG = [
    ['Identidade', [['nickname', 'Apelido']]],
    ['Gostos e estilo', [['likes', 'Gostos pessoais'], ['hobbies', 'Hobbies'], ['music_styles', 'Estilos musicais e artistas'], ['movies_series', 'Filmes, séries e livros'], ['sports_teams', 'Esportes e times'], ['clothing_style', 'Estilo de roupa'], ['favorite_brands', 'Marcas favoritas']]],
    ['Mesa e sabores', [['favorite_foods', 'Chocolates e comidas preferidas'], ['favorite_drinks', 'Bebidas favoritas'], ['favorite_restaurants', 'Restaurantes favoritos'], ['favorite_flowers', 'Flores favoritas'], ['favorite_perfume', 'Perfumes que usa ou ama']]],
    ['Presentes e lugares', [['gift_preferences', 'Preferências de presentes'], ['dream_gift', 'Presente dos sonhos'], ['favorite_places', 'Lugares favoritos'], ['sizes', 'Tamanhos (roupa, calçado, anel)']]],
    ['Cuidados', [['dislikes', 'O que NÃO gosta ou deve evitar'], ['important_info', 'Informações importantes'], ['notes', 'Observações pessoais']]]
  ];
  const PF = PG.flatMap((g) => g[1]);
  VIEWS.pessoas = async (v) => {
    v.innerHTML = head('Pessoas importantes', 'Quanto mais o Gentleman souber, mais pessoal fica cada sugestão.', '<button class="btn" id="np">Adicionar pessoa</button>') +
      (S.people.length ? `<div class="grid">${S.people.map((p) => `<div class="card"><div class="person-h">${avatar(p.photo_path, p.name)}<h3>${esc(p.name)}</h3></div><div class="chips"><span class="tag gold">${esc(p.relationship)}</span>${p.birth_date ? `<span class="tag">${fmt(pd(p.birth_date))}</span>` : ''}</div>
        <p class="small muted">${esc((p.likes || p.hobbies || 'Sem gostos cadastrados').slice(0, 90))}</p>
        <div class="row"><button class="btn sm ghost" data-v="${p.id}">Ver histórico</button><button class="btn sm ghost" data-e="${p.id}">Editar</button><button class="btn sm danger" data-d="${p.id}">Excluir</button></div></div>`).join('')}</div>` :
        `<div class="empty"><b>Ninguém cadastrado ainda</b>Comece por quem mais importa: sua esposa, sua mãe, seu melhor amigo.<p><button class="btn sm" id="np2">Adicionar primeira pessoa</button></p></div>`);
    const open = (id) => personForm(id);
    $('#np').onclick = () => open(); const n2 = $('#np2'); if (n2) n2.onclick = () => open();
    v.querySelectorAll('[data-e]').forEach((b) => b.onclick = () => open(b.dataset.e));
    v.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => personHistory(b.dataset.v));
    v.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => confirmBox('Excluir esta pessoa? Eventos e planos ligados a ela perdem o vínculo.', async () => {
      const old = person(b.dataset.d); const { error } = await sb.from('people').delete().eq('id', b.dataset.d); if (error) return toast(errMsg(error));
      if (old && old.photo_path) await dropPhoto(old.photo_path);
      toast('Pessoa excluída.'); await loadAll(); render();
    }));
  };
  function personForm(id) {
    const p = id ? person(id) : {};
    const m = modal(`<h2>${id ? 'Editar' : 'Nova'} pessoa</h2><form id="pf" novalidate>
      ${photoFieldHTML('pp', p.photo_path, p.name)}
      <div class="grid2"><div><label for="f_name">Nome</label><input id="f_name" value="${esc(p.name)}" required></div>
      <div><label for="f_rel">Relação</label><select id="f_rel">${REL.map((r) => `<option ${r === p.relationship ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
      <div><label for="f_bd">Data de nascimento</label><input id="f_bd" type="date" value="${esc(p.birth_date)}"></div>
      <div><label for="f_rd">Aniversário do relacionamento</label><input id="f_rd" type="date" value="${esc(p.relationship_date)}"></div></div>
      ${PG.map(([g, fs]) => `<h3 class="fgroup">${g}</h3>` + fs.map(([k, l]) => `<label for="f_${k}">${l}</label>${k === 'nickname' ? `<input id="f_${k}" value="${esc(p[k])}">` : `<textarea id="f_${k}" rows="2">${esc(p[k])}</textarea>`}`).join('')).join('')}
      <div id="pfm"></div><div class="row" style="margin-top:1rem"><button class="btn">Salvar</button><button type="button" class="btn ghost" data-close>Cancelar</button></div></form>`);
    const ph = bindPhotoField(m, 'pp', p.name);
    $('#pf', m).onsubmit = async (e) => {
      e.preventDefault(); const g = (k) => $('#f_' + k, m).value.trim() || null;
      if (!g('name')) return ($('#pfm', m).innerHTML = '<div class="msg err">Informe o nome.</div>');
      if (!id && plan().max_people && S.people.length >= plan().max_people) return ($('#pfm', m).innerHTML = `<div class="msg err">O plano ${esc(plan().name)} permite até ${plan().max_people} pessoas.</div>`);
      const row = { name: g('name'), relationship: $('#f_rel', m).value, birth_date: g('bd'), relationship_date: g('rd') };
      PF.forEach(([k]) => (row[k] = g(k)));
      try { const np = await applyPhoto(ph, p.photo_path); if (np !== undefined) row.photo_path = np; } catch (er) { return ($('#pfm', m).innerHTML = `<div class="msg err">Não foi possível enviar a foto: ${esc(errMsg(er))}</div>`); }
      const q = id ? sb.from('people').update(row).eq('id', id) : sb.from('people').insert(row);
      const { error } = await q; if (error) return ($('#pfm', m).innerHTML = `<div class="msg err">${esc(errMsg(error))}</div>`);
      m.remove(); toast('Pessoa salva.'); await loadAll(); render();
    };
  }
  async function personHistory(id) {
    const p = person(id);
    const [ev, pl, ms] = await Promise.all([sb.from('events').select('*').eq('person_id', id).order('event_date'), sb.from('plans').select('*').eq('person_id', id).order('created_at', { ascending: false }), sb.from('saved_messages').select('*').eq('person_id', id).order('created_at', { ascending: false })]);
    const list = (rows, f, empty) => rows.data && rows.data.length ? rows.data.map(f).join('') : `<p class="muted small">${empty}</p>`;
    modal(`<div class="person-h">${avatar(p.photo_path, p.name, 'lg')}<h2 style="margin:0">${esc(p.name)}</h2></div><h3>Datas e ocasiões</h3>${list(ev, (e) => `<div class="item"><span>${esc(e.title)}</span><span class="tag">${fmtShort(pd(e.event_date))}</span></div>`, 'Nenhuma data cadastrada.')}
      <h3>Planos</h3>${list(pl, (e) => `<div class="item"><span>${esc(e.occasion)}</span><span class="tag">${e.budget ? 'R$ ' + e.budget : ''}</span></div>`, 'Nenhum plano salvo.')}
      <h3>Mensagens</h3>${list(ms, (e) => `<div class="item"><span class="small">${esc(e.content.slice(0, 120))}</span><span class="tag">${esc(e.category)}</span></div>`, 'Nenhuma mensagem salva.')}
      <p><button class="btn" data-close>Fechar</button></p>`);
  }

  // ---------- calendário ----------
  VIEWS.calendario = async (v) => {
    const occ = occurrences(366);
    v.innerHTML = head('Calendário', 'Aniversários, datas especiais e compromissos, com lembretes configuráveis.', '<button class="btn" id="ne">Novo evento</button>') +
      `<div class="card">${occ.length ? occ.map((o) => `<div class="item"><div><b>${esc(o.title)}</b><div class="small muted">${fmt(o.date)} · ${dueTxt(o.diff)} ${o.alert ? '· <span class="gold">lembrete ativo</span>' : ''}</div></div>
      ${o.id ? `<div class="row"><button class="btn sm ghost" data-e="${o.id}">Editar</button><button class="btn sm danger" data-d="${o.id}">Excluir</button></div>` : '<span class="tag">da pessoa</span>'}</div>`).join('') :
        '<div class="empty"><b>Calendário vazio</b>Crie um evento ou cadastre pessoas com datas de aniversário.</div>'}</div>`;
    $('#ne').onclick = () => eventForm();
    v.querySelectorAll('[data-e]').forEach((b) => b.onclick = () => eventForm(b.dataset.e));
    v.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => confirmBox('Excluir este evento?', async () => {
      const { error } = await sb.from('events').delete().eq('id', b.dataset.d); if (error) return toast(errMsg(error));
      toast('Evento excluído.'); await loadAll(); render();
    }));
  };
  function eventForm(id) {
    const e = id ? S.events.find((x) => x.id === id) : { reminder_days: [7, 1, 0], kind: 'compromisso' };
    const m = modal(`<h2>${id ? 'Editar' : 'Novo'} evento</h2><form id="ef" novalidate>
      <label for="e_t">Título</label><input id="e_t" value="${esc(e.title)}" required>
      <div class="grid2"><div><label for="e_k">Tipo</label><select id="e_k">${Object.entries(KINDS).map(([k, l]) => `<option value="${k}" ${k === e.kind ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div><label for="e_d">Data</label><input id="e_d" type="date" value="${esc(e.event_date)}" required></div>
      <div><label for="e_p">Pessoa</label><select id="e_p"><option value="">Nenhuma</option>${S.people.map((p) => `<option value="${p.id}" ${p.id === e.person_id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>
      <div><label for="e_r">Avisar com antecedência (dias, separados por vírgula)</label><input id="e_r" value="${esc((e.reminder_days || []).join(', '))}" placeholder="15, 7, 1, 0"></div></div>
      <label><input type="checkbox" id="e_y" style="width:auto" ${e.recurs_yearly ? 'checked' : ''}> Repetir todo ano</label>
      <label for="e_n">Observações</label><textarea id="e_n" rows="2">${esc(e.notes)}</textarea>
      <div id="efm"></div><div class="row" style="margin-top:1rem"><button class="btn">Salvar</button><button type="button" class="btn ghost" data-close>Cancelar</button></div></form>`);
    $('#ef', m).onsubmit = async (ev) => {
      ev.preventDefault(); const f = (i) => $('#' + i, m);
      const rem = f('e_r').value.split(',').map((s) => s.trim()).filter(Boolean).map(Number);
      const bad = (t) => (f('efm').innerHTML = `<div class="msg err">${t}</div>`);
      if (!f('e_t').value.trim() || !f('e_d').value) return bad('Informe título e data.');
      if (rem.some((n) => !Number.isInteger(n) || n < 0 || n > 365)) return bad('Antecedência: use números inteiros de 0 a 365, separados por vírgula.');
      const row = { title: f('e_t').value.trim(), kind: f('e_k').value, event_date: f('e_d').value, person_id: f('e_p').value || null, reminder_days: rem, recurs_yearly: f('e_y').checked, notes: f('e_n').value.trim() || null };
      const { error } = await (id ? sb.from('events').update(row).eq('id', id) : sb.from('events').insert(row)); if (error) return bad(esc(errMsg(error)));
      m.remove(); toast('Evento salvo.'); await loadAll(); render();
    };
  }

  // ---------- chamada de IA ----------
  async function askAI(mode, messages, personId) {
    const { data, error } = await sb.functions.invoke('gentleman-ai', { body: { mode, messages, personId: personId || null } });
    if (error) {
      let m = 'Não foi possível falar com a IA agora.';
      try { const j = await error.context.json(); if (j.error) m = j.error; } catch { /* mantém padrão */ }
      throw new Error(m);
    }
    if (data && data.error) throw new Error(data.error);
    const u = await sb.rpc('ai_usage_this_month'); S.aiUsed = u.data || S.aiUsed + 1;
    return data.text;
  }
  const personSel = (id = 'sel_p', cur = '') => `<select id="${id}"><option value="">Sem pessoa específica</option>${S.people.map((p) => `<option value="${p.id}" ${p.id === cur ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`;
  const aiNote = () => `<p class="small muted">Ao gerar, o texto e os dados da pessoa escolhida (nome, gostos e preferências) são enviados a um provedor de IA. ${S.profile.share_people_with_ai ? '' : '<b>Você desativou o envio de dados de pessoas; as respostas serão mais genéricas.</b>'} Uso no mês: ${S.aiUsed}/${plan().monthly_ai_limit}.</p>`;

  // ---------- Gentleman AI ----------
  VIEWS.ai = async (v) => {
    const { data } = await sb.from('ai_messages').select('*').order('created_at', { ascending: false }).limit(30);
    S.chat = (data || []).reverse().map((m) => ({ role: m.role, content: m.content }));
    v.innerHTML = head('Gentleman AI', 'Converse livremente sobre relacionamentos, comunicação e atitudes.') +
      `<div class="card"><div class="chat" id="chat" aria-live="polite"></div>
      <div class="chips" style="margin:.8rem 0">${['Briguei com minha namorada. Como devo conversar com ela?', 'Quero surpreender minha esposa no aniversário, tenho R$ 100.', 'Minha mãe está passando por uma fase difícil. Como posso ajudar?', 'Quero demonstrar carinho, mas não sei como começar.'].map((s) => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <label for="sel_p">Sobre quem é a conversa?</label>${personSel()}
      <label for="q">Sua mensagem</label><textarea id="q" rows="3" maxlength="3000" placeholder="Escreva aqui…"></textarea>
      <div class="row" style="margin-top:.6rem"><button class="btn" id="send">Enviar</button><button class="btn ghost sm" id="clr">Limpar conversa</button></div>
      <div id="aim"></div>${aiNote()}</div>`;
    const paint = () => { const c = $('#chat'); c.innerHTML = S.chat.length ? S.chat.map((m) => `<div class="bub ${m.role}">${m.role === 'assistant' ? `<div class="md">${md(m.content)}</div>` : esc(m.content)}</div>`).join('') : '<div class="empty"><b>Comece uma conversa</b>Escolha uma sugestão abaixo ou conte o que está acontecendo.</div>'; c.scrollTop = c.scrollHeight; };
    paint();
    v.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { $('#q').value = b.dataset.s; $('#q').focus(); });
    $('#send').onclick = async () => {
      const q = $('#q').value.trim(); if (!q) return; const btn = $('#send'); btn.disabled = true; btn.innerHTML = '<span class="spin"></span>'; $('#aim').innerHTML = '';
      S.chat.push({ role: 'user', content: q }); $('#q').value = ''; paint();
      try {
        const out = await askAI('chat', S.chat.slice(-10), $('#sel_p').value);
        S.chat.push({ role: 'assistant', content: out });
        await sb.from('ai_messages').insert([{ role: 'user', content: q }, { role: 'assistant', content: out }]);
        paint();
      } catch (e) { S.chat.pop(); $('#q').value = q; paint(); $('#aim').innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
      btn.disabled = false; btn.textContent = 'Enviar';
    };
    $('#clr').onclick = () => confirmBox('Apagar todo o histórico desta conversa?', async () => { await sb.from('ai_messages').delete().eq('user_id', S.user.id); S.chat = []; render(); }, 'Apagar');
  };

  // ---------- planejador ----------
  VIEWS.planejador = async (v) => {
    const pre = new URLSearchParams((location.hash.split('?')[1] || '')).get('p') || '';
    const { data: saved } = await sb.from('plans').select('*').order('created_at', { ascending: false });
    v.innerHTML = head('Planejador de ocasiões', 'Informe a ocasião e o orçamento. O Gentleman monta um plano realista.') +
      `<div class="card"><div class="grid2"><div><label for="sel_p">Quem você quer surpreender?</label>${personSel('sel_p', pre)}</div>
      <div><label for="pl_o">Ocasião</label><input id="pl_o" placeholder="Ex.: aniversário"></div>
      <div><label for="pl_d">Data</label><input id="pl_d" type="date"></div>
      <div><label for="pl_b">Orçamento (R$)</label><input id="pl_b" type="number" min="0" step="1" placeholder="150"></div>
      <div><label for="pl_t">Tipo de surpresa</label><input id="pl_t" placeholder="Ex.: jantar em casa, café da manhã"></div></div>
      <label for="pl_x">Gostos e observações extras</label><textarea id="pl_x" rows="2" placeholder="Ex.: ela gosta de flores, café e reunir a família"></textarea>
      <div class="row" style="margin-top:.8rem"><button class="btn" id="gen">Gerar plano</button></div><div id="plm"></div>${aiNote()}</div>
      <div id="plres"></div>
      <div class="card" style="margin-top:1rem"><h3>Planos salvos</h3>${saved && saved.length ? saved.map((p) => `<div class="item"><div><b>${esc(p.occasion)}</b><div class="small muted">${p.person_id && person(p.person_id) ? esc(person(p.person_id).name) + ' · ' : ''}${p.budget ? 'R$ ' + p.budget : ''}</div></div><div class="row"><button class="btn sm ghost" data-o="${p.id}">Abrir</button><button class="btn sm danger" data-d="${p.id}">Excluir</button></div></div>`).join('') : '<div class="empty"><b>Nenhum plano salvo</b>Gere um plano e salve para consultar depois.</div>'}</div>`;
    let last = null;
    const show = (content, meta) => {
      $('#plres').innerHTML = `<div class="card gold" style="margin-top:1rem"><div class="md">${md(content)}</div>
      <label for="adj">Quer ajustar?</label><input id="adj" placeholder="Ex.: mais barato, algo ao ar livre, incluir os filhos">
      <div class="row" style="margin-top:.7rem"><button class="btn sm" id="adjb">Refazer com ajuste</button><button class="btn sm ghost" id="sv">Salvar plano</button><button class="btn sm ghost" id="cp">Copiar</button></div></div>`;
      last = { content, meta };
      $('#cp').onclick = () => copy(content);
      $('#sv').onclick = async () => { const { error } = await sb.from('plans').insert({ person_id: meta.person || null, occasion: meta.occasion, occasion_date: meta.date || null, budget: meta.budget || null, surprise_type: meta.type || null, extra_info: meta.extra || null, content }); if (error) return toast(errMsg(error)); toast('Plano salvo.'); render(); };
      $('#adjb').onclick = () => run($('#adj').value.trim());
    };
    const run = async (adjust) => {
      const g = (i) => $('#' + i).value.trim(); const occasion = g('pl_o');
      if (!occasion) return ($('#plm').innerHTML = '<div class="msg err">Informe a ocasião.</div>');
      const meta = { person: $('#sel_p').value, occasion, date: g('pl_d'), budget: g('pl_b'), type: g('pl_t'), extra: g('pl_x') };
      const pn = person(meta.person); const brief = `Ocasião: ${occasion}. ${pn ? 'Para: ' + (pn.nickname || pn.name) + ' (' + pn.relationship + '). ' : ''}${meta.date ? 'Data: ' + fmt(pd(meta.date)) + '. ' : ''}${meta.budget ? 'Orçamento: R$ ' + meta.budget + '. ' : 'Orçamento não informado. '}${meta.type ? 'Tipo de surpresa: ' + meta.type + '. ' : ''}${meta.extra ? 'Gostos e observações: ' + meta.extra : ''}`;
      const msgs = [{ role: 'user', content: brief }]; if (adjust && last) { msgs.push({ role: 'assistant', content: last.content.slice(0, 3500) }, { role: 'user', content: 'Ajuste pedido: ' + adjust }); }
      const b = $('#gen'); b.disabled = true; b.innerHTML = '<span class="spin"></span>'; $('#plm').innerHTML = '';
      try { show(await askAI('plan', msgs, meta.person), meta); } catch (e) { $('#plm').innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
      b.disabled = false; b.textContent = 'Gerar plano';
    };
    $('#gen').onclick = () => run('');
    v.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { const p = saved.find((x) => x.id === b.dataset.o); show(p.content, { person: p.person_id, occasion: p.occasion, date: p.occasion_date, budget: p.budget, type: p.surprise_type, extra: p.extra_info }); $('#plres').scrollIntoView({ behavior: 'smooth' }); });
    v.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => confirmBox('Excluir este plano?', async () => { await sb.from('plans').delete().eq('id', b.dataset.d); render(); }));
  };

  // ---------- mensagens ----------
  VIEWS.mensagens = async (v) => {
    const { data: fav } = await sb.from('saved_messages').select('*').order('created_at', { ascending: false });
    v.innerHTML = head('Mensagens', 'Escolha a pessoa, a ocasião e o estilo. Você recebe três versões.') +
      `<div class="card"><div class="grid2"><div><label for="sel_p">Para quem</label>${personSel()}</div>
      <div><label for="m_c">Ocasião</label><select id="m_c">${CATS.map((c) => `<option>${c}</option>`).join('')}</select></div>
      <div><label for="m_s">Estilo</label><select id="m_s">${['Carinhoso', 'Elegante', 'Descontraído', 'Bem-humorado', 'Objetivo', 'Formal', 'Sofisticado'].map((c) => `<option>${c}</option>`).join('')}</select></div></div>
      <label for="m_x">Algo que não pode faltar (opcional)</label><input id="m_x" placeholder="Ex.: mencionar a viagem que fizemos">
      <div class="row" style="margin-top:.8rem"><button class="btn" id="mg">Gerar mensagens</button></div><div id="mm"></div>${aiNote()}</div><div id="mres"></div>
      <div class="card" style="margin-top:1rem"><h3>Favoritas</h3>${fav && fav.length ? fav.map((m) => `<div class="item"><div><span class="tag">${esc(m.category)}</span><p class="small" style="white-space:pre-wrap">${esc(m.content)}</p></div><div class="row"><button class="btn sm ghost" data-c="${m.id}">Copiar</button><button class="btn sm danger" data-d="${m.id}">Excluir</button></div></div>`).join('') : '<div class="empty"><b>Sem favoritas</b>Salve as mensagens que você gostar para reutilizar.</div>'}</div>`;
    $('#mg').onclick = async () => {
      const b = $('#mg'); b.disabled = true; b.innerHTML = '<span class="spin"></span>'; $('#mm').innerHTML = '';
      const pid = $('#sel_p').value, pn = person(pid), cat = $('#m_c').value, st = $('#m_s').value;
      const brief = `Mensagem de "${cat}"${pn ? ' para ' + (pn.nickname || pn.name) + ' (' + pn.relationship + ')' : ''}. Estilo: ${st}.${$('#m_x').value.trim() ? ' Incluir: ' + $('#m_x').value.trim() : ''}`;
      try {
        const out = await askAI('message', [{ role: 'user', content: brief }], pid);
        const parts = out.split(/\n?\s*(?:\*\*)?Vers[ãa]o\s*\d(?:\*\*)?:?\s*/i).map((s) => s.trim()).filter(Boolean);
        const vers = parts.length > 1 ? parts : [out];
        $('#mres').innerHTML = vers.map((t, i) => `<div class="card gold" style="margin-top:1rem"><span class="tag gold">Versão ${i + 1}</span><textarea id="vt${i}" rows="4" style="margin-top:.5rem">${esc(t)}</textarea>
          <div class="row" style="margin-top:.6rem"><button class="btn sm" data-cp="${i}">Copiar</button><button class="btn sm ghost" data-sv="${i}">Salvar nos favoritos</button></div></div>`).join('');
        $('#mres').querySelectorAll('[data-cp]').forEach((x) => x.onclick = () => copy($('#vt' + x.dataset.cp).value));
        $('#mres').querySelectorAll('[data-sv]').forEach((x) => x.onclick = async () => { const { error } = await sb.from('saved_messages').insert({ person_id: pid || null, category: cat, style: st, content: $('#vt' + x.dataset.sv).value }); if (error) return toast(errMsg(error)); toast('Salva nos favoritos.'); render(); });
      } catch (e) { $('#mm').innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
      b.disabled = false; b.textContent = 'Gerar mensagens';
    };
    v.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => copy(fav.find((x) => x.id === b.dataset.c).content));
    v.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => confirmBox('Excluir esta mensagem?', async () => { await sb.from('saved_messages').delete().eq('id', b.dataset.d); render(); }));
  };

  // ---------- tarefas ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  VIEWS.tarefas = async (v) => {
    const { data: ts } = await sb.from('tasks').select('*').order('done').order('due_date', { ascending: true, nullsFirst: false }).order('created_at', { ascending: false });
    const open = (ts || []).filter((t) => !t.done), done = (ts || []).filter((t) => t.done);
    const row = (t) => `<div class="item ${t.done ? 'isdone' : ''}"><label class="chk"><input type="checkbox" data-t="${t.id}" ${t.done ? 'checked' : ''}><span></span></label>
      <div style="flex:1;min-width:0"><b>${esc(t.title)}</b><div class="small muted">${t.due_date ? fmt(pd(t.due_date)) : 'Sem data'}${t.person_id && person(t.person_id) ? ' · ' + esc(person(t.person_id).name) : ''}${t.source === 'voz' ? ' · por voz' : ''}</div></div>
      <button class="btn sm danger" data-d="${t.id}" aria-label="Excluir tarefa">Excluir</button></div>`;
    v.innerHTML = head('Tarefas', 'Anote o que precisa fazer por quem importa. Digite ou fale.') +
      `<div class="card gold"><label for="tt" style="margin-top:0">Nova tarefa</label>
      <textarea id="tt" rows="2" maxlength="300" placeholder="Ex.: comprar flores para a Maria na sexta"></textarea>
      <div class="row" style="margin-top:.7rem">
        ${SR ? '<button class="btn ghost" id="mic" type="button"><span class="dot"></span> Falar</button>' : ''}
        <button class="btn" id="ta">Adicionar</button><button class="btn ghost" id="tai" title="Usa 1 interação de IA">Adicionar com IA</button></div>
      <p class="small muted">${SR ? 'O botão Falar usa o reconhecimento de voz do seu navegador (o áudio é processado pelo navegador, não pelo Gentleman). ' : 'Seu navegador não oferece ditado por voz. Use o teclado ou o microfone do teclado do celular. '}"Adicionar com IA" entende data e pessoa citadas no texto e usa 1 interação de IA.</p><div id="tm"></div></div>
      <div class="card" style="margin-top:1rem"><h3>Em aberto</h3>${open.length ? open.map(row).join('') : '<div class="empty"><b>Nenhuma tarefa em aberto</b>Escreva ou fale a primeira acima.</div>'}</div>
      ${done.length ? `<div class="card" style="margin-top:1rem"><h3>Concluídas</h3>${done.map(row).join('')}</div>` : ''}`;
    const add = async (useAI) => {
      const text = $('#tt').value.trim(); const tm = $('#tm'); tm.innerHTML = '';
      if (!text) return (tm.innerHTML = '<div class="msg err">Escreva ou fale a tarefa.</div>');
      let rowv = { title: text, source: S.lastVoice === text ? 'voz' : 'texto' };
      const btn = useAI ? $('#tai') : $('#ta'); btn.disabled = true;
      if (useAI) {
        btn.innerHTML = '<span class="spin"></span>';
        try {
          const n = new Date(); const iso = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
          const out = await askAI('task', [{ role: 'user', content: `Hoje é ${iso} (${n.toLocaleDateString('pt-BR', { weekday: 'long' })}). Texto: ${text}` }]);
          const j = JSON.parse((out.match(/\{[\s\S]*\}/) || ['{}'])[0]);
          if (j.title) rowv.title = String(j.title).slice(0, 300);
          if (/^\d{4}-\d{2}-\d{2}$/.test(j.due_date || '')) rowv.due_date = j.due_date;
          if (j.person) { const p = S.people.find((x) => (x.name + ' ' + (x.nickname || '')).toLowerCase().includes(String(j.person).toLowerCase())); if (p) rowv.person_id = p.id; }
        } catch (e) { tm.innerHTML = `<div class="msg err">${esc(e.message)} A tarefa será criada sem interpretação.</div>`; }
      }
      const { error } = await sb.from('tasks').insert(rowv);
      if (error) { btn.disabled = false; return (tm.innerHTML = `<div class="msg err">${esc(errMsg(error))}</div>`); }
      toast('Tarefa criada.'); S.lastVoice = null; render();
    };
    $('#ta').onclick = () => add(false); $('#tai').onclick = () => add(true);
    if (SR) {
      let rec = null;
      $('#mic').onclick = () => {
        const b = $('#mic');
        if (rec) { rec.stop(); return; }
        rec = new SR(); rec.lang = 'pt-BR'; rec.interimResults = true; rec.continuous = false;
        b.classList.add('rec'); b.lastChild.textContent = ' Ouvindo… toque para parar';
        rec.onresult = (e) => { const t = Array.from(e.results).map((r) => r[0].transcript).join(' '); $('#tt').value = t; S.lastVoice = t; };
        rec.onerror = (e) => { $('#tm').innerHTML = `<div class="msg err">${e.error === 'not-allowed' ? 'Permita o uso do microfone no navegador para falar.' : 'Não consegui ouvir. Tente de novo ou digite.'}</div>`; };
        rec.onend = () => { rec = null; b.classList.remove('rec'); b.lastChild.textContent = ' Falar'; };
        try { rec.start(); } catch { rec = null; }
      };
    }
    v.querySelectorAll('[data-t]').forEach((c) => c.onchange = async () => { await sb.from('tasks').update({ done: c.checked }).eq('id', c.dataset.t); render(); });
    v.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => confirmBox('Excluir esta tarefa?', async () => { await sb.from('tasks').delete().eq('id', b.dataset.d); render(); }));
  };

  // ---------- clube ----------
  VIEWS.clube = async (v) => {
    const [o, p, cu, cl] = await Promise.all([sb.from('offers').select('*').eq('active', true), sb.from('partners').select('*').eq('active', true), sb.from('coupons').select('*').eq('active', true), sb.from('coupon_claims').select('*').order('created_at', { ascending: false })]);
    const partners = p.data || [], coupons = cu.data || [], claims = cl.data || [];
    const today = new Date().toISOString().slice(0, 10);
    const valid = (c) => !c.expires_at || c.expires_at >= today;
    v.innerHTML = head('Gentleman Club', 'Ofertas de parceiros para as suas ocasiões.') +
      (partners.some((x) => x.is_demo) ? '<div class="msg ok" style="margin:0 0 1rem">Fase de testes: os parceiros, ofertas e cupons desta tela são fictícios, criados para você experimentar o Gentleman Club. Nenhum desconto é real.</div>' : '') +
      (o.data && o.data.length ? `<div class="grid">${o.data.map((x) => {
        const pr = partners.find((y) => y.id === x.partner_id); if (!pr) return '';
        const cps = coupons.filter((c) => c.offer_id === x.id && valid(c));
        return `<div class="card"><div class="chips"><span class="tag gold">${x.sponsored ? 'Conteúdo patrocinado' : 'Parceiro'}</span>${pr.is_demo ? '<span class="tag">Fictício · fase de testes</span>' : ''}</div><h3 style="margin-top:.6rem">${esc(x.title)}</h3><p class="small muted">${esc(pr.name)} · ${esc(pr.category)}</p><p>${esc(x.description)}</p>
        ${cps.map((c) => { const mine = claims.find((k) => k.coupon_id === c.id); return `<div class="coupon">${mine ? `<div><span class="small muted">Seu cupom</span><div class="code">${esc(mine.claim_code)}</div></div><button class="btn sm ghost" data-cp="${esc(mine.claim_code)}">Copiar</button>` : `<div><b>${esc(c.discount_label || 'Cupom disponível')}</b>${c.expires_at ? `<div class="small muted">Válido até ${fmt(pd(c.expires_at))}</div>` : ''}</div><button class="btn sm" data-g="${c.id}">Gerar cupom</button>`}</div>`; }).join('')}</div>`;
      }).join('')}</div>` :
        `<div class="empty"><b>Em breve</b>As parcerias com floriculturas, chocolaterias, restaurantes e outras lojas ainda estão sendo construídas. Nenhuma oferta está ativa agora.<br><span class="small">Todo conteúdo patrocinado será identificado e nenhum dado seu é compartilhado sem autorização.</span></div>`) +
      `<div class="card" style="margin-top:1rem"><h3>Planos</h3><div class="grid">${S.plans.map((x) => `<div class="card ${x.id === S.profile.plan_id ? 'gold' : ''}"><h3>${esc(x.name)}</h3><p class="small muted">${esc(x.description)}</p><ul class="small">${(x.features || []).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>${x.id === S.profile.plan_id ? '<span class="tag ok">Seu plano</span>' : '<span class="tag">Assinatura ainda não disponível</span>'}</div>`).join('')}</div>
      <p class="small muted">Cobrança por assinatura ainda não foi ativada. Nenhum pagamento é feito nesta versão.</p></div>`;
    v.querySelectorAll('[data-cp]').forEach((b) => b.onclick = () => copy(b.dataset.cp));
    v.querySelectorAll('[data-g]').forEach((b) => b.onclick = async () => {
      b.disabled = true; const { data, error } = await sb.rpc('claim_coupon', { p_coupon: b.dataset.g });
      if (error) { b.disabled = false; return toast(errMsg(error)); }
      toast('Cupom gerado: ' + data); render();
    });
  };

  // ---------- achados gentleman ----------
  const BRL = (n) => (n == null ? null : Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));
  async function openShop(storeId, productId, q, searchId) {
    const w = window.open('about:blank', '_blank');
    try {
      const { data, error } = await sb.rpc('shop_click', { p_store: storeId, p_product: productId, p_query: q || '', p_search: searchId || null });
      if (error) throw error;
      if (w) { w.opener = null; w.location.href = data; } else location.href = data;
    } catch (e) { if (w) w.close(); toast(errMsg(e)); }
  }
  VIEWS.achados = async (v) => {
    const [{ data: stores }, { data: recent }] = await Promise.all([sb.from('shop_stores').select('*').eq('active', true).order('name'), sb.from('shop_searches').select('id,query_text,created_at').order('created_at', { ascending: false }).limit(5)]);
    v.innerHTML = head('Achados Gentleman', 'Encontramos o que você procura. As melhores escolhas para cada ocasião.') +
      `<div class="card gold"><label for="sel_p" style="margin-top:0">Para quem é? (opcional)</label>${personSel()}
      <label for="sq">O que você procura</label><textarea id="sq" rows="3" maxlength="500" placeholder="Ex.: Minha esposa gosta do perfume 1 Million. Quero dar de presente, de R$ 300 a R$ 500."></textarea>
      <div class="row" style="margin-top:.7rem"><button class="btn" id="sgo">Encontrar</button></div><div id="sm"></div>
      <p class="small muted">${S.profile.share_people_with_ai ? 'Se você escolher uma pessoa, gostos de consumo dela (perfume, marcas, estilo) ajudam a IA.' : 'O envio de dados de pessoas à IA está desativado nas Configurações.'} Uso de IA: ${S.aiUsed}/${plan().monthly_ai_limit} no mês.</p></div>
      <div id="sres"></div>
      ${recent && recent.length ? `<div class="card" style="margin-top:1rem"><h3>Buscas recentes</h3><div class="chips">${recent.map((r) => `<button class="chip" data-r="${esc(r.query_text)}">${esc(r.query_text.slice(0, 60))}</button>`).join('')}</div><p><button class="btn ghost sm" id="sclr">Apagar meu histórico de buscas</button></p></div>` : ''}`;
    v.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => { $('#sq').value = b.dataset.r; $('#sq').focus(); });
    const sclr = $('#sclr'); if (sclr) sclr.onclick = () => confirmBox('Apagar todo o histórico de buscas?', async () => { await sb.from('shop_searches').delete().eq('user_id', S.user.id); render(); }, 'Apagar');
    $('#sgo').onclick = async () => {
      const text = $('#sq').value.trim(); const sm = $('#sm'); sm.innerHTML = '';
      if (text.length < 3) return (sm.innerHTML = '<div class="msg err">Conte o que você procura.</div>');
      const b = $('#sgo'); b.disabled = true; b.innerHTML = '<span class="spin"></span>'; $('#sres').innerHTML = '';
      try {
        const pid = $('#sel_p').value;
        const out = await askAI('shop', [{ role: 'user', content: text }], pid);
        let it = {}; try { it = JSON.parse((out.match(/\{[\s\S]*\}/) || ['{}'])[0]); } catch { it = {}; }
        const q = String(it.search_query || [it.brand, it.product].filter(Boolean).join(' ') || text).slice(0, 120);
        const min = Number.isFinite(Number(it.min_price)) && it.min_price !== null ? Number(it.min_price) : null;
        const max = Number.isFinite(Number(it.max_price)) && it.max_price !== null ? Number(it.max_price) : null;
        const kw = Array.isArray(it.keywords) ? it.keywords.join(' ') : '';
        const ins = await sb.from('shop_searches').insert({ query_text: text.slice(0, 500), intent: { product: it.product || null, brand: it.brand || null, category: it.category || null } }).select('id').single();
        const sid = ins.data ? ins.data.id : null;
        const { data: prods, error } = await sb.rpc('shop_search', { p_text: q + ' ' + kw, p_min: min, p_max: max, p_category: it.category || null });
        if (error) throw error;
        // agrupa o mesmo produto em várias lojas para comparar
        const groups = new Map();
        (prods || []).forEach((p) => { const k = p.group_key || p.id; groups.set(k, [...(groups.get(k) || []), p]); });
        const gl = [...groups.values()].map((g) => g.sort((x, y) => (x.price ?? 1e12) - (y.price ?? 1e12)));
        const when = (d) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('pt-BR') : null);
        const offer = (p, best, i) => `<div class="offer ${i === 0 && best != null ? 'best' : ''}"><div><b>${esc(p.store_name)}</b>${i === 0 && best != null && gl.length ? ' <span class="tag ok">Melhor preço encontrado</span>' : ''}
          <div class="small muted">${p.price != null ? `<span class="price">${BRL(p.price)}</span>${best != null && p.price > best ? ` · ${BRL(p.price - best)} acima` : ''}${p.price_checked_at ? ` · informado em ${when(p.price_checked_at)}` : ''}` : 'Preço: confira na loja'}${p.availability && p.availability !== 'consultar' ? ' · ' + esc(p.availability) : ''}${p.shipping_note ? ' · ' + esc(p.shipping_note) : ''}</div></div>
          <button class="btn sm" data-o="${p.id}" data-st="${p.store_id}">Ver oferta</button></div>`;
        const cards = gl.map((g) => { const f = g[0]; const best = f.price; return `<div class="card prod"><div class="pimg">${f.image_url ? `<img src="${esc(f.image_url)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ART.glass}</div>
          <div class="pbody"><p class="eyebrow">${esc(f.brand || f.category || 'Produto')}</p><h3>${esc(f.name)}</h3>${g.map((p, i) => offer(p, best, i)).join('')}</div></div>`; }).join('');
        const links = (stores || []).filter((s) => s.search_url_template).map((s) => `<div class="item"><div><b>${esc(s.name)}</b><div class="small muted">Abre a busca "${esc(q)}" na própria loja. O preço e o estoque são exibidos por ela.</div></div><button class="btn sm ghost" data-s="${s.id}">Buscar na loja</button></div>`).join('');
        const chips = [it.product && `Produto: ${it.product}`, it.brand && `Marca: ${it.brand}`, it.category && `Categoria: ${it.category}`, it.for_person && `Para: ${it.for_person}`, (min != null || max != null) && `Faixa: ${min != null ? BRL(min) : 'qualquer'} a ${max != null ? BRL(max) : 'qualquer'}`].filter(Boolean);
        $('#sres').innerHTML = `<div style="margin-top:1rem"><h2>${esc(it.intro || 'Encontramos algumas opções para você.')}</h2>
          ${chips.length ? `<div class="chips" style="margin:.6rem 0 1rem">${chips.map((c) => `<span class="tag gold">${esc(c)}</span>`).join('')}</div><p class="small muted">Entendemos errado? Ajuste o texto acima e busque de novo.</p>` : ''}
          ${cards ? `<div class="grid">${cards}</div>` : `<div class="empty"><b>Ainda não temos preços cadastrados para este pedido</b>Use as buscas nas lojas abaixo. Não inventamos preços nem estoque.</div>`}
          ${links ? `<div class="card" style="margin-top:1rem"><h3>Pesquisar nas lojas</h3>${links}</div>` : '<div class="empty" style="margin-top:1rem"><b>Nenhuma loja ativa</b>O administrador ainda não ativou lojas.</div>'}
          <p class="small muted" style="margin-top:1rem">Podemos receber uma comissão caso você compre por meio de nossos links, sem custo adicional para você. Preços de lojas mudam: confirme sempre o valor final na loja.</p></div>`;
        $('#sres').querySelectorAll('[data-o]').forEach((x) => x.onclick = () => openShop(x.dataset.st, x.dataset.o, q, sid));
        $('#sres').querySelectorAll('[data-s]').forEach((x) => x.onclick = () => openShop(x.dataset.s, null, q, sid));
      } catch (e) { sm.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
      b.disabled = false; b.textContent = 'Encontrar';
    };
  };

  VIEWS.adminshop = async (v) => {
    if (!S.profile.is_admin) return;
    const days = Number(new URLSearchParams((location.hash.split('?')[1] || '')).get('d')) || 30;
    const [rep, st, pr, cv] = await Promise.all([sb.rpc('shop_admin_report', { p_days: days }), sb.from('shop_stores').select('*').order('name'), sb.from('shop_products').select('*').order('created_at', { ascending: false }).limit(50), sb.from('shop_conversions').select('*').order('created_at', { ascending: false }).limit(30)]);
    const r = rep.data || {}; const cm = r.commission || {}; const stores = st.data || [];
    const cell = (x) => `<td>${esc(x)}</td>`;
    v.innerHTML = head('Admin · Achados', 'Lojas, afiliados, produtos, cliques e comissões.', `<div class="row">${[7, 30, 90].map((d) => `<a class="chip ${d === days ? 'on' : ''}" href="#adminshop?d=${d}" style="text-decoration:none">${d} dias</a>`).join('')}</div>`) +
      `<div class="grid kpis">${[['searches', 'buscas'], ['clicks', 'cliques em ofertas'], ['clicks_affiliate', 'cliques com link de afiliado']].map(([k, l]) => `<div class="card"><div class="stat">${r[k] ?? 0}</div><p class="muted">${l}</p></div>`).join('')}</div>
      <div class="card" style="margin-top:1rem"><h3>Comissões registradas no período</h3><p class="small muted">Clique não é venda. Estes valores vêm das conversões que você registra abaixo, a partir dos relatórios das lojas.</p>
        <div class="grid">${[['estimada', 'Receita estimada'], ['pendente', 'Comissões pendentes'], ['aprovada', 'Comissões aprovadas']].map(([k, l]) => `<div><div class="stat">${BRL(cm[k] || 0)}</div><p class="muted">${l}</p></div>`).join('')}</div></div>
      <div class="grid" style="margin-top:1rem"><div class="card"><h3>Cliques por loja</h3>${(r.clicks_by_store || []).length ? r.clicks_by_store.map((x) => `<div class="item"><span>${esc(x.store)}</span><span class="tag gold">${x.clicks}</span></div>`).join('') : '<p class="muted small">Sem cliques ainda.</p>'}</div>
        <div class="card"><h3>Categorias mais buscadas</h3>${(r.top_categories || []).length ? r.top_categories.map((x) => `<div class="item"><span>${esc(x.categoria)}</span><span class="tag">${x.buscas}</span></div>`).join('') : '<p class="muted small">Sem buscas ainda.</p>'}</div>
        <div class="card"><h3>Produtos mais pesquisados</h3>${(r.top_products || []).length ? r.top_products.map((x) => `<div class="item"><span>${esc(x.produto)}</span><span class="tag">${x.buscas}</span></div>`).join('') : '<p class="muted small">Sem buscas ainda.</p>'}</div></div>
      <div class="card" style="margin-top:1rem"><h3>Lojas e programas de afiliados</h3>
        <p class="small muted">Cadastre o identificador do seu programa (ex.: a tag da Amazon Associates). Use <code>{query}</code>, <code>{query_slug}</code> e <code>{affiliate_id}</code> no modelo do link de busca. Sem identificador, o link abre a busca normal, sem comissão.</p>
        ${stores.map((s) => `<div class="item"><div><b>${esc(s.name)}</b> <span class="tag ${s.active ? 'ok' : ''}">${s.active ? 'ativa' : 'inativa'}</span> <span class="tag ${s.affiliate_id ? 'gold' : ''}">${s.affiliate_id ? 'afiliado: ' + esc(s.affiliate_id) : 'sem afiliado'}</span><div class="small muted" style="word-break:break-all">${esc(s.search_url_template || 'sem busca por link')}</div></div><div class="row"><button class="btn sm ghost" data-se="${s.id}">Editar</button><button class="btn sm ghost" data-st="${s.id}" data-a="${s.active}">${s.active ? 'Desativar' : 'Ativar'}</button></div></div>`).join('')}
        <p><button class="btn sm" id="ns">Nova loja</button></p></div>
      <div class="card" style="margin-top:1rem"><h3>Catálogo de produtos (preços informados por você)</h3>
        <p class="small muted">Só cadastre preços que você conferiu na loja e use o link de afiliado oficial. A data de conferência aparece para o usuário. Use o mesmo "grupo" em lojas diferentes para o app comparar o mesmo produto.</p>
        ${(pr.data || []).map((p) => `<div class="item"><div><b>${esc(p.name)}</b> <span class="tag">${esc((stores.find((s) => s.id === p.store_id) || {}).name || '')}</span><div class="small muted">${p.price != null ? BRL(p.price) : 'sem preço'}${p.price_checked_at ? ' · conferido em ' + new Date(p.price_checked_at + 'T12:00:00').toLocaleDateString('pt-BR') : ''}</div></div><div class="row"><button class="btn sm ghost" data-pt="${p.id}" data-a="${p.active}">${p.active ? 'Desativar' : 'Ativar'}</button><button class="btn sm danger" data-pd="${p.id}">Excluir</button></div></div>`).join('') || '<p class="muted small">Nenhum produto cadastrado.</p>'}
        <p><button class="btn sm" id="np">Novo produto</button></p></div>
      <div class="card" style="margin-top:1rem"><h3>Conversões e comissões</h3>
        <p class="small muted">Registre aqui as vendas confirmadas nos relatórios das lojas. Nada é marcado como venda automaticamente.</p>
        ${(cv.data || []).length ? `<div class="scroll"><table><tr><th>Quando</th><th>Loja</th><th>Pedido</th><th>Comissão</th><th>Situação</th></tr>${cv.data.map((c) => `<tr>${cell(new Date(c.created_at).toLocaleDateString('pt-BR'))}${cell((stores.find((s) => s.id === c.store_id) || {}).name || '')}${cell(c.order_ref || '')}${cell(BRL(c.commission_amount))}<td><select data-cs="${c.id}" style="width:auto">${['estimada', 'pendente', 'aprovada', 'cancelada'].map((x) => `<option ${x === c.status ? 'selected' : ''}>${x}</option>`).join('')}</select></td></tr>`).join('')}</table></div>` : '<p class="muted small">Nenhuma conversão registrada.</p>'}
        <p><button class="btn sm" id="nc">Registrar conversão</button></p></div>
      <div class="card" style="margin-top:1rem"><h3>Integrações automáticas (preço em tempo real)</h3><p class="small muted">Dependem de aprovação e credenciais das plataformas (por exemplo API de produtos da Amazon, programa de afiliados do Mercado Livre, redes como Awin ou Lomadee para Magalu e Beleza na Web). Quando você as tiver, cada loja ganha seu próprio adaptador sem mudar o resto do app. Até lá, use o catálogo acima e os links de busca.</p></div>`;
    const done = async (q, msg) => { const { error } = await q; if (error) return toast(errMsg(error)); toast(msg); render(); };
    const nz = (x) => (x === '' || x == null ? null : x);
    v.querySelectorAll('[data-st]').forEach((x) => x.onclick = () => done(sb.from('shop_stores').update({ active: x.dataset.a !== 'true' }).eq('id', x.dataset.st), 'Loja atualizada.'));
    v.querySelectorAll('[data-pt]').forEach((x) => x.onclick = () => done(sb.from('shop_products').update({ active: x.dataset.a !== 'true' }).eq('id', x.dataset.pt), 'Produto atualizado.'));
    v.querySelectorAll('[data-pd]').forEach((x) => x.onclick = () => confirmBox('Excluir este produto?', () => done(sb.from('shop_products').delete().eq('id', x.dataset.pd), 'Produto excluído.')));
    v.querySelectorAll('[data-cs]').forEach((x) => x.onchange = () => done(sb.from('shop_conversions').update({ status: x.value }).eq('id', x.dataset.cs), 'Situação atualizada.'));
    const storeForm = (s) => adminForm(s ? 'Editar loja' : 'Nova loja', [['n', 'Nome da loja'], ['a', 'Identificador de afiliado (opcional)'], ['t', 'Modelo do link de busca (https://...)'], ['w', 'Rede ou programa (opcional)']], (f) => {
      const row = { name: f.n, affiliate_id: nz(f.a), search_url_template: nz(f.t), affiliate_network: nz(f.w) };
      if (!s) row.slug = f.n.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'loja';
      done(s ? sb.from('shop_stores').update(row).eq('id', s.id) : sb.from('shop_stores').insert(row), 'Loja salva.');
    }, s ? [s.name, s.affiliate_id || '', s.search_url_template || '', s.affiliate_network || ''] : null);
    $('#ns').onclick = () => storeForm(null);
    v.querySelectorAll('[data-se]').forEach((x) => x.onclick = () => storeForm(stores.find((s) => s.id === x.dataset.se)));
    $('#np').onclick = () => {
      if (!stores.length) return toast('Cadastre uma loja primeiro.');
      const m = modal(`<h2>Novo produto</h2><form novalidate><label for="p_s">Loja</label><select id="p_s">${stores.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
        <label for="p_n">Nome do produto</label><input id="p_n"><div class="grid2"><div><label for="p_b">Marca</label><input id="p_b"></div><div><label for="p_c">Categoria</label><input id="p_c" placeholder="perfumes, relógios..."></div>
        <div><label for="p_p">Preço (R$)</label><input id="p_p" type="number" step="0.01" min="0"></div><div><label for="p_d">Data em que conferiu o preço</label><input id="p_d" type="date"></div>
        <div><label for="p_g">Grupo (mesmo produto em outras lojas)</label><input id="p_g" placeholder="ex.: 1-million-100ml"></div><div><label for="p_k">Palavras-chave</label><input id="p_k"></div></div>
        <label for="p_u">Link de afiliado oficial (https://)</label><input id="p_u"><label for="p_i">Link da imagem (https://, opcional)</label><input id="p_i">
        <label for="p_f">Frete ou entrega (opcional)</label><input id="p_f"><div id="pm2"></div><div class="row" style="margin-top:1rem"><button class="btn">Salvar</button><button type="button" class="btn ghost" data-close>Cancelar</button></div></form>`);
      $('form', m).onsubmit = async (e) => {
        e.preventDefault(); const g = (i) => $('#' + i, m).value.trim();
        const bad = (t) => ($('#pm2', m).innerHTML = `<div class="msg err">${t}</div>`);
        if (!g('p_n')) return bad('Informe o nome.'); if (!/^https:\/\//i.test(g('p_u'))) return bad('O link de compra precisa começar com https://.');
        if (g('p_i') && !/^https:\/\//i.test(g('p_i'))) return bad('O link da imagem precisa começar com https://.');
        const row = { store_id: g('p_s'), name: g('p_n'), brand: nz(g('p_b')), category: nz(g('p_c')), price: g('p_p') === '' ? null : Number(g('p_p')), price_checked_at: nz(g('p_d')), group_key: nz(g('p_g')), keywords: nz(g('p_k')), url: g('p_u'), image_url: nz(g('p_i')), shipping_note: nz(g('p_f')) };
        const { error } = await sb.from('shop_products').insert(row); if (error) return bad(esc(errMsg(error)));
        m.remove(); toast('Produto cadastrado.'); render();
      };
    };
    $('#nc').onclick = () => adminForm('Registrar conversão', [['o', 'Código do pedido (da loja)'], ['v', 'Comissão em R$'], ['s', 'Situação (estimada, pendente, aprovada, cancelada)'], ['l', 'Loja (nome exato)']], (f) => {
      const s = stores.find((x) => x.name.toLowerCase() === f.l.toLowerCase()); const stt = ['estimada', 'pendente', 'aprovada', 'cancelada'].includes(f.s.toLowerCase()) ? f.s.toLowerCase() : 'pendente';
      done(sb.from('shop_conversions').insert({ order_ref: f.o, commission_amount: Number(String(f.v).replace(',', '.')) || 0, status: stt, store_id: s ? s.id : null }), 'Conversão registrada.');
    });
  };

  // ---------- perfil ----------
  VIEWS.perfil = async (v) => {
    v.innerHTML = head('Meu perfil') + `<div class="card"><form id="pf" novalidate>${photoFieldHTML('av', S.profile.avatar_path, S.profile.full_name)}<label for="n">Nome</label><input id="n" value="${esc(S.profile.full_name)}"><label for="e">E-mail</label><input id="e" value="${esc(S.profile.email)}" disabled>
      <p><span class="tag gold">${esc(plan().name)}</span></p><div id="pm"></div><p><button class="btn">Salvar perfil</button></p></form></div>
      <div class="card" style="margin-top:1rem"><h3>Alterar senha</h3><form id="pw" novalidate><label for="p1">Nova senha</label><input id="p1" type="password" minlength="8" autocomplete="new-password"><label for="p2">Repita a nova senha</label><input id="p2" type="password" autocomplete="new-password"><div id="pwm"></div><p><button class="btn ghost">Alterar senha</button></p></form></div>`;
    const avs = bindPhotoField(v, 'av', S.profile.full_name);
    $('#pf').onsubmit = async (e) => {
      e.preventDefault(); const n = $('#n').value.trim(); if (!n) return ($('#pm').innerHTML = '<div class="msg err">Informe o nome.</div>');
      const row = { full_name: n };
      try { const np = await applyPhoto(avs, S.profile.avatar_path); if (np !== undefined) row.avatar_path = np; } catch (er) { return ($('#pm').innerHTML = `<div class="msg err">Não foi possível enviar a foto: ${esc(errMsg(er))}</div>`); }
      const { error } = await sb.from('profiles').update(row).eq('id', S.user.id); if (error) return ($('#pm').innerHTML = `<div class="msg err">${esc(errMsg(error))}</div>`);
      Object.assign(S.profile, row); toast('Perfil atualizado.'); render();
    };
    $('#pw').onsubmit = async (e) => { e.preventDefault(); const a = $('#p1').value, b = $('#p2').value; const m = $('#pwm'); if (a.length < 8) return (m.innerHTML = '<div class="msg err">Mínimo de 8 caracteres.</div>'); if (a !== b) return (m.innerHTML = '<div class="msg err">As senhas não conferem.</div>'); const { error } = await sb.auth.updateUser({ password: a }); if (error) return (m.innerHTML = `<div class="msg err">${esc(traduz(errMsg(error)))}</div>`); m.innerHTML = '<div class="msg ok">Senha alterada.</div>'; $('#p1').value = $('#p2').value = ''; };
  };

  // ---------- configurações ----------
  VIEWS.config = async (v) => {
    const P = S.profile; const pers = P.ai_personality || [];
    const chips = (name, opts, cur, multi) => `<div class="chips" data-g="${name}">${opts.map(([k, l]) => `<button type="button" class="chip ${(multi ? cur.includes(k) : cur === k) ? 'on' : ''}" data-k="${k}">${l}</button>`).join('')}</div>`;
    v.innerHTML = head('Configurações', 'Personalize como o Gentleman AI conversa com você. Você pode mudar quando quiser.') +
      `<div class="card"><h3>Personalidade da IA</h3><p class="small muted">Escolha uma ou mais.</p>${chips('pers', [['amigo', 'Amigo experiente'], ['conselheiro', 'Conselheiro'], ['assistente', 'Assistente pessoal'], ['especialista', 'Especialista em comunicação']], pers, true)}
      <h3 style="margin-top:1.2rem">Tom de comunicação</h3>${chips('tone', [['elegante', 'Elegante'], ['descontraido', 'Descontraído'], ['formal', 'Formal'], ['carinhoso', 'Carinhoso'], ['objetivo', 'Objetivo'], ['sofisticado', 'Sofisticado'], ['bem_humorado', 'Bem-humorado']], P.ai_tone, false)}
      <h3 style="margin-top:1.2rem">Estilo das respostas</h3>${chips('len', [['curtas', 'Curtas'], ['equilibrada', 'Equilibradas'], ['detalhadas', 'Detalhadas']], P.ai_length, false)}
      <label style="margin-top:1.2rem;text-transform:none;letter-spacing:0;font-size:.95rem;color:var(--fg)"><input type="checkbox" id="sh" style="width:auto" ${P.share_people_with_ai ? 'checked' : ''}> Permitir que a IA use gostos e preferências da pessoa selecionada para personalizar as respostas</label>
      <label for="rd">Lembretes padrão para aniversários (dias antes, separados por vírgula)</label><input id="rd" value="${esc((P.default_reminder_days || []).join(', '))}">
      <div id="cm"></div><p><button class="btn" id="cs">Salvar configurações</button></p></div>
      <div id="pushbox" style="margin-top:1rem"></div>
      <div class="card" style="margin-top:1rem"><h3>Privacidade</h3><p class="small muted">Veja como seus dados são usados e enviados à IA.</p><button class="btn ghost sm" id="pv">Ler privacidade</button></div>
      <div class="card" style="margin-top:1rem"><h3>Conta</h3><div class="row"><button class="btn ghost" id="lo">Encerrar sessão</button><button class="btn danger" id="del">Excluir minha conta</button></div></div>`;
    const st = { pers: [...pers], tone: P.ai_tone, len: P.ai_length };
    v.querySelectorAll('[data-g]').forEach((g) => g.querySelectorAll('.chip').forEach((c) => c.onclick = () => {
      const n = g.dataset.g, k = c.dataset.k;
      if (n === 'pers') { st.pers = st.pers.includes(k) ? st.pers.filter((x) => x !== k) : [...st.pers, k]; c.classList.toggle('on'); }
      else { st[n] = k; g.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === c)); }
    }));
    $('#cs').onclick = async () => {
      const rem = $('#rd').value.split(',').map((s) => s.trim()).filter(Boolean).map(Number);
      if (!st.pers.length) return ($('#cm').innerHTML = '<div class="msg err">Escolha ao menos uma personalidade.</div>');
      if (rem.some((n) => !Number.isInteger(n) || n < 0 || n > 365)) return ($('#cm').innerHTML = '<div class="msg err">Lembretes: números inteiros de 0 a 365.</div>');
      const row = { ai_personality: st.pers, ai_tone: st.tone, ai_length: st.len, share_people_with_ai: $('#sh').checked, default_reminder_days: rem };
      const { error } = await sb.from('profiles').update(row).eq('id', S.user.id); if (error) return ($('#cm').innerHTML = `<div class="msg err">${esc(errMsg(error))}</div>`);
      Object.assign(S.profile, row); $('#cm').innerHTML = ''; toast('Configurações salvas.');
    };
    $('#pushbox').innerHTML = await pushCard(); bindPush($('#pushbox'));
    $('#pv').onclick = privacyModal;
    $('#lo').onclick = async () => { await sb.auth.signOut(); };
    $('#del').onclick = () => confirmBox('Excluir sua conta apaga todos os seus dados de forma permanente. Deseja continuar?', async () => {
      try { const { data: fl } = await sb.storage.from('photos').list(S.user.id, { limit: 1000 }); if (fl && fl.length) await sb.storage.from('photos').remove(fl.map((f) => S.user.id + '/' + f.name)); } catch { /* segue com a exclusão */ }
      const { error } = await sb.rpc('delete_my_account'); if (error) return toast(errMsg(error));
      await sb.auth.signOut(); toast('Conta excluída.');
    }, 'Excluir minha conta');
  };

  // ---------- administração ----------
  VIEWS.admin = async (v) => {
    if (!S.profile.is_admin) return;
    const [st, us, pa, of, cp, cu, ca, ug, pl, ob] = await Promise.all([sb.rpc('admin_stats'), sb.from('profiles').select('id,full_name,email,plan_id,is_admin,created_at').order('created_at', { ascending: false }), sb.from('partners').select('*').order('created_at', { ascending: false }), sb.from('offers').select('*'), sb.from('coupons').select('*'), sb.from('categories').select('*').order('name'), sb.from('campaigns').select('*'), sb.from('ai_usage').select('*').order('created_at', { ascending: false }).limit(25), sb.from('subscription_plans').select('*').order('sort_order'), sb.from('email_outbox').select('id,to_email,subject,status,created_at').order('created_at', { ascending: false }).limit(15)]);
    const s = st.data || {};
    const cell = (x) => `<td>${esc(x)}</td>`;
    v.innerHTML = head('Administração', 'Área restrita. Os dados dos usuários aparecem apenas como cadastro e uso, nunca o conteúdo pessoal.') +
      `<div class="grid">${[['users', 'usuários'], ['people', 'pessoas cadastradas'], ['plans', 'planos salvos'], ['ai_calls_30d', 'chamadas de IA (30 dias)'], ['ai_errors_30d', 'erros de IA (30 dias)'], ['partners', 'parceiros']].map(([k, l]) => `<div class="card"><div class="stat">${s[k] ?? 0}</div><p class="muted">${l}</p></div>`).join('')}</div>
      <div class="card" style="margin-top:1rem"><h3>Usuários</h3><div class="scroll"><table><tr><th>Nome</th><th>E-mail</th><th>Plano</th><th>Desde</th></tr>${(us.data || []).map((u) => `<tr>${cell(u.full_name)}${cell(u.email)}<td><select data-u="${u.id}" style="width:auto">${(pl.data || []).map((p) => `<option value="${p.id}" ${p.id === u.plan_id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></td>${cell(fmtShort(new Date(u.created_at)))}</tr>`).join('')}</table></div></div>
      <div class="card" style="margin-top:1rem"><h3>Planos e limites de IA</h3><div class="scroll"><table><tr><th>Plano</th><th>IA/mês</th><th>Máx. pessoas</th><th></th></tr>${(pl.data || []).map((p) => `<tr>${cell(p.name)}<td><input type="number" min="0" value="${p.monthly_ai_limit}" id="lim_${p.id}" style="width:90px"></td><td><input type="number" min="0" value="${p.max_people ?? ''}" id="mp_${p.id}" style="width:90px" placeholder="sem limite"></td><td><button class="btn sm ghost" data-pl="${p.id}">Salvar</button></td></tr>`).join('')}</table></div></div>
      <div class="card" style="margin-top:1rem"><h3>Parceiros</h3>
        <form id="paf" class="grid2" novalidate><div><label for="pa_n">Nome</label><input id="pa_n"></div><div><label for="pa_c">Categoria</label><select id="pa_c">${(cu.data || []).map((c) => `<option>${esc(c.name)}</option>`).join('')}</select></div><div><label for="pa_s">Site</label><input id="pa_s" placeholder="https://"></div><div><label for="pa_e">E-mail para receber os cupons gerados</label><input id="pa_e" type="email" placeholder="parceiro@empresa.com"></div><div><label for="pa_d">Descrição</label><input id="pa_d"></div><div style="align-self:end"><button class="btn sm">Cadastrar parceiro</button></div></form>
        <div id="pam"></div>${(pa.data || []).length ? (pa.data).map((p) => `<div class="item"><div><b>${esc(p.name)}</b><div class="small muted">${esc(p.category)} · ${p.active ? 'ativo' : 'inativo'}</div></div><div class="row"><button class="btn sm ghost" data-po="${p.id}">Nova oferta</button><button class="btn sm danger" data-pd="${p.id}">Excluir</button></div></div>`).join('') : '<p class="muted small">Nenhum parceiro cadastrado.</p>'}</div>
      <div class="card" style="margin-top:1rem"><h3>Ofertas, cupons e campanhas</h3><p class="small muted">Ofertas: ${(of.data || []).length} · Cupons: ${(cp.data || []).length} · Campanhas: ${(ca.data || []).length}. Cadastre ofertas a partir de um parceiro.</p>
        ${(of.data || []).map((o) => `<div class="item"><div><b>${esc(o.title)}</b><div class="small muted">${esc((pa.data.find((p) => p.id === o.partner_id) || {}).name)} · ${o.active ? 'ativa' : 'inativa'}</div></div><div class="row"><button class="btn sm ghost" data-oc="${o.id}">Novo cupom</button><button class="btn sm ghost" data-ot="${o.id}" data-a="${o.active}">${o.active ? 'Desativar' : 'Ativar'}</button><button class="btn sm danger" data-od="${o.id}">Excluir</button></div></div>`).join('')}
        ${(cp.data || []).map((c) => `<div class="item"><span>Cupom <b>${esc(c.code)}</b> ${esc(c.discount_label)}</span><button class="btn sm danger" data-cd="${c.id}">Excluir</button></div>`).join('')}
        <div class="row" style="margin-top:.8rem"><button class="btn sm ghost" id="nc">Nova campanha</button></div>${(ca.data || []).map((c) => `<div class="item"><span>${esc(c.name)} <span class="tag">${esc(c.status)}</span></span><button class="btn sm danger" data-kd="${c.id}">Excluir</button></div>`).join('')}</div>
      <div class="card" style="margin-top:1rem"><h3>Categorias</h3><div class="chips">${(cu.data || []).map((c) => `<span class="tag gold">${esc(c.name)} <a href="#admin" data-cat="${c.id}" style="color:var(--bad)">×</a></span>`).join('')}</div><div class="row" style="margin-top:.6rem"><input id="cat" placeholder="Nova categoria" style="max-width:240px"><button class="btn sm ghost" id="catb">Adicionar</button></div></div>
      <div class="card" style="margin-top:1rem"><h3>Fila de e-mails para parceiros</h3><p class="small muted">Cada cupom gerado cria um aviso aqui. O envio real por e-mail só acontece depois que um provedor de e-mail for configurado. Até lá, os avisos ficam pendentes.</p>${(ob.data || []).length ? `<div class="scroll"><table><tr><th>Quando</th><th>Para</th><th>Assunto</th><th>Situação</th></tr>${ob.data.map((m) => `<tr>${cell(new Date(m.created_at).toLocaleString('pt-BR'))}${cell(m.to_email)}${cell(m.subject)}${cell(m.status)}</tr>`).join('')}</table></div>` : '<p class="muted small">Nenhum aviso gerado ainda.</p>'}</div>
      <div class="card" style="margin-top:1rem"><h3>Uso recente da IA e registros técnicos</h3><div class="scroll"><table><tr><th>Quando</th><th>Recurso</th><th>Provedor</th><th>Resultado</th></tr>${(ug.data || []).map((u) => `<tr>${cell(new Date(u.created_at).toLocaleString('pt-BR'))}${cell(u.feature)}${cell(u.provider)}${cell(u.ok ? 'ok' : 'erro: ' + (u.error || ''))}</tr>`).join('')}</table></div></div>`;
    const done = async (q, msg) => { const { error } = await q; if (error) return toast(errMsg(error)); toast(msg); render(); };
    v.querySelectorAll('[data-u]').forEach((x) => x.onchange = () => done(sb.from('profiles').update({ plan_id: x.value }).eq('id', x.dataset.u), 'Plano do usuário atualizado.'));
    v.querySelectorAll('[data-pl]').forEach((x) => x.onclick = () => { const id = x.dataset.pl, mp = $('#mp_' + id).value; done(sb.from('subscription_plans').update({ monthly_ai_limit: Number($('#lim_' + id).value), max_people: mp === '' ? null : Number(mp) }).eq('id', id), 'Plano atualizado.'); });
    $('#paf').onsubmit = (e) => { e.preventDefault(); const n = $('#pa_n').value.trim(); if (!n) return ($('#pam').innerHTML = '<div class="msg err">Informe o nome do parceiro.</div>'); done(sb.from('partners').insert({ name: n, category: $('#pa_c').value, website: $('#pa_s').value.trim() || null, contact_email: $('#pa_e').value.trim() || null, description: $('#pa_d').value.trim() || null }), 'Parceiro cadastrado.'); };
    v.querySelectorAll('[data-pd]').forEach((x) => x.onclick = () => confirmBox('Excluir parceiro e suas ofertas?', () => done(sb.from('partners').delete().eq('id', x.dataset.pd), 'Parceiro excluído.')));
    v.querySelectorAll('[data-po]').forEach((x) => x.onclick = () => adminForm('Nova oferta', [['t', 'Título'], ['d', 'Descrição'], ['k', 'Tipo de ocasião (ex.: aniversário)']], (f) => done(sb.from('offers').insert({ partner_id: x.dataset.po, title: f.t, description: f.d || null, occasion_kind: f.k || null, sponsored: true }), 'Oferta criada.')));
    v.querySelectorAll('[data-oc]').forEach((x) => x.onclick = () => adminForm('Novo cupom', [['c', 'Código'], ['l', 'Descrição do desconto'], ['e', 'Validade (AAAA-MM-DD)']], (f) => done(sb.from('coupons').insert({ offer_id: x.dataset.oc, code: f.c, discount_label: f.l || null, expires_at: f.e || null }), 'Cupom criado.')));
    v.querySelectorAll('[data-ot]').forEach((x) => x.onclick = () => done(sb.from('offers').update({ active: x.dataset.a !== 'true' }).eq('id', x.dataset.ot), 'Oferta atualizada.'));
    v.querySelectorAll('[data-od]').forEach((x) => x.onclick = () => done(sb.from('offers').delete().eq('id', x.dataset.od), 'Oferta excluída.'));
    v.querySelectorAll('[data-cd]').forEach((x) => x.onclick = () => done(sb.from('coupons').delete().eq('id', x.dataset.cd), 'Cupom excluído.'));
    v.querySelectorAll('[data-kd]').forEach((x) => x.onclick = () => done(sb.from('campaigns').delete().eq('id', x.dataset.kd), 'Campanha excluída.'));
    $('#nc').onclick = () => adminForm('Nova campanha', [['n', 'Nome'], ['s', 'Início (AAAA-MM-DD)'], ['e', 'Fim (AAAA-MM-DD)'], ['o', 'Observações']], (f) => done(sb.from('campaigns').insert({ name: f.n, starts_at: f.s || null, ends_at: f.e || null, notes: f.o || null }), 'Campanha criada.'));
    $('#catb').onclick = () => { const n = $('#cat').value.trim(); if (n) done(sb.from('categories').insert({ name: n }), 'Categoria adicionada.'); };
    v.querySelectorAll('[data-cat]').forEach((x) => x.onclick = (e) => { e.preventDefault(); done(sb.from('categories').delete().eq('id', x.dataset.cat), 'Categoria removida.'); });
  };
  function adminForm(title, fields, onOk, initial) {
    const m = modal(`<h2>${title}</h2><form novalidate>${fields.map(([k, l], i) => `<label for="af_${k}">${l}</label><input id="af_${k}" value="${esc(initial ? initial[i] : '')}">`).join('')}<div class="row" style="margin-top:1rem"><button class="btn">Salvar</button><button type="button" class="btn ghost" data-close>Cancelar</button></div></form>`);
    $('form', m).onsubmit = (e) => { e.preventDefault(); const f = {}; fields.forEach(([k]) => (f[k] = $('#af_' + k, m).value.trim())); if (!f[fields[0][0]]) return toast('Preencha o primeiro campo.'); m.remove(); onOk(f); };
  }

  // ---------- inicialização ----------
  async function boot() {
    const { data } = await sb.auth.getSession();
    S.user = data.session ? data.session.user : null;
    if (S.recovery) return authView('recovery');
    if (!S.user) return authView('login');
    try { await loadAll(); } catch (e) { app.innerHTML = `<div class="auth"><div class="card"><h2>Não foi possível carregar</h2><p class="muted">${esc(errMsg(e))}</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div></div>`; return; }
    render();
  }
  sb.auth.onAuthStateChange((ev) => {
    if (ev === 'PASSWORD_RECOVERY') { S.recovery = true; boot(); }
    else if (ev === 'SIGNED_OUT') { S.user = null; S.profile = null; authView('login'); }
    else if (ev === 'SIGNED_IN' && !S.user && !S.recovery) boot();
  });
  window.addEventListener('hashchange', () => { if (S.user && S.profile) render(); });
  boot();
})();
