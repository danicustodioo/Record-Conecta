/* Record Conecta — Service Worker (PWA)
   Cacheia a "casca" do app para abrir rápido/offline.
   Os dados (Supabase, Google, fontes) sempre vão pela rede. */
const CACHE = 'record-conecta-v79';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  './logo-symbol.png',
  './logo-symbol-light.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const velhos = (await caches.keys()).filter((k) => k !== CACHE);
    await Promise.all(velhos.map((k) => caches.delete(k)));
    await self.clients.claim();
    if (!velhos.length) return; // primeira instalação: a tela já é a atual
    const abas = await self.clients.matchAll({ type: 'window' });
    await Promise.all(abas.map(avisarVersao));
  })());
});

// Tela que sabe responder decide sozinha a hora de atualizar. A que não
// responde é de antes da v63 e ficaria no código antigo até ser fechada.
function avisarVersao(aba) {
  return new Promise((fim) => {
    const canal = new MessageChannel();
    // Não espera o navigate: a página nova só carrega depois que a ativação
    // termina, e esperar por ela aqui travaria as duas.
    const prazo = setTimeout(() => { aba.navigate(aba.url).catch(() => {}); fim(); }, 3000);
    canal.port1.onmessage = () => { clearTimeout(prazo); fim(); };
    aba.postMessage({ tipo: 'versao', versao: CACHE }, [canal.port2]);
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Só tratamos arquivos do próprio app. Supabase/Google/CDN vão direto pela rede.
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Sempre busca o HTML mais recente (sem cache); se cair, abre a versão salva.
    e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});

// ---- Notificações push ----
self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (_) { data = { body: e.data ? e.data.text() : '' }; }
  const title = data.title || 'Record Conecta';
  const conversa = data.tipo === 'atendimento' ? data.conversa : null;
  const options = {
    body: data.body || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: data.tag || 'evento',
    renotify: true,
    vibrate: [80, 40, 80],
    data: { url: data.url || './', conversa },
  };
  if (!conversa) { e.waitUntil(self.registration.showNotification(title, options)); return; }
  e.waitUntil((async () => {
    if (self.navigator.setAppBadge && data.total) await self.navigator.setAppBadge(data.total).catch(() => {});
    // Com o app na frente da pessoa, ele mesmo mostra o cartão e toca. O Safari
    // corta os avisos de quem recebe um e não mostra, então lá mostra sempre.
    const ua = self.navigator.userAgent;
    const safari = /safari/i.test(ua) && !/chrome|android/i.test(ua);
    const abas = await self.clients.matchAll({ type: 'window' });
    if (!safari && abas.some((c) => c.focused)) return;
    await self.registration.showNotification(title, options);
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  // Aviso de tarefa (nova, vencendo ou atrasada) leva para a tela de tarefas.
  const tarefa = /^tarefa-/.test(e.notification.tag || '');
  const target = tarefa ? './?tela=tarefas' : (e.notification.data && e.notification.data.url) || './';
  const conversa = e.notification.data && e.notification.data.conversa;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (!('focus' in c)) continue;
        if (conversa) c.postMessage({ tipo: 'abrir-conversa', conversa });
        if (tarefa) c.postMessage({ tipo: 'abrir-tarefas' });
        return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});
