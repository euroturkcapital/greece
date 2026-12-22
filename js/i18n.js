/* Site languages. Persian and English live in the page code; Turkish, Chinese and Arabic come from
   dictionaries keyed by the ENGLISH text: js/i18n/<lang>.js (site) and js/i18n/<lang>-ai.js (assistant).
   ETCI.tr(en) returns the text in the current language, or the English text itself when there is no translation.
   Keys may hold {0} {1}… for changing parts; "{0~}" in a translation means "translate that part too".
   Add a language: a row in LANGS, the two dictionary files, the <link> tags in index.html, share-build.js. */
(function(){
const LANGS={fa:{n:"فارسی",s:"فا",rtl:1,loc:"fa-IR",sw:"در حال تغییر زبان"},en:{n:"English",s:"EN",loc:"en-GB",sw:"Switching language"},
 tr:{n:"Türkçe",s:"TR",d:1,loc:"tr-TR",sw:"Dil değiştiriliyor"},zh:{n:"中文",s:"中",d:1,loc:"zh-CN",html:"zh-Hans",sw:"正在切换语言"},ar:{n:"العربية",s:"ع",d:1,rtl:1,loc:"ar-u-nu-latn",sw:"جارٍ تغيير اللغة"}};
const DICT={};                                   // lang -> {s:{en:text}, w:[[en,text]…], q:[[text,en]…]}
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const I={LANGS,lg:"fa",
 get rtl(){return !!LANGS[I.lg].rtl},get base(){return I.lg==="fa"?"fa":"en"},get loc(){return LANGS[I.lg].loc},
 /* right-to-left languages: a euro or dollar amount after Persian/Arabic words would flip ("250,000€"); an invisible mark keeps "€250,000" */
 bd(x){return I.rtl&&typeof x==="string"?x.replace(/(^|[^\u200e])([€$]\d)/g,"$1\u200e$2"):x},
 get path(){return I.lg==="fa"?"":I.lg+"/"},get query(){return I.lg==="fa"?"":"lang="+I.lg},
 /* called by the dictionary files */
 add(l,d){const o=DICT[l]=DICT[l]||{s:{},w:[],q:[]};Object.assign(o.s,d.s||{});if(d.w)o.w=o.w.concat(d.w);if(d.q)o.q=o.q.concat(d.q);o.c=o.p=o.qs=null},
 has:l=>!LANGS[l]||!LANGS[l].d||!!DICT[l],
 tr(s,l){l=l||I.lg;const o=DICT[l];if(!o||typeof s!=="string"||!s||!/[A-Za-z]/.test(s))return s;
  if(o.s[s]!=null)return o.s[s];
  const c=o.c||(o.c=new Map());if(c.has(s))return c.get(s);
  let r=pattern(o,s,l);if(r==null)r=words(o,s,l);if(r==null)r=s;
  if(c.size>4000)c.clear();c.set(s,r);return r},
 /* a visitor's question in the current language -> English words the offline assistant understands */
 q(s,l){l=l||I.lg;const o=DICT[l];if(!o)return s;return question(o,s,l)},
 set(l){if(!LANGS[l])return;I.lg=l;try{localStorage.setItem("etc_lang",l)}catch(e){}},
 url(l,ai){const e=document.querySelector(`link[data-i18n="${l}${ai?"-ai":""}"]`);return e?e.getAttribute("href"):""},
 load(l,ai){const id=l+(ai?"-ai":"");if(!LANGS[l]||!LANGS[l].d)return Promise.resolve();if(L0[id])return L0[id];
  return L0[id]=new Promise((ok,no)=>{const x=document.createElement("script");x.src=I.url(l,ai);x.onload=()=>ok();x.onerror=()=>{delete L0[id];x.remove();no(new Error("i18n"))};document.head.appendChild(x)})}};
const L0={};
function pats(o){if(o.p)return o.p;const a=[];for(const k in o.s){if(!/\{\d+\}/.test(k))continue;const lit=k.replace(/\{\d+\}/g,"");if(!/[A-Za-z]{2}|[A-Za-z]$/.test(lit))continue;
  const ids=[];const rx=k.split(/(\{\d+\})/).map(x=>{const m=x.match(/^\{(\d+)\}$/);if(m){ids.push(m[1]);return"([\\s\\S]*?)"}return esc(x)}).join("");a.push([lit.length,new RegExp("^"+rx+"$"),ids,o.s[k]])}
 return o.p=a.sort((x,y)=>y[0]-x[0])}
function pattern(o,s,l){for(const [,rx,ids,to] of pats(o)){const m=rx.exec(s);if(m)return to.replace(/\{(\d+)(~?)\}/g,(z,n,t)=>{const v=m[ids.indexOf(n)+1]||"";return t?I.tr(v,l):v})}return null}
/* project data (areas, months, unit types): word by word, used only when nothing stays in English */
function words(o,s,l){if(s.length>160)return null;
 if(s.includes(" · "))return s.split(" · ").map(x=>I.tr(x,l)).join(" · ");
 if(!o.wr)o.wr=o.w.slice().sort((a,b)=>b[0].length-a[0].length).map(([a,b])=>[new RegExp("(^|[^A-Za-z])"+esc(a)+"(?![A-Za-z])","gi"),b]);
 const keep=[];let t=s;for(const [rx,b] of o.wr)t=t.replace(rx,(m,p)=>{keep.push(b);return p+"\u0001"+String.fromCharCode(0xE000+keep.length-1)+"\u0001"});
 if(!keep.length||/[A-Za-z]{3,}/.test(t))return null;
 t=t.replace(/\u0001(.)\u0001/g,(m,c)=>keep[c.charCodeAt(0)-0xE000]);
 if(l==="zh")t=t.replace(/([\u4e00-\u9fff]) +(?=[\u4e00-\u9fff])/g,"$1").replace(/, /g,"、").replace(/(\d+月|第.季度) ?(\d{4})/g,"$2年$1").replace(/ +（/g,"（");
 if(l==="tr"){t=t.replace(/(\d\. çeyrek) (\d{4})/g,"$2 $1");if(/^[A-Z]/.test(s))t=t.charAt(0).toLocaleUpperCase("tr-TR")+t.slice(1)}
 if(l==="ar")t=t.replace(/, /g,"، ");
 return t.trim()}
function question(o,s,l){
 if(!o.qs){const all=new Map();for(const [a,b] of o.q)String(a).split("|").forEach(x=>all.set(low(x,l),b));o.qs=[...all].sort((a,b)=>b[0].length-a[0].length)}
 let t=" "+low(s,l).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))+" ";
 const k=n=>String(Math.round(n));
 if(l==="zh")t=t.replace(/(\d+(?:\.\d+)?)\s*万/g,(m,n)=>k(n*10)+"k ").replace(/(\d+(?:\.\d+)?)\s*千/g,(m,n)=>k(+n)+"k ");
 if(l==="tr")t=t.replace(/(\d)[.](?=\d{3}(?!\d))/g,"$1").replace(/(\d+)\s*bin(?![a-zçğıöşü])/g,"$1k");
 if(l==="ar")t=t.replace(/(\d+)\s*(?:ألف|الف|آلاف)/g,"$1k");
 const pre=l==="ar"?"(^|[^\\u0621-\\u064A])(?:و|ف)?(?:بال|لل|ال|ب|ل)?":l==="tr"?"(^|[^a-zçğıöşü])":"()",suf=l==="zh"?"":l==="tr"?"[a-zçğıöşü']*":"[\\u0621-\\u064A]*";
 const kept=[];if(l==="zh")t=t.replace(/的/g," ");
 for(const [a,b] of o.qs){if(!t.includes(a))continue;t=t.replace(new RegExp(pre+esc(a)+(a.length<=3&&l==="ar"?"(?![\\u0621-\\u064A])":suf),"g"),(m,p)=>{kept.push(b);return(p||"")+" "+String.fromCharCode(0xE000+kept.length-1)+" "})}
 t=t.replace(/[\ue000-\uf8ff]/g,c=>kept[c.charCodeAt(0)-0xE000]);
 return t.replace(/[？]/g,"?").replace(/\s+/g," ").trim()}
const low=(s,l)=>{s=String(s).trim();if(l==="tr")return s.toLocaleLowerCase("tr-TR");if(l==="ar")return s.toLowerCase().replace(/[ً-ْ]/g,"").replace(/[أإآ]/g,"ا");return s.toLowerCase()};
try{const p=new URLSearchParams(location.search).get("lang");if(p&&LANGS[p])I.set(p);else{const v=localStorage.getItem("etc_lang");if(v&&LANGS[v])I.lg=v}}catch(e){}
window.ETCI=I;
})();
