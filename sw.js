/* Only public files within this app's scope belong in the offline cache. */
const V="etc-v19",SHELL=["./","index.html","img/logo.jpg","img/icon64.png","img/app192.png"];
self.addEventListener("install",e=>{
 e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}));
 self.skipWaiting()
});
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 const names=await caches.keys();
 await Promise.all(names.filter(k=>/^etc-v\d+$/.test(k)&&Number(k.slice(5))<16).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener("fetch",e=>{
 const r=e.request,u=new URL(r.url),scope=new URL(self.registration.scope);
 if(r.method!=="GET"||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||
    r.headers.has("authorization")||r.headers.has("range")||r.cache==="no-store")return;
 const path=u.pathname.slice(scope.pathname.length);
 const shell=path===""||path==="index.html";
 const asset=/^(?:js|data|img|fonts)\/[\w./-]+\.(?:js|json|png|jpe?g|svg|webp|gif|woff2)$/i.test(path);
 if(!shell&&!asset)return;
 if(u.search&&(!asset||!/^\?v=[\w.-]{1,48}$/.test(u.search)))return;
 if(/^js\/(?:admin|edit)\.js$/i.test(path))return;
 e.respondWith((async()=>{
  const c=await caches.open(V).catch(()=>null);
  if(c&&path.startsWith("img/")){
   const hit=await c.match(r).catch(()=>null);
   if(hit)return hit
  }
  let res;
  try{res=await fetch(r)}catch(err){
   const hit=c&&await c.match(r);
   if(hit)return hit;
   if(shell&&c)return (await c.match("index.html"))||Response.error();
   throw err
  }
  if(c&&res.ok&&!res.redirected&&!/private|no-store/i.test(res.headers.get("cache-control")||"")){
   await c.put(r,res.clone()).catch(()=>{})
  }
  return res
 })())
});
