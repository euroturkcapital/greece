/* Filter and compare on the static project list (/p/). Run by share-build.js before the pages are written.
   Nothing is written twice: the filter, the comparison and their styles are TAKEN from js/main.js and index.html by name and
   put into js/list-tools.js + js/list-tools.css, together with the small page code below. Change the filter or the comparison
   in main.js and the list follows at the next release. A renamed piece stops the build with its name. */
const fs=require("fs"),path=require("path"),vm=require("vm");
const TAKE=["const KV=","const WA=","let L=","const S=","const s=","const nf=","const money=","const intro=","const waLink=","const tx=","const RG=",
 "(function(){try{const o=KV.pov","const TL=","const PALL=","const P=","const SCALE=","function resTag","function stTag","const MAXC=","let sel=","let USER=","let CAT=","let SSL=","let FAV=","let FL=",
 "function waP","const has360=","function matchP","function sorted","function fbar","function saveSel","function toast","function toggle",'document.addEventListener("click",e=>{const b=e.target.closest("[data-cmp]")',
 "let CBN=","function cBadge","const CMC=","function cSlots","function tray","let CUR=","const MON=","function delV","const ENR=","function cheapU","function cmpRows","const EMI=","const EMR=","const emi=","const CGR_=","const CPRI=","function compare()",
 'if("IntersectionObserver" in window)new IntersectionObserver(es=>es.forEach(e=>document.body.classList.toggle("cmp-in"',"function cmpMsg","const eur=","const F=","const RATES=","try{const r=SITE.rates","try{if(window.ETCRATES","const RM=","function replay","function score","const esc="];
/* P = only projects that have a card on this page */
const SWAP={"const emi=":'const emi=h=>String(h).replace(EMR,(m,e)=>`<img class="ici" src="/img/ic/s/${EMI[e]}.webp" width="24" height="24" alt="">`);',"const P=":'const P=PALL.filter(p=>document.getElementById(p.code));'};
const CLS="ici|fbar|fq|fav2|fmore|ctray|tt|tth|toast|curs|cbtn|cempty|pc|cmv|cmh|cms|cmc|cmct|cmsc|cmn|cmno|cbt|cbst|cpri|cgrp|cact|tag|crown|cimg|cx|crow|ccell|cvv|cvs|chd|clab|ctab|bar|ltr|cmp-in";
function code(src){const L=src.split("\n");
 return TAKE.map(n=>{const at=L.map((l,i)=>l.startsWith(n)?i:-1).filter(i=>i>=0);if(at.length!==1)throw new Error(`list-tools: "${n}" found ${at.length} times in js/main.js`);
  if(SWAP[n])return SWAP[n];
  for(let i=at[0],t="";i<at[0]+60;i++){t+=(t?"\n":"")+L[i];try{new vm.Script(`(()=>{${t}\n})`);return t}catch(e){}}
  throw new Error(`list-tools: end of "${n}" not found`)}).join("\n")}
function css(html){const all=[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join("\n").replace(/\/\*[\s\S]*?\*\//g,"");
 const want=new RegExp(`\\.(?:${CLS})(?![\\w-])`),skip=/^(?:table\.|\.lite|\.card|\.cslot)/;
 const pick=t=>{let out="",i=0;while(i<t.length){const a=t.indexOf("{",i);if(a<0)break;let d=1,b=a+1;while(d&&b<t.length){if(t[b]==="{")d++;else if(t[b]==="}")d--;b++}
   const sel=t.slice(i,a).trim(),body=t.slice(a+1,b-1);i=b;
   if(sel.startsWith("@media")){const x=pick(body);if(x)out+=`${sel}{${x}}\n`}
   else if(!sel.startsWith("@")){const k=sel.split(",").map(x=>x.trim()).filter(x=>want.test(x)&&!skip.test(x));if(k.length)out+=`${k.join(",")}{${body}}\n`}}return out};
 return pick(all)}
const OWN_CSS=`:root{--navy:#0b2a5b;--alt:light-dark(#eef3fa,#0a2148);--ok:#14935a;--warn:#c77700;--tr:#e30a17;--ease:cubic-bezier(.2,.8,.2,1);--c:var(--gr)}
.lt button,.lt input,.lt select,.ctray button,.lcmp{font:inherit;cursor:pointer}.lt *,.ctray *{min-width:0}.lt [hidden],.rel[hidden],.rel li[hidden],h2[hidden]{display:none!important}
.lt{margin:0 0 18px}.lt .fbar select{max-width:100%}.lt .cnt{display:flex;align-items:center;gap:12px;flex-wrap:wrap;color:var(--mut);font-size:14px;min-height:44px}.lt .cnt b{color:var(--ink)}
.lt .none{padding:26px 16px;border:1.5px dashed var(--line);border-radius:16px;text-align:center;color:var(--mut)}
#compare{scroll-margin-top:calc(var(--hh,58px) + 10px);margin:14px 0 26px}.cmhd{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px}.cmhd h2{margin:0}
#cbar{display:grid;gap:10px;margin-bottom:14px}.pc .note{border:0;margin:10px 0 0;padding:0}.pc .chd{top:var(--hh,58px)}
.rel li{position:relative}.lcmp{position:absolute;top:8px;inset-inline-start:8px;min-height:40px;padding:0 14px;border-radius:999px;border:0;background:#fffffff2;color:#0b2a5b;font-weight:800;font-size:14px;box-shadow:0 4px 14px rgba(0,0,0,.25)}
.lcmp .a2{display:none}.lcmp.on{background:#14733f;color:#fff}.lcmp.on .a1{display:none}.lcmp.on .a2{display:inline}
.cmc li.pro{color:light-dark(#0f6b40,#56d494)}.cmc li.con{color:light-dark(#8f5200,#f2ab45)}.cmn{background:color-mix(in srgb,var(--pc) 62%,#000)}.cbst{background:#14733f}
html a.cbtn.wa{color:#fff!important;background:#14733f;border-color:#14733f}body.has-tray{padding-bottom:96px}.ctray{bottom:calc(16px + env(safe-area-inset-bottom))!important}.ctray .btn{padding:0 16px}
@media(max-width:560px){.lt .fbar>select{flex:1 1 40%}.ctray .btn{font-size:14px;padding:0 12px}}
`;
/* page code: the list itself is the static HTML; cards are only hidden, shown and moved */
function PAGE(){
 const $=id=>document.getElementById(id),SK="etc_lt",D0={...FL},LI=new Map(P.map(p=>[p.id,$(p.code)])),
  GP=[...document.querySelectorAll("main ul.rel")].map(ul=>{const h=ul.previousElementSibling;return{ul,h,n:h.querySelector("small"),li:[...ul.children]}}),flat=document.createElement("ul");
 flat.className="rel";flat.hidden=true;GP[0].h.before(flat);
 GP.forEach(g=>g.li.forEach(li=>{if(!P.some(p=>p.id===li.id))li.hidden=true}));
 const HD=()=>document.documentElement.style.setProperty("--hh",document.querySelector("header").offsetHeight+"px");HD();addEventListener("resize",HD);
 /* a price changed in the panel after the last release */
 const ed=(KV.pov||{}).edit||{};P.forEach(p=>{const sm=LI.get(p.id).querySelector("small");if(ed[p.id]&&p.min&&sm)sm.textContent=sm.textContent.replace(/€[\d,]+/,money(p.min,"EUR"));
  const on=sel.includes(p.id),b=document.createElement("button");b.type="button";b.className="lcmp"+(on?" on":"");b.dataset.cmp=p.id;b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",F("مقایسه","Compare")+" "+p.code);
  b.innerHTML=`<span class="a1">+ ${F("مقایسه","Compare")}</span><span class="a2">✓ ${F("در مقایسه","In comparison")}</span>`;LI.get(p.id).append(b)});
 lists=()=>{const m=sorted(P.filter(p=>matchP(p))),ok=new Set(m.map(p=>p.id)),one=FL.sort!=="rec";
  P.forEach(p=>{LI.get(p.id).hidden=!ok.has(p.id)});
  if(one)flat.append(...m.map(p=>LI.get(p.id)));else if(flat.children.length)GP.forEach(g=>g.ul.append(...g.li));
  flat.hidden=!one;GP.forEach(g=>{const n=g.li.filter(x=>!x.hidden).length;g.ul.hidden=g.h.hidden=one||!n;g.n.textContent=`(${nf(n)})`});
  const dirty=JSON.stringify(FL)!==JSON.stringify(D0);
  $("fCount").innerHTML=m.length?`<span><b>${nf(m.length)}</b> ${F("پروژه از","of")} ${nf(P.length)} ${F("","projects")}</span>${dirty?`<button type="button" class="cbtn" id="fReset">${F("پاک کردن فیلترها","Clear filters")}</button>`:""}`
   :`<div class="none"><p>${F("پروژه‌ای با این فیلترها پیدا نشد.","No project matches these filters.")}</p><button type="button" class="cbtn" id="fReset">${F("پاک کردن فیلترها","Clear filters")}</button></div>`;
  const r=$("fReset");if(r)r.onclick=()=>{FL={...D0};fbar();lists()};
  try{sessionStorage.setItem(SK,JSON.stringify(FL))}catch(e){}};
 picker=()=>{if(sel.length<2)$("compare").hidden=true};
 const show=()=>{if(sel.length<2){toast(F("یکی دیگه انتخاب کن تا مقایسه شروع بشه","Pick one more to start comparing"));return}$("compare").hidden=false;compare();$("compare").scrollIntoView({block:"start"})};
 $("cmX").onclick=()=>{$("compare").hidden=true;$("ltools").scrollIntoView({block:"start"})};
 document.addEventListener("click",e=>{if(e.target.closest("[data-cmp]"))setTimeout(picker);else if(e.target.closest("#trGo")){e.preventDefault();show()}
  else{const o=e.target.closest("#pc [data-open]");if(o){const a=LI.get(o.dataset.open);a&&(location.href=a.querySelector("a").href)}}},true);
 try{const f=JSON.parse(sessionStorage.getItem(SK)||"null");if(f)FL={...D0,...f}}catch(e){}
 $("ltools").hidden=false;fbar();lists();tray();
}
exports.build=site=>{const main=fs.readFileSync(path.join(site,"js/main.js"),"utf8"),html=fs.readFileSync(path.join(site,"index.html"),"utf8");
 const body=PAGE.toString().replace(/^function PAGE\(\)\{/,"").replace(/\}$/,"");
 const js=`/* GENERATED by tools/list-tools.js from js/main.js: do not edit. Filter and compare on /p/. */
(function(){
window.ETCDB=window.ETCDB||{kvCache:()=>window.ETCKV0||{}};
/* photo addresses from the site root: this page lives in /p/ */
const ETCW=u=>/^img\\//.test(u)?"/"+u.replace(/\\.jpe?g$/i,".webp"):u;
const ETCS=(u,w)=>{const m=/^\\/img\\/p\\/([\\w.-]+)\\.webp$/.exec(u);return m?\` srcset="/img/w4/\${m[1]}.webp 400w, \${u} 960w" sizes="\${w}px"\`:""};
const PK={open:false};let lists=()=>{},picker=()=>{};
${code(main)}
${body}
})();
`;
 new vm.Script(js);
 fs.writeFileSync(path.join(site,"js/list-tools.js"),js);fs.writeFileSync(path.join(site,"js/list-tools.css"),"/* GENERATED by tools/list-tools.js from index.html: do not edit */\n"+css(html)+OWN_CSS)};
/* loader in the page: files come only when the button is pressed (or the visitor returns with filters on) */
exports.loader=(lang,files,cssUrl)=>`<script>(function(){var A=document.getElementById("ltGo"),F=${JSON.stringify(files)},st=0,K="etc_lt";
function js(u){return new Promise(function(ok,no){var x=document.createElement("script");x.src=u;x.onload=ok;x.onerror=no;document.head.appendChild(x)})}
/* prices and hidden projects changed in the panel: saved copy, refreshed if the database answers quickly */
function kv(){var o={},C=window.ETC_CFG||{};try{o=JSON.parse(localStorage.getItem("etc_kv"))||{}}catch(e){}window.ETCKV0=o;if(!C.url)return;
 return Promise.race([fetch(C.url+"/rest/v1/site_kv?select=k,v&k=in.(pov,site)",{headers:{apikey:C.key}}).then(function(r){return r.ok?r.json():[]}).then(function(a){a.forEach(function(r){o[r.k]=r.v})}).catch(function(){}),new Promise(function(r){setTimeout(r,2500)})])}
function go(jump){if(st)return Promise.resolve();st=1;A.setAttribute("aria-busy","true");var l=document.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(cssUrl)};
 var c=new Promise(function(ok){l.onload=l.onerror=ok});document.head.appendChild(l);
 return js(F[0]).then(function(){ETCI.lg=${JSON.stringify(lang)};return Promise.all([c].concat(F.slice(1,-1).map(js)))}).then(kv).then(function(){return js(F[F.length-1])}).then(function(){A.removeAttribute("aria-busy");A.hidden=true;if(jump){var q=document.getElementById("fQ");q&&matchMedia("(pointer:fine)").matches&&q.focus()}})}
A.addEventListener("click",function(e){e.preventDefault();go(1).catch(function(){location.href=A.href})});
try{if(sessionStorage.getItem(K))go(0).then(function(){var h=document.getElementById(location.hash.slice(1));h&&!h.hidden&&h.scrollIntoView({block:"center"})}).catch(function(){st=0;A.removeAttribute("aria-busy")})}catch(e){}})()</script>`;
