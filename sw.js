/* Only public files within this app's scope belong in the offline cache.
   V = the site's code (bump it when the shell changes). Photos and the font live in their own
   cache (IMGC) that survives a new version, so returning visitors don't download every photo again. */
const V="etc-v48",IMGC="etc-img-1",SHELL=["./","index.html","img/logo.jpg","img/icon64.png","img/app192.png"];
self.addEventListener("install",e=>{
 e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}));
 self.skipWaiting()
});
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 const names=await caches.keys();
 await Promise.all(names.filter(k=>/^etc-v\d+$/.test(k)&&k!==V).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
const okRes=res=>res&&res.ok&&!res.redirected&&!/private|no-store/i.test(res.headers.get("cache-control")||"");
self.addEventListener("fetch",e=>{
 const r=e.request,u=new URL(r.url),scope=new URL(self.registration.scope);
 if(r.method!=="GET"||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||
    r.headers.has("authorization")||r.headers.has("range")||r.cache==="no-store")return;
 const path=u.pathname.slice(scope.pathname.length);
 const shell=path===""||path==="index.html";
 const asset=/^(?:(?:js|data|img|fonts)\/[\w./-]+\.(?:js|json|png|jpe?g|svg|webp|gif|woff2)|discovery\.css)$/i.test(path);
 if(!shell&&!asset)return;
 if(u.search&&(!asset||!/^\?v=[\w.-]{1,48}$/.test(u.search)))return;
 if(/^js\/(?:admin|edit)\.js$/i.test(path))return;
 const media=/^(?:img|fonts)\//i.test(path)&&!u.search;
 /* photos, font and versioned files (?v=…): show the saved copy at once. ?v= is the hash of the file, so a saved copy is never old
    and nothing is downloaded again; a photo is checked again in the background after a day. */
 if(media||u.search){
  e.respondWith((async()=>{
   const c=await caches.open(media?IMGC:V).catch(()=>null);
   const hit=c&&await c.match(r).catch(()=>null);
   const net=async()=>{const res=await fetch(r);
    if(c&&okRes(res)){const copy=res.clone();e.waitUntil((async()=>{
     if(u.search)for(const k of await c.keys(r,{ignoreSearch:true}))if(k.url!==r.url)await c.delete(k);/* the version before this one */
     await c.put(r,copy)})().catch(()=>{}))}
    return res};
   if(!hit)return net();
   if(media&&!(Date.now()-Date.parse(hit.headers.get("date"))<864e5))e.waitUntil(net().catch(()=>{}));
   return hit
  })());
  return
 }
 /* the page itself and unversioned files: network first, saved copy when offline.
    Slow line: if the page has not started to arrive after 1.5 s, the saved copy is shown and the new one is kept for the next visit. */
 e.respondWith((async()=>{
  const c=await caches.open(V).catch(()=>null);
  if(shell&&c){
   const hit=await c.match(r)||await c.match("index.html");
   if(hit){
    const net=fetch(r).then(res=>{if(okRes(res)){const copy=res.clone();e.waitUntil(c.put(r,copy).catch(()=>{}))}return res});
    e.waitUntil(net.catch(()=>{}));
    const fast=await Promise.race([net.catch(()=>hit),new Promise(ok=>setTimeout(ok,1500))]);
    return fast||hit
   }
  }
  let res;
  try{res=await fetch(r)}catch(err){
   const hit=c&&await c.match(r);
   if(hit)return hit;
   if(shell&&c)return (await c.match("index.html"))||Response.error();
   throw err
  }
  if(c&&okRes(res))await c.put(r,res.clone()).catch(()=>{});
  return res
 })())
});
