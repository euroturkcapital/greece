/* 360° viewer for projects. Loaded only when someone opens it (main.js open360, admin.js editor).
   Three kinds of view, best one first:
   - pano:   real 360° photos (equirectangular, 2:1), one per place, with doors (hotspots) between places. WebGL.
   - tour:   an outside virtual tour (Matterport, Kuula…) in a frame.
   - photos: the project's normal photos standing around the visitor, who can turn and walk up to each one.
             These are flat photos, so the note on screen says it is not a real 360° picture. CSS 3D.
   Texts come in through o.F(fa,en), so all site languages work. */
(function(){
const RAD=Math.PI/180,R=400,PW=480,PHM=380;                       // ring radius and biggest photo size (own units)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const near=(a,b)=>a+Math.round((b-a)/360)*360;                    // the turn equal to a that is closest to b
const CSS=`.v3{position:fixed;inset:0;z-index:100000;background:#050d1c;color:#fff;overflow:hidden;font-family:inherit;animation:v3in .35s ease both;user-select:none;-webkit-user-select:none}
@keyframes v3in{from{opacity:0}}
.v3 button,.v3 a{font:inherit;color:#fff;cursor:pointer}
.v3 :focus-visible{outline:3px solid #f3c24f;outline-offset:2px}
.v3 [hidden]{display:none!important}
.v3v{position:absolute;inset:0;touch-action:none;cursor:grab;overflow:hidden;direction:ltr}.v3v:active{cursor:grabbing}
.v3bg{position:absolute;inset:0;width:100%;height:100%;opacity:.5}
.v3sh{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(5,13,28,.15),rgba(5,13,28,.88))}
.v3gl{position:absolute;inset:0;width:100%;height:100%;transition:opacity .3s}
.v3w{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}
.v3p,.v3i,.v3f{position:absolute;transform-origin:0 0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.v3p{padding:0;border:0;background:#0b1f4b;border-radius:8px;box-shadow:0 0 0 3px rgba(255,255,255,.9),0 0 60px rgba(120,170,255,.28)}
.v3p img{width:100%;height:100%;object-fit:cover;border-radius:8px;display:block;pointer-events:none}
.v3i{box-sizing:border-box;width:300px;height:300px;border-radius:18px;background:linear-gradient(160deg,#12336f,#081a3c);border:1px solid rgba(243,194,79,.6);padding:24px;display:flex;flex-direction:column;justify-content:center;gap:12px;overflow:hidden}
.v3i b{font-size:21px;color:#f3c24f;line-height:1.5}.v3i div{font-size:16px;line-height:1.5}.v3i small{display:block;color:#a9c2ea;font-size:13px}
.v3f{backface-visibility:visible;-webkit-backface-visibility:visible;width:1000px;height:1000px;border-radius:50%;background:radial-gradient(circle,rgba(243,194,79,.3) 0 5%,transparent 5.4% 19.6%,rgba(255,255,255,.2) 20% 20.5%,transparent 21% 34.6%,rgba(255,255,255,.14) 35% 35.5%,transparent 36%),radial-gradient(circle,rgba(90,140,230,.32),transparent 70%)}
.v3h{position:absolute;left:0;top:0;border:0;background:none;padding:6px;display:grid;justify-items:center;gap:6px}
.v3h i{width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.92);color:#0b1f4b;display:grid;place-items:center;box-shadow:0 0 0 8px rgba(255,255,255,.25),0 6px 22px rgba(0,0,0,.4)}
.v3h span{background:rgba(5,13,28,.8);border-radius:99px;padding:3px 12px;font-size:14px;white-space:nowrap}
.v3t{position:absolute;top:0;inset-inline:0;padding:calc(10px + env(safe-area-inset-top)) 12px 26px;display:flex;align-items:flex-start;gap:8px;background:linear-gradient(rgba(5,13,28,.8),transparent);pointer-events:none}
.v3t>*{pointer-events:auto}.v3t .v3ti{flex:1;min-width:0;padding-top:1px;pointer-events:none}.v3ti b{display:block;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.v3ti small{color:#c3d4f0;font-size:13px}
.v3b{min-width:44px;height:44px;border-radius:22px;border:1px solid rgba(255,255,255,.28);background:rgba(5,13,28,.62);display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 11px;font-size:14px!important;font-weight:700;text-decoration:none;white-space:nowrap;flex:none}
.v3b.on{background:#f3c24f;color:#0b1f4b!important;border-color:#f3c24f}.v3b.wa{background:#168a45;border-color:#168a45}
.v3d{position:absolute;bottom:0;inset-inline:0;padding:30px 12px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(5,13,28,.9));display:grid;gap:9px;justify-items:center;pointer-events:none}.v3d>*{pointer-events:auto}
.v3r{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}
.v3s{display:flex;gap:7px;max-width:100%;overflow-x:auto;padding:3px;scrollbar-width:none}.v3s::-webkit-scrollbar{display:none}
.v3s button{flex:none;position:relative;height:52px;min-width:70px;border-radius:10px;border:2px solid rgba(255,255,255,.35);background:#0b1f4b center/cover;padding:0 10px;font-size:13px;font-weight:700;overflow:hidden;text-shadow:0 1px 4px #000}
.v3s button.on{border-color:#f3c24f}
.v3o{margin:0;max-width:640px;text-align:center;color:#c3d4f0;font-size:12.5px;line-height:1.6;pointer-events:none!important}
.v3m{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(5,13,28,.8);border-radius:16px;padding:14px 20px;text-align:center;pointer-events:none;max-width:80vw;line-height:1.7}
.v3m.hint{animation:v3h 4s ease both}@keyframes v3h{0%{opacity:0}12%,75%{opacity:1}100%{opacity:0;visibility:hidden}}
.v3if{position:absolute;inset:0;width:100%;height:100%;border:0;padding-top:calc(64px + env(safe-area-inset-top));box-sizing:border-box}
.v3x{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px;border:2px solid #f3c24f;border-radius:50%;pointer-events:none;box-shadow:0 0 0 2px rgba(0,0,0,.4)}
@media(max-width:600px){.v3b.lbl span{display:none}.v3o{font-size:12px}.v3ti b{font-size:15px}}
@media(prefers-reduced-motion:reduce){.v3,.v3m.hint{animation:none}.v3m.hint{display:none}.v3gl{transition:none}}`;
const SV=d=>`<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={x:SV('<path d="M6 6l12 12M18 6 6 18"/>'),l:SV('<path d="m15 5-7 7 7 7"/>'),r:SV('<path d="m9 5 7 7-7 7"/>'),c:SV('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'),
 g:SV('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 9v6M21 9v6"/>'),d:SV('<path d="M12 19V6M6 12l6-6 6 6"/>')};
const VS="attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}";
const FS="precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 s;uniform vec2 c;void main(){vec3 d=normalize(vec3(v*s,-1.));float p=c.y,y=c.x;d=vec3(d.x,d.y*cos(p)-d.z*sin(p),d.y*sin(p)+d.z*cos(p));d=vec3(d.x*cos(y)-d.z*sin(y),d.y,d.x*sin(y)+d.z*cos(y));gl_FragColor=texture2D(t,vec2(fract(.5+atan(d.x,-d.z)/6.2831853),.5-asin(clamp(d.y,-1.,1.))/3.1415927));}";
let OPEN=null;

/* o: {code,title,sub,imgs[],info[{t,rows[[label,value]]}],panos[{id,n,e,u,y,h:[{t,y,p}]}],tour,F,name(pano),wa,edit,onClose} */
function open(o){
 if(OPEN)OPEN();
 const F=o.F,mo=matchMedia("(prefers-reduced-motion: reduce)").matches,touch=matchMedia("(pointer: coarse)").matches;
 const panos=o.panos||[],imgs=o.imgs||[],kinds=[panos.length&&"pano",o.tour&&"tour",!o.edit&&imgs.length&&"photos"].filter(Boolean);
 if(!kinds.length)return;
 if(!document.getElementById("v3css")){const s=document.createElement("style");s.id="v3css";s.textContent=CSS;document.head.appendChild(s)}
 const KN={pano:F("۳۶۰ واقعی","Real 360°"),tour:F("تور مجازی","Virtual tour"),photos:F("بین عکس‌ها","Among the photos")};
 const el=document.createElement("div");el.className="v3";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",F("نمای ۳۶۰ درجه","360° view")+" "+o.code);
 el.innerHTML=`<div class="v3v"></div><div class="v3t"><button class="v3b" data-a="x" aria-label="${F("بستن","Close")}">${IC.x}</button><div class="v3ti"><b>${esc(o.title)}</b><small>${esc(o.sub||o.code)}</small></div>
 <button class="v3b lbl" data-a="g" aria-pressed="false" aria-label="${F("چرخش با حرکت گوشی","Turn by moving the phone")}" hidden>${IC.g}<span>${F("چرخش با گوشی","Move phone")}</span></button>${o.wa?`<a class="v3b wa" target="_blank" rel="noopener" href="${esc(o.wa)}">${F("واتساپ","WhatsApp")}</a>`:""}</div>
 <div class="v3d"><div class="v3r v3k"${kinds.length<2?" hidden":""}>${kinds.map(k=>`<button class="v3b" data-k="${k}">${KN[k]}</button>`).join("")}</div>
 <div class="v3r v3nv"><button class="v3b" data-a="l" aria-label="${F("محل قبلی","Previous place")}">${IC.l}</button><button class="v3b" data-a="c">${IC.c}<span></span></button><button class="v3b" data-a="r" aria-label="${F("محل بعدی","Next place")}">${IC.r}</button></div>
 <div class="v3r v3e" hidden></div><div class="v3s"></div><p class="v3o"></p></div>`;
 const $=q=>el.querySelector(q),view=$(".v3v"),strip=$(".v3s"),note=$(".v3o"),nav=$(".v3nv"),ebar=$(".v3e"),mid=$('[data-a="c"]'),gyB=$('[data-a="g"]');
 const last=document.activeElement,others=[...document.body.children].filter(x=>!x.inert&&!/^(SCRIPT|STYLE)$/.test(x.tagName));
 document.body.appendChild(el);others.forEach(x=>x.inert=true);
 let W=1,H=1,f=1,kind="",dead=false,raf=0,prev=0,cur=0,idle=!mo;
 const v={yaw:0,pitch:0,x:0,y:0,z:0,fov:75},to={...v};      // what is on screen, and where it is heading
 let S=null;                                                 // the active view: {draw,size,go,tap,drag,…}

 /* ---- drawing: runs only while something moves ---- */
 function wake(){if(!raf&&!dead)raf=requestAnimationFrame(tick)}
 function tick(t){raf=0;if(dead||!S)return;const dt=Math.min(.05,(t-(prev||t))/1000);prev=t;
  if(idle&&!drag&&S.spin)to.yaw+=dt*4;
  let mv=idle&&S.spin;const k=mo?1:1-Math.exp(-dt*(drag||gy?16:4.5));
  for(const p in to){const d=to[p]-v[p];if(Math.abs(d)>.02){v[p]+=d*k;mv=true}else v[p]=to[p]}
  S.draw();if(mv||drag)wake();else prev=0}
 function size(){W=view.clientWidth||1;H=view.clientHeight||1;if(S){S.size();wake()}}
 const stop=()=>{idle=false};
 function msg(t,hint){view.querySelectorAll(".v3m").forEach(x=>x.remove());if(!t)return;const d=document.createElement("div");d.className="v3m"+(hint?" hint":"");d.dir="auto";d.textContent=t;d.setAttribute("role","status");view.appendChild(d)}
 function mark(){strip.querySelectorAll("button").forEach((b,i)=>{b.classList.toggle("on",i===cur);b.setAttribute("aria-current",i===cur);if(i===cur)strip.scrollTo({left:b.offsetLeft-(strip.clientWidth-b.offsetWidth)/2,behavior:mo?"auto":"smooth"})})}

 /* ---- the project's photos around the visitor ---- */
 function photos(){
  const info=(o.info||[]).slice(0,Math.max(0,Math.min(2,4-imgs.length))),N=imgs.length+info.length,st=360/N;let inside=false;
  const items=[];                                            // photos spread out, info boards fill the gaps
  {let a=0,b=0;for(let i=0;i<N;i++)items.push(b*imgs.length<a*info.length||a>=imgs.length?{info:info[b++]}:{img:a++})}
  view.innerHTML=`<canvas class="v3bg" width="24" height="16"></canvas><div class="v3sh"></div><div class="v3w"><div class="v3f"></div>${items.map(x=>x.info?`<div class="v3i" dir="auto"><b>${esc(x.info.t)}</b>${x.info.rows.map(r=>`<div><small>${esc(r[0])}</small>${esc(r[1])}</div>`).join("")}</div>`
   :`<button class="v3p" tabindex="-1" data-i="${x.img}" aria-label="${F("عکس","Photo")} ${x.img+1}"><img src="${esc(imgs[x.img])}" alt="" draggable="false"></button>`).join("")}</div>`;
  const w=view.querySelector(".v3w"),els=[...w.children].slice(1),bg=view.querySelector(".v3bg").getContext("2d");
  const amb=im=>{try{bg.drawImage(im,0,0,24,16)}catch(e){}};
  const at=i=>items.find(x=>x.img===i);
  /* turn to the right = next one; item i stands at angle i*st */
  items.forEach((x,i)=>{x.a=i*st;x.w=x.info?300:PW;x.h=x.info?300:360;x.nw=960;
   const put=()=>{const e=els[i];e.style.width=x.w+"px";e.style.height=x.h+"px";e.style.transform=`rotateY(${-x.a}deg) translateZ(${-R}px) translate(${-x.w/2}px,${-x.h/2}px)`};put();
   if(x.info)return;const im=els[i].querySelector("img"),ok=()=>{if(!im.naturalWidth)return;const r=im.naturalWidth/im.naturalHeight;x.nw=im.naturalWidth;x.w=Math.min(PW,PHM*r);x.h=x.w/r;put();if(x.img===cur||x.img===0&&!cur)amb(im);if(inside&&x.img===cur)walk(cur);wake()};
   im.complete?ok():im.onload=ok;im.onerror=()=>{if(/\.webp$/.test(im.src)){im.src=im.src.replace(/\.webp$/,".jpg")}else els[i].style.visibility="hidden"}});
  let sx=0,sy=0;
  function place(x){const a=x.a*RAD,z=x.d;to.x=Math.sin(a)*(R-z)+Math.cos(a)*sx;to.z=-Math.cos(a)*(R-z)+Math.sin(a)*sx;to.y=sy}
  function range(x){const hw=x.d*W/2/f,hh=x.d*H/2/f;return[Math.max(0,x.w/2-hw),Math.max(0,x.h/2-hh)]}
  function walk(i){stop();cur=i;inside=true;const x=at(i);x.d=Math.min(R,Math.max(.94*Math.min(x.w*f/W,x.h*f/H),f*x.w/(x.nw*1.8)));sx=sy=0;place(x);to.yaw=near(x.a,v.yaw);to.pitch=0;S.spin=false;ui();const im=els[items.indexOf(x)].querySelector("img");if(im.naturalWidth)amb(im);mark();wake()}
  function out(){inside=false;to.x=to.y=to.z=0;S.spin=true;ui();wake()}
  function ui(){mid.lastElementChild.textContent=inside?F("برگشت به وسط","Back to the middle"):F("برو داخل عکس","Walk into the photo")}
  function facing(){let b=0,bd=1e9;imgs.forEach((_,i)=>{const d=Math.abs(near(at(i).a,to.yaw)-to.yaw);if(d<bd){bd=d;b=i}});return b}
  strip.innerHTML=imgs.map((u,i)=>`<button data-s="${i}" style="background-image:url('${esc(u).replace(/'/g,"%27")}')" aria-label="${F("رفتن به عکس","Go to photo")} ${i+1}">${i+1}</button>`).join("");
  note.textContent=F("عکس‌ها و رندرهای خود پروژه دورتادور شما چیده شده‌اند؛ این تصویر ۳۶۰ واقعی نیست.","The project's own photos and renders are placed around you; this is not a real 360° picture.");
  cur=0;Object.assign(v,{yaw:-26,pitch:0,x:0,y:0,z:0});Object.assign(to,v,{yaw:0});
  S={spin:true,size(){f=W<H?W/2/Math.tan(31*RAD):H/2/Math.tan(31*RAD);view.style.perspective=f+"px";if(inside)walk(cur)},
   draw(){w.style.transform=`translateZ(${f}px) rotateX(${v.pitch}deg) rotateY(${v.yaw}deg) translate3d(${-v.x}px,${-v.y}px,${-v.z}px)`;
    w.firstElementChild.style.transform="translateY(215px) rotateX(90deg) translate(-500px,-500px)";
    if(!inside){const c=facing();if(c!==cur){cur=c;mark()}}},
   drag(dx,dy){if(inside){const x=at(cur),r=range(x);sx=clamp(sx-dx*x.d/f,-r[0],r[0]);sy=clamp(sy-dy*x.d/f,-r[1],r[1]);place(x)}else{to.yaw-=dx/f/RAD;to.pitch=clamp(to.pitch+dy/f/RAD,-28,28)}},
   look(yaw,p){if(inside){const x=at(cur),r=range(x);sx=clamp((near(yaw,x.a)-x.a)/25,-1,1)*r[0];sy=clamp(-p/20,-1,1)*r[1];place(x)}else{to.yaw=near(yaw,to.yaw);to.pitch=clamp(p,-28,28)}},
   tap(e){const b=e&&e.closest(".v3p");if(b&&!inside)walk(+b.dataset.i);else if(inside)out()},
   zoom(d){if(d<0&&!inside)walk(facing());else if(d>0&&inside)out()},
   step(d){walk((cur+d+imgs.length)%imgs.length)},go:walk,mid(){inside?out():walk(facing())}};
  ui();mid.hidden=false;msg(touch?F("با انگشت بچرخ، روی هر عکس بزن تا بری داخلش","Drag to turn around, tap a photo to walk into it"):F("با موس بکش و بچرخ، روی هر عکس بزن تا بری داخلش","Drag to look around, click a photo to walk into it"),true)}

 /* ---- real 360° photos ---- */
 function pano(){
  view.innerHTML=`<canvas class="v3gl"></canvas><div class="v3hs"></div>${o.edit?'<div class="v3x"></div>':""}`;
  const cv=view.querySelector("canvas"),hs=view.querySelector(".v3hs"),gl=cv.getContext("webgl",{antialias:false});
  if(!gl){S=null;if(kinds.includes("photos")){kinds.splice(kinds.indexOf("pano"),1);$('[data-k="pano"]').remove();return set("photos")}msg(F("مرورگر شما نمای ۳۶۰ را پشتیبانی نمی‌کند.","Your browser does not support 360° view."));return}
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const uS=gl.getUniformLocation(pr,"s"),uC=gl.getUniformLocation(pr,"c"),tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(x=>gl.texParameteri(gl.TEXTURE_2D,x[0],x[1]));
  const max=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),touch?4096:8192);let ready=false,req=0;
  function doors(){const P=panos[cur];hs.innerHTML=(P.h||[]).map((h,i)=>{const t=panos.find(x=>x.id===h.t);return t?`<button class="v3h" data-h="${i}"><i>${IC.d}</i><span dir="auto">${esc(o.name(t))}</span></button>`:""}).join("")}
  function show(i,yaw){const my=++req,P=panos[i];stop();cur=i;mark();ready=false;hs.innerHTML="";cv.style.opacity=0;msg(F("در حال بارگذاری…","Loading…"));
   if(o.edit)ed();
   const im=new Image();if(/^https?:/.test(P.u))im.crossOrigin="anonymous";
   im.onload=()=>{if(dead||my!==req||kind!=="pano")return;let src=im;const s=Math.min(1,max/im.naturalWidth);
    try{if(s<1){src=document.createElement("canvas");src.width=im.naturalWidth*s|0;src.height=im.naturalHeight*s|0;src.getContext("2d").drawImage(im,0,0,src.width,src.height)}
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src)}catch(e){return im.onerror()}
    ready=true;msg("");to.yaw=v.yaw=yaw==null?+P.y||0:yaw;to.pitch=v.pitch=0;v.fov=mo?75:58;to.fov=75;doors();cv.style.opacity=1;wake()};
   im.onerror=()=>{if(my===req&&!dead)msg(F("این عکس باز نشد. اینترنت را چک کنید و دوباره بزنید.","This picture did not open. Check your connection and try again."))};im.src=P.u}
  strip.innerHTML=panos.map((p,i)=>`<button data-s="${i}" dir="auto">${esc(o.name(p))}</button>`).join("");
  note.textContent=o.edit?"":F("تصویر ۳۶۰ درجهٔ واقعی از خود پروژه","A real 360° picture of the project");mid.hidden=true;Object.assign(to,{x:0,y:0,z:0});Object.assign(v,{x:0,y:0,z:0});
  S={spin:false,size(){const d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;gl.viewport(0,0,cv.width,cv.height)},
   draw(){if(!ready)return;const t=Math.tan(v.fov/2*RAD),m=Math.max(W,H);f=m/2/t;gl.uniform2f(uS,W/2/f,H/2/f);gl.uniform2f(uC,v.yaw*RAD,v.pitch*RAD);gl.drawArrays(gl.TRIANGLES,0,3);
    const P=panos[cur];hs.querySelectorAll(".v3h").forEach(b=>{const h=P.h[+b.dataset.h],y=(h.y-v.yaw)*RAD,p=h.p*RAD,q=v.pitch*RAD,X=Math.sin(y)*Math.cos(p),Y0=Math.sin(p),Z0=-Math.cos(y)*Math.cos(p),Y=Y0*Math.cos(q)+Z0*Math.sin(q),Z=Z0*Math.cos(q)-Y0*Math.sin(q);
     const on=Z<-.05;b.style.visibility=on?"":"hidden";if(on)b.style.transform=`translate(${W/2-X/Z*f}px,${H/2+Y/Z*f}px) translate(-50%,-32px)`})},
   drag(dx,dy){to.yaw-=dx/f/RAD;to.pitch=clamp(to.pitch+dy/f/RAD,-85,85)},look(yaw,p){to.yaw=near(yaw,to.yaw);to.pitch=clamp(p,-85,85)},
   tap(e){const b=e&&e.closest(".v3h");if(!b)return;const h=panos[cur].h[+b.dataset.h];if(o.edit){panos[cur].h.splice(+b.dataset.h,1);doors();ed();wake();return}show(panos.findIndex(x=>x.id===h.t))},
   zoom(d){to.fov=clamp(to.fov+(d>0?6:-6),35,90)},step(d){show((cur+d+panos.length)%panos.length)},go:show,mid(){}};
  /* panel only: put doors between places, choose the first look */
  function ed(){ebar.hidden=false;const P=panos[cur],un=panos.filter(x=>x!==P&&!(P.h||[]).some(h=>h.t===x.id));
   ebar.innerHTML=`<button class="v3b" data-y0>شروع نگاه از همین سمت</button>${un.map(x=>`<button class="v3b" data-to="${esc(x.id)}">＋ در به «${esc(o.name(x))}»</button>`).join("")}`;
   note.textContent="دایرهٔ زرد وسط صفحه را روی در یا راهرو ببر و دکمهٔ آن محل را بزن. برای پاک کردن هر در، روی خودش بزن. آخرش ببند و «ذخیره روی سایت» را بزن.";
   ebar.onclick=e=>{const y=((to.yaw%360)+360)%360;if(!ready)return;if(e.target.closest("[data-y0]")){P.y=Math.round(y);e.target.closest("button").classList.add("on");return}const b=e.target.closest("[data-to]");if(b){(P.h=P.h||[]).push({t:b.dataset.to,y:+y.toFixed(1),p:+to.pitch.toFixed(1)});doors();ed();wake()}}}
  S.size();show(clamp(o.start||0,0,panos.length-1));S.free=()=>{const x=gl.getExtension("WEBGL_lose_context");if(x)x.loseContext()};
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();if(!dead&&kind==="pano")set("pano")});}

 /* ---- outside tour ---- */
 function tour(){view.innerHTML="";const i=document.createElement("iframe");i.className="v3if";i.title=F("تور مجازی","Virtual tour");i.allow="fullscreen; gyroscope; accelerometer; magnetometer; xr-spatial-tracking";i.setAttribute("sandbox","allow-scripts allow-same-origin allow-popups allow-forms");i.referrerPolicy="strict-origin-when-cross-origin";i.src=o.tour;view.appendChild(i);strip.innerHTML="";note.textContent="";S=null}

 function set(k){if(S&&S.free)S.free();S=null;kind=k;cur=0;idle=!mo;msg("");view.style.perspective="";ebar.hidden=true;
  el.querySelectorAll("[data-k]").forEach(b=>{b.classList.toggle("on",b.dataset.k===k);b.setAttribute("aria-pressed",b.dataset.k===k)});
  W=view.clientWidth||1;H=view.clientHeight||1;({photos,pano,tour})[k]();
  const n=k==="tour"?0:k==="pano"?panos.length:imgs.length;nav.hidden=k==="tour"||k==="pano"&&n<2;strip.hidden=n<2;$('[data-a="l"]').hidden=$('[data-a="r"]').hidden=n<2;
  gyB.hidden=!(touch&&S&&"DeviceOrientationEvent" in window&&isSecureContext);if(!S&&gy)gyro();
  size();mark()}

 /* ---- touch, mouse, wheel, keys ---- */
 let drag=null,pin=0;const pts=new Map();
 const dist=()=>{const[a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 view.addEventListener("pointerdown",e=>{if(!S||e.button>0)return;stop();pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{view.setPointerCapture(e.pointerId)}catch(x){}
  if(pts.size===1)drag={x:e.clientX,y:e.clientY,m:0,el:e.target};else if(pts.size===2){pin=dist();drag&&(drag.m=99)}wake()});
 view.addEventListener("pointermove",e=>{const p=pts.get(e.pointerId);if(!p||!S||!drag)return;p.x=e.clientX;p.y=e.clientY;
  if(pts.size===2){const d=dist();if(Math.abs(d-pin)>34){S.zoom(pin-d);pin=d;wake()}return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);if(drag.m>6){if(gy)gy.o=(gy.o||0)-dx/f/RAD;S.drag(dx,dy);wake()}});
 const up=e=>{if(!pts.delete(e.pointerId))return;if(pts.size){const p=[...pts.values()][0];if(drag){drag.x=p.x;drag.y=p.y}return}const d=drag;drag=null;if(d&&d.m<=6&&e.type==="pointerup"&&S)S.tap(d.el);wake()};
 view.addEventListener("pointerup",up);view.addEventListener("pointercancel",up);
 view.addEventListener("click",e=>{if(e.detail===0&&S)S.tap(e.target)});        // keyboard "click" on a door
 let wh=0;view.addEventListener("wheel",e=>{if(!S)return;e.preventDefault();const n=Date.now();if(kind==="photos"&&n-wh<450)return;wh=n;stop();S.zoom(e.deltaY);wake()},{passive:false});
 /* RTL pages: the arrow pointing right still means "what is on my right" */
 nav.style.direction="ltr";
 el.addEventListener("click",e=>{const k=e.target.closest("[data-k]");if(k){set(k.dataset.k);return}const s=e.target.closest("[data-s]");if(s&&S){S.go(+s.dataset.s);return}
  const a=e.target.closest("[data-a]");if(!a)return;const x=a.dataset.a;if(x==="x")close();else if(x==="g")gyro();else if(S){stop();x==="l"?S.step(-1):x==="r"?S.step(1):S.mid();wake()}});
 const key=e=>{if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();close();return}
  const d={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(d){e.preventDefault();e.stopImmediatePropagation();if(S){stop();S.drag(d[0]*2,d[1]*2);wake()}}
  else if(S&&(e.key==="+"||e.key==="=")){S.zoom(-1);wake()}else if(S&&e.key==="-"){S.zoom(1);wake()}};
 addEventListener("keydown",key,true);addEventListener("resize",size);

 /* ---- turning with the phone itself ---- */
 let gy=null;
 function ori(e){if(e.alpha==null||!gy||!S)return;const a=e.alpha*RAD,b=e.beta*RAD,g=e.gamma*RAD;   // where the back of the phone points
  const x=-(Math.cos(a)*Math.sin(g)+Math.sin(a)*Math.sin(b)*Math.cos(g)),y=-(Math.sin(a)*Math.sin(g)-Math.cos(a)*Math.sin(b)*Math.cos(g)),z=-Math.cos(b)*Math.cos(g);
  const hd=Math.atan2(x,y)/RAD;if(gy.h==null){gy.h=hd;gy.o=to.yaw}if(drag&&drag.m>6)return;S.look(gy.o+near(hd,gy.h)-gy.h,Math.asin(clamp(z,-1,1))/RAD);wake()}
 async function gyro(){if(gy){gy=null;removeEventListener("deviceorientation",ori)}else{try{const D=window.DeviceOrientationEvent;if(D.requestPermission&&await D.requestPermission()!=="granted")return}catch(e){return}if(dead)return;stop();gy={h:null,o:0};addEventListener("deviceorientation",ori)}
  gyB.classList.toggle("on",!!gy);gyB.setAttribute("aria-pressed",!!gy)}

 /* ---- closing: ✕, Escape or the phone's back button ---- */
 let hist=false;try{history.pushState({...(history.state||{}),v360:1},"");hist=true}catch(e){}
 const pop=()=>{hist=false;close()};addEventListener("popstate",pop);
 function close(){if(dead)return;dead=true;OPEN=null;cancelAnimationFrame(raf);if(S&&S.free)S.free();gy=null;removeEventListener("deviceorientation",ori);removeEventListener("keydown",key,true);removeEventListener("resize",size);removeEventListener("popstate",pop);
  others.forEach(x=>x.inert=false);el.remove();if(last&&last.isConnected)last.focus({preventScroll:true});if(hist&&history.state&&history.state.v360)history.back();o.onClose&&o.onClose()}
 OPEN=close;set(kinds[0]);$('[data-a="x"]').focus({preventScroll:true})}
window.ETC360={open};
})();
