/* Guarda o curso no aparelho, abre sem esperar a rede e troca de versão sem prender ninguém na antiga */
const V = 'c6514525a5',
  C = 'toke-' + V,
  F = ['manifest.webmanifest', 'favicon.ico', 'apple-touch-icon.png', 'icons/favicon.svg', 'icons/icon-192x192.png', 'icons/icon-512x512.png', 'icons/icon-maskable-512x512.png'];
const novo = u => fetch(new Request(u, { cache: 'reload' }));
/* Resposta limpa: hospedagens que trocam index.html por / devolvem redirecionamento, que o navegador recusa ao abrir a página */
const pagina = async () => {
  const r = await novo('./'),
    t = await r.text();
  /* Se a hospedagem ainda serve a página antiga, a instalação falha e o navegador tenta de novo na próxima visita */
  if (!r.ok || !t.includes(V)) throw new Error('página ainda não é a versão ' + V);
  return new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8' } });
};
self.addEventListener('install', e =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(C);
      await c.put('./', await pagina());
      await Promise.all(
        F.map(async f => {
          const r = await novo(f);
          if (r.ok) await c.put(f, r);
        })
      );
    })()
  )
);
self.addEventListener('message', e => e.data === 'trocar' && self.skipWaiting());
self.addEventListener('activate', e =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (/^(toke|por-dentro-da-ia)-/.test(k) && k !== C) await caches.delete(k);
      await self.clients.claim();
    })()
  )
);
self.addEventListener('fetch', e => {
  const r = e.request,
    u = new URL(r.url),
    raiz = new URL('./', self.location);
  if (r.method !== 'GET' || u.origin !== raiz.origin || !u.pathname.startsWith(raiz.pathname)) return;
  const nome = u.pathname.slice(raiz.pathname.length);
  if (r.mode === 'navigate') {
    if (nome === '' || nome === 'index.html') e.respondWith(caches.match('./', { cacheName: C }).then(x => x || fetch(r)));
    return;
  }
  if (F.includes(nome)) e.respondWith(caches.match(nome, { cacheName: C }).then(x => x || fetch(r)));
});
