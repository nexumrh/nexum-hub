/* DATACON · VIVI, assistente do site (20/12/2026, versão sem botão de consultor)
   Menu de opções com respostas prontas, sem IA e sem chaves. Não tem mais o botão "Falar com um consultor".
   Passa para uma pessoa (WhatsApp) só quando a VIVI não entende o que foi escrito
   ou quando a pessoa escreve "atendente", "consultor" ou "falar com uma pessoa" 3 vezes.
   O WhatsApp vem de plataforma/publico (campo dcWhatsapp; sem ele, o whatsapp geral da NEXUM), o mesmo documento que o contrato.html lê.
   Para voltar à versão anterior: no fim do index.html, troque <script src="vivi-20dez.js"> por <script src="vivi.js">. */
(function () {
  'use strict';
  if (window.__vivi) return; window.__vivi = 1;

  var PAY = 'https://pay.nexumdp.com.br/';
  var ENTRAR = 'https://nexumrh.github.io/administrador/';
  var CADASTRO_PADRAO = 'https://nexumrh.github.io/administrador/cadastro';
  var WA = '';
  var pedidosConsultor = 0, aberto = false, ultimoAssunto = '';

  var S = function (d, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 20) + '" height="' + (w || 20) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = {
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
    fechar: '<path d="M18 6 6 18M6 6l12 12"/>',
    teste: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/>',
    planos: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 14h3M8 17h6"/>',
    agenda: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="m9 15 2 2 4-4"/>',
    contrato: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h4"/>',
    suporte: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m4.9 4.9 4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3"/>',
    pagar: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    voltar: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    enviar: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    wa: '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 1c-1-.4-1.9-1.3-2.3-2.3l1-1-1-2z"/>',
    vivi: '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M19 15l.8 1.9 1.9.8-1.9.8L19 20.4l-.8-1.9-1.9-.8 1.9-.8z"/>'
  };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };

  function linkCadastro() {
    var a = document.getElementById('ctaCad');
    return a && /^https:/.test(a.href) ? a.href : CADASTRO_PADRAO;
  }
  function linkWa(texto) { return WA ? 'https://wa.me/' + WA + '?text=' + encodeURIComponent(texto) : ''; }

  /* ---------- estilo ---------- */
  var css = '#vv-btn{position:fixed;right:20px;bottom:20px;z-index:60;display:flex;align-items:center;gap:10px;border:0;cursor:pointer;background:#0B1F4D;color:#fff;border-radius:999px;padding:8px 18px 8px 8px;font:700 14.5px Inter,system-ui,sans-serif;box-shadow:0 12px 30px rgba(11,31,77,.35);transition:transform .15s}'
    + '#vv-btn:hover{transform:translateY(-2px)}#vv-btn .av{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#3B82F6,#6D28D9);display:grid;place-items:center}#vv-btn .ponto{position:absolute;top:6px;left:38px;width:11px;height:11px;border-radius:50%;background:#22C55E;border:2px solid #0B1F4D}'
    + '#vv-box{position:fixed;right:20px;bottom:20px;z-index:61;width:392px;max-width:calc(100vw - 24px);height:min(640px,calc(100vh - 40px));background:#fff;border:1px solid #E3E8F2;border-radius:22px;box-shadow:0 30px 80px rgba(11,31,77,.28);display:none;flex-direction:column;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:#0F172A}'
    + '#vv-box.on{display:flex}'
    + '.vv-hd{display:flex;align-items:center;gap:12px;padding:16px 16px 16px 18px;background:linear-gradient(135deg,#0B1F4D,#1D4ED8);color:#fff}.vv-hd .av{width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.14);display:grid;place-items:center;flex:none}'
    + '.vv-hd b{display:block;font-size:16px}.vv-hd small{display:flex;align-items:center;gap:6px;color:#C7D6FF;font-size:12.5px}.vv-hd small i{width:8px;height:8px;border-radius:50%;background:#22C55E;display:inline-block}'
    + '.vv-hd .x{margin-left:auto;width:36px;height:36px;border:0;border-radius:11px;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;display:grid;place-items:center}.vv-hd .x:hover{background:rgba(255,255,255,.24)}'
    + '.vv-body{position:relative;flex:1;overflow-y:auto;padding:16px;background:#F5F7FC;display:flex;flex-direction:column;gap:10px}'
    + '.vv-msg{max-width:88%;padding:11px 14px;border-radius:16px;font-size:14px;line-height:1.5;background:#fff;border:1px solid #E3E8F2;align-self:flex-start;border-bottom-left-radius:5px}'
    + '.vv-msg.eu{background:#1D4ED8;border-color:#1D4ED8;color:#fff;align-self:flex-end;border-bottom-left-radius:16px;border-bottom-right-radius:5px}.vv-msg p{margin:0 0 6px}.vv-msg p:last-child{margin:0}.vv-msg ul{margin:6px 0;padding-left:18px}.vv-msg li{margin:3px 0}'
    + '.vv-menu{display:grid;gap:8px;align-self:stretch}.vv-menu button,.vv-acoes a,.vv-acoes button{display:flex;align-items:center;gap:11px;width:100%;text-align:left;border:1px solid #DCE3F1;background:#fff;color:#0F172A;border-radius:14px;padding:11px 13px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;text-decoration:none;transition:border-color .12s,background .12s}'
    + '.vv-body:focus{outline:none}.vv-menu button:focus{outline:none}.vv-menu button:focus-visible,.vv-acoes a:focus-visible,.vv-acoes button:focus-visible{outline:2px solid #1D4ED8;outline-offset:2px}'
    + '.vv-menu button:hover,.vv-acoes a:hover,.vv-acoes button:hover{border-color:#1D4ED8;background:#F3F6FF}.vv-menu .ic{width:34px;height:34px;border-radius:10px;background:#EAF0FF;color:#1D4ED8;display:grid;place-items:center;flex:none}'
    + '.vv-menu button span.t{flex:1}.vv-menu button small{display:block;font-weight:500;color:#5B6478;font-size:12.5px}.vv-menu .cons .ic{background:#F1F3F8;color:#5B6478}'
    + '.vv-acoes{display:flex;flex-direction:column;gap:8px;align-self:stretch}.vv-acoes .pri{background:#1D4ED8;border-color:#1D4ED8;color:#fff;justify-content:center}.vv-acoes .pri:hover{background:#1A43C2;color:#fff}.vv-acoes .wa{background:#16A34A;border-color:#16A34A;color:#fff;justify-content:center}.vv-acoes .wa:hover{background:#12873D;color:#fff}'
    + '.vv-acoes .leve{justify-content:center;color:#1D4ED8;font-weight:700}'
    + '.vv-foot{display:flex;gap:8px;padding:12px 14px;border-top:1px solid #E3E8F2;background:#fff}.vv-foot input{flex:1;min-width:0;border:1.5px solid #E3E8F2;border-radius:12px;padding:11px 13px;font:400 14.5px Inter,system-ui,sans-serif;background:#F5F7FC;outline:none}.vv-foot input:focus{border-color:#1D4ED8;background:#fff}'
    + '.vv-foot button{width:46px;border:0;border-radius:12px;background:#1D4ED8;color:#fff;cursor:pointer;display:grid;place-items:center}'
    + '.vv-nota{font-size:11.5px;color:#7A8499;text-align:center;padding:0 14px 10px;background:#fff}'
    + '@media(max-width:560px){#vv-box{inset:0;width:auto;max-width:none;height:auto;border-radius:0;border:0}.vv-hd{padding-top:calc(env(safe-area-inset-top,0px) + 16px)}.vv-nota{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 10px)}#vv-btn{right:14px;bottom:14px;padding:8px}#vv-btn .tx{display:none}}'
    + '@media(prefers-reduced-motion:reduce){#vv-btn{transition:none}}';
  var st = document.createElement('style'); st.id = 'vv-css'; st.textContent = css; document.head.appendChild(st);

  /* ---------- estrutura ---------- */
  document.body.insertAdjacentHTML('beforeend',
    '<button id="vv-btn" type="button" aria-haspopup="dialog" aria-controls="vv-box" aria-label="Abrir a VIVI, assistente virtual do DATACON"><span class="av">' + S(I.vivi, 22) + '</span><span class="ponto"></span><span class="tx">Dúvidas? Fale com a VIVI</span></button>'
    + '<div id="vv-box" role="dialog" aria-modal="false" aria-labelledby="vv-titulo">'
    + '<div class="vv-hd"><span class="av">' + S(I.vivi, 24) + '</span><div><b id="vv-titulo">VIVI</b><small><i></i>Assistente virtual do DATACON</small></div><button class="x" type="button" id="vv-x" aria-label="Fechar a conversa">' + S(I.fechar) + '</button></div>'
    + '<div class="vv-body" id="vv-body" tabindex="-1" aria-live="polite"></div>'
    + '<form class="vv-foot" id="vv-form"><label for="vv-in" style="position:absolute;left:-9999px">Escreva a sua dúvida</label><input id="vv-in" autocomplete="off" maxlength="200" placeholder="Escreva a sua dúvida"><button type="submit" aria-label="Enviar">' + S(I.enviar) + '</button></form>'
    + '<div class="vv-nota">Respostas automáticas da VIVI. Se eu não entender, passo você para uma pessoa da equipe.</div></div>');
  var box = document.getElementById('vv-box'), btn = document.getElementById('vv-btn'), body = document.getElementById('vv-body');

  function rolar() { body.scrollTop = body.scrollHeight; }
  function msg(html, eu) { var d = document.createElement('div'); d.className = 'vv-msg' + (eu ? ' eu' : ''); if (eu) d.textContent = html; else d.innerHTML = html; body.appendChild(d); rolar(); return d; }
  function acoes(lista) {
    var d = document.createElement('div'); d.className = 'vv-acoes';
    lista.forEach(function (a) {
      if (!a) return;
      var el;
      if (a.href) { el = document.createElement('a'); el.href = a.href; if (/^https?:/.test(a.href)) { el.target = '_blank'; el.rel = 'noopener'; } }
      else { el = document.createElement('button'); el.type = 'button'; el.onclick = a.fn; }
      el.className = a.cls || ''; el.innerHTML = (a.ic ? S(I[a.ic], 18) : '') + '<span>' + esc(a.t) + '</span>';
      d.appendChild(el);
    });
    body.appendChild(d); rolar();
  }
  var voltar = { t: 'Voltar ao menu', ic: 'voltar', cls: 'leve', fn: function () { menu('Escolha outra opção:'); } };

  var OPCOES = [
    ['teste', 'teste', 'Testar grátis por 7 dias', 'Cadastre a empresa e teste sem custo'],
    ['planos', 'planos', 'Planos e preços', 'Valores e o que cada plano tem'],
    ['demo', 'agenda', 'Agendar uma demonstração', 'Veja o sistema funcionando'],
    ['fidelidade', 'contrato', 'Fidelidade e cancelamento', 'Contrato de 12 meses e multa'],
    ['suporte', 'suporte', 'Já sou cliente: suporte', 'Ajuda com o sistema'],
    ['pagar', 'pagar', 'Pagar ou ver fatura (NEXUM PAY)', 'Boleto, PIX e faturas']
  ];
  function menu(texto) {
    if (texto) msg(texto);
    var d = document.createElement('div'); d.className = 'vv-menu';
    OPCOES.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; if (o[0] === 'consultor') b.className = 'cons';
      b.innerHTML = '<span class="ic">' + S(I[o[1]], 18) + '</span><span class="t">' + esc(o[2]) + (o[3] ? '<small>' + esc(o[3]) + '</small>' : '') + '</span>' + S(I.seta, 16);
      b.onclick = function () { escolher(o[0], o[2]); };
      d.appendChild(b);
    });
    body.appendChild(d); rolar();
  }

  function planosTexto() {
    var cards = [].slice.call(document.querySelectorAll('#precos .plano'));
    if (!cards.length) return '';
    var anual = !document.getElementById('per') || !document.getElementById('per').hidden;
    var itens = cards.map(function (c) {
      var nome = (c.querySelector('h3') || {}).textContent || '';
      var val = ((c.querySelector('.val') || {}).textContent || '').replace('R$', 'R$ ').replace('/mês', ' por mês');
      var lim = [].slice.call(c.querySelectorAll('li')).slice(-2).map(function (l) { return l.textContent; }).filter(function (t) { return /loja|usu[aá]rio/i.test(t); }).map(function (t) { return t.toLowerCase(); });
      return '<li><b>' + esc(nome) + ':</b> ' + esc(val) + (lim.length ? ', ' + esc(lim.join(' e ')) : '') + '.</li>';
    }).join('');
    return '<ul>' + itens + '</ul>' + (anual ? '<p>No plano anual o valor tem desconto. Os valores da tabela de planos do site são os que valem.</p>' : '');
  }

  function escolher(k, rotulo) {
    var eu = msg(rotulo, true); ultimoAssunto = rotulo;
    setTimeout(function () { responder(k); topo(eu); }, 280);
  }
  function topo(el) { if (el) body.scrollTop = Math.max(0, el.offsetTop - 10); }
  function responder(k) {
    if (k === 'teste') {
      msg('<p>Você cadastra a empresa e o ramo do seu negócio. A nossa equipe confere o cadastro e libera o acesso por e-mail.</p><p>Os <b>primeiros 7 dias são de teste</b>, sem custo. Se desistir nesse período, não paga nada. Depois do teste, começa o contrato de 12 meses.</p>');
      acoes([{ t: 'Cadastrar a minha empresa', ic: 'seta', cls: 'pri', href: linkCadastro() }, { t: 'Ver planos e preços', ic: 'planos', fn: function () { escolher('planos', 'Planos e preços'); } }, voltar]);
    } else if (k === 'planos') {
      var p = planosTexto();
      msg('<p>Estes são os planos do DATACON:</p>' + (p || '<p>Os valores estão na tabela de planos do site.</p>') + '<p>Todos têm 7 dias grátis para testar, sem taxa de instalação, e contrato de 12 meses.</p>');
      acoes([{ t: 'Ver a tabela de planos', ic: 'planos', cls: 'pri', fn: function () { if (window.innerWidth <= 560) fechar(); var s = document.getElementById('planos'); if (s) s.scrollIntoView({ behavior: 'smooth' }); } }, { t: 'Testar grátis por 7 dias', ic: 'teste', href: linkCadastro() }, voltar]);
    } else if (k === 'demo') {
      msg('<p>O jeito mais rápido de ver o DATACON funcionando é <b>testar grátis por 7 dias</b> com os produtos e a equipe da sua loja.</p><p>' + (WA ? 'Se preferir que alguém da nossa equipe mostre o sistema, peça a demonstração pelo WhatsApp e combine o melhor horário.' : 'Depois do cadastro, a nossa equipe entra em contato para ajudar na implantação.') + '</p>');
      acoes([WA ? { t: 'Pedir demonstração no WhatsApp', ic: 'wa', cls: 'wa', href: linkWa('Olá! Quero agendar uma demonstração do DATACON.') } : null, { t: 'Testar grátis por 7 dias', ic: 'teste', cls: WA ? '' : 'pri', href: linkCadastro() }, voltar]);
    } else if (k === 'fidelidade') {
      msg('<ul><li><b>7 dias grátis:</b> no teste, você desiste sem custo.</li><li><b>Fidelidade de 12 meses</b>, no plano mensal e no anual, contados do primeiro pagamento.</li><li><b>Cancelar antes dos 12 meses</b> gera multa igual à soma das mensalidades que faltam. Exemplo: mensalidade de R$ 150,00 com 5 mensalidades por vencer dá multa de R$ 750,00.</li><li><b>Arrependimento:</b> na contratação pela internet, você pode desistir em até 7 dias do primeiro pagamento e recebe o valor de volta.</li><li><b>Depois dos 12 meses</b>, você cancela quando quiser, sem multa.</li></ul><p>Para cancelar, use o NEXUM PAY (Perfil, Cancelar contrato), o botão Cancelar contrato do sistema ou o suporte. Antes de confirmar, o NEXUM PAY mostra o valor da multa, se houver.</p>');
      acoes([{ t: 'Ler o contrato (cláusula 21)', ic: 'contrato', href: 'contrato.html#c21' }, voltar]);
    } else if (k === 'suporte') {
      msg('<p>O suporte do DATACON fica <b>dentro do sistema</b>: entre e abra o chat de suporte. Lá a nossa equipe vê o cadastro da sua empresa e resolve mais rápido.</p><p>Também dá para usar o chat de suporte pelo app DATACON Gestor no celular.</p>');
      acoes([{ t: 'Entrar no sistema', ic: 'seta', cls: 'pri', href: ENTRAR }, { t: 'Não consigo entrar', ic: 'suporte', fn: function () { escolher('semacesso', 'Não consigo entrar'); } }, voltar]);
    } else if (k === 'semacesso') {
      msg('<p>Confira se está usando o mesmo e-mail que recebeu o acesso. Se a senha não funcionar, peça ao administrador da sua empresa para conferir o seu usuário.</p><p>' + (WA ? 'Se ainda assim não entrar, fale com a gente pelo WhatsApp e informe o CNPJ da empresa.' : 'Se ainda assim não entrar, responda o e-mail de acesso que você recebeu do DATACON.') + '</p>');
      acoes([WA ? { t: 'Pedir ajuda no WhatsApp', ic: 'wa', cls: 'wa', href: linkWa('Olá! Sou cliente do DATACON e não consigo entrar no sistema. CNPJ da empresa: ') } : null, voltar]);
    } else if (k === 'pagar') {
      msg('<p>As mensalidades do DATACON são pagas no <b>NEXUM PAY</b>. Lá você vê as faturas, paga por boleto ou PIX e acompanha o extrato.</p><p>Entre com o CNPJ da empresa. A cobrança também chega no e-mail cadastrado.</p>');
      acoes([{ t: 'Abrir o NEXUM PAY', ic: 'pagar', cls: 'pri', href: PAY }, voltar]);
    } else if (k === 'consultor') {
      pedidosConsultor++;
      if (pedidosConsultor < 3) {
        msg(pedidosConsultor === 1
          ? '<p>Eu resolvo agora, sem espera: teste grátis, planos, fidelidade, suporte e pagamento. Me conte o que você precisa ou escolha uma opção abaixo.</p>'
          : '<p>Ainda quero tentar te ajudar. Escreva a sua dúvida com um pouco mais de detalhe. Se mesmo assim preferir falar com uma pessoa, escreva <b>atendente</b> mais uma vez.</p>');
        menu();
      } else passarPessoa('<p>Certo, vou te passar para uma pessoa da equipe DATACON.</p>');
    } else if (k === 'naoentendi') {
      passarPessoa('<p>Não entendi bem a sua dúvida, então vou te passar para uma pessoa da equipe DATACON.</p>');
    }
  }
  function passarPessoa(texto) {
    if (WA) {
      msg(texto + '<p>Toque no botão abaixo para falar no WhatsApp. A mensagem já vai pronta.</p>');
      acoes([{ t: 'Falar com uma pessoa no WhatsApp', ic: 'wa', cls: 'wa', href: linkWa('Olá! Vim pelo site do DATACON e quero falar com uma pessoa.' + (ultimoAssunto ? ' Assunto: ' + ultimoAssunto + '.' : '')) }, voltar]);
    } else {
      msg(texto + '<p>Cadastre a empresa e a nossa equipe entra em contato pelo telefone e pelo e-mail que você informar.</p>');
      acoes([{ t: 'Cadastrar a minha empresa', ic: 'seta', cls: 'pri', href: linkCadastro() }, voltar]);
    }
  }

  /* palavras-chave do campo de texto (sem IA) */
  var CHAVES = [
    ['fidelidade', /fidel|multa|cancel|rescis|arrepend|desist|contrato|quando quiser/],
    ['pagar', /boleto|fatura|pagar|pagamento|pix|segunda via|2a via|mensalidade|nexum ?pay|cobranc/],
    ['teste', /gratis|teste|testar|cadastr|comecar|contratar|assinar/],
    ['planos', /plano|preco|valor|quanto custa|custa|mensal|anual|desconto/],
    ['demo', /demonstr|apresenta|mostrar|reuniao|video/],
    ['semacesso', /senha|nao consigo entrar|login|acesso|entrar/],
    ['suporte', /suporte|ajuda|erro|problema|nao funciona|bug|cliente/],
    ['consultor', /consultor|atendente|humano|pessoa|vendedor|whats|falar com/]
  ];
  document.getElementById('vv-form').onsubmit = function (e) {
    e.preventDefault(); var i = document.getElementById('vv-in'), t = i.value.trim(); if (!t) return; i.value = '';
    var eu = msg(t, true), n = norm(t), k = '';
    for (var j = 0; j < CHAVES.length; j++) if (CHAVES[j][1].test(n)) { k = CHAVES[j][0]; break; }
    setTimeout(function () { if (k) { ultimoAssunto = t.slice(0, 80); responder(k); } else { ultimoAssunto = t.slice(0, 80); responder('naoentendi'); } topo(eu); }, 280);
  };

  function abrir() { aberto = true; box.classList.add('on'); btn.style.display = 'none'; if (!body.children.length) { msg('<p>Olá! Eu sou a <b>VIVI</b>, assistente virtual do DATACON.</p><p>Escolha uma opção e eu resolvo na hora:</p>'); menu(); body.scrollTop = 0; } setTimeout(function () { if (!box.contains(document.activeElement)) body.focus(); }, 30); }
  function fechar() { aberto = false; box.classList.remove('on'); btn.style.display = ''; btn.focus(); }
  btn.onclick = abrir; document.getElementById('vv-x').onclick = fechar;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aberto) fechar(); });
  window.viviAbrir = abrir;

  /* WhatsApp do DATACON (Painel do Dono > Dados da plataforma) */
  if (window.fetch) fetch('https://firestore.googleapis.com/v1/projects/nexum-30044/databases/(default)/documents/plataforma/publico?key=AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      var f = (j && j.fields) || {}, v = function (k) { return f[k] && f[k].stringValue ? String(f[k].stringValue) : ''; };
      var n = (v('dcWhatsapp') || v('whatsapp')).replace(/\D/g, '');
      if (n.length >= 10) WA = n.length <= 11 ? '55' + n : n;
    }).catch(function () { });
})();
