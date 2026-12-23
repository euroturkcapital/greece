/* «آموزش سایت» (#learn): the video, the lesson list, and the guided lessons that run on the real pages of the site.
   Downloaded only when the learn page or a lesson opens (learnLoad in main.js). Styles: learn.css.
   A link to #learn-<lesson> (learn-company, learn-work, learn-find, learn-cost, learn-roi) starts that lesson at once.
   Texts are fa/en here; tr/zh/ar come from js/i18n/<lang>.js, keyed by the English text. */
(function(){
let A=null,RUN=null;// A: helpers from main.js; RUN: the lesson on screen {k,i,st,ok}
const $=(s,r)=>(r||document).querySelector(s),KEY="etc_learn";
const done=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}};
const mark=k=>{const d=done();if(!d.includes(k)){d.push(k);try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}}};
const svg=(p,n)=>`<svg viewBox="0 0 24 24" width="${n||24}" height="${n||24}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const tab=k=>()=>{const b=$(`[data-tp2="${k}"]`);if(b&&!b.classList.contains("on"))b.click()};

/* A step: go = page, sel = the part to light up (none = a card in the middle), pre = runs before it is shown,
   ask + ev = something to try; the step says «آفرین» once that event happens inside the lit part. */
function LESSONS(){const F=A.F;return[
 {k:"company",c:"#e04848",ic:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.500-4 4.500-6 8-6s6.500 2 8 6"/>',
  t:F("شرکت ما چه شرکتی است؟","What kind of company are we?"),d:F("با یوروتورک کپیتال، خدمات و ارزش‌هایش آشنا شوید.","Meet EuroTurk Capital, its services and its values."),
  s:[{go:"about",sel:"#about .abg h2",t:F("یوروتورک کپیتال","EuroTurk Capital"),d:F("ما مشاور سرمایه‌گذاری بین‌المللی، ملک و اقامت هستیم و روی بازار یونان و ترکیه تمرکز داریم.","We advise on international investment, property and residency, with a focus on Greece and Turkey.")},
   {go:"about",sel:"#about .acard",t:F("مشخصات شرکت","Company profile"),d:F("نام برند، حوزهٔ فعالیت و راه‌های تماس رسمی ما این‌جاست. فقط از همین شماره و صفحه با ما در ارتباط باشید.","Our brand, what we do and our official contact details are here. Please reach us only through this number and page.")},
   {go:"about",sel:"#about .asrv",t:F("چه کارهایی برایتان انجام می‌دهیم","What we do for you"),d:F("از معرفی پروژه و تحلیل بازار تا همراهی در مراحل حقوقی خرید و اقامت.","From introducing projects and analysing the market to support with the legal steps of buying and residency.")},
   {go:"about",sel:"#about .avals",t:F("به چه چیزهایی پایبندیم","What we stand by"),d:F("قیمت، هزینه‌ها و شرایط هر پروژه را پیش از تصمیم، کامل و مکتوب می‌بینید.","You see every price, cost and condition in full and in writing before you decide.")},
   {go:"about",sel:"footer .fad",t:F("دفترهای ما","Our offices"),d:F("نشانی دفتر تهران و دفتر آتن پایین همهٔ صفحه‌ها نوشته شده است.","The addresses of our Tehran and Athens offices are at the bottom of every page.")}]},
 {k:"work",c:"#1faa59",ic:'<path d="M4 19h4v-5h4V9h4V4h4"/>',
  t:F("نحوهٔ کار ما چطور است؟","How do we work?"),d:F("پنج قدم، از اولین پیام تا کارت اقامت.","Five steps, from the first message to the residence card."),
  s:[{go:"process",sel:"#process .steps>div:nth-child(1)",t:F("قدم ۱: مشاورهٔ رایگان","Step 1: free consultation"),d:F("هدف، بودجه و شرایط خانواده‌تان را می‌شنویم و مسیر مناسب را پیشنهاد می‌دهیم.","We listen to your goal, budget and family situation and suggest the right route.")},
   {go:"process",sel:"#process .steps>div:nth-child(2)",t:F("قدم ۲: انتخاب ملک","Step 2: choosing a property"),d:F("پروژه‌های مناسب را با عکس، قیمت و واحدهای موجود کنار هم مقایسه می‌کنید.","You compare suitable projects side by side, with photos, prices and available units.")},
   {go:"process",sel:"#process .steps>div:nth-child(3)",t:F("قدم ۳: بازدید","Step 3: viewing"),d:F("ملک را حضوری می‌بینید یا با تماس تصویری از همان‌جا که هستید.","You see the property in person, or by video call from wherever you are.")},
   {go:"process",sel:"#process .steps>div:nth-child(4)",t:F("قدم ۴: قرارداد و پرداخت","Step 4: contract and payment"),d:F("بررسی سند، قرارداد و پرداخت با حضور وکیل انجام می‌شود.","Title checks, the contract and the payment are handled with a lawyer.")},
   {go:"process",sel:"#process .steps>div:nth-child(5)",t:F("قدم ۵: کارت اقامت","Step 5: residence card"),d:F("پروندهٔ اقامت را تا تحویل کارت پیگیری می‌کنیم. زمان نوشته‌شده تقریبی است و به ادارهٔ مهاجرت بستگی دارد.","We follow your residency file until you have the card. The time shown is approximate and depends on the immigration office.")}]},
 {k:"find",c:"#1e5bd8",ic:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.500-3.500"/>',
  t:F("چطور ملک مناسب را پیدا کنم؟","How do I find the right property?"),d:F("جست‌وجو، فیلتر بودجه و مقایسهٔ پروژه‌ها.","Search, filter by budget and compare projects."),
  s:[{go:"greece",sel:"#fbar .fq",t:F("جست‌وجو","Search"),d:F("کد پروژه، نام محله یا نوع ملک را این‌جا بنویسید.","Type a project code, an area or a type of property here.")},
   {go:"greece",sel:"#fBd",ask:F("امتحان کنید: یک بودجه انتخاب کنید.","Try it: choose a budget."),ev:"change",t:F("بودجه","Budget"),d:F("سقف بودجه‌تان را مشخص کنید تا فقط پروژه‌های متناسب با آن بماند.","Set your upper limit and only the projects that fit it stay on the page.")},
   {go:"greece",sel:"#grList>:first-child",t:F("کارت پروژه","Project card"),d:F("قیمت، محله و واحدهای موجود روی کارت است. با زدن روی آن، همهٔ عکس‌ها و جزئیات باز می‌شود.","The card shows the price, the area and the available units. Tap it to open all the photos and details.")},
   {go:"compare",sel:"#cslots",t:F("مقایسه","Compare"),d:F("دو تا چهار پروژه انتخاب کنید تا قیمت، متراژ، هزینهٔ کل و زمان تحویل را کنار هم ببینید.","Choose two to four projects to see price, size, total cost and delivery date side by side.")},
   {go:"compare",sel:"#pk .pkc",ask:F("امتحان کنید: یک دسته را بزنید.","Try it: tap a group."),ev:"click",pre(){const b=$("#pkT");if(b)b.click()},t:F("دسته‌ها","Groups"),d:F("با این دکمه‌ها فقط پروژه‌های یک دسته را می‌بینید؛ مثلاً آمادهٔ تحویل یا کنار دریا.","These buttons show one group of projects only, such as ready to move in or by the sea.")}]},
 {k:"cost",c:"#c9a24a",ic:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M16 11v4"/>',
  t:F("ماشین‌حساب هزینه چیست؟","What is the cost calculator?"),d:F("جمع واقعی خرید را پیش از تصمیم ببینید.","See the real total of buying before you decide."),
  s:[{go:"tools",pre:tab("tCost"),sel:"#tools .ttabs",t:F("ماشین‌حساب هزینه","Cost calculator"),d:F("خرید ملک فقط قیمت آن نیست. این ابزار مالیات، وکیل، دفترخانه، ثبت و هزینه‌های گلدن ویزا را هم به قیمت اضافه می‌کند.","Buying is more than the price of the property. This tool adds the tax, lawyer, notary, registration and Golden Visa costs to it.")},
   {go:"tools",pre:tab("tCost"),sel:"#tCost label:has(#cP)",ask:F("امتحان کنید: یک قیمت دیگر بنویسید.","Try it: type another price."),ev:"input",t:F("قیمت ملک","Property price"),d:F("قیمت ملک را به یورو بنویسید. نتیجه همان لحظه عوض می‌شود.","Type the price in euros. The result changes at once.")},
   {go:"tools",pre:tab("tCost"),sel:"#tCost label:has(#cN)",ask:F("امتحان کنید: تعداد را عوض کنید.","Try it: change the number."),ev:"input",t:F("اعضای خانواده","Family members"),d:F("تعداد کسانی را بنویسید که با هم اقامت می‌گیرند؛ خودتان را هم حساب کنید.","Enter how many people apply for residency together, including yourself.")},
   {go:"tools",pre:tab("tCost"),sel:"#tCost label:has(#cA)",t:F("مالیات از جولای ۲۰۲۷","Tax from July 2027"),d:F("اگر خریدتان بعد از ۱ جولای ۲۰۲۷ است، این گزینه را بزنید تا مالیات انتقال جدید حساب شود.","If you will buy after 1 July 2027, tick this box to use the new transfer tax.")},
   {go:"tools",pre:tab("tCost"),sel:"#tCost .kpis",t:F("هزینه‌های جانبی","Extra costs"),d:F("این دو عدد نشان می‌دهد جز قیمت ملک چقدر می‌پردازید و چند درصد قیمت است.","These two numbers show what you pay on top of the price, and what share of the price it is.")},
   {go:"tools",pre:tab("tCost"),sel:"#tCost .box:has(.ctab)",t:F("ریز هزینه‌ها","Cost breakdown"),d:F("هر هزینه جداگانه به یورو، دلار و تومان نوشته شده و جمع کل در ردیف آخر است. همهٔ رقم‌ها تخمینی‌اند.","Each cost is listed in euros, dollars and tomans, with the total in the last row. All figures are estimates.")}]},
 {k:"roi",c:"#0ea5b7",ic:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  t:F("ماشین‌حساب سود چیست؟","What is the return calculator?"),d:F("اجاره و رشد قیمت را با فرض‌های خودتان بسنجید.","Test rent and price growth with your own assumptions."),
  s:[{go:"tools",pre:tab("tRoi"),sel:"#tRoi label:has(#rP)",ask:F("امتحان کنید: یک پروژه انتخاب کنید.","Try it: choose a project."),ev:"change",t:F("شروع از یک پروژه","Start from a project"),d:F("یک پروژه انتخاب کنید تا قیمت و یک اجارهٔ فرضی خودکار پر شود، یا عددهای خودتان را بنویسید.","Choose a project to fill in its price and an assumed rent, or type your own numbers.")},
   {go:"tools",pre:tab("tRoi"),sel:"#tRoi label:has(#r2)",t:F("اجارهٔ ماهانه","Monthly rent"),d:F("اجاره‌ای را که انتظار دارید بنویسید. این عدد فرض شماست و ما آن را تضمین نمی‌کنیم.","Enter the rent you expect. This is your assumption; we do not guarantee it.")},
   {go:"tools",pre:tab("tRoi"),sel:"#tRoi label:has(#r4)",t:F("رشد قیمت","Price growth"),d:F("درصد رشد سالانه را کم و زیاد کنید تا حالت‌های مختلف را ببینید.","Raise or lower the yearly growth to see different cases.")},
   {go:"tools",pre:tab("tRoi"),sel:"#tRoi .kpis",t:F("بازده ناخالص و خالص","Gross and net yield"),d:F("بازده ناخالص، اجارهٔ سالانه نسبت به قیمت است. بازده خالص همان است، بعد از کم کردن هزینه‌های سالانه.","Gross yield is the yearly rent as a share of the price. Net yield is the same after the yearly costs.")},
   {go:"tools",pre:tab("tRoi"),sel:"#tRoi .vbars",t:F("مقایسهٔ چهار حالت","Four cases side by side"),d:F("ارزش ملک و اجاره را بعد از ۵ سال با نگه داشتن همان پول مقایسه می‌کند. این نمودار پیش‌بینی سود نیست.","It compares the property and its rent after 5 years with keeping the same money. This chart is not a return forecast.")}]}]}

/* ---------- the page ---------- */
function page(){const el=$("#learn .w");if(!el||!A)return;const F=A.F,S=LESSONS(),D=done(),lg=A.lg();
 el.innerHTML=`<span class="flag" style="color:var(--gr)">${F("آموزش سایت","Site guide")}</span><h2>${F("کار با سایت را در چند دقیقه یاد بگیرید","Learn to use the site in a few minutes")}</h2>
 <p class="sub">${F("ویدیوی کوتاه را ببینید یا یک درس را شروع کنید تا روی خود سایت، قدم‌به‌قدم راهنمایی‌تان کنیم.","Watch the short video, or start a lesson and we will guide you step by step on the site itself.")}</p>
 <div class="lng"><div class="lnv"><video controls playsinline preload="none" poster="video/learn-${lg}.webp" src="video/learn-${lg}.mp4" aria-label="${F("ویدیوی آموزش سایت","Site guide video")}"></video></div>
 <div class="lnl"><button type="button" class="btn b1 lna" data-lesson="company">${F("شروع آموزش از اول","Start from the beginning")}</button>
 ${S.map((x,i)=>`<button type="button" class="lnc" data-lesson="${x.k}" style="--hc:${x.c}"><span class="hi">${svg(x.ic)}</span><span class="lnx"><b>${x.t}</b><small>${x.d}</small></span><span class="lnn${D.includes(x.k)?" ok":""}">${D.includes(x.k)?"✓ "+F("دیدید","Done"):F(`${A.nf(x.s.length)} قدم`,`${x.s.length} steps`)}</span></button>`).join("")}</div></div>
 <div class="svend"><div><h3>${F("هنوز سؤالی دارید؟","Still have a question?")}</h3><p>${F("در واتساپ بپرسید تا مشاور ما راهنمایی‌تان کند.","Ask on WhatsApp and our advisor will help you.")}</p></div><div class="cta"><a class="btn bwa" target="_blank" rel="noopener" href="${A.wa(F("سلام، دربارهٔ کار با سایت سؤال دارم.","Hi, I have a question about using the site."))}">${F("پرسش در واتساپ","Ask on WhatsApp")}</a></div></div>`;
 const v=$("video",el);v.addEventListener("error",()=>{v.closest(".lnv").classList.add("bad");v.closest(".lnv").dataset.m=F("ویدیو باز نشد. درس‌های کنار آن همین مطالب را یاد می‌دهند.","The video did not open. The lessons next to it cover the same things.")})}
document.addEventListener("click",e=>{const b=e.target.closest("[data-lesson]");if(b){e.preventDefault();start(b.dataset.lesson)}});

/* ---------- a lesson on the real pages ---------- */
let hl,bx,raf=0,last="";
function start(k){if(!A)return;const L=LESSONS(),x=L.find(l=>l.k===k);if(!x)return;
 document.querySelectorAll("#learn video").forEach(v=>v.pause());
 if(!RUN){hl=document.createElement("div");hl.className="lrh";bx=document.createElement("div");bx.className="lrb";bx.setAttribute("role","dialog");bx.setAttribute("aria-live","polite");
  document.body.append(hl,bx);document.body.classList.add("lrn");
  listen(true);raf=requestAnimationFrame(follow)}
 RUN={k,i:0,x,all:L};show()}
function stop(home){if(!RUN)return;const k=RUN.k;RUN=null;cancelAnimationFrame(raf);hl.remove();bx.remove();document.body.classList.remove("lrn");
 listen(false);page();
 if(home){A.go("learn");setTimeout(()=>{const b=$(`#learn .lnc[data-lesson="${k}"]`);if(b)b.focus({preventScroll:true})},60)}}
const EVS=["input","change","click"],LIS=[["click",guard],["mousedown",guard],["keydown",keys],...EVS.map(e=>[e,tried])];
const listen=on=>{LIS.forEach(([e,f])=>document[on?"addEventListener":"removeEventListener"](e,f,true));window[on?"addEventListener":"removeEventListener"]("hashchange",left)};
/* Back button: the visitor left the page the lesson was on */
function left(){stop()}
/* the visitor did what the step asked for */
function tried(e){const s=RUN&&RUN.x.s[RUN.i],t=target();if(!s||!s.ask||e.type!==s.ev||(e.type==="click"&&!e.isTrusted)||!t||!t.contains(e.target))return;
 const q=$(".lra",bx);if(q&&!q.classList.contains("ok")){q.classList.add("ok");q.textContent="✓ "+A.F("آفرین! نتیجه همان لحظه عوض شد.","Well done! The page updated at once.")}}
/* a tap outside the lit part must not leave the lesson by accident */
function guard(e){if(!RUN||!e.isTrusted||bx.contains(e.target))return;const t=target();
 if(t&&t.contains(e.target)&&RUN.x.s[RUN.i]&&RUN.x.s[RUN.i].ask)return;e.preventDefault();e.stopPropagation()}
function keys(e){if(RUN&&e.key==="Escape"){e.stopPropagation();stop(true)}}
function target(){const s=RUN&&RUN.x.s[RUN.i];return s&&s.sel?$(s.sel):null}
function show(){const F=A.F,x=RUN.x,n=x.s.length,s=x.s[RUN.i],R=RUN;last="";
 if(!s){mark(x.k);const nx=RUN.all[RUN.all.indexOf(x)+1];hl.classList.add("no");bx.className="lrb mid";
  bx.innerHTML=`<button type="button" class="lrx" data-x aria-label="${F("بستن آموزش","Close the lesson")}">✕</button><span class="lrd" aria-hidden="true">✓</span><h3>${F("این درس تمام شد","Lesson finished")}</h3><p>${nx?F("درس بعدی","Next lesson")+": <b>"+nx.t+"</b>":F("همهٔ درس‌ها را دیدید. حالا می‌توانید پروژه‌ها را ببینید یا با مشاور صحبت کنید.","You have seen every lesson. Now browse the projects or talk to an advisor.")}</p>
  <div class="lrf">${nx?`<button type="button" class="btn b1" data-nx="${nx.k}">${F("شروع درس بعدی","Start the next lesson")}</button>`:`<button type="button" class="btn b1" data-to="greece">${F("دیدن پروژه‌ها","See projects")}</button>`}<a class="btn bwa" target="_blank" rel="noopener" href="${A.wa(F("سلام، آموزش سایت را دیدم و سؤال دارم.","Hi, I went through the site guide and have a question."))}">${F("گفتگو با مشاور","Talk to an advisor")}</a><button type="button" class="lrt" data-x>${F("برگشت به آموزش‌ها","Back to the lessons")}</button></div>`;
  wire();return}
 A.go(s.go);
 bx.className="lrb";bx.style.cssText="";hl.classList.add("no");
 bx.innerHTML=`<button type="button" class="lrx" data-x aria-label="${F("بستن آموزش","Close the lesson")}">✕</button><small class="lrs">${x.t} · ${F(`قدم ${A.nf(RUN.i+1)} از ${A.nf(n)}`,`Step ${RUN.i+1} of ${n}`)}</small><i class="lrp"><i style="width:${(RUN.i+1)/n*100}%"></i></i>
 <h3>${s.t}</h3><p>${s.d}</p>${s.ask?`<p class="lra">${s.ask}</p>`:""}
 <div class="lrf"><button type="button" class="btn b1" data-n>${RUN.i+1<n?F("بعدی","Next"):F("پایان درس","Finish")}</button>${RUN.i?`<button type="button" class="lrt" data-b>${F("قبلی","Back")}</button>`:""}</div>`;
 wire();
 /* the page may still be drawing (first visit, page change): wait for the part, then bring it into view */
 let tries=0;(function ready(){if(RUN!==R||R.x.s[R.i]!==s)return;if(s.pre)s.pre();const t=target();
  if(!t||!t.getBoundingClientRect().height){if(tries++<40)return setTimeout(ready,100);bx.classList.add("mid");return}
  into(t);hl.classList.remove("no")})();
 const b=$("[data-n]",bx);if(b)b.focus({preventScroll:true})}
function wire(){const on=(q,f)=>bx.querySelectorAll(q).forEach(b=>b.onclick=f);
 on("[data-x]",()=>stop(true));on("[data-n]",()=>{RUN.i++;show()});on("[data-b]",()=>{RUN.i--;show()});
 on("[data-nx]",e=>start(e.currentTarget.dataset.nx));on("[data-to]",e=>{const p=e.currentTarget.dataset.to;stop();A.go(p)});
 const m=$(".mid [data-nx],.mid [data-to]",bx.parentNode);if(m)m.focus({preventScroll:true})}
const vp=()=>{const v=window.visualViewport;return v?{t:v.offsetTop,h:v.height}:{t:0,h:innerHeight}};
const headH=()=>{const h=$("header");return h?Math.max(0,h.getBoundingClientRect().bottom):0};
const wide=()=>innerWidth>900;
/* room for the part: below the header and, on phones, above the text card */
function into(t){const r=t.getBoundingClientRect(),top=headH()+16,room=vp().h-top-(wide()?20:bx.offsetHeight+28);
 const y=scrollY+r.top-top-(r.height<room?(room-r.height)/(wide()?2.5:2):0);
 const h=document.documentElement;h.style.scrollBehavior="auto";scrollTo(0,Math.max(0,y));h.style.scrollBehavior=""}
/* keep the light and the card on the part while the page scrolls, redraws or the keyboard opens */
function follow(){if(!RUN)return;raf=requestAnimationFrame(follow);const t=target();if(!t||bx.classList.contains("mid"))return;
 const r=t.getBoundingClientRect(),v=vp(),k=[r.left,r.top,r.width,r.height,v.t,v.h,innerWidth,bx.offsetHeight].map(Math.round).join();if(k===last)return;last=k;
 const p=8;hl.style.cssText=`left:${r.left-p}px;top:${r.top-p}px;width:${r.width+p*2}px;height:${r.height+p*2}px`;
 const bw=bx.offsetWidth,bh=bx.offsetHeight,bot=v.t+v.h;
 if(!wide()){bx.style.cssText=`top:${bot-bh-12}px`;return}
 const g=18,cl=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));let x,y;
 if(r.bottom+g+bh<bot-8){y=r.bottom+g;x=r.left+r.width/2-bw/2}
 else if(r.top-g-bh>headH()+8){y=r.top-g-bh;x=r.left+r.width/2-bw/2}
 else{y=cl(r.top,headH()+12,bot-bh-16);x=r.left-g-bw>8?r.left-g-bw:r.right+g+bw<innerWidth-8?r.right+g:16}
 bx.style.cssText=`top:${y}px;left:${cl(x,16,innerWidth-bw-16)}px`}

window.ETC_LEARN={init(a){A=a;page()},start,redraw(){if(A)page()},stop,steps:()=>LESSONS().map(l=>[l.k,l.s.map(s=>[s.go,s.sel])])};
})();
