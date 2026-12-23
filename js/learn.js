/* «آموزش سایت» (#learn): the video, the parts with their steps, and the guided lessons that run on the real pages of the site.
   Downloaded only when the learn page or a lesson opens (learnLoad in main.js). Styles: learn.css.
   A link to #learn-<lesson> (learn-company, learn-work, learn-find, learn-cost, learn-roi) starts that lesson at once.
   Texts are fa/en here; tr/zh/ar come from js/i18n/<lang>.js, keyed by the English text. */
(function(){
let A=null,RUN=null;// A: helpers from main.js; RUN: the lesson on screen {k,i,st,ok}
const $=(s,r)=>(r||document).querySelector(s),KEY="etc_learn";
const done=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}};
const mark=k=>{const d=done();if(!d.includes(k)){d.push(k);try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}}};
const tab=k=>()=>{const b=$(`[data-tp2="${k}"]`);if(b&&!b.classList.contains("on"))b.click()};

/* ic = the realistic picture of a part or a step (img/ic). A step: go = page, sel = the part to light up (none = a card in the middle), pre = runs before it is shown,
   ask + ev = something to try; the step says «آفرین» once that event happens inside the lit part. */
function LESSONS(){const F=A.F;return[
 {k:"company",c:"#e04848",ic:"temple",
  t:F("شرکت ما چه شرکتی است؟","What kind of company are we?"),d:F("با یوروتورک کپیتال، خدمات و ارزش‌هایش آشنا شوید.","Meet EuroTurk Capital, its services and its values."),
  s:[{ic:"temple",go:"about",sel:"#about .abg h2",t:F("یوروتورک کپیتال","EuroTurk Capital"),d:F("ما مشاور سرمایه‌گذاری بین‌المللی، ملک و اقامت هستیم و روی بازار یونان و ترکیه تمرکز داریم.","We advise on international investment, property and residency, with a focus on Greece and Turkey.")},
   {ic:"brief",go:"about",sel:"#about .acard",t:F("مشخصات شرکت","Company profile"),d:F("نام برند، حوزهٔ فعالیت و راه‌های تماس رسمی ما این‌جاست. فقط از همین شماره و صفحه با ما در ارتباط باشید.","Our brand, what we do and our official contact details are here. Please reach us only through this number and page.")},
   {ic:"building",go:"about",sel:"#about .asrv",t:F("چه کارهایی برایتان انجام می‌دهیم","What we do for you"),d:F("از معرفی پروژه و تحلیل بازار تا همراهی در مراحل حقوقی خرید و اقامت.","From introducing projects and analysing the market to support with the legal steps of buying and residency.")},
   {ic:"shield",go:"about",sel:"#about .avals",t:F("به چه چیزهایی پایبندیم","What we stand by"),d:F("قیمت، هزینه‌ها و شرایط هر پروژه را پیش از تصمیم، کامل و مکتوب می‌بینید.","You see every price, cost and condition in full and in writing before you decide.")},
   {ic:"pin",go:"about",sel:"footer .fad",t:F("دفترهای ما","Our offices"),d:F("نشانی دفتر تهران و دفتر آتن پایین همهٔ صفحه‌ها نوشته شده است.","The addresses of our Tehran and Athens offices are at the bottom of every page.")}]},
 {k:"work",c:"#1faa59",ic:"contract",
  t:F("نحوهٔ کار ما چطور است؟","How do we work?"),d:F("پنج قدم، از اولین پیام تا کارت اقامت.","Five steps, from the first message to the residence card."),
  s:[{ic:"chat",go:"process",sel:"#process .steps>div:nth-child(1)",t:F("قدم ۱: مشاورهٔ رایگان","Step 1: free consultation"),d:F("هدف، بودجه و شرایط خانواده‌تان را می‌شنویم و مسیر مناسب را پیشنهاد می‌دهیم.","We listen to your goal, budget and family situation and suggest the right route.")},
   {ic:"villa",go:"process",sel:"#process .steps>div:nth-child(2)",t:F("قدم ۲: انتخاب ملک","Step 2: choosing a property"),d:F("پروژه‌های مناسب را با عکس، قیمت و واحدهای موجود کنار هم مقایسه می‌کنید.","You compare suitable projects side by side, with photos, prices and available units.")},
   {ic:"tablet",go:"process",sel:"#process .steps>div:nth-child(3)",t:F("قدم ۳: بازدید","Step 3: viewing"),d:F("ملک را حضوری می‌بینید یا با تماس تصویری از همان‌جا که هستید.","You see the property in person, or by video call from wherever you are.")},
   {ic:"contract",go:"process",sel:"#process .steps>div:nth-child(4)",t:F("قدم ۴: قرارداد و پرداخت","Step 4: contract and payment"),d:F("بررسی سند، قرارداد و پرداخت با حضور وکیل انجام می‌شود.","Title checks, the contract and the payment are handled with a lawyer.")},
   {ic:"card",go:"process",sel:"#process .steps>div:nth-child(5)",t:F("قدم ۵: کارت اقامت","Step 5: residence card"),d:F("پروندهٔ اقامت را تا تحویل کارت پیگیری می‌کنیم. زمان نوشته‌شده تقریبی است و به ادارهٔ مهاجرت بستگی دارد.","We follow your residency file until you have the card. The time shown is approximate and depends on the immigration office.")}]},
 {k:"find",c:"#1e5bd8",ic:"search",
  t:F("چطور ملک مناسب را پیدا کنم؟","How do I find the right property?"),d:F("جست‌وجو، فیلتر بودجه و مقایسهٔ پروژه‌ها.","Search, filter by budget and compare projects."),
  s:[{ic:"search",go:"greece",sel:"#fbar .fq",t:F("جست‌وجو","Search"),d:F("کد پروژه، نام محله یا نوع ملک را این‌جا بنویسید.","Type a project code, an area or a type of property here.")},
   {ic:"tag",go:"greece",sel:"#fBd",ask:F("امتحان کنید: یک بودجه انتخاب کنید.","Try it: choose a budget."),ev:"change",t:F("بودجه","Budget"),d:F("سقف بودجه‌تان را مشخص کنید تا فقط پروژه‌های متناسب با آن بماند.","Set your upper limit and only the projects that fit it stay on the page.")},
   {ic:"building",go:"greece",sel:"#grList>:first-child",t:F("کارت پروژه","Project card"),d:F("قیمت، محله و واحدهای موجود روی کارت است. با زدن روی آن، همهٔ عکس‌ها و جزئیات باز می‌شود.","The card shows the price, the area and the available units. Tap it to open all the photos and details.")},
   {ic:"compare",go:"compare",sel:"#cslots",t:F("مقایسه","Compare"),d:F("دو تا چهار پروژه انتخاب کنید تا قیمت، متراژ، هزینهٔ کل و زمان تحویل را کنار هم ببینید.","Choose two to four projects to see price, size, total cost and delivery date side by side.")},
   {ic:"keys",go:"compare",sel:"#pk .pkc",ask:F("امتحان کنید: یک دسته را بزنید.","Try it: tap a group."),ev:"click",pre(){const b=$("#pkT");if(b)b.click()},t:F("دسته‌ها","Groups"),d:F("با این دکمه‌ها فقط پروژه‌های یک دسته را می‌بینید؛ مثلاً آمادهٔ تحویل یا کنار دریا.","These buttons show one group of projects only, such as ready to move in or by the sea.")}]},
 {k:"cost",c:"#c9a24a",ic:"calc",
  t:F("ماشین‌حساب هزینه چیست؟","What is the cost calculator?"),d:F("جمع واقعی خرید را پیش از تصمیم ببینید.","See the real total of buying before you decide."),
  s:[{ic:"calc",go:"tools",pre:tab("tCost"),sel:"#tools .ttabs",t:F("ماشین‌حساب هزینه","Cost calculator"),d:F("خرید ملک فقط قیمت آن نیست. این ابزار مالیات، وکیل، دفترخانه، ثبت و هزینه‌های گلدن ویزا را هم به قیمت اضافه می‌کند.","Buying is more than the price of the property. This tool adds the tax, lawyer, notary, registration and Golden Visa costs to it.")},
   {ic:"tag",go:"tools",pre:tab("tCost"),sel:"#tCost label:has(#cP)",ask:F("امتحان کنید: یک قیمت دیگر بنویسید.","Try it: type another price."),ev:"input",t:F("قیمت ملک","Property price"),d:F("قیمت ملک را به یورو بنویسید. نتیجه همان لحظه عوض می‌شود.","Type the price in euros. The result changes at once.")},
   {ic:"people",go:"tools",pre:tab("tCost"),sel:"#tCost label:has(#cN)",ask:F("امتحان کنید: تعداد را عوض کنید.","Try it: change the number."),ev:"input",t:F("اعضای خانواده","Family members"),d:F("تعداد کسانی را بنویسید که با هم اقامت می‌گیرند؛ خودتان را هم حساب کنید.","Enter how many people apply for residency together, including yourself.")},
   {ic:"calendar",go:"tools",pre:tab("tCost"),sel:"#tCost label:has(#cA)",t:F("مالیات از جولای ۲۰۲۷","Tax from July 2027"),d:F("اگر خریدتان بعد از ۱ جولای ۲۰۲۷ است، این گزینه را بزنید تا مالیات انتقال جدید حساب شود.","If you will buy after 1 July 2027, tick this box to use the new transfer tax.")},
   {ic:"receipt",go:"tools",pre:tab("tCost"),sel:"#tCost .kpis",t:F("هزینه‌های جانبی","Extra costs"),d:F("این دو عدد نشان می‌دهد جز قیمت ملک چقدر می‌پردازید و چند درصد قیمت است.","These two numbers show what you pay on top of the price, and what share of the price it is.")},
   {ic:"coins",go:"tools",pre:tab("tCost"),sel:"#tCost .box:has(.ctab)",t:F("ریز هزینه‌ها","Cost breakdown"),d:F("هر هزینه جداگانه به یورو، دلار و تومان نوشته شده و جمع کل در ردیف آخر است. همهٔ رقم‌ها تخمینی‌اند.","Each cost is listed in euros, dollars and tomans, with the total in the last row. All figures are estimates.")}]},
 {k:"roi",c:"#0ea5b7",ic:"chart",
  t:F("ماشین‌حساب سود چیست؟","What is the return calculator?"),d:F("اجاره و رشد قیمت را با فرض‌های خودتان بسنجید.","Test rent and price growth with your own assumptions."),
  s:[{ic:"building",go:"tools",pre:tab("tRoi"),sel:"#tRoi label:has(#rP)",ask:F("امتحان کنید: یک پروژه انتخاب کنید.","Try it: choose a project."),ev:"change",t:F("شروع از یک پروژه","Start from a project"),d:F("یک پروژه انتخاب کنید تا قیمت و یک اجارهٔ فرضی خودکار پر شود، یا عددهای خودتان را بنویسید.","Choose a project to fill in its price and an assumed rent, or type your own numbers.")},
   {ic:"keys",go:"tools",pre:tab("tRoi"),sel:"#tRoi label:has(#r2)",t:F("اجارهٔ ماهانه","Monthly rent"),d:F("اجاره‌ای را که انتظار دارید بنویسید. این عدد فرض شماست و ما آن را تضمین نمی‌کنیم.","Enter the rent you expect. This is your assumption; we do not guarantee it.")},
   {ic:"chart",go:"tools",pre:tab("tRoi"),sel:"#tRoi label:has(#r4)",t:F("رشد قیمت","Price growth"),d:F("درصد رشد سالانه را کم و زیاد کنید تا حالت‌های مختلف را ببینید.","Raise or lower the yearly growth to see different cases.")},
   {ic:"coins",go:"tools",pre:tab("tRoi"),sel:"#tRoi .kpis",t:F("بازده ناخالص و خالص","Gross and net yield"),d:F("بازده ناخالص، اجارهٔ سالانه نسبت به قیمت است. بازده خالص همان است، بعد از کم کردن هزینه‌های سالانه.","Gross yield is the yearly rent as a share of the price. Net yield is the same after the yearly costs.")},
   {ic:"scale",go:"tools",pre:tab("tRoi"),sel:"#tRoi .vbars",t:F("مقایسهٔ چهار حالت","Four cases side by side"),d:F("ارزش ملک و اجاره را بعد از ۵ سال با نگه داشتن همان پول مقایسه می‌کند. این نمودار پیش‌بینی سود نیست.","It compares the property and its rent after 5 years with keeping the same money. This chart is not a return forecast.")}]}]}

/* ---------- the page ---------- */
function page(){const el=$("#learn .w");if(!el||!A)return;const F=A.F,S=LESSONS(),D=done(),lg=A.lg();
 el.innerHTML=`<span class="flag" style="color:var(--gr)">${F("آموزش سایت","Site guide")}</span><h2>${F("در چند دقیقه با سایت آشنا شوید","Get to know the site in a few minutes")}</h2>
 <p class="sub">${F("ویدیوی کوتاه را ببینید یا یکی از راهنماها را باز کنید تا روی خود سایت، قدم‌به‌قدم همراهتان باشیم.","Watch the short video, or open one of the guides and we will walk you through it on the site itself.")}</p>
 <div class="lng"><div class="lnv"><video controls playsinline preload="none" poster="video/learn-${lg}.webp?v=3" src="video/learn-${lg}.mp4?v=3" aria-label="${F("ویدیوی آموزش سایت","Site guide video")}"></video></div>
 <div class="lnl"><button type="button" class="btn b1 lna" data-lesson="company">${F("شروع آشنایی با سایت","Start the tour")}</button>
 <div class="lnts">${S.map(x=>`<button type="button" class="lnt" data-part="${x.k}" style="--hc:${x.c}"><span class="hi">${ic3(x.ic)}</span><span class="lnx"><b>${x.t}</b><small>${x.d}</small></span></button>`).join("")}</div></div></div>
 ${S.map((x,i)=>`<section class="lnp" id="lnp-${x.k}" style="--hc:${x.c}"><div class="lnh"><i>${A.nf(i+1)}</i><span class="hi">${ic3(x.ic)}</span><div><h3>${x.t}</h3><p>${x.d}</p></div></div>
 <ol class="lns">${x.s.map(s=>`<li><span class="hi">${ic3(s.ic)}</span><div><b>${s.t}</b><p>${s.d}</p></div></li>`).join("")}</ol>
 <div class="lnb"><button type="button" class="btn b1 lnc" data-lesson="${x.k}">${F("روی خود سایت نشانم بدهید","Show me on the site")}</button><span class="lnn${D.includes(x.k)?" ok":""}">${D.includes(x.k)?"✓ "+F("دیدید","Done"):F(`${A.nf(x.s.length)} قدم`,`${x.s.length} steps`)}</span></div></section>`).join("")}
 <div class="svend"><div><h3>${F("هنوز سؤالی دارید؟","Still have a question?")}</h3><p>${F("در واتساپ بپرسید تا مشاور ما راهنمایی‌تان کند.","Ask on WhatsApp and our advisor will help you.")}</p></div><div class="cta"><a class="btn bwa" target="_blank" rel="noopener" href="${A.wa(F("سلام، دربارهٔ کار با سایت سؤال دارم.","Hi, I have a question about using the site."))}">${F("پرسش در واتساپ","Ask on WhatsApp")}</a></div></div>`;
 const v=$("video",el);v.addEventListener("error",()=>{v.closest(".lnv").classList.add("bad");v.closest(".lnv").dataset.m=F("ویدیو باز نشد. راهنماهای کنار آن همین مطالب را توضیح می‌دهند.","The video did not open. The guides next to it cover the same things.")})}
document.addEventListener("click",e=>{const b=e.target.closest("[data-lesson],[data-part]");if(!b)return;e.preventDefault();
 if(b.dataset.part)$("#lnp-"+b.dataset.part).scrollIntoView({behavior:calm()?"auto":"smooth",block:"start"});else start(b.dataset.lesson)});

/* ---------- a lesson on the real pages ----------
   One clock (tick) moves the page, the light and the card together, so nothing jumps between steps:
   GL = the glide in progress, CUR = where the light and the card are now. The dark area is four plain panels
   moved with transforms only, which stays smooth on weak phones. When a step is on another page, a veil
   covers the change. Visitors who ask their device for less motion get no glide. */
let ov,bx,veil,ring,pan,raf=0,GL=null,CUR=null,last="",TOK=0,HOLD=false;
const calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm()?0:ms));
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,mix=(a,b,k)=>a+(b-a)*k;
function start(k){if(!A)return;const L=LESSONS(),x=L.find(l=>l.k===k);if(!x)return;
 document.querySelectorAll("#learn video").forEach(v=>v.pause());
 if(!RUN){ov=document.createElement("div");ov.className="lro";ov.innerHTML='<i class="lrd1"></i><i class="lrd1"></i><i class="lrd1"></i><i class="lrd1"></i><i class="lrh"></i><i class="lrv"></i>';
  pan=[...ov.querySelectorAll(".lrd1")];ring=$(".lrh",ov);veil=$(".lrv",ov);
  bx=document.createElement("div");bx.className="lrb";bx.setAttribute("role","dialog");bx.setAttribute("aria-live","polite");bx.onclick=press;
  document.body.append(ov,bx);document.body.classList.add("lrn");CUR=null;GL=null;last="";listen(true);raf=requestAnimationFrame(tick)}
 RUN={k,i:0,x,all:L};show()}
async function stop(home){if(!RUN)return;const k=RUN.k,o=ov,b=bx;RUN=null;TOK++;GL=null;cancelAnimationFrame(raf);listen(false);
 if(home){b.classList.add("off");veil.classList.add("on");await wait(260);A.go("learn");page();await wait(60)}else page();
 b.remove();o.classList.add("off");if(!RUN)document.body.classList.remove("lrn");await wait(home?260:0);o.remove();
 if(home&&!RUN){const c=$(`#learn .lnc[data-lesson="${k}"]`);if(c)c.focus({preventScroll:true})}}
const EVS=["input","change","click"],LIS=[["click",guard],["mousedown",guard],["keydown",keys],...EVS.map(e=>[e,tried])];
const listen=on=>{const f=on?"addEventListener":"removeEventListener";LIS.forEach(([e,h])=>document[f](e,h,true));window[f]("hashchange",left);window[f]("wheel",hand,{passive:true});window[f]("touchmove",hand,{passive:true})};
/* Back button: the visitor left the page the lesson was on */
function left(){stop()}
/* the visitor scrolls by hand: let go of the page, the light still finds its part */
function hand(){if(GL)GL.free=true}
/* the visitor did what the step asked for */
function tried(e){const s=RUN&&RUN.x.s[RUN.i],t=target();if(!s||!s.ask||e.type!==s.ev||(e.type==="click"&&!e.isTrusted)||!t||!t.contains(e.target))return;
 const q=$(".lra",bx);if(q&&!q.classList.contains("ok")){q.classList.add("ok");q.textContent="✓ "+A.F("انجام شد. نتیجه همان لحظه عوض شد.","Done. The page updated at once.")}}
/* a tap outside the lit part must not leave the lesson by accident */
function guard(e){if(!RUN||!e.isTrusted||bx.contains(e.target))return;const t=target();
 if(t&&t.contains(e.target)&&RUN.x.s[RUN.i]&&RUN.x.s[RUN.i].ask)return;e.preventDefault();e.stopPropagation()}
function keys(e){if(RUN&&e.key==="Escape"){e.stopPropagation();stop(true)}}
function target(){const s=RUN&&RUN.x.s[RUN.i];return s&&s.sel?$(s.sel):null}
function press(e){const b=e.target.closest("button");if(!b||!RUN)return;const d=b.dataset;
 if("x" in d)stop(true);else if("n" in d){RUN.i++;show()}else if("b" in d){if(RUN.i){RUN.i--;show()}}else if(d.nx)start(d.nx);else if(d.to){stop();A.go(d.to)}}

/* the card's texts */
const words=s=>`<h3><span class="lrw">${ic3(s.ic)}</span>${s.t}</h3><p>${s.d}</p>${s.ask?`<p class="lra">${s.ask}</p>`:""}`;
const X=()=>`<button type="button" class="lrx" data-x aria-label="${A.F("بستن راهنما","Close the guide")}">✕</button>`;
function frame(){const F=A.F;bx.className="lrb"+(CUR?"":" off");bx.style.minHeight="";
 bx.innerHTML=`${X()}<small class="lrs"></small><i class="lrp"><i></i></i><div class="lri"></div><div class="lrf"><button type="button" class="btn b1" data-n></button><button type="button" class="lrt" data-b>${F("قبلی","Back")}</button></div>`;
 /* same height for every step of the lesson, so «بعدی» stays under the finger */
 const q=$(".lri",bx);let h=0;$("[data-n]",bx).textContent=F("بعدی","Next");$(".lrs",bx).textContent="–";for(const s of RUN.x.s){q.innerHTML=words(s);h=Math.max(h,bx.offsetHeight)}
 bx.style.minHeight=h+"px";bx.dataset.k=RUN.k+innerWidth;q.innerHTML=""}
function fill(){const F=A.F,x=RUN.x,n=x.s.length;$(".lri",bx).innerHTML=words(x.s[RUN.i]);
 $(".lrs",bx).textContent=`${x.t} · ${F(`قدم ${A.nf(RUN.i+1)} از ${A.nf(n)}`,`Step ${RUN.i+1} of ${n}`)}`;$(".lrp i",bx).style.transform=`scaleX(${(RUN.i+1)/n})`;
 $("[data-n]",bx).textContent=RUN.i+1<n?F("بعدی","Next"):F("پایان","Finish");$("[data-b]",bx).style.visibility=RUN.i?"":"hidden"}
function finish(){const F=A.F,nx=RUN.all[RUN.all.indexOf(RUN.x)+1];mark(RUN.k);bx.className="lrb mid";bx.style.minHeight="";bx.dataset.k="";
 bx.innerHTML=`${X()}<span class="lrd" aria-hidden="true">✓</span><h3>${F("این بخش کامل شد","This part is complete")}</h3><p>${nx?F("بخش بعدی","Next part")+": <b>"+nx.t+"</b>":F("همهٔ بخش‌ها را دیدید. حالا می‌توانید پروژه‌ها را ببینید یا با مشاور صحبت کنید.","You have seen every part. Now browse the projects or talk to an advisor.")}</p>
  <div class="lrf">${nx?`<button type="button" class="btn b1" data-nx="${nx.k}">${F("ادامه","Continue")}</button>`:`<button type="button" class="btn b1" data-to="greece">${F("دیدن پروژه‌ها","See projects")}</button>`}<a class="btn bwa" target="_blank" rel="noopener" href="${A.wa(F("سلام، آموزش سایت را دیدم و سؤال دارم.","Hi, I went through the site guide and have a question."))}">${F("گفتگو با مشاور","Talk to an advisor")}</a><button type="button" class="lrt" data-x>${F("برگشت به راهنما","Back to the guide")}</button></div>`}

/* go to step RUN.i. TOK: a newer press (or closing) cancels what this one was waiting for */
async function show(){const tok=++TOK,on=()=>tok===TOK&&RUN,s=RUN.x.s[RUN.i],away=s&&location.hash!=="#"+s.go,same=s&&bx.dataset.k===RUN.k+innerWidth;
 HOLD=true;GL=null;/* light and card stay where they are until the glide starts */
 bx.classList.add(same?"sw":"swa");
 if(away)veil.classList.add("on");
 await wait(CUR?170:0);if(away&&CUR)await wait(110);if(!on())return;
 if(!s)finish();else{if(!same)frame();fill()}
 if(away){A.go(s.go);document.querySelectorAll(".pgin").forEach(e=>e.classList.remove("pgin"));
  await new Promise(r=>setTimeout(r,70))/* the site's own scroll to the section comes 30 ms after a page change */}
 let t=null;if(s)for(let n=0;n<40;n++){if(!on())return;if(s.pre)s.pre();t=target();if(t&&t.getBoundingClientRect().height)break;t=null;await new Promise(r=>setTimeout(r,100))}
 if(!on())return;
 bx.classList.remove("sw","swa","off");
 if(away||!CUR){/* new page: arrive in place under the veil, then let the light open there */
  if(t){scroll(goalY(t));const r=t.getBoundingClientRect(),c=[r.left+r.width/2,r.top+r.height/2,0,0];CUR={r:c,b:CUR?CUR.b:null}}
  veil.classList.remove("on")}
 const from=CUR||{r:[innerWidth/2,innerHeight/2,0,0],b:null},b=cardAt(t),far=t?Math.abs(goalY(t)-scrollY):0;
 GL={t0:0,d:calm()?0:Math.min(1700,650+far*.28),y:scrollY,r:from.r,b:from.b||[b[0],b[1]+(calm()?0:26)],free:false};HOLD=false;last="";
 const f=$("[data-n],[data-nx],[data-to]",bx);if(f)f.focus({preventScroll:true})}

const vp=()=>{const v=window.visualViewport;return v?{t:v.offsetTop,h:v.height}:{t:0,h:innerHeight}};
const headH=()=>{const h=$("header");return h?Math.max(0,h.getBoundingClientRect().bottom):0};
const wide=()=>innerWidth>900,cl=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));
const scroll=y=>{const h=document.documentElement.style,o=h.scrollBehavior;h.scrollBehavior="auto";scrollTo(0,y);h.scrollBehavior=o};
/* page position that shows the part below the header and, on phones, above the card */
function goalY(t){const r=t.getBoundingClientRect(),h=$("header").offsetHeight,top=h+16,room=vp().h-top-(wide()?20:bx.offsetHeight+28);
 return cl(scrollY+r.top-top-(r.height<room?(room-r.height)/(wide()?2.5:2):0),0,document.documentElement.scrollHeight-innerHeight)}
/* where the card belongs for a part (no part: the middle of the screen) */
function cardAt(t){const v=vp(),bw=bx.offsetWidth,bh=bx.offsetHeight,bot=v.t+v.h;
 if(!t)return[(innerWidth-bw)/2,Math.max(v.t+8,v.t+(v.h-bh)/2)];
 if(!wide())return[(innerWidth-bw)/2,bot-bh-12];
 const r=t.getBoundingClientRect(),g=18;let x,y;
 /* judged at the place the page is gliding to, so the card does not change its mind on the way */
 const dy=GL&&!GL.free?goalY(t)-scrollY:0,top=r.top-dy,end=r.bottom-dy,hd=$("header").offsetHeight;
 if(end+g+bh<bot-8){y=r.bottom+g;x=r.left+r.width/2-bw/2}
 else if(top-g-bh>hd+8){y=r.top-g-bh;x=r.left+r.width/2-bw/2}
 else{y=cl(top,hd+12,bot-bh-16)+(r.top-top);x=r.left-g-bw>8?r.left-g-bw:r.right+g+bw<innerWidth-8?r.right+g:16}
 return[cl(x,16,innerWidth-bw-16),GL?y:cl(y,v.t+8,bot-bh-8)]}
function lit(t){if(!t){const r=CUR?CUR.r:[innerWidth/2,innerHeight/2,0,0];return[r[0]+r[2]/2,r[1]+r[3]/2,0,0]}
 const r=t.getBoundingClientRect(),p=8;return[r.left-p,r.top-p,r.width+p*2,r.height+p*2]}
/* every frame: move the page, then draw the light and the card where they are now */
function tick(now){if(!RUN)return;raf=requestAnimationFrame(tick);if(HOLD||!CUR&&!GL)return;
 const t=target();if(!GL&&!t&&RUN.x.s[RUN.i])return;
 let r,b;
 if(GL){if(!GL.t0)GL.t0=now;const k=GL.d?Math.min(1,(now-GL.t0)/GL.d):1,e=ease(k);
  if(t&&!GL.free)scroll(Math.round(mix(GL.y,goalY(t),e)));
  if(!t&&!GL.c)GL.c=lit(null);
  const R=t?lit(t):GL.c,B=cardAt(t);r=GL.r.map((v,i)=>mix(v,R[i],e));b=GL.b.map((v,i)=>mix(v,B[i],e));if(k===1)GL=null}
 else{if(!t&&CUR)r=CUR.r;else r=lit(t);b=cardAt(t)}
 CUR={r,b};const q=r.map(Math.round),W=innerWidth,H=innerHeight+200,k=[...q,...b.map(Math.round),W].join();if(k===last)return;last=k;
 const x0=cl(q[0],0,W),x1=cl(q[0]+q[2],0,W),y0=cl(q[1],-100,H),y1=cl(q[1]+q[3],-100,H);
 [[0,-100,W,y0+100],[0,y1,W,H-y1],[0,y0,x0,y1-y0],[x1,y0,W-x1,y1-y0]].forEach((p,i)=>pan[i].style.transform=`translate(${p[0]}px,${p[1]}px) scale(${p[2]/100},${p[3]/100})`);
 ring.style.cssText=`transform:translate(${q[0]}px,${q[1]}px);width:${q[2]}px;height:${q[3]}px;opacity:${q[2]>24?1:0}`;
 bx.style.transform=`translate(${Math.round(b[0])}px,${Math.round(b[1])}px)`}

window.ETC_LEARN={init(a){A=a;page()},start,redraw(){if(A)page()},stop,steps:()=>LESSONS().map(l=>[l.k,l.s.map(s=>[s.go,s.sel])])};
})();
