const scope=self.registration.scope;
const prefix='snow-shell-'+new URL(scope).pathname;
const current=prefix+'02b85522d8bbf9';
const entry=new URL('./',scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const response=await fetch(entry,{cache:'reload'});
  if(!response.ok||!response.headers.get('Content-Type')?.includes('text/html'))throw Error('missing page');
  await (await caches.open(current)).put(entry,response);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==current)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.mode!=='navigate'||event.request.method!=='GET'||![entry,entry+'index.html'].includes(url.origin+url.pathname))return;
  event.respondWith((async()=>{
    const page=await caches.open(current);
    try{
      const r=await fetch(event.request);
      if(r.ok&&r.headers.get('Content-Type')?.includes('text/html')){
        try{await page.put(entry,r.clone())}catch{}
        return r;
      }
      return (await page.match(entry))||r;
    }catch(e){const r=await page.match(entry);if(r)return r;throw e}
  })());
});
