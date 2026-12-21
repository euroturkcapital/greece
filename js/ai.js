/* EuroTurk Capital site assistant: answer engine that works with no server and no API key.
   ETCAI.reply(question, ctx) -> {text, chips:[[label, query], ...]}
   ctx = {P, L, RG, money, nf, rates:{eurusd,eurirt}, lead, cur}
   It understands the topic (js/ai-kb.js), the STYLE the visitor asks for (like a child, simple, short, complete,
   step by step, with an example, pros and cons), follow-ups ("simpler", "more", "I didn't get it"),
   project searches (budget, area, bedrooms, ready/off-plan, Golden Visa), project details, comparisons,
   purchase-cost and rent estimates and currency conversion. */
(function(){
"use strict";
const KB=()=>window.ETCAI_KB||[];
let C=null,FA=true;                       // current ctx and language
const M={last:null,style:"normal",list:null,page:0,op:{},greeted:false,turns:0};
/* English texts go through TR(): in Turkish, Chinese or Arabic it returns the translation (js/i18n/<lang>-ai.js) */
const TR=x=>window.ETCI?ETCI.tr(x):x;
const X=p=>p==null?"":(Array.isArray(p)?(FA?p[0]:TR(p[1])):(typeof p==="object"?(FA?p.fa:TR(p.en)):p));
const T=(fa,en)=>FA?fa:TR(en);
const nf=n=>C&&C.nf?C.nf(n):String(n);
const eur=n=>"€"+Math.round(n).toLocaleString("en-US");
const tmn=n=>{const v=n*(C.rates.eurirt||316200);if(FA)return v>=1e9?nf(Math.round(v/1e8)/10)+" میلیارد تومان":nf(Math.round(v/1e6))+" میلیون تومان";if(window.ETCI&&ETCI.lg==="zh"&&v>=1e8)return Math.round(v/1e8)+" 亿土曼";return v>=1e9?(Math.round(v/1e8)/10)+TR("bn toman"):Math.round(v/1e6)+TR("m toman")};
const eurW=n=>FA?(n>=1e6?nf(Math.round(n/1e5)/10)+" میلیون یورو":nf(Math.round(n/1000))+" هزار یورو"):eur(n);
const usd=n=>"$"+Math.round(n*(C.rates.eurusd||1.1)).toLocaleString("en-US");
function pick(key,arr){if(!arr.length)return"";let i=Math.floor(Math.random()*arr.length);if(arr.length>1&&M.op[key]===i)i=(i+1)%arr.length;M.op[key]=i;return arr[i]}

/* ---------- text normalisation and matching ---------- */
const FW={"صفر":0,"یک":1,"یه":1,"دو":2,"سه":3,"چهار":4,"پنج":5,"شش":6,"شیش":6,"هفت":7,"هشت":8,"نه":9,"ده":10};
function norm(s){return String(s||"").toLowerCase()
 .replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))
 .replace(/ي/g,"ی").replace(/ى/g,"ی").replace(/ك/g,"ک").replace(/[ۀة]/g,"ه").replace(/[أإآ]/g,"ا").replace(/ؤ/g,"و")
 .replace(/[ً-ْٰ]/g,"").replace(/[‌‏‎]/g," ").replace(/ـ/g,"")
 .replace(/[؟?!.,،:;«»"'()\[\]{}…]/g," ").replace(/\s+/g," ").trim()}
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const RX={};
function kre(k){if(RX[k])return RX[k];const n=norm(k),lat=/^[a-z0-9+$€% -]+$/.test(n);let r;
 if(lat)r=new RegExp("(^|[^a-z0-9])"+reEsc(n)+(n.length<=3?"($|[^a-z0-9])":""));
 else if(n.replace(/ /g,"").length<=3)r=new RegExp("(^| )"+reEsc(n)+"(ها|های|ی|م|ت|ش|مو|رو|و|شو)?($| )");
 else r=new RegExp("(^| )"+reEsc(n));
 return RX[k]=r}
const has=(qn,...ws)=>ws.some(w=>kre(w).test(qn));

/* ---------- style detection ---------- */
const ST={
 kid:["مثل بچه","مثل بچه ها","برای بچه","به بچه","بچه گونه","کودکانه","کودک","به بچم","برای بچم","بچم بفهمه","بچه بفهمه","بچه هم بفهمه","که بچه","مثل یه بچه","مثل یک بچه","پنج ساله","5 ساله","۵ ساله","شش ساله","ده ساله","مثل قصه","قصه","داستان","با تمثیل","تمثیل","با مثال ساده","eli5","like i'm 5","like im 5","like a child","to a child","for a kid","for kids","story"],
 simple:["ساده","زبون ساده","زبان ساده","خودمونی","عامیانه","راحت بگو","سادش کن","ساده تر","ساده‌تر","نفهمیدم","متوجه نشدم","یعنی چی","یعنی چه","سخته","گیج شدم","simple","simpler","plain","easy words","i don't understand","didn't get","what does that mean","confused"],
 short:["خلاصه","کوتاه","مختصر","یه خط","یک خط","یک جمله","یه جمله","در یک کلمه","فقط بگو","tl dr","tldr","short","brief","summary","in one line","quick answer"],
 full:["کامل","مفصل","با جزئیات","جزئیات","دقیق","همه چی","همه چیز","بیشتر توضیح","توضیح بیشتر","کاملتر","کامل تر","بازش کن","باز کن","ریز","detail","detailed","full","complete","everything","explain more","more detail","in depth","elaborate"],
 steps:["قدم به قدم","مرحله به مرحله","مرحله ای","گام به گام","مراحلش","مراحل","step by step","steps","stepwise"],
 example:["مثال","نمونه","مثلا","برای مثال","example","for instance","e g"],
 pros:["مزایا","معایب","مزیت","عیب","خوبی","بدی","خوبیاش","بدیاش","نقاط قوت","نقاط ضعف","فایده","ضرر","pros","cons","advantages","disadvantages","benefits","downsides"]};
function styleOf(qn){
 if(has(qn,"یه جور دیگه","یک جور دیگر","جور دیگه","طور دیگه","another way","differently","rephrase"))return"other";
 for(const k of ["kid","steps","pros","example","short","full","simple"])if(has(qn,...ST[k]))return k;
 return null}
function stripStyle(qn){let s=" "+qn+" ";const tk=new Set(KB().flatMap(t=>t.k.map(norm)));for(const k of Object.values(ST).flat().concat(["یه جور دیگه","جور دیگه","توضیح بده","توضیح بدید","توضیح بدین","توضیحش بده","توضیح","بگو","بگید","برام","برامون","لطفا","explain","tell me","please"]).map(norm).filter(k=>!tk.has(k)).sort((a,b)=>b.length-a.length))s=s.split(" "+k+" ").join(" ").replace(new RegExp(" "+reEsc(k)+"(ها|ی)? ","g")," ");return s.replace(/\s+/g," ").trim()}
const FOLLOW=["توضیح بده","توضیح","بگو","بیشتر","ادامه","چرا","چطور","یعنی","اینو","این رو","اینا","همینو","همین رو","دوباره","explain","tell me","more","why","again","this","that"];

/* ---------- money parsing ---------- */
function prepNum(qn){let s=" "+qn+" ";
 s=s.replace(/ نیم میلیون/g," 500 هزار").replace(/ یه میلیون| یک میلیون/g," 1 میلیون").replace(/ میلیون یورو/g," میلیون یورو");
 const H={"صد":100,"دویست":200,"سیصد":300,"چهارصد":400,"پانصد":500,"پونصد":500,"ششصد":600,"شیشصد":600,"هفتصد":700,"هشتصد":800,"نهصد":900,"پنجاه":50,"شصت":60,"هفتاد":70,"هشتاد":80,"نود":90,"بیست":20,"سی":30,"چهل":40,"صد و پنجاه":150};
 for(const w of Object.keys(H).sort((a,b)=>b.length-a.length))s=s.replace(new RegExp(" "+w+"(?= )","g")," "+H[w]);
 s=s.replace(/ (\d+) و (\d+)(?= )/g,(m,a,b)=>+b<+a&&+b<100?" "+(+a + +b):m);
 return s.replace(/(\d),(?=\d{3})/g,"$1").replace(/\s+/g," ").trim()}
function amounts(qn){const s=prepNum(qn.replace(/gr ?-? ?\d{3}/g," ")),out=[];
 const re=/(€|\$)?\s?(\d+(?:\.\d+)?)\s?(k|هزار|thousand|میلیون|million|m|میلیارد|billion|bn)?\s?(یورو|یورویی|euro|euros|eur|€|تومان|تومن|toman|ریال|rial|دلار|dollar|dollars|usd|\$|تا)?/g;let m;
 while((m=re.exec(s))){const pre=m[1],n=+m[2],mul=m[3],cur=m[4];if(!pre&&!mul&&!cur)continue;
  if(/^(سال|روز|ماه|متر|خواب|درصد|نفر)/.test(s.slice(re.lastIndex).trim()))continue;
  let v=n*(mul==="k"||mul==="هزار"||mul==="thousand"?1e3:mul==="میلیون"||mul==="million"||mul==="m"?1e6:mul==="میلیارد"||mul==="billion"||mul==="bn"?1e9:1);
  let c=pre==="€"?"EUR":pre==="$"?"USD":null;
  if(cur){if(/یورو|euro|eur|€/.test(cur))c="EUR";else if(/تومان|تومن|toman/.test(cur))c="IRT";else if(/ریال|rial/.test(cur)){c="IRT";v/=10}else if(/دلار|dollar|usd|\$/.test(cur))c="USD";else if(cur==="تا"){c="EUR";if(!mul)v=n<2000?n*1000:n}}
  if(!c&&(mul==="k"||mul==="هزار"||mul==="thousand"))c="EUR";
  if(!c&&(mul==="میلیون"||mul==="میلیارد")&&/تومن|تومان|ملیون/.test(s))c="IRT";
  if(c==="EUR"&&v<2000&&!mul)v*=1000;
  out.push({v,c:c||"EUR"})}
 return out}
const eurOf=a=>a.c==="EUR"?a.v:a.c==="USD"?a.v/(C.rates.eurusd||1.1):a.v/(C.rates.eurirt||316200);

/* ---------- topics ---------- */
const WT={gv:.55,steps:.7,site:.6,company:.8};
function topicScores(qn){const sc=[];
 for(const t of KB()){let s=0;if(norm(X(t.t))===qn||norm(t.t[0])===qn||norm(t.t[1])===qn)s+=50;
  const hit=t.k.filter(k=>kre(k).test(qn)).map(norm);for(const k of new Set(hit))if(!hit.some(o=>o!==k&&o.includes(k)))s+=1+k.replace(/ /g,"").length/6;
  s*=WT[t.id]||1;if(s>=1)sc.push([t,s])}
 return sc.sort((a,b)=>b[1]-a[1])}
const sents=x=>x.split(/(?<=[.!؟?])\s|(?<=[。！？])/);
const byId=id=>KB().find(t=>t.id===id);
const bul=(arr,n)=>arr.slice(0,n).map(p=>"• "+X(p)).join("\n");
const num=(arr,n)=>arr.slice(0,n).map((p,i)=>(FA?nf(i+1):i+1)+". "+X(p)).join("\n");

const OPEN={
 normal:[["",""],["خب، ","Sure. "],["سؤال خوبیه. ","Good question. "],["کوتاه و روشن بگویم: ","Here it is plainly: "],["",""]],
 kid:[["باشه، خیلی ساده و مثل قصه می‌گم 🧸\n\n","OK, super simple, like a story 🧸\n\n"],["بذار مثل یه بازی توضیح بدم 🎈\n\n","Let me explain it like a game 🎈\n\n"],["یه مثال بچگونه بزنم 🙂\n\n","Here's a kid-friendly picture 🙂\n\n"],["مثل وقتی برای یه بچهٔ ۸ ساله تعریف می‌کنی 🌟\n\n","As if telling an 8-year-old 🌟\n\n"]],
 simple:[["به زبان ساده:\n","In simple words:\n"],["خیلی ساده بگم:\n","Put simply:\n"],["بی‌اصطلاح و ساده:\n","Without jargon:\n"]],
 short:[["خلاصه: ","In short: "],["در یک جمله: ","In one line: "],["کوتاهش: ","Short version: "]],
 full:[["📘 توضیح کامل: ","📘 Full explanation: "],["📘 همه‌چیز دربارهٔ «","📘 Everything about \""]],
 steps:[["قدم‌به‌قدم 👣\n","Step by step 👣\n"],["مرحله به مرحله:\n","Stage by stage:\n"]],
 example:[["یک مثال واقعی بزنم:\n","A real example:\n"],["با مثال روشن‌تر است:\n","An example makes it clearer:\n"]],
 pros:[["خوبی‌ها و بدی‌ها را کنار هم بگذاریم ⚖️\n","Let's weigh the pros and cons ⚖️\n"]]};
const CLOSE=[["",""],["\n\nاگر بخواهید، ساده‌تر یا کامل‌تر هم توضیح می‌دهم.","\n\nI can make it simpler or more detailed if you like."],["",""],["\n\nسؤال دیگری هم دارید؟","\n\nAnything else?"],["",""]];

function renderTopic(t,style,second){
 const ttl=X(t.t);let o="";
 if(style==="kid"){o=X(pick("okid",OPEN.kid))+X(t.kid)+"\n\n"+T("👨‍👩‍👧 به زبان بزرگ‌ترها: ","👨‍👩‍👧 For grown-ups: ")+X(t.sum)}
 else if(style==="simple"){o=X(pick("osim",OPEN.simple))+X(t.sum)+"\n\n"+bul(t.pts,3)+"\n\n"+T("یک تصویر ساده: ","A simple picture: ")+sents(X(t.kid))[0]}
 else if(style==="short"){o=X(pick("osh",OPEN.short))+X(t.sum)}
 else if(style==="steps"){const st=t.steps||t.pts;o=X(pick("ost",OPEN.steps))+"«"+ttl+"»\n\n"+num(st,st.length)+(t.steps&&t.pts?"\n\n"+T("نکته‌ها:\n","Notes:\n")+bul(t.pts,3):"")+"\n\n"+X(t.next)}
 else if(style==="example"){o=X(pick("oex",OPEN.example))+(t.ex?X(t.ex):X(t.kid))+"\n\n"+T("قاعدهٔ کلی: ","The general rule: ")+X(t.sum)}
 else if(style==="pros"){if(t.pro||t.con){o=X(pick("opr",OPEN.pros))+"«"+ttl+"»\n\n"+T("✅ خوبی‌ها:\n","✅ Pros:\n")+bul(t.pro||[],9)+"\n\n"+T("⚠️ محدودیت‌ها:\n","⚠️ Cons:\n")+bul(t.con||[],9)+"\n\n"+X(t.next)}
  else o=X(t.sum)+"\n\n"+T("نکته‌های مهمش:\n","Key points:\n")+bul(t.pts,5)+"\n\n"+X(t.next)}
 else if(style==="full"){
  o="📘 "+ttl+"\n\n"+X(t.sum)+"\n\n"+T("🔎 نکته‌های مهم:\n","🔎 Key points:\n")+num(t.pts,t.pts.length);
  if(t.steps)o+="\n\n"+T("👣 مراحل:\n","👣 Steps:\n")+num(t.steps,t.steps.length);
  if(t.ex)o+="\n\n"+T("💡 مثال: ","💡 Example: ")+X(t.ex).replace(/^(مثلاً|Example|Örnek|例如|مثال)[:：،]?\s*/,"");
  if(t.pro)o+="\n\n"+T("✅ خوبی‌ها: ","✅ Pros: ")+t.pro.map(X).join(T("، ",", "));
  if(t.con)o+="\n"+T("⚠️ محدودیت‌ها: ","⚠️ Cons: ")+t.con.map(X).join(T("، ",", "));
  o+="\n\n🧒 "+T("اگر بخواهید به یک بچه توضیحش بدهید: ","If you had to explain it to a child: ")+sents(X(t.kid)).slice(0,2).join(" ");
  o+="\n\n➡️ "+X(t.next);
  const rel=(t.rel||[]).map(byId).filter(Boolean).slice(0,3);if(rel.length)o+="\n\n"+T("موضوع‌های مرتبط: ","Related: ")+rel.map(r=>"«"+X(r.t)+"»").join(T("، ",", "));
  o+="\n\n"+T("🗓 اطلاعات تا دسامبر ۲۰۲۶؛ پیش از تصمیم نهایی با کارشناس تأیید کنید.","🗓 Information as of December 2026; confirm with an advisor before deciding.")}
 else{
  o=(second?"— "+ttl+"\n":X(pick("onr",OPEN.normal)))+X(t.sum)+"\n\n"+bul(t.pts,second?3:4);
  if(!second&&t.ex&&Math.random()<.5)o+="\n\n"+T("💡 مثلاً: ","💡 For example: ")+X(t.ex).replace(/^مثلاً[:،]?\s*/,"");
  if(!second)o+="\n\n"+X(t.next)}
 return o}

function topicChips(t,style){const c=[];
 if(style!=="kid")c.push([T("🧸 مثل بچه‌ها توضیح بده","🧸 Explain like I'm 5"),T("مثل بچه‌ها توضیح بده","explain like I'm 5")]);
 if(style!=="full")c.push([T("📘 کامل‌ترش کن","📘 More detail"),T("کامل‌تر توضیح بده","explain in full detail")]);
 if(t.steps&&style!=="steps")c.push([T("👣 قدم‌به‌قدم","👣 Step by step"),T("قدم به قدم بگو","step by step")]);
 else if(t.ex&&style!=="example"&&style!=="full")c.push([T("💡 مثال بزن","💡 Give an example"),T("یه مثال بزن","give an example")]);
 if((t.pro||t.con)&&style!=="pros"&&c.length<4)c.push([T("⚖️ مزایا و معایب","⚖️ Pros and cons"),T("مزایا و معایبش","pros and cons")]);
 if(style!=="short"&&style!=="kid"&&c.length<4)c.push([T("✂️ خلاصه‌اش","✂️ Shorter"),T("خلاصه بگو","short version")]);
 const rel=(t.rel||[]).map(byId).filter(Boolean);if(rel[0])c.push(["→ "+X(rel[0].t),X(rel[0].t)]);
 return c.slice(0,5)}

/* ---------- projects ---------- */
const P=()=>C.P||[];
const pName=p=>X(p.name),pLoc=p=>X(p.loc);
const fd=x=>FA?String(x).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]):String(x);
const delv=p=>{const d=X(p.del);return /اماده|آماده|ready/i.test(FA?d:p.del.en)?"":T("، تحویل ",", delivery ")+d};
const stg=p=>p.stage==="ready"?T("آماده تحویل","ready"):p.stage==="build"?T("در حال ساخت","under construction"):T("نامشخص","unknown");
const pPrice=p=>p.min?(p.max&&p.max!==p.min?T(`از ${eur(p.min)} تا ${eur(p.max)}`,`from ${eur(p.min)} to ${eur(p.max)}`):eur(p.min)):T("قیمت در استعلام","price on request");
function pLine(p,i,kid){
 if(kid)return`🏠 ${p.code}: ${T("یه خونه تو ","a home in ")}${pLoc(p).split(/[،,]/)[0]}${p.min?T("، از "," from ")+eurW(p.min):""}${T("، "+(p.stage==="ready"?"همین الان آماده‌ست":"داره ساخته می‌شه"),", "+(p.stage==="ready"?"ready now":"still being built"))}${p.nAv?T("، "+nf(p.nAv)+" تا واحد خالی داره",", "+p.nAv+" free units"):""}.`;
 return`${i!=null?(FA?nf(i+1):i+1)+") ":""}${p.code} · ${pName(p)} · ${pLoc(p)}\n   💶 ${pPrice(p)}${p.ppm?T(" · هر متر ≈ "," · ≈ ")+eur(p.ppm)+T(""," /m²"):""} · 🛏 ${fd(p.beds)} · 📐 ${X(p.size)}\n   🏗 ${stg(p)}${delv(p)} · ${T("واحد موجود","Available")}: ${nf(p.nAv)}/${nf(p.nU)}\n   🛂 ${X(p.gvL)}`}
const REG={riviera:["ریویرا","کنار دریا","نزدیک دریا","ساحل","لب دریا","دریا","riviera","seaside","near the sea","by the sea","beach","sea view"],center:["مرکز آتن","مرکز شهر","وسط شهر","مرکز","centre","center","downtown","city centre"],north:["شمال آتن","شمال","north"],south:["جنوب آتن","جنوب","south"],piraeus:["پیرئوس","پیرائوس","پیره","piraeus","pireas"],west:["غرب آتن","غرب","west"],east:["شرق آتیکا","شرق آتن","شرق","east"],thess:["تسالونیکی","تسالونیک","سالونیک","thessaloniki","salonica","saloniki"],other:["جزیره","جزایر","island","islands","شهرستان"]};
let AIX=null;
function areaIdx(){if(AIX)return AIX;AIX=[];const seen=new Set();
 for(const p of P()){const en=String((p.loc&&p.loc.en)||"").replace(/^(athens|east attica)\s+/i,"").replace(/\s*riviera$/i,"");
  en.split(/\s*[-/()]\s*|\s{2,}/).concat([en]).forEach(n=>{n=norm(n).replace(/ riviera$/,"").trim();if(n.length>=4&&!/^(athens|centre|center|city|historic|city centre|central athens)$/.test(n)&&!seen.has("e"+n)){seen.add("e"+n);AIX.push([n,en])}});
  const fa=norm(String((p.loc&&p.loc.fa)||"").split("،")[0]);if(fa.length>=3&&!/^(اتن|مرکز اتن|جنوب اتن|شمال اتن)$/.test(fa)&&!seen.has("f"+fa)){seen.add("f"+fa);AIX.push([fa,en])}}
 AIX.sort((a,b)=>b[0].length-a[0].length);return AIX}
const PW=["پروژه","ملک","املاک","خونه","خانه","اپارتمان","آپارتمان","واحد","ویلا","پنت هاوس","مزونت","استودیو","سوییت","گزینه","فایل","property","properties","project","projects","apartment","flat","flats","home","homes","house","villa","penthouse","studio","listing","options","unit","units"];
const LW=["معرفی کن","معرفی","پیشنهاد","نشون بده","نشان بده","لیست","فهرست","چی داری","چی دارین","چه پروژه","کدوم پروژه","کدام پروژه","چند تا","show","list","suggest","recommend","what do you have","find"];
function filters(qn){const f={};
 const a=amounts(qn).filter(x=>x.c!=="IRT"||x.v>1e8).map(eurOf).filter(v=>v>=30000&&v<=2e7);
 if(a.length>=2&&has(qn,"بین","از","between","from")){f.lo=Math.min(a[0],a[1]);f.hi=Math.max(a[0],a[1])}
 else if(a.length){if(has(qn,"بالای","بیشتر از","بالاتر از","حداقل","over","above","more than","at least","min"))f.lo=a[0];else f.hi=a[0]}
 let m=qn.match(/(\d)\s?(خواب|خوابه|اتاق|bed|beds|bedroom|bedrooms|br)/);if(!m){const w=qn.match(/(یک|یه|دو|سه|چهار|پنج) ?(خواب|خوابه|اتاق)/);if(w)m=[0,FW[w[1]]]}
 if(m)f.beds=+m[1];if(has(qn,"استودیو","studio"))f.beds=0;
 if(has(qn,"اماده تحویل","اماده","کلید","تحویل فوری","ready","completed","move in"))f.stage="ready";
 if(has(qn,"در حال ساخت","پیش فروش","زیر ساخت","off plan","off-plan","under construction"))f.stage="build";
 if(has(qn,"گلدن ویزا دار","گلدن ویزادار","با گلدن ویزا","واجد گلدن","مناسب گلدن","شامل گلدن","golden visa eligible","with golden visa","eligible"))f.gv=true;
 if(has(qn,"تایید شده","تأیید شده","verified"))f.gvv=true;
 if(has(qn,"اجاره","rent","rental","درامد","income"))f.goal="rent";
 for(const [r,ws] of Object.entries(REG))if(has(qn,...ws)){f.reg=r;break}
 for(const [n,en] of areaIdx())if(kre(n).test(qn)){f.area=en;break}
 if(has(qn,"ارزانترین","ارزان ترین","ارزونترین","ارزون ترین","کمترین قیمت","cheapest","lowest price"))f.sort="cheap";
 if(has(qn,"گرانترین","گران ترین","گرونترین","گرون ترین","لوکس ترین","لوکسترین","most expensive","luxury","luxurious"))f.sort="exp";
 if(has(qn,"بزرگترین","بزرگ ترین","بیشترین متراژ","biggest","largest"))f.sort="big";
 if(has(qn,"زودترین","زودتر تحویل","earliest","soonest"))f.sort="soon";
 if(has(qn,"قیمت هر متر","هر متر","ارزانترین متری","per m2","per square","price per"))f.sort=f.sort||"ppm";
 let n=qn.match(/(\d{1,2}) ?(تا|مورد|پروژه|گزینه|options|projects)/);if(n&&+n[1]<=15)f.n=+n[1];
 if(has(qn,"همه","همشون","همه رو","all of them","all"))f.n=10;
 return f}
function search(f){let r=P().filter(p=>p.nAv||p.stage);
 if(f.hi)r=r.filter(p=>p.min&&p.min<=f.hi*1.03);
 if(f.lo)r=r.filter(p=>(p.max||p.min)>=f.lo);
 if(f.beds!=null)r=r.filter(p=>(p.bedsA||[]).includes(f.beds)||(f.beds>=4&&(p.bedsA||[]).some(b=>b>=4)));
 if(f.stage)r=r.filter(p=>p.stage===f.stage);
 if(f.gvv)r=r.filter(p=>p.res==="yes");else if(f.gv)r=r.filter(p=>p.res!=="dev"&&(!f.hi||!p.gvMin||p.gvMin<=f.hi*1.03));
 if(f.goal==="rent")r=r.filter(p=>!p.goals||!p.goals.length||p.goals.includes("rent")||p.goals.includes("invest"));
 if(f.area)r=r.filter(p=>String((p.loc&&p.loc.en)||"").includes(f.area));
 else if(f.reg)r=r.filter(p=>p.reg===f.reg||(f.reg==="riviera"&&/glyfada|voula|vouliagmeni|faliro|alimos|elliniko|kavouri/i.test((p.loc&&p.loc.en)||"")));
 const av=p=>p.nAv?0:1;
 const so={cheap:(a,b)=>av(a)-av(b)||(a.min||9e9)-(b.min||9e9),exp:(a,b)=>(b.max||0)-(a.max||0),big:(a,b)=>((b.sz||[0,0])[1])-((a.sz||[0,0])[1]),ppm:(a,b)=>(a.ppm||9e9)-(b.ppm||9e9),soon:(a,b)=>(a.stage==="ready"?0:1)-(b.stage==="ready"?0:1)||String(a.del.en).localeCompare(String(b.del.en))};
 const inb=p=>f.hi&&p.min>f.hi?1:0;
 r.sort(so[f.sort]||(f.hi?(a,b)=>inb(a)-inb(b)||av(a)-av(b)||(b.min||0)-(a.min||0):(a,b)=>av(a)-av(b)||(a.min||9e9)-(b.min||9e9)));
 return r}
function gvNote(b){if(!b)return"";
 return b>=800000?T("✅ این بودجه به حد گلدن ویزای آتن و تسالونیکی (۸۰۰ هزار یورو، یک ملک حداقل ۱۲۰ متر) می‌رسد.","✅ This budget reaches the Athens/Thessaloniki Golden Visa level (€800k, one property of 120 m²+).")
 :b>=400000?T("🟡 با این بودجه گلدن ویزا خارج از آتیکا و تسالونیکی (۴۰۰ هزار) یا از مسیر تبدیل کاربری ۲۵۰ هزار یورویی ممکن است؛ در آتن از مسیر عادی نه.","🟡 Golden Visa is possible outside Attica/Thessaloniki (€400k) or via the €250k conversion route; not on the normal Athens route.")
 :b>=250000?T("🟡 با این بودجه گلدن ویزا فقط از مسیر تبدیل کاربری ۲۵۰ هزار یورویی ممکن است. خرید ملک و گلدن ویزا دو موضوع جدا هستند.","🟡 With this budget the Golden Visa is only possible via the €250k conversion route. Buying and the Golden Visa are separate things.")
 :T("ℹ️ این بودجه به حداقل گلدن ویزا نمی‌رسد، ولی خرید ملک برای سرمایه‌گذاری و اجاره کاملاً ممکن است.","ℹ️ This is below the Golden Visa minimum, but buying for investment and rental is entirely possible.")}
function fDesc(f){const b=[];if(f.hi)b.push(T("تا ","up to ")+eur(f.hi));if(f.lo)b.push(T("از ","from ")+eur(f.lo));if(f.beds!=null)b.push(f.beds?T(nf(f.beds)+" خواب",f.beds+" bed"):T("استودیو","studio"));if(f.area)b.push(f.area);else if(f.reg)b.push(X(C.RG[f.reg]||["",""]));if(f.stage)b.push(f.stage==="ready"?T("آماده تحویل","ready"):T("در حال ساخت","off-plan"));if(f.gvv)b.push(T("گلدن ویزای تأییدشده","verified Golden Visa"));else if(f.gv)b.push(T("گلدن ویزا","Golden Visa"));if(f.goal==="rent")b.push(T("مناسب اجاره","for rental"));return b.join(T("، ",", "))}
function listAnswer(f,style,page){
 const all=search(f),n=f.n||(style==="full"?5:3),st=(page||0)*n,show=all.slice(st,st+n);
 M.last={type:"list",f};M.list={f,all,n};M.page=page||0;
 const kid=style==="kid",d=fDesc(f);let o="";
 if(!all.length){
  o=T(`با این شرایط (${d||"همه"}) پروژهٔ موجودی در سایت پیدا نکردم 🙏`,`I found no listed project matching (${d||"all"}) 🙏`);
  const near=search({...f,hi:f.hi?f.hi*1.25:undefined,area:undefined,reg:f.area?f.reg:undefined,beds:undefined}).slice(0,3);
  if(near.length)o+="\n\n"+T("نزدیک‌ترین گزینه‌ها:\n","Closest options:\n")+near.map((p,i)=>pLine(p,i,kid)).join("\n");
  o+="\n\n"+T("کارشناس ما فایل‌های جدیدی دارد که هنوز روی سایت نیامده؛ از «ادامه در واتساپ» بپرسید.","Our advisors have new listings not yet on the site; ask via \"Continue on WhatsApp\".");
  if(f.hi)o="\n"+o,o=gvNote(f.hi)+o;
  return {text:o,chips:[[T("پروژه‌های ارزان‌تر","Cheaper projects"),T("ارزان‌ترین پروژه‌ها","cheapest projects")],[T("همهٔ مناطق","All areas"),T("پروژه‌های آماده تحویل","ready projects")]]}}
 if(!show.length)return{text:T("همهٔ گزینه‌ها را نشان دادم ✅ می‌خواهید شرط‌ها را عوض کنیم (منطقه، بودجه، تعداد خواب)؟","That's all of them ✅ Want to change the filters (area, budget, bedrooms)?"),chips:[]};
 if(page)o=T(`${nf(st+1)} تا ${nf(st+show.length)} از ${nf(all.length)} گزینه:\n\n`,`${st+1}–${st+show.length} of ${all.length}:\n\n`);
 else{if(f.hi)o=gvNote(f.hi)+"\n\n";o+=kid?T("چند تا خونهٔ خوب برات پیدا کردم 🏡:\n\n","I found some nice homes for you 🏡:\n\n"):T(`${nf(all.length)} پروژه${d?" ("+d+")":""} پیدا شد. ${all.length>show.length?"بهترین‌هایش":"اینها هستند"}:\n\n`,`${all.length} project${all.length>1?"s":""} found${d?" ("+d+")":""}. ${all.length>show.length?"Top picks":"Here they are"}:\n\n`)}
 o+=show.map((p,i)=>pLine(p,st+i,kid)).join(kid?"\n":"\n\n");
 if(style==="full"||f.hi){const why=show.map(p=>{const r=[];if(f.hi&&p.min){const d=Math.round((f.hi-p.min)/1000);r.push(d>0?T(nf(d)+" هزار یورو زیر بودجه",d+"k under budget"):d<0?T(nf(-d)+" هزار یورو بالاتر از بودجه (شاید با تخفیف)",(-d)+"k over budget (maybe negotiable)"):T("دقیقاً در حد بودجه","right at budget"))}if(p.stage==="ready")r.push(T("آماده","ready now"));if(p.res==="yes")r.push(T("گلدن ویزای تأییدشده","verified GV"));return r.length?p.code+": "+r.join(T("، ",", ")):""}).filter(Boolean);if(why.length&&!kid)o+="\n\n"+T("چرا این‌ها؟\n","Why these?\n")+why.join("\n")}
 o+="\n\n"+T("📷 عکس‌ها و جدول واحدها: کد را در صفحهٔ «پروژه‌ها» جستجو کنید. موجودی نهایی را کارشناس تأیید می‌کند.","📷 Photos and unit tables: search the code on the Projects page. Final availability is confirmed by an advisor.");
 const ch=[];if(all.length>st+show.length)ch.push([T("➕ گزینه‌های بیشتر","➕ More options"),T("بیشتر نشون بده","show more")]);
 if(show.length>=2)ch.push([T("⚖️ مقایسهٔ این‌ها","⚖️ Compare these"),show.slice(0,3).map(p=>p.code).join(T(" و "," and "))+T(" رو مقایسه کن"," compare")]);
 ch.push([T("📋 جزئیات ","📋 Details of ")+show[0].code,show[0].code+T(" رو کامل توضیح بده"," in full detail")]);
 if(!f.stage)ch.push([T("🔑 فقط آماده تحویل","🔑 Ready only"),T("فقط آماده تحویل","ready ones only")]);
 if(!kid)ch.push([T("🧸 مثل بچه‌ها بگو","🧸 Say it like I'm 5"),T("مثل بچه‌ها توضیح بده","explain like I'm 5")]);
 return {text:o,chips:ch.slice(0,5)}}

function projAnswer(p,style){M.last={type:"proj",codes:[p.code]};
 const kid=style==="kid";let o;
 const units=(p.units||[]).filter(u=>u[4]==="av"&&u[3]).sort((a,b)=>a[3]-b[3]);
 if(kid){o=`${X(pick("okid",OPEN.kid))}${p.code} ${T("یه ساختمونه تو","is a building in")} ${pLoc(p).split(/[،,]/)[0]} 🏢. ${p.stage==="ready"?T("ساختش تموم شده و آماده‌ست","It's finished and ready"):T("هنوز دارن می‌سازنش و "+X(p.del)+" تموم می‌شه","They're still building it; done by "+X(p.del))}. ${p.min?T("ارزون‌ترین خونه‌اش "+eurW(p.min)+"ه، یعنی حدود "+tmn(p.min)+".","Its cheapest home is "+eur(p.min)+", about "+tmn(p.min)+"."):""} ${p.nAv?T("الان "+nf(p.nAv)+" تا خونهٔ خالی داره که می‌شه خرید.","Right now "+p.nAv+" homes are free to buy."):T("فعلاً خونهٔ خالیِ اعلام‌شده نداره.","No free homes listed right now.")} ${p.res==="yes"?T("و با خریدنش می‌شه کارت اقامت هم گرفت 🪪 (برای واحدهای منتخب).","And buying it can bring a residence card 🪪 (selected units)."):p.res==="claim"?T("سازنده می‌گه با خریدنش کارت اقامت هم می‌دن، ولی وکیل باید چک کنه 🔍.","The builder says it can bring a residence card, but a lawyer must check 🔍."):T("هنوز معلوم نیست برای کارت اقامت مناسبه یا نه.","It's not yet clear if it works for a residence card.")}`;
  return{text:o,chips:[[T("📘 جزئیات کامل","📘 Full details"),p.code+T(" رو کامل توضیح بده"," full details")],[T("💰 هزینهٔ جانبی‌اش","💰 Its side costs"),T("هزینه جانبی ","side costs ")+(p.min?Math.round(p.min/1000)+T(" هزار یورو","k euro"):"")]]}}
 if(style==="short")return{text:pLine(p,null,false),chips:[[T("📘 جزئیات کامل","📘 Full details"),p.code+T(" کامل"," full details")]]};
 o=`🏢 ${p.code} · ${pName(p)}\n📍 ${pLoc(p)}\n💶 ${pPrice(p)}${p.min?" ("+T("حدود ","about ")+tmn(p.min)+")":""}${p.ppm?"\n📏 "+T("قیمت هر متر از ","Price per m² from ")+eur(p.ppm):""}\n🛏 ${T("خواب","Bedrooms")}: ${fd(p.beds)} · 📐 ${X(p.size)}\n🏗 ${stg(p)} · ${T("تحویل","Delivery")}: ${X(p.del)}\n🔑 ${T("واحد موجود","Available units")}: ${nf(p.nAv)} ${T("از","of")} ${nf(p.nU)}\n🛂 ${X(p.gvL)}${p.energy?"\n⚡ "+T("ردهٔ انرژی","Energy class")+": "+p.energy:""}`;
 if(units.length)o+="\n\n"+T("ارزان‌ترین واحدهای موجود:\n","Cheapest available units:\n")+units.slice(0,style==="full"?6:3).map(u=>`• ${FA?u[0]:TR("Unit")}${u[1]!=null?" · "+(u[1]?T(nf(u[1])+" خواب",u[1]+" bed"):T("استودیو","studio")):""}${u[2]?" · "+nf(u[2])+T(" متر"," m²"):""} · ${eur(u[3])}${u[5]&&FA?" · "+u[5]:""}`).join("\n");
 if(FA&&p.gvX)o+="\n\n🛂 "+p.gvX+(p.gvS?" "+p.gvS:"");
 if(style==="full"&&FA&&p.desc&&p.desc.length)o+="\n\n"+p.desc.filter(d=>d[1]&&!/قیمت/.test(d[0])).slice(0,6).map(d=>`${d[0]}: ${d[1]}`).join("\n");
 if(p.min&&(style==="full"||style==="example")){const c=costRows(p.min,1,false),tot=c.reduce((a,r)=>a+r[1],0);o+="\n\n"+T("💰 هزینهٔ جانبی تقریبی برای ارزان‌ترین واحد: ","💰 Approx. side costs for the cheapest unit: ")+eur(tot)+T(" (پیش از جولای ۲۰۲۷)"," (before July 2027)")}
 if(p.res==="claim")o+="\n\n"+T("⚠️ «به گفتهٔ سازنده» یعنی EuroTurk هنوز تأیید نکرده؛ پیش از خرید وکیل باید تأیید کند.","⚠️ \"Per developer\" means EuroTurk hasn't verified it yet; a lawyer must confirm before buying.");
 o+="\n\n"+T("📷 برای عکس‌ها، پلان واحدها و مقایسه، "+p.code+" را در صفحهٔ «پروژه‌ها» باز کنید.","📷 Open "+p.code+" on the Projects page for photos, units and comparison.");
 return{text:o,chips:[[T("🧸 مثل بچه‌ها بگو","🧸 Like I'm 5"),T("مثل بچه‌ها توضیح بده","explain like I'm 5")],style==="full"?null:[T("📘 کامل‌تر","📘 More detail"),T("کامل‌تر توضیح بده","explain in full detail")],[T("💰 هزینهٔ جانبی","💰 Side costs"),p.min?T("هزینه جانبی ","side costs ")+Math.round(p.min/1000)+T(" هزار یورو","k euro"):T("هزینه‌های جانبی","side costs")],[T("🔎 پروژه‌های مشابه","🔎 Similar projects"),T("پروژه‌های ","projects in ")+X(C.RG[p.reg]||["",""])+(p.min?T(" تا "," up to ")+Math.round(p.min*1.2/1000)+T(" هزار یورو","k euro"):"")]].filter(Boolean)}}

function compareAnswer(ps,style){M.last={type:"cmp",codes:ps.map(p=>p.code)};
 const kid=style==="kid";
 const best=(f,lo)=>{const v=ps.filter(p=>f(p)!=null&&f(p)>0);if(!v.length)return null;return v.sort((a,b)=>lo?f(a)-f(b):f(b)-f(a))[0]};
 const ch=best(p=>p.min,1),pp=best(p=>p.ppm,1),bg=best(p=>p.sz&&p.sz[1],0),av=best(p=>p.nAv,0),rd=ps.find(p=>p.stage==="ready"),gv=ps.find(p=>p.res==="yes");
 if(kid){let o=T("بیا این خونه‌ها رو مثل مسابقه کنار هم بذاریم 🏁\n\n","Let's line these homes up like a race 🏁\n\n");
  if(ch)o+=T(`💰 ارزون‌ترین: ${ch.code}\n`,`💰 Cheapest: ${ch.code}\n`);if(bg)o+=T(`📐 بزرگ‌ترین: ${bg.code}\n`,`📐 Biggest: ${bg.code}\n`);if(rd)o+=T(`🔑 همین الان آماده: ${rd.code}\n`,`🔑 Ready now: ${rd.code}\n`);if(gv)o+=T(`🪪 کارت اقامتش مطمئن‌تره: ${gv.code}\n`,`🪪 Safest for a residence card: ${gv.code}\n`);if(av)o+=T(`🏠 بیشترین خونهٔ خالی: ${av.code}\n`,`🏠 Most free homes: ${av.code}\n`);
  o+=T("\nهیچ‌کدوم «بهترین» برای همه نیست؛ بستگی داره تو چی بیشتر دوست داری.","\nNone is \"best\" for everyone; it depends what you like most.");return{text:o,chips:[[T("📊 جدول کامل","📊 Full table"),ps.map(p=>p.code).join(T(" و "," and "))+T(" رو کامل مقایسه کن"," compare in full")]]}}
 const row=(lab,f)=>lab+"\n"+ps.map(p=>"   "+p.code+": "+f(p)).join("\n");
 let o=T("⚖️ مقایسهٔ ","⚖️ Comparing ")+ps.map(p=>p.code).join(T(" و "," and "))+"\n\n"+[
  row(T("📍 منطقه","📍 Area"),pLoc),row(T("💶 قیمت","💶 Price"),pPrice),row(T("📏 هر متر از","📏 Per m² from"),p=>p.ppm?eur(p.ppm):"—"),row(T("📐 متراژ","📐 Size"),p=>X(p.size)),row(T("🛏 خواب","🛏 Bedrooms"),p=>fd(p.beds)),row(T("🏗 مرحله و تحویل","🏗 Stage & delivery"),p=>stg(p)+T("، ",", ")+X(p.del)),row(T("🔑 واحد موجود","🔑 Available"),p=>nf(p.nAv)+"/"+nf(p.nU)),row(T("🛂 گلدن ویزا","🛂 Golden Visa"),p=>X(p.gvL).replace(/^(گلدن ویزا|Golden Visa|黄金签证|الإقامة الذهبية)[:：]\s*/,""))].join("\n\n");
 const v=[];if(ch)v.push(T("ارزان‌ترین ورود: ","Lowest entry price: ")+ch.code);if(pp)v.push(T("ارزان‌ترین قیمت هر متر: ","Best price per m²: ")+pp.code);if(rd)v.push(T("آماده تحویل: ","Ready now: ")+rd.code);if(gv)v.push(T("گلدن ویزای تأییدشده: ","Verified Golden Visa: ")+gv.code);
 if(v.length)o+="\n\n"+T("🏁 جمع‌بندی:\n","🏁 Summary:\n")+v.map(x=>"• "+x).join("\n");
 o+="\n\n"+T("برای مقایسهٔ تصویری، این‌ها را با ⚖ در صفحهٔ «مقایسه» کنار هم بگذارید.","For a visual comparison, add them with ⚖ on the Compare page.");
 return{text:o,chips:[[T("🧸 مثل بچه‌ها","🧸 Like I'm 5"),T("مثل بچه‌ها توضیح بده","explain like I'm 5")],...ps.slice(0,2).map(p=>[T("📋 ","📋 ")+p.code,p.code+T(" رو کامل توضیح بده"," in full detail")])]}}

/* ---------- calculators ---------- */
function costRows(pe,n,after){n=Math.max(1,n||1);return[
 [T(after?"مالیات انتقال ۱۵٪ (غیراروپایی‌ها از جولای ۲۰۲۷)":"مالیات انتقال (~۳٫۰۹٪)",after?"Transfer tax 15% (non-EU, from July 2027)":"Transfer tax (~3.09%)"),pe*(after?.15:.0309)],
 [T("وکیل (~۱٪ + مالیات)","Lawyer (~1% + VAT)"),pe*.0124],[T("محضر (~۱٪)","Notary (~1%)"),pe*.01],[T("ثبت سند (~۰٫۶٪)","Land registry (~0.6%)"),pe*.006],
 [T(`هزینهٔ دولتی گلدن ویزا (${nf(n)} نفر)`,`Golden Visa state fees (${n} people)`),pe>=250000?2000+(n-1)*150:0],[T("ترجمه، تأیید مدارک، کد مالیاتی","Translations, legalisation, tax number"),600+n*100]].filter(r=>r[1]>0)}
function costAnswer(pe,qn,style){M.last={type:"cost",v:pe};
 const n=(()=>{const m=qn.match(/(\d{1,2}) ?(نفر|نفره|people|persons)/);return m?+m[1]:1})();
 const r1=costRows(pe,n,false),r2=costRows(pe,n,true),t1=r1.reduce((a,r)=>a+r[1],0),t2=r2.reduce((a,r)=>a+r[1],0);
 if(style==="kid")return{text:T(`🧮 فرض کن یه خونهٔ ${eurW(pe)}یی می‌خری. علاوه بر خود خونه، باید حدود ${eurW(t1)} هم برای مالیات و وکیل و دفترخونه بدی؛ یعنی از هر ۱۰۰ یورو، تقریباً ${nf(Math.round(t1/pe*100))} یوروی اضافه. اگه بعد از تابستون ۲۰۲۷ بخری، این عدد می‌شه حدود ${eurW(t2)} 😮. پس زودتر خریدن ارزون‌تره!`,`🧮 Say you buy a ${eur(pe)} home. On top of it you pay about ${eur(t1)} for tax, lawyer and notary: about ${Math.round(t1/pe*100)} extra euros for every 100. Buy after summer 2027 and it becomes about ${eur(t2)} 😮. So buying earlier is cheaper!`),chips:[[T("📘 ریز کامل","📘 Full breakdown"),T("هزینه جانبی کامل ","full side costs ")+Math.round(pe/1000)+T(" هزار یورو","k euro")]]};
 if(style==="simple"||style==="short")return{text:T(`🧮 خلاصه و ساده: روی ملک ${eurW(pe)}یی، حدود ${eurW(t1)} هزینهٔ جانبی میاد (یعنی تقریباً ${nf(Math.round(t1/pe*100))}٪ روی قیمت). پس کلاً حدود ${eurW(pe+t1)} لازم دارید، یعنی نزدیک ${tmn(pe+t1)}.\n\nاگر سند بعد از ۱ جولای ۲۰۲۷ امضا شود، هزینهٔ جانبی می‌شود حدود ${eurW(t2)}؛ پس زودتر خریدن به‌صرفه‌تر است.`,`🧮 Simply put: a ${eur(pe)} property comes with about ${eur(t1)} in side costs (about ${Math.round(t1/pe*100)}% on top), so about ${eur(pe+t1)} in total, roughly ${tmn(pe+t1)}.\n\nIf the deed is signed after 1 July 2027, side costs become about ${eur(t2)}, so buying earlier is cheaper.`),chips:[[T("📘 ریز کامل","📘 Full breakdown"),T("هزینه جانبی کامل ","full side costs ")+Math.round(pe/1000)+T(" هزار یورو","k euro")],[T("🧸 مثل بچه‌ها","🧸 Like I'm 5"),T("مثل بچه‌ها توضیح بده","explain like I'm 5")]]};
 let o=T(`🧮 هزینه‌های جانبی تقریبی برای ملک ${eur(pe)} (${nf(n)} نفر در پرونده):\n\n`,`🧮 Approximate side costs for a ${eur(pe)} property (${n} on the file):\n\n`)+r1.map(r=>"• "+r[0]+": "+eur(r[1])).join("\n")+
  T(`\n\nجمع هزینهٔ جانبی: ${eur(t1)} (حدود ${nf((t1/pe*100).toFixed(1))}٪)\nجمع کل با ملک: ${eur(pe+t1)} ≈ ${tmn(pe+t1)} ≈ ${usd(pe+t1)}`,`\n\nSide costs total: ${eur(t1)} (about ${(t1/pe*100).toFixed(1)}%)\nGrand total: ${eur(pe+t1)} ≈ ${tmn(pe+t1)} ≈ ${usd(pe+t1)}`)+
  T(`\n\n⚠️ اگر سند بعد از ۱ جولای ۲۰۲۷ امضا شود (خریدار غیراروپایی): جمع هزینهٔ جانبی حدود ${eur(t2)}؛ یعنی ${eur(t2-t1)} بیشتر.`,`\n\n⚠️ If the deed is signed after 1 July 2027 (non-EU buyer): side costs about ${eur(t2)}, i.e. ${eur(t2-t1)} more.`)+
  "\n\n"+gvNote(pe)+T("\n\nاین‌ها تخمین‌اند؛ نوسازهای مشمول مالیات بر ارزش افزوده و هزینهٔ دقیق را وکیل تأیید می‌کند. برای تعداد نفرات بنویسید مثلاً «۴ نفر».","\n\nThese are estimates; VAT new builds and exact fees are confirmed by the lawyer. Add the family size, e.g. \"4 people\".");
 return{text:o,chips:[[T("🧸 ساده‌اش کن","🧸 Make it simple"),T("مثل بچه‌ها توضیح بده","explain like I'm 5")],[T("🏠 پروژه‌های این بودجه","🏠 Projects at this budget"),T("پروژه تا ","projects up to ")+Math.round(pe*1.05/1000)+T(" هزار یورو","k euro")],[T("📈 درآمد اجاره‌اش","📈 Its rental income"),T("اجاره ملک ","rent for ")+Math.round(pe/1000)+T(" هزار یورو","k euro")]]}}
function rentAnswer(pe,style){M.last={type:"rent",v:pe};
 const lo=pe*.03,hi=pe*.05,mid=pe*.04;
 if(style==="kid")return{text:T(`🍏 اگه یه خونهٔ ${eurW(pe)}یی بخری و بدی دست یه خانواده که توش زندگی کنن، هر ماه حدود ${nf(Math.round(lo/12))} تا ${nf(Math.round(hi/12))} یورو بهت می‌دن. البته یه کم ازش مالیات و خرج ساختمونه، و هیچ‌کس قول نمی‌ده همیشه همین‌قدر باشه.`,`🍏 If you buy a ${eur(pe)} home and let a family live there, they'd pay you about ${eur(lo/12)}–${eur(hi/12)} a month. Some goes to tax and building costs, and nobody can promise it stays the same.`),chips:[]};
 if(style==="simple"||style==="short")return{text:T(`📈 خلاصه: ملک ${eurW(pe)}یی اگر بلندمدت اجاره داده شود، معمولاً ماهی حدود ${nf(Math.round(lo/12))} تا ${nf(Math.round(hi/12))} یورو اجاره می‌آورد (تخمین، قبل از مالیات و هزینه‌ها). Airbnb برای ملک گلدن ویزا ممنوع است.`,`📈 In short: a ${eur(pe)} property let long-term usually brings about ${eur(lo/12)}–${eur(hi/12)} a month (estimate, before tax and costs). Airbnb is banned for Golden Visa property.`),chips:[[T("📘 کامل","📘 Full"),T("اجاره ملک ","rent for ")+Math.round(pe/1000)+T(" هزار یورو کامل","k euro in full detail")]]};
 const o=T(`📈 تخمین درآمد اجارهٔ بلندمدت برای ملک ${eur(pe)}:\n\n• بازده ناخالص ۳ تا ۵٪ ← سالانه ${eur(lo)} تا ${eur(hi)}\n• ماهانه حدود ${eur(lo/12)} تا ${eur(hi/12)} (≈ ${tmn(lo/12)} تا ${tmn(hi/12)})\n• با ۴٪: ماهی حدود ${eur(mid/12)}\n\nاز این عدد مالیات اجاره (پلکانی، از ۱۵٪)، ENFIA، شارژ و ماه‌های خالی کم می‌شود؛ خالص معمولاً ۲۰ تا ۳۰٪ کمتر است.\n\n⚠️ تخمین بازار است، نه تضمین. اجارهٔ کوتاه‌مدت (Airbnb) برای ملک گلدن ویزا ممنوع است.`,`📈 Long-term rental estimate for a ${eur(pe)} property:\n\n• Gross yield 3–5% → ${eur(lo)}–${eur(hi)} a year\n• About ${eur(lo/12)}–${eur(hi/12)} a month (≈ ${tmn(lo/12)}–${tmn(hi/12)})\n• At 4%: about ${eur(mid/12)} a month\n\nRental tax (progressive, from 15%), ENFIA, charges and empty months come off; net is usually 20–30% lower.\n\n⚠️ A market estimate, not a promise. Short-term rental (Airbnb) is banned for Golden Visa property.`);
 return{text:o,chips:[[T("🧸 مثل بچه‌ها","🧸 Like I'm 5"),T("مثل بچه‌ها توضیح بده","explain like I'm 5")],[T("🏠 پروژه‌های مناسب اجاره","🏠 Projects for rental"),T("پروژه مناسب اجاره تا ","rental projects up to ")+Math.round(pe*1.05/1000)+T(" هزار یورو","k euro")]]}}
function fxAnswer(a){const e=eurOf(a);
 const lines=[a.c!=="EUR"?"€ "+T("یورو","euro")+": "+eur(e):null,a.c!=="IRT"?"🇮🇷 "+T("تومان","toman")+": "+tmn(e):null,a.c!=="USD"?"$ "+T("دلار","dollar")+": "+usd(e):null].filter(Boolean);
 return{text:T(`💱 ${a.c==="EUR"?eur(a.v):a.c==="USD"?"$"+Math.round(a.v).toLocaleString("en-US"):tmn(e)} برابر است با:\n`,`💱 ${a.c==="EUR"?eur(a.v):a.c==="USD"?"$"+Math.round(a.v).toLocaleString("en-US"):tmn(e)} equals:\n`)+lines.join("\n")+T(`\n\n${C.rates.live?"نرخ زنده بازار آزاد (هر ۲ دقیقه به‌روز می‌شود)":"نرخ مرجع سایت (زنده نیست)"}: هر یورو ≈ ${nf(Math.round(C.rates.eurirt||316200))} تومان و ${fd(C.rates.eurusd||1.1)} دلار. نرخ واقعی را هنگام انتقال از صرافی بپرسید.`,`\n\n${C.rates.live?"Live free-market rate (updated every 2 minutes)":"Site reference rate (not live)"}: €1 ≈ ${Math.round(C.rates.eurirt||316200).toLocaleString("en-US")} toman and $${C.rates.eurusd||1.1}. Ask your exchange for the real rate when transferring.`),
  chips:e>=50000?[[T("🏠 پروژه‌های این بودجه","🏠 Projects at this budget"),T("پروژه تا ","projects up to ")+Math.round(e/1000)+T(" هزار یورو","k euro")]]:[]}}

/* ---------- small talk ---------- */
const MENU=()=>T("کارهایی که از من برمی‌آید:\n• توضیح گلدن ویزا، خانواده، مدارک، مالیات، اجاره، مدرسه، زندگی در یونان و ...\n• هر توضیحی را به چند شکل: «مثل بچه‌ها»، «ساده»، «خلاصه»، «کامل»، «قدم‌به‌قدم»، «با مثال»، «مزایا و معایب»\n• پیدا کردن پروژه با بودجه، منطقه، تعداد خواب، آماده یا در حال ساخت\n• توضیح کامل یک پروژه با کد GR و مقایسهٔ چند پروژه\n• حساب هزینهٔ جانبی، درآمد اجاره و تبدیل یورو به تومان\n\nمثلاً بنویسید: «گلدن ویزا رو مثل بچه‌ها توضیح بده» یا «۲ خوابه نزدیک دریا تا ۴۰۰ هزار».","What I can do:\n• Explain the Golden Visa, family, documents, tax, rental, schools, living in Greece...\n• Any answer in several styles: \"like I'm 5\", \"simple\", \"short\", \"full detail\", \"step by step\", \"with an example\", \"pros and cons\"\n• Find projects by budget, area, bedrooms, ready or off-plan\n• Full details of a project by GR code and comparisons\n• Side costs, rental income and euro↔toman conversion\n\nTry: \"explain the Golden Visa like I'm 5\" or \"2-bed near the sea up to 400k\".");
const MCHIPS=()=>[[T("🧸 گلدن ویزا مثل بچه‌ها","🧸 Golden Visa like I'm 5"),T("گلدن ویزا رو مثل بچه‌ها توضیح بده","explain the golden visa like I'm 5")],[T("👣 مراحل قدم‌به‌قدم","👣 Steps"),T("مراحل گرفتن اقامت قدم به قدم","golden visa steps step by step")],[T("🏠 پروژه تا ۴۰۰ هزار","🏠 Projects up to 400k"),T("پروژه تا ۴۰۰ هزار یورو","projects up to 400k euro")],[T("💰 هزینهٔ جانبی ۳۰۰ هزار","💰 Side costs for 300k"),T("هزینه جانبی ۳۰۰ هزار یورو","side costs 300k euro")]];
function small(qn){
 const words=qn.split(" ").length;
 if(words<=4&&has(qn,"سلام","درود","هلو","سلام علیکم","وقت بخیر","صبح بخیر","عصر بخیر","شب بخیر","hi","hello","hey","salam","good morning","good evening")){M.greeted=true;
  return{text:X(pick("hi",[[ "سلام، خوش آمدید 🌿 من دستیار EuroTurk Capital هستم. هدف شما بیشتر اقامت اروپاست، سرمایه‌گذاری و درآمد یورویی، یا هر دو؟","Hello and welcome 🌿 I'm the EuroTurk Capital assistant. Is your goal mainly European residency, investment and euro income, or both?"],["سلام! خوشحالم که اینجایید 😊 هر سؤالی دربارهٔ ملک و اقامت یونان دارید بپرسید؛ می‌توانم ساده، کامل یا حتی مثل قصه توضیح بدهم.","Hi! Glad you're here 😊 Ask anything about Greek property and residency; I can explain simply, in full, or even like a story."],["درود 🙂 برای شروع بگویید دنبال چه هستید: اقامت خانواده، درآمد اجاره، یا یک خانه برای زندگی؟","Hello 🙂 To start, what are you after: family residency, rental income, or a home to live in?"]])),chips:[[T("اقامت اروپا","EU residency"),T("هدفم اقامت اروپا برای خانواده است","my goal is EU residency for my family")],[T("درآمد یورویی","Euro income"),T("هدفم سرمایه‌گذاری و درآمد اجاره است","my goal is investment and rental income")],[T("هر دو","Both"),T("هم اقامت می‌خواهم هم سرمایه‌گذاری","I want both residency and investment")],[T("چه کارهایی بلدی؟","What can you do?"),T("چه کارهایی می‌تونی بکنی","what can you do")]]}}
 if(words<=6&&has(qn,"مرسی","ممنون","ممنونم","سپاس","تشکر","دمت گرم","دستت درد نکنه","thanks","thank you","thx","merci","mamnoon")){
  return{text:X(pick("ty",[["خواهش می‌کنم 🌸 هر وقت سؤال دیگری داشتید در خدمتم.","You're welcome 🌸 Ask any time."],["قربان شما 🙏 اگر خواستید یکی از پروژه‌ها را کامل بررسی کنیم، کدش را بفرستید.","My pleasure 🙏 Send a project code if you'd like a full review."],["خوشحالم که مفید بود 😊 برای قدم بعدی می‌توانید با «ادامه در واتساپ» با کارشناس صحبت کنید.","Glad it helped 😊 For the next step you can talk to an advisor via WhatsApp."]])),chips:[]}}
 if(words<=6&&has(qn,"خداحافظ","بای","فعلا","bye","goodbye","see you"))return{text:T("خدانگهدار 👋 موفق باشید؛ هر وقت برگشتید، همین‌جا هستم.","Goodbye 👋 I'll be right here when you're back."),chips:[]};
 if(has(qn,"تو کی هستی","تو کی","شما ربات","ربات","هوش مصنوعی","ادمی","آدمی","انسانی","are you human","are you a bot","are you ai","who are you","your name","اسمت"))
  return{text:T("من دستیار هوشمند سایت EuroTurk Capital هستم 🤖؛ آدم نیستم ولی اطلاعات سایت، پروژه‌ها و قوانین گلدن ویزای یونان را می‌دانم. برای تصمیم نهایی، کارشناسان واقعی ما در واتساپ هستند.\n\n","I'm the EuroTurk Capital site assistant 🤖; not a human, but I know the site, our projects and the Greek Golden Visa rules. Real advisors are on WhatsApp for final decisions.\n\n")+MENU(),chips:MCHIPS()};
 if(has(qn,"چیکار میتونی","چه کار میتونی","چه کارهایی","چی بلدی","کمک","راهنما","راهنمایی","منو","help","what can you do","menu","options"))return{text:MENU(),chips:MCHIPS()};
 return null}

/* ---------- main ---------- */
function reply(q,ctx){C=ctx||{};FA=(C.L||"fa")==="fa";M.turns++;
 const qn=norm(q);if(!qn)return{text:T("سؤالتان را بنویسید 🙂","Type your question 🙂"),chips:MCHIPS()};
 let style=styleOf(qn);
 if(style==="other"){const order=["kid","example","steps","simple","full","pros"];style=order[(order.indexOf(M.style)+1)%order.length]}
 const st=style||"normal";
 const out=(r,s)=>{M.style=s||st;r.chips=(r.chips||[]).filter(Boolean);return r};
 if(/(\+|00)?\d[\d\s-]{8,}\d/.test(qn.replace(/gr ?-? ?\d{3}/g,""))&&!amounts(qn).length)return out({text:T("📵 شمارهٔ شما در این گفتگو ذخیره نمی‌شود. لطفاً با دکمهٔ «ادامه در واتساپ» زیر همین پیام برای کارشناس بفرستید تا تماس بگیرند.","📵 Your number isn't stored in this chat. Please send it to an advisor with the WhatsApp button below."),chips:[]});
 const sm=small(qn);if(sm)return out(sm,"normal");
 if(has(qn,"ترکیه","turkey","turk","استانبول","istanbul","انتالیا","antalya","ازمیر","izmir"))return out({text:T("🇹🇷 این سایت فقط مخصوص یونان است. برای املاک و اقامت ترکیه، در واتساپ پیام بدهید تا سایت ترکیهٔ شرکت را برایتان بفرستند.\n\nاگر بین یونان و ترکیه مرددید، فرق اصلی این است که کارت اقامت یونان سفر بدون ویزا در شینگن را ممکن می‌کند.","🇹🇷 This site covers Greece only. For Turkish property and residency, message us on WhatsApp for the company's Turkey website.\n\nIf you're torn between the two: a Greek residence card allows visa-free Schengen travel."),chips:[[T("یونان در مقایسه با کشورهای دیگر","Greece vs other countries"),X(byId("compare_c").t)]]});
 // project codes
 const codes=[...new Set((q.toUpperCase().replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).match(/GR\s?-?\s?\d{1,3}/g)||[]).map(c=>"GR-"+c.replace(/\D/g,"").padStart(3,"0")))];
 if(codes.length){const ps=codes.map(c=>P().find(p=>p.code===c)).filter(Boolean),miss=codes.filter(c=>!P().some(p=>p.code===c));
  if(!ps.length)return out({text:T(`${miss.join("، ")} در حال حاضر روی سایت نیست (ممکن است تکمیل نشده یا موقتاً پنهان باشد). کارشناس ما می‌تواند وضعیتش را بگوید.`,`${miss.join(", ")} isn't on the site right now (it may be incomplete or temporarily hidden). An advisor can tell you its status.`),chips:[]});
  if(ps.length>1)return out(compareAnswer(ps.slice(0,4),st));
  if(has(qn,"هزینه","خرج","cost","fees")&&ps[0].min)return out(costAnswer(ps[0].min,qn,st));
  if(has(qn,"اجاره","درامد","rent","income")&&ps[0].min)return out(rentAnswer(ps[0].min,st));
  return out(projAnswer(ps[0],st))}
 // "more" after a list
 if(M.list&&/^(بیشتر|باز هم|بازم|بقیه|بعدی|ادامه|more|next|show more|بیشتر نشون بده|بیشتر نشان بده|گزینه های بیشتر|بیشتر بگو)( .*)?$/.test(qn)&&!has(qn,"توضیح","explain"))return out(listAnswer(M.list.f,st,M.page+1));
 if(M.list&&M.last&&M.last.type==="list"&&has(qn,"فقط اماده تحویل","فقط اماده","ready ones only","only ready"))return out(listAnswer({...M.list.f,stage:"ready"},st,0));
 // money-based intents
 const am=amounts(qn);
 if(am.length){const e=eurOf(am[0]);
  if(has(qn,"چند تومن","چند تومان","به تومان","به تومن","تومنی","چند دلار","به دلار","چند یورو","به یورو","تبدیل","in toman","in euro","in dollars","convert","how much is"))return out(fxAnswer(am[0]));
  if(has(qn,"هزینه جانبی","هزینه های جانبی","هزینه خرید","هزینه","خرج","مالیات","side cost","costs","fees","cost"))return out(costAnswer(e,qn,st));
  if(has(qn,"اجاره","درامد","بازده","سود","rent","rental","income","yield")&&!has(qn,...LW,"پروژه","پروژه ها","project","projects"))return out(rentAnswer(e,st))}
 // project search
 const f=filters(qn),fk=Object.keys(f).filter(k=>k!=="n"&&k!=="sort");
 const wantList=has(qn,...PW)||has(qn,...LW)||(f.hi&&has(qn,"دارم","داریم","بودجه","بودجم","بودجمون","پولم","پول دارم","سرمایه دارم","budget","i have","we have","got"))||(f.hi&&!topicScores(qn).some(x=>x[1]>=3))||(f.beds!=null)||(f.sort&&fk.length===0);
 if(wantList&&(fk.length||f.sort||has(qn,...LW))&&!has(qn,"مدارک","documents"))return out(listAnswer(f,st,0));
 // knowledge topics
 const qt=stripStyle(qn),sc=qt?topicScores(qt):[];
 if(sc.length){const t=sc[0][0];M.last={type:"topic",ids:[t.id]};let txt=renderTopic(t,st);
  if(st==="normal"&&sc[1]&&sc[1][1]>=Math.max(2.5,sc[0][1]*.8)&&sc[1][0].id!==t.id){txt+="\n\n"+renderTopic(sc[1][0],"normal",true);M.last.ids.push(sc[1][0].id)}
  if(st==="normal")txt+=X(pick("cl",CLOSE));
  if(f.hi&&st!=="kid"){const r=search(f).slice(0,2);if(r.length)txt+="\n\n"+T("🏠 با بودجهٔ شما، مثلاً:\n","🏠 Within your budget, e.g.:\n")+r.map(p=>pLine(p,null,false)).join("\n\n")}
  return out({text:txt,chips:topicChips(t,st)})}
 // follow-up on the last answer with a new style
 if((style||has(qn,...FOLLOW))&&M.last){const L0=M.last;
  if(L0.type==="topic"){const t=byId(L0.ids[0]);return out({text:renderTopic(t,st),chips:topicChips(t,st)})}
  if(L0.type==="proj"){const p=P().find(p=>p.code===L0.codes[0]);if(p)return out(projAnswer(p,st==="normal"?"full":st))}
  if(L0.type==="cmp"){const ps=L0.codes.map(c=>P().find(p=>p.code===c)).filter(Boolean);if(ps.length)return out(compareAnswer(ps,st))}
  if(L0.type==="list")return out(listAnswer(L0.f,st,0));
  if(L0.type==="cost")return out(costAnswer(L0.v,qn,st));
  if(L0.type==="rent")return out(rentAnswer(L0.v,st))}
 if(style&&!M.last){const t=byId("gv");M.last={type:"topic",ids:["gv"]};return out({text:T("دربارهٔ چه موضوعی؟ فعلاً گلدن ویزا را همین‌طوری توضیح می‌دهم:\n\n","About which topic? Meanwhile, here's the Golden Visa that way:\n\n")+renderTopic(t,st),chips:topicChips(t,st)})}
 // area or filters only
 if(fk.length)return out(listAnswer(f,st,0));
 // fallback
 return out({text:X(pick("fb",[["این سؤال را دقیق متوجه نشدم 🤔 می‌شود کمی بازترش کنید؟ مثلاً بپرسید دربارهٔ اقامت، هزینه‌ها، اجاره، مدرسه یا یک پروژهٔ مشخص (با کد GR).","I didn't quite get that 🤔 Could you rephrase? For example ask about residency, costs, rental, schools or a project (by GR code)."],["برای این مورد جواب آماده‌ای ندارم و نمی‌خواهم حدس بزنم 🙏 برای اینکه اطلاعات دقیق و تأییدشده بگیرید، کارشناس مربوط باید بررسی کند؛ دکمهٔ «ادامه در واتساپ» زیر همین پیام است.","I don't have a ready answer for that and won't guess 🙏 An advisor can give you verified information; the WhatsApp button is right below."],["هوم، این یکی را نگرفتم 🙂 من دربارهٔ ملک و اقامت یونان، پروژه‌های سایت، هزینه‌ها و زندگی در یونان می‌دانم. یکی از پیشنهادهای زیر را امتحان کنید یا سؤال را جور دیگری بنویسید.","Hmm, I didn't catch that 🙂 I know about Greek property and residency, our projects, costs and life in Greece. Try a suggestion below or rephrase."]])),chips:MCHIPS()},"normal")}

/* a compact guide for the live AI (used in the Claude preview) */
function guide(){return KB().map(t=>t.id+": "+t.sum[1]+" | "+t.pts.map(p=>p[1]).join(" | ")).join("\n")}
window.ETCAI={reply,guide,norm,_m:M};
})();
