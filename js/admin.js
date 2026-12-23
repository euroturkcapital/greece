/* EuroTurk Capital — admin panel */
{
const DB=window.ETCDB,SEC=window.ETCSEC,root=document.getElementById("root"),mod=document.getElementById("mod"),mp=document.getElementById("mp");
const E=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const nf=n=>Number(n||0).toLocaleString("fa-IR");
const eur=n=>n?"€"+Number(n).toLocaleString("en-US"):"—";
const dt=t=>{if(!t)return"—";const d=new Date(t);return isNaN(d)?"—":d.toLocaleString("fa-IR",{year:"2-digit",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"})};
const dayKey=d=>{const x=new Date(d);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
const RG={south:"جنوب آتن",center:"مرکز آتن",riviera:"ریویرای آتن",north:"شمال آتن",piraeus:"پیرائوس",west:"غرب آتن",east:"شرق آتیکا",thess:"تسالونیکی",other:"سایر مناطق یونان"};
const UST={av:"موجود",rs:"رزرو / فروخته",inq:"استعلام",ng:"در حال مذاکره",sn:"به‌زودی"};
const GVT={ok:"دارای شرایط (تأییدشده)",claim:"به گفتهٔ سازنده",verify:"در حال بررسی"};
const DEV={mobile:"موبایل",desktop:"کامپیوتر",tablet:"تبلت"};
const CNM={IR:"ایران",TR:"ترکیه",GR:"یونان",DE:"آلمان",AE:"امارات",US:"آمریکا",GB:"انگلستان",CA:"کانادا",NL:"هلند",FR:"فرانسه"};const CN=c=>c?(CNM[c]||c):"—";
const LST={new:"جدید",contacted:"تماس گرفته شد",done:"انجام شد",lost:"منصرف شد"};
function toast(m){const t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
const BASE=(window.GRD||[]).concat(window.GRD_HIDDEN||[]).map(d=>JSON.parse(JSON.stringify(d)));
let KV=DB.kvCache(),VIEW="dash",DATA={visits:[],leads:[],comments:[],profiles:[]},Q={};
const pov=()=>KV.pov||{edit:{},add:[],del:[]};
const site=()=>KV.site||{};
const IMG=x=>/^(https?:|data:)/.test(x)?x:"img/p/"+x;
function projects(){const o=pov(),del=new Set(o.del||[]),hide=new Set(o.hide||[]),show=new Set(o.show||[]),HR=window.GRD_HID||{};
 const on=d=>!hide.has(d.code)&&(!HR[d.code]||show.has(d.code));
 return BASE.map(d=>({...d,...(o.edit&&o.edit[d.code]||{}),_st:del.has(d.code)?"del":o.edit&&o.edit[d.code]?"edit":"",_on:on(d),_why:HR[d.code]||""})).concat((o.add||[]).map(d=>({...d,_st:del.has(d.code)?"del":"new",_on:on(d),_why:d.flag||""})))}
async function setOn(codes,v){const o=pov(),HR=window.GRD_HID||{},hide=new Set(o.hide||[]),show=new Set(o.show||[]);
 codes.forEach(c=>{if(v){hide.delete(c);if(HR[c])show.add(c)}else{hide.add(c);show.delete(c)}});
 o.hide=[...hide];o.show=[...show];return saveKV("pov",o)}
async function saveKV(k,v){try{KV=await DB.kvSet(k,v);toast("ذخیره شد ✓ (روی سایت اعمال می‌شود)");return true}catch(e){toast("ذخیره نشد: "+e.message);return false}}

/* ---------- auth ---------- */
function loginView(msg){
 DATA={visits:[],leads:[],comments:[],profiles:[]};Q={};
 closeM();
 root.innerHTML=`<div class="login"><form class="lbox" id="lf" method="post" action="" autocomplete="on"><img src="img/logo.jpg" alt=""><h1>ورود مدیر سایت</h1>
 <label>نام کاربری یا ایمیل<input id="u" name="username" type="text" autocomplete="username" autocapitalize="off" spellcheck="false" required class="ltr" placeholder="username / name@company.com"></label>
 <label>رمز عبور<input id="p" name="password" type="password" autocomplete="current-password" required class="ltr"></label>
 <div class="err" id="er">${E(msg||"")}</div><button class="btn g" type="submit" style="justify-content:center">ورود به پنل</button>
 <a class="btn" href="${HOME}" style="justify-content:center">بازگشت به سایت</a></form></div>`;
 document.getElementById("lf").onsubmit=async e=>{e.preventDefault();const u=document.getElementById("u").value,p=document.getElementById("p").value,er=document.getElementById("er"),b=e.target.querySelector("button");
  const GEN="⛔ ورود ناموفق بود.";if(SEC.locked("@adm")){er.textContent="";await new Promise(r=>setTimeout(r,600));er.textContent=GEN;return}
  b.disabled=true;er.textContent="در حال بررسی…";
  if(!DB.cloud){b.disabled=false;er.textContent="پنل مدیریت فقط روی نسخهٔ آنلاین سایت (euroturkcapital.com) کار می‌کند.";return}
  const r=await DB.adminLogin(u,p);
  b.disabled=false;
  if(r.ok){SEC.ok("@adm");try{if(window.PasswordCredential&&navigator.credentials)navigator.credentials.store(new PasswordCredential({id:u,password:p})).catch(()=>{})}catch(x){}start();return}
  if(r.err==="blocked"||r.err==="rate"){er.textContent=GEN;return}
  if(r.err!=="bad"&&r.err!=="notadmin"&&DB.cloud){er.textContent=r.err==="db"?"ورود انجام شد ولی جدول مدیران خوانده نشد (فایل SQL کامل اجرا نشده): "+(r.msg||""):"به سرور Supabase وصل نشد (اینترنت یا فیلترینگ؛ با VPN امتحان کنید). "+(r.msg||"");return}
  SEC.fail("@adm");
  er.textContent=GEN}}
function authed(){return SEC.adminOn()}
setInterval(()=>{if(VIEW&&document.getElementById("main")&&!authed()){loginView("نشست شما به‌خاطر عدم فعالیت بسته شد. دوباره وارد شوید.")}},60000);

window.addEventListener("pageshow",event=>{if(event.persisted)location.reload()});
window.addEventListener("pagehide",event=>{if(event.persisted)loginView("")});
function logout(){DB.adminLogout();loginView("از پنل خارج شدید.")}

/* ---------- shell ---------- */
const NAV=[["dash",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',"داشبورد"],["visits",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',"بازدیدها"],["users",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/></svg>',"کاربران"],["projects",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4"/></svg>',"پروژه‌ها"],["leads",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v12H7l-3 3z"/><path d="M8 9h8M8 12h5"/></svg>',"درخواست‌ها"],["comments",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z"/></svg>',"نظرات"],["ai",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M12 7.500l.9 2.100 2.100.9-2.100.9-.9 2.100-.9-2.100L9 10.500l2.100-.9z"/></svg>',"دستیار هوشمند"],["content",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>',"متن‌ها"],["media",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/></svg>',"عکس‌ها"],["settings",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',"تنظیمات"]];
/* ---------- per-admin permissions ---------- */
const PERMS=[["پنل مدیریت",[["stats","دیدن داشبورد، آمار و بازدیدها (با IP)"],["stats_del","پاک کردن همهٔ بازدیدها"],["users","دیدن کاربران و اطلاعاتشان"],["users_del","حذف کاربران"],
 ["leads","دیدن درخواست‌ها، تیکت‌ها و سؤال‌های AI"],["leads_edit","تغییر وضعیت، یادداشت و پاسخ به تیکت‌ها"],["leads_del","حذف درخواست‌ها و تیکت‌ها"],
 ["rev","دیدن نظرها"],["rev_ok","پنهان کردن یا انتشار نظرها"],["rev_del","حذف نظرها"],
 ["proj","افزودن و ویرایش پروژه‌ها و عکس‌هایشان"],["proj_del","حذف یا بازگرداندن پروژه‌ها"],["texts","ویرایش نوشته‌های سایت"],["settings","تنظیمات سایت: واتساپ، نرخ ارز، اعلان و خبر، عکس خودکار و اتصال Drive"],["media","عوض کردن عکس‌های صفحهٔ اول"]]],
 ["داخل خود سایت",[["site_edit","دکمهٔ «ویرایش سایت» (ویرایش مستقیم روی صفحه، طبق دسترسی‌های بالا)"]]]];
const ALLP=PERMS.flatMap(g=>g[1].map(x=>x[0])),PL=Object.fromEntries(PERMS.flatMap(g=>g[1]));
const PRESET={view:["stats","users","leads","rev"],support:["stats","leads","leads_edit","rev","rev_ok"],content:["proj","texts","media","site_edit"]};
const can=p=>DB.can?.(p)===true,owner=()=>DB.isOwner?.()===true;
const NEED={dash:["stats"],visits:["stats"],users:["users"],projects:["proj","proj_del"],leads:["leads"],comments:["rev"],ai:["leads"],content:["texts"],media:["media"],settings:[]};
const okV=k=>!NEED[k]||!NEED[k].length||NEED[k].some(can);
const NAVX=()=>NAV.filter(n=>okV(n[0]));
const GATE=[["stats_del","#vclr"],["users_del","[data-ux]"],["leads_edit","[data-ls],[data-ln],[data-wr]"],["leads_del","[data-lx]"],["rev_ok","[data-ca]"],["rev_del","[data-cx]"],
 ["proj","#padd,[data-pe]"],["proj_del","[data-px],[data-pr]"],["texts","#tSave"],["media","[data-hi],[data-hr]"]];
function gate(m){GATE.forEach(([p,sel])=>{if(can(p))return;m.querySelectorAll(sel).forEach(e=>{
  if(e.id==="tSave"){const b=e.closest(".box");b&&b.remove();return}
  if(/^(SELECT|INPUT|TEXTAREA)$/.test(e.tagName)&&e.type!=="file"){e.disabled=true;e.title="دسترسی ندارید";return}
  (e.closest("label.btn")||e).remove()})})}
const NCOL={dash:"#f3c24f",visits:"#40c4e0",users:"#a77bff",projects:"#3b7bff",leads:"#2fbf71",comments:"#ff9f43",content:"#ff5a7a",media:"#22d3ee",ai:"#e879f9",settings:"#8fa8ff"};let NAVY=null,FIRST=true;
function navInd(){const n=document.getElementById("nav"),i=document.getElementById("nind"),b=n&&n.querySelector("button.on");if(!i||!b)return;const y=b.offsetTop;
 if(NAVY!=null&&NAVY!==y){i.style.transition="none";i.style.transform=`translateY(${NAVY}px)`;void i.offsetWidth;i.style.transition=""}
 i.style.height=b.offsetHeight+"px";i.style.setProperty("--c",b.style.getPropertyValue("--c"));requestAnimationFrame(()=>{i.style.transform=`translateY(${y}px)`;i.style.opacity=1});NAVY=y}
function shell(){const nNew=DATA.leads.filter(l=>l.st==="new"&&l.src!=="aiq").length,nRev=DATA.comments.filter(c=>!c.approved).length,cur=NAVX().find(n=>n[0]===VIEW)||NAVX()[0];
 root.innerHTML=`<div class="mtop"><button class="hbg" id="hbg" aria-label="منو" aria-expanded="false"><span></span><span></span><span></span></button><b>${cur[1]}${cur[2]}</b><a class="btn s" href="${HOME}">سایت</a></div>
 <div class="scrim" id="scrim"></div>
 <div class="app"><aside class="side" id="side"><div class="brand"><span class="ring"></span><img src="img/logo.jpg" alt=""><div><b>EuroTurk<span>Capital</span></b><small>پنل مدیریت</small></div></div>
 <nav class="nav" id="nav"><i class="nind" id="nind"></i>${NAVX().map(([k,i,l],j)=>`<button data-v="${k}" class="${VIEW===k?"on":""}" style="--c:${NCOL[k]||"#f3c24f"};--i:${j}"><span class="ni">${i}</span>${l}${k==="leads"&&nNew?`<span class="n">${nf(nNew)}</span>`:""}${k==="comments"&&nRev?`<span class="n">${nf(nRev)}</span>`:""}</button>`).join("")}</nav>
 <div class="foot"><a class="btn" href="${HOME}">↩ بازگشت به سایت</a><button class="btn r" id="lo">خروج از پنل</button></div></aside>
 <main id="main"></main></div>`;
 const side=document.getElementById("side"),sc=document.getElementById("scrim"),hb=document.getElementById("hbg");
 const tog=o=>{side.classList.toggle("open",o);sc.classList.toggle("on",o);hb.setAttribute("aria-expanded",o);document.body.style.overflow=o?"hidden":""};
 hb.onclick=()=>tog(!side.classList.contains("open"));sc.onclick=()=>tog(false);
 root.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{tog(false);VIEW=b.dataset.v;try{history.replaceState(null,"","#"+VIEW)}catch(e){}render();scrollTo(0,0)});
 document.getElementById("lo").onclick=logout;
 if(FIRST){root.querySelector(".app").classList.add("first");FIRST=false}navInd();
 root.querySelectorAll(".nav button").forEach(b=>b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();b.style.setProperty("--mx",(e.clientX-r.left)+"px");b.style.setProperty("--my",(e.clientY-r.top)+"px")}))}
function head(t,extra=""){return `<div class="top"><h2>${t}</h2><div class="tools">${extra}<button class="btn s" data-reload>${svgI("ref",16)}بروزرسانی</button></div></div>
 <div class="mode ${DB.cloud?"c":"l"}">${DB.cloud?"✓ متصل به دیتابیس آنلاین؛ داده‌ها مربوط به همهٔ بازدیدکننده‌ها و همهٔ دستگاه‌هاست.":"حالت پیش‌نمایش (لینک Claude): داده‌ها فقط مربوط به همین دستگاه است و IP ثبت نمی‌شود. نسخهٔ کامل روی euroturkcapital.com است."}</div>`}
async function load(){const target=DATA;const TP={visits:"stats",leads:"leads",comments:"rev",profiles:"users"};const tasks=["visits","leads","comments","profiles"].filter(k=>can(TP[k])||(k==="comments"&&can("rev_ok"))).map(async k=>{try{target[k]=await DB.list(k,{limit:k==="visits"?5000:2000,order:k==="profiles"?"created_at.desc":"t.desc"})||[]}catch(e){target[k]=[];console.warn(k,e)}});
 try{KV=await DB.kvRefresh()}catch(e){}await Promise.all(tasks)}
function render(){if(!authed())return loginView("");if(!okV(VIEW))VIEW=(NAVX()[0]||["settings"])[0];shell();const m=document.getElementById("main");Promise.resolve((V[VIEW]||V.dash)(m)).then(()=>gate(m));gate(m);m.querySelectorAll("[data-reload]").forEach(b=>b.onclick=async()=>{b.disabled=true;await load();render()})}
async function start(){root.innerHTML=`<div class="login"><div class="lbox"><img src="img/logo.jpg" alt=""><h1>در حال بارگذاری داده‌ها…</h1></div></div>`;
 if(DB.cloud&&!(await DB.myPerms()))return loginView("مجوز مدیریت تأیید نشد. دوباره وارد شوید.");
 await load();if(!authed())return loginView("");openHash();render()}
/* #settings-rates opens one part of a section; #security is the old address of what is now in settings */
function openHash(){let [h,t]=(location.hash||"").slice(1).split("-");if(h==="security"){h="settings";t="sec"}if(!NAVX().some(n=>n[0]===h))return;VIEW=h;if(t&&h==="settings")Q.st=t;if(t&&h==="ai")Q.ait=t}

/* ---------- views ---------- */
const V={};
const cnt=(a,f)=>{const o={};a.forEach(x=>{const k=f(x)||"نامشخص";o[k]=(o[k]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
const HOME=location.pathname.replace(/admin\.html$/,"")||"./";
const KIC={ref:'<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v5h-5"/>',ar:'<path d="M9 18l6-6-6-6"/>',al:'<path d="M15 18l-6-6 6-6"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',up:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',usr:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/>',
 msg:'<path d="M4 4h16v12H7l-3 3z"/>',star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z"/>',bld:'<path d="M3 21h18M5 21V7l7-4 7 4v14M10 21v-4h4v4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>'};
const svgI=(k,s=22)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KIC[k]}</svg>`;
function spark(vals,col){const max=Math.max(1,...vals),n=vals.length,pts=vals.map((v,i)=>`${(i/(n-1)*100).toFixed(1)},${(30-v/max*26).toFixed(1)}`).join(" ");
 return `<svg class="spark" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,32 ${pts} 100,32" fill="${col}" fill-opacity=".18" stroke="none"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}
function area(days,byDay){const vals=days.map(d=>byDay[d]||0),max=Math.max(1,...vals),n=vals.length;
 const P=vals.map((v,i)=>[i/(n-1)*100,95-v/max*85]),line=P.map(p=>p.map(x=>x.toFixed(1)).join(",")).join(" ");
 return `<div class="area"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c24f" stop-opacity=".55"/><stop offset="1" stop-color="#f3c24f" stop-opacity="0"/></linearGradient></defs>
 ${[25,50,75].map(y=>`<line x1="0" x2="100" y1="${y}" y2="${y}" stroke="#ffffff" stroke-opacity=".07" vector-effect="non-scaling-stroke"/>`).join("")}
 <polygon points="0,100 ${line} 100,100" fill="url(#ag)"/><polyline points="${line}" fill="none" stroke="#f3c24f" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
 <div class="dots">${P.map((p,i)=>`<i style="left:${p[0]}%;top:${p[1]}%" title="${nf(vals[i])}"></i>`).join("")}</div>
 <div class="ax">${days.map((d,i)=>`<span>${i%2?"":nf(+d.slice(8))}</span>`).join("")}</div><b class="mx">${nf(max)}</b></div>`}
const PAL=["#f3c24f","#3b7bff","#ff5a7a","#2fbf71","#a77bff","#40c4e0","#ff9f43"];
function donut(list,map){const tot=list.reduce((s,x)=>s+x[1],0);if(!tot)return `<div class="empty">هنوز داده‌ای نیست</div>`;let acc=0;
 const seg=list.slice(0,6).map(([k,v],i)=>{const a=acc/tot*360;acc+=v;return `${PAL[i]} ${a}deg ${acc/tot*360}deg`}).join(",");
 return `<div class="donut"><div class="ring" style="background:conic-gradient(${seg})"><span><b>${nf(tot)}</b><small>بازدید</small></span></div>
 <ul>${list.slice(0,6).map(([k,v],i)=>`<li><i style="background:${PAL[i]}"></i>${E(map?map[k]||k:k)}<b>${nf(Math.round(v/tot*100))}٪</b></li>`).join("")}</ul></div>`}
/* clean traffic-source names: merges www./l./m. variants and in-app browsers */
function SRC(r){let h=String(r||"").trim().toLowerCase().replace(/^https?:\/\//,"").split(/[/?#]/)[0].replace(/^(www|l|lm|m|mobile|web|out)\./,"");
 if(!h||/euroturkcapital\.github\.io|localhost|claude/.test(h))return "مستقیم";
 const T=[[/instagram|^ig$/,"اینستاگرام"],[/facebook|fb\.|^fb$|messenger/,"فیسبوک"],[/whatsapp|wa\.me/,"واتساپ"],[/^t\.me|telegram/,"تلگرام"],[/google/,"گوگل"],[/bing/,"بینگ"],[/yahoo/,"یاهو"],[/youtube|youtu\.be/,"یوتیوب"],[/twitter|^x\.com|t\.co$/,"ایکس (توییتر)"],[/linkedin|lnkd/,"لینکدین"],[/tiktok/,"تیک‌تاک"],[/divar/,"دیوار"],[/yandex/,"یاندکس"]];
 for(const [re,n] of T)if(re.test(h))return n;return h}
function hbars(list,map){const max=Math.max(1,...list.map(x=>x[1]));return list.length?`<div class="hb">${list.slice(0,6).map(([k,v],i)=>`<div><span>${E(map?map[k]||k:k)}</span><s><em style="width:${v/max*100}%;background:linear-gradient(90deg,${PAL[(i+1)%7]},${PAL[(i+1)%7]}99)"></em></s><b>${nf(v)}</b></div>`).join("")}</div>`:`<div class="empty">هنوز داده‌ای نیست</div>`}
V.dash=m=>{const v=DATA.visits,now=new Date(),today=dayKey(now);
 const days=[...Array(14)].map((_,i)=>{const d=new Date(now);d.setDate(d.getDate()-13+i);return dayKey(d)});
 const byDay={};v.forEach(x=>{const k=dayKey(x.t);byDay[k]=(byDay[k]||0)+1});
 const sum=(a,b)=>days.slice(a,b).reduce((s,d)=>s+(byDay[d]||0),0),w1=sum(7,14),w0=sum(0,7),gr=w0?Math.round((w1-w0)/w0*100):null;
 const uniq=new Set(v.filter(x=>dayKey(x.t)===today).map(x=>x.vid||x.ip)).size;
 const P=projects().filter(p=>p._st!=="del"),av=P.reduce((s,p)=>s+(p.u||[]).filter(u=>u[4]==="av").length,0);
 const ld=DATA.leads.filter(l=>l.st==="new"&&l.src!=="aiq").length,cw=DATA.comments.filter(c=>!c.approved).length;
 const ldDays=days.map(d=>DATA.leads.filter(l=>dayKey(l.t)===d).length),last7=days.slice(7).map(d=>byDay[d]||0);
 const h=now.getHours(),hi=h<12?"صبح بخیر":h<18?"روز بخیر":"عصر بخیر";
 const K=(ic,col,label,val,sub,sp)=>`<div class="kpi" style="--c:${col}"><div class="kh"><span class="ki">${svgI(ic)}</span><small>${label}</small></div><b>${val}</b><i>${sub}</i>${sp||""}</div>`;
 m.innerHTML=`<section class="hero"><div><small>${now.toLocaleDateString("fa-IR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</small><h2>${hi}، به پنل EuroTurk Capital خوش آمدید</h2>
 <p>${ld?`${nf(ld)} درخواست جدید منتظر پیگیری است.`:"درخواست جدیدی منتظر نیست."}</p>
 <div class="qa"><button data-go="projects" data-add>${svgI("plus",18)}افزودن پروژه</button><button data-go="leads">${svgI("msg",18)}درخواست‌ها</button><button data-go="content">${svgI("pen",18)}ویرایش متن‌ها</button><button data-go="media">${svgI("img",18)}عکس‌های صفحهٔ اول</button></div></div>
 <img src="img/logo.jpg" alt=""></section>
 <div class="mode ${DB.cloud?"c":"l"}">${DB.cloud?"● متصل به دیتابیس آنلاین؛ داده‌ها مربوط به همهٔ بازدیدکننده‌ها است.":"حالت پیش‌نمایش: داده‌ها فقط مربوط به همین دستگاه است."}<button class="btn s" data-reload>${svgI("ref",16)}بروزرسانی</button></div>
 <div class="kpis">
 ${K("eye","#f3c24f","بازدید امروز",nf(byDay[today]||0),`${nf(uniq)} بازدیدکنندهٔ یکتا`,spark(last7,"#f3c24f"))}
 ${K("up","#2fbf71","بازدید ۷ روز اخیر",nf(w1),gr==null?"—":`<em class="${gr>=0?"up":"dn"}">${gr>=0?"▲":"▼"} ${nf(Math.abs(gr))}٪</em> نسبت به هفتهٔ قبل`,spark(days.map(d=>byDay[d]||0),"#2fbf71"))}
 ${K("usr","#3b7bff","کاربران ثبت‌نامی",nf(DATA.profiles.length),`${nf(DATA.profiles.filter(p=>p.last_seen&&Date.now()-new Date(p.last_seen)<7*864e5).length)} فعال در ۷ روز`)}
 ${K("msg","#ff5a7a","درخواست‌های جدید",nf(ld),`از ${nf(DATA.leads.length)} درخواست`,spark(ldDays,"#ff5a7a"))}
 ${K("star","#a77bff","نظرات",nf(DATA.comments.length),cw?`${nf(cw)} نظر منتظر تأیید`:"همه منتشر شده")}
 ${K("bld","#40c4e0","پروژه‌های فعال",nf(P.length),`${nf(av)} واحد موجود`)}</div>
 <div class="g2a"><div class="box"><h3>رشد سایت <small>بازدید ۱۴ روز اخیر</small></h3>${area(days,byDay)}</div><div class="box"><h3>دستگاه بازدیدکننده‌ها</h3>${donut(cnt(v,x=>x.dev),DEV)}</div></div>
 <div class="grid2"><div class="box"><h3>مرورگر</h3>${hbars(cnt(v,x=>x.br))}</div><div class="box"><h3>سیستم‌عامل</h3>${hbars(cnt(v,x=>x.os))}</div>
 <div class="box"><h3>منبع ورود</h3>${hbars(cnt(v,x=>SRC(x.ref)))}</div><div class="box"><h3>کشور</h3>${hbars(cnt(v.filter(x=>x.country),x=>CN(x.country)))}</div></div>
 <div class="box"><h3>آخرین درخواست‌ها</h3><div class="feed">${DATA.leads.filter(l=>l.src!=="aiq").slice(0,6).map(l=>`<div><span class="ki" style="--c:#ff5a7a">${svgI("msg",18)}</span><p>${l.src==="ticket"?"🎫 ":l.src==="call"?"📞 ":""}${E((l.src==="ticket"?((LJ(l.text)||{}).sub||"")+" · "+((LJ(l.text)||{}).msg||""):l.src==="call"?(o=>"درخواست تماس · "+(o.n||"")+" · "+(o.m!=="tel"?"پیام واتساپ":o.when==="asap"||!o.when?"تماس در اسرع وقت":"تماس "+o.when)+(o.code?" · "+o.code:""))(LJ(l.text)||{}):lTxt(l.text)).slice(0,160))}<small>${dt(l.t)} · ${lsPill(l.st)}</small></p></div>`).join("")||`<div class="empty">درخواستی ثبت نشده</div>`}</div></div>`;
 m.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{VIEW=b.dataset.go;render();if(b.hasAttribute("data-add"))setTimeout(()=>{const a=document.getElementById("padd");a&&a.click()},50)})};
const lsPill=s=>`<span class="pill ${s==="new"?"new":s==="done"?"ok":"wait"}">${LST[s]||s}</span>`;
V.visits=m=>{const f=Q.v||{r:"7",d:""};const since=f.r==="all"?0:Date.now()-(+f.r)*864e5;
 const rows=DATA.visits.filter(x=>new Date(x.t)>=since&&(!f.d||x.dev===f.d)&&(!f.q||JSON.stringify(x).toLowerCase().includes(f.q.toLowerCase())));
 m.innerHTML=head("بازدیدها",`<select id="vr"><option value="1">امروز</option><option value="7">۷ روز</option><option value="30">۳۰ روز</option><option value="all">همه</option></select>
 <select id="vd"><option value="">همهٔ دستگاه‌ها</option><option value="mobile">موبایل</option><option value="desktop">کامپیوتر</option><option value="tablet">تبلت</option></select>
 <input id="vq" placeholder="جستجو: IP، مرورگر، کاربر…" value="${E(f.q||"")}"><button class="btn s" id="vcsv">کپی CSV</button><button class="btn s r" id="vclr">پاک‌کردن همه</button>`)+
 `<p>${nf(rows.length)} بازدید · ${nf(new Set(rows.map(r=>r.vid||r.ip)).size)} بازدیدکنندهٔ یکتا</p>
 <div class="scroll"><table><thead><tr><th>زمان</th><th>IP</th><th>کشور</th><th>کاربر</th><th>دستگاه</th><th>مرورگر</th><th>سیستم‌عامل</th><th>زبان</th><th>منبع</th><th>صفحه</th><th>شناسهٔ بازدیدکننده</th></tr></thead><tbody>
 ${rows.slice(0,800).map(x=>`<tr><td>${dt(x.t)}</td><td class="ltr">${E(x.ip||"—")}</td><td>${E(CN(x.country))}</td><td class="ltr">${E(x.usr||"—")}</td><td>${E(DEV[x.dev]||x.dev||"—")}</td><td>${E(x.br||"—")}</td><td>${E(x.os||"—")}</td><td class="ltr">${E(x.lang||"")}</td><td class="ltr">${E(SRC(x.ref))}</td><td class="ltr">${E(x.page||"")}</td><td class="ltr">${E(x.vid||"")}</td></tr>`).join("")||`<tr><td colspan="11" class="empty">بازدیدی ثبت نشده</td></tr>`}</tbody></table></div>`;
 const set=()=>{Q.v={r:vr.value,d:vd.value,q:vq.value};V.visits(m);bindReload(m)};const vr=m.querySelector("#vr"),vd=m.querySelector("#vd"),vq=m.querySelector("#vq");vr.value=f.r;vd.value=f.d;
 vr.onchange=set;vd.onchange=set;vq.onchange=set;
 m.querySelector("#vcsv").onclick=()=>copy(["time,ip,country,user,device,browser,os,lang,ref,page,vid"].concat(rows.map(x=>[x.t,x.ip,x.country,x.usr,x.dev,x.br,x.os,x.lang,x.ref,x.page,x.vid].map(c=>`"${String(c??"").replace(/"/g,'""')}"`).join(","))).join("\n"));
 m.querySelector("#vclr").onclick=()=>ask("همهٔ بازدیدهای ثبت‌شده پاک شوند؟ این کار برگشت ندارد.",async()=>{await DB.clear("visits");DATA.visits=[];render()})};
function bindReload(m){gate(m);m.querySelectorAll("[data-reload]").forEach(b=>b.onclick=async()=>{b.disabled=true;await load();render()})}
function copy(t){navigator.clipboard.writeText(t).then(()=>toast("کپی شد ✓"),()=>toast("کپی نشد"))}
V.users=m=>{const q=(Q.u||"").toLowerCase();const rows=DATA.profiles.filter(u=>!q||JSON.stringify(u).toLowerCase().includes(q));
 const LV={};for(const v of DATA.visits){if(!v.usr)continue;const k=String(v.usr).toLowerCase();if(!LV[k]||new Date(v.t)>new Date(LV[k].t))LV[k]=v}
 const NV={};for(const v of DATA.visits){if(v.usr){const k=String(v.usr).toLowerCase();NV[k]=(NV[k]||0)+1}}
 m.innerHTML=head("کاربران",`<input id="uq" placeholder="جستجوی نام، یوزر، تلفن…" value="${E(Q.u||"")}">`)+
 `<div class="scroll"><table><thead><tr><th>نام کاربری</th><th>نام</th><th>جنسیت</th><th>تلفن</th><th>عضویت</th><th>آخرین ورود</th><th>آخرین IP</th><th>کشور</th><th>دستگاه</th><th>مرورگر · سیستم</th><th>بازدیدها</th><th>لایک‌ها</th><th>مقایسه</th><th>هشدارها</th><th></th></tr></thead><tbody>
 ${rows.map(u=>{const d=u.data||{},k=String(u.username||"").toLowerCase(),v=LV[k]||{};
  const pl=u.last_seen?new Date(u.last_seen):null,vl=v.t?new Date(v.t):null,last=pl&&vl?(pl>vl?u.last_seen:v.t):(u.last_seen||v.t||"");
  const ip=(pl&&vl&&vl>pl?v.ip:u.last_ip)||u.last_ip||v.ip||"",dev=u.dev||v.dev||"",ua=d.ua||{},bo=[v.br||ua.br,v.os||ua.os].filter(Boolean).join(" · ");
  return `<tr><td class="ltr">${E(u.username||"")}</td><td>${E(u.name||(d.user&&d.user.name)||"—")}</td><td>${({m:"آقا",f:"خانم"})[(d.user||{}).g]||"—"}</td><td class="ltr">${E(u.phone||(d.user&&d.user.phone)||"—")}</td><td>${dt(u.created_at)}</td><td>${last?dt(last):"—"}</td><td class="ltr">${E(ip||"—")}</td><td>${E(v.country?CN(v.country):"—")}</td><td>${E(DEV[dev]||dev||"—")}</td><td class="ltr">${E(bo||"—")}</td><td>${nf(NV[k]||0)}</td><td>${nf((d.fav||[]).length)}</td><td>${nf((d.cmp||[]).length)}</td><td title="${E((d.ss||[]).map(x=>(x.lab||{}).fa||"").join(" | "))}">${nf((d.ss||[]).length)}</td>
 <td><button class="btn s" data-ud="${E(u.id)}">جزئیات</button> <button class="btn s r" data-ux="${E(u.id)}">حذف</button></td></tr>`}).join("")||`<tr><td colspan="15" class="empty">کاربری ثبت‌نام نکرده</td></tr>`}</tbody></table></div>`;
 m.querySelector("#uq").onchange=e=>{Q.u=e.target.value;V.users(m);bindReload(m)};
 m.querySelectorAll("[data-ux]").forEach(b=>b.onclick=()=>ask("اطلاعات این کاربر حذف شود؟ نظرهایش روی سایت می‌ماند.",async()=>{try{await DB.remove("profiles",b.dataset.ux);DATA.profiles=DATA.profiles.filter(u=>u.id!==b.dataset.ux);render()}catch(e){toast(e.message)}}));
 m.querySelectorAll("[data-ud]").forEach(b=>b.onclick=()=>{const u=DATA.profiles.find(x=>x.id===b.dataset.ud),d=u.data||{},us=d.user||{};
  openM(`<h3>کاربر ${E(u.username)}</h3><div class="fg"><div><small>نام</small><p>${E(u.name||us.name||"—")}</p></div><div><small>تلفن</small><p class="ltr">${E(u.phone||us.phone||"—")}</p></div><div><small>بودجه</small><p>${us.bud?eur(us.bud):"—"}</p></div><div><small>اهداف</small><p>${E((us.goals||[]).join("، ")||"—")}</p></div></div>
  <div><small>پروژه‌های لایک‌شده</small><p>${E((d.fav||[]).join("، ")||"—")}</p><small>در مقایسه</small><p>${E((d.cmp||[]).join("، ")||"—")}</p><small>🔔 هشدارهای جست‌وجو (دنبال چه پروژه‌ای است)</small><p>${(d.ss||[]).length?(d.ss||[]).map(x=>E((x.lab||{}).fa||"")).join("<br>"):"—"}</p></div><button class="btn" data-close>بستن</button>`)})};
const LJ=t=>{try{const o=JSON.parse(t);return o&&typeof o==="object"?o:null}catch(e){return null}};
const TST={new:"جدید",open:"در حال بررسی",done:"پاسخ داده شد",closed:"بسته شد"};
const PHRE=/\n?⟦ph:([^⟧]*)⟧/,lTxt=t=>String(t||"").replace(PHRE,""),lPh=l=>{const m=String(l.text||"").match(PHRE);if(m)return m[1];const u=String(l.usr||"").toLowerCase();if(!u)return"";const p=DATA.profiles.find(x=>String(x.username||"").toLowerCase()===u);if(!p)return"";const d=p.data||{};return p.phone||(d.user&&d.user.phone)||""};
V.leads=m=>{const f=Q.l||"",tab=Q.lt||"req";
 const TK=DATA.leads.filter(l=>l.src==="ticket"),CB=DATA.leads.filter(l=>l.src==="call"),RQ=DATA.leads.filter(l=>l.src!=="aiq"&&l.src!=="ticket"&&l.src!=="call");
 const nNew=a=>a.filter(l=>l.st==="new").length;
 const tabs=`<div class="ltabs">${[["req","درخواست‌های کاربران",RQ],["cb","📞 درخواست تماس",CB],["tk","تیکت‌ها",TK]].map(([k,t,arr])=>`<button data-lt="${k}" class="${tab===k?"on":""}">${t}<b>${nf(arr.length)}</b>${nNew(arr)?`<em class="nw">${nf(nNew(arr))} جدید</em>`:""}</button>`).join("")}</div>`;
 const del=l=>`<button class="btn s r" data-lx="${l.id}">حذف</button>`;
 let body="";
 if(tab==="cb"){const rows=CB.filter(l=>!f||l.st===f);
  body=`<p style="color:var(--mut)">کاربرانی که «درخواست تماس» زده‌اند. اگر زمانی انتخاب نکرده باشند یعنی «در اسرع وقت».</p>
 <div class="row" style="margin:0 0 12px"><select id="lf2"><option value="">همه</option>${Object.entries(LST).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></div>
 ${rows.map(l=>{const o=LJ(l.text)||{};let ph=String(o.ph||lPh(l)||"").replace(/[^\d]/g,"");if(ph.startsWith("00"))ph=ph.slice(2);else if(ph.startsWith("0"))ph="98"+ph.slice(1);
  const nm=String(o.n||"").trim(),sal=nm?(o.g==="m"?"جناب آقای "+nm:o.g==="f"?"سرکار خانم "+nm:nm+" گرامی"):"همراه گرامی",wm=`سلام و وقت بخیر ${sal}،\nاز EuroTurk Capital در خدمتتان هستیم؛ درخواست تماس شما${o.code?" دربارهٔ پروژهٔ "+o.code:""} را دریافت کردیم. چه زمانی برای صحبت مناسب است؟`;
  return `<div class="tk st-${E(l.st)}"><div class="row" style="justify-content:space-between"><h4>${o.m==="tel"?"📞 تماس تلفنی · "+(o.when==="asap"||!o.when?"⚡ در اسرع وقت":"🕒 "+E(o.when)):"💬 پیام واتساپ · در اولین فرصت"}</h4><select data-ls="${l.id}">${Object.entries(LST).map(([k,v])=>`<option value="${k}" ${l.st===k?"selected":""}>${v}</option>`).join("")}</select></div>
  <div class="meta"><span>${dt(l.t)}</span><span>${E(nm||"بی‌نام")}</span><span class="ltr">${E(o.ph||lPh(l)||"—")}</span>${o.code?`<span>پروژه: <b class="ltr">${E(o.code)}</b></span>`:""}${l.usr?`<span class="ltr">@${E(l.usr)}</span>`:""}<span class="ltr">${E(l.ip||"")}</span></div>
  ${o.note?`<div class="msg">${E(o.note)}</div>`:""}
  <input data-ln="${l.id}" value="${E(l.note||"")}" placeholder="یادداشت (مثلاً: تماس گرفته شد، فردا دوباره)…" style="width:100%">
  <div class="row">${ph.length>=8?`<a class="btn s g" target="_blank" rel="noopener" href="https://wa.me/${ph}?text=${encodeURIComponent(wm)}">پیام در واتساپ</a><a class="btn s" href="tel:+${ph}">تماس تلفنی</a>`:`<span style="color:var(--mut);font-size:13px">شماره ندارد</span>`}${del(l)}</div></div>`}).join("")||`<p class="empty">درخواست تماسی ثبت نشده</p>`}`}
 else if(tab==="tk"){const rows=TK.filter(l=>!f||l.st===f);
  body=`<p style="color:var(--mut)">تیکت‌هایی که بازدیدکننده‌ها از بخش «پشتیبانی و تیکت» سایت فرستاده‌اند. پاسخ را بنویسید و با دکمهٔ واتساپ برای همان شماره بفرستید.</p>
 <div class="row" style="margin:0 0 12px"><select id="tkf"><option value="">همهٔ تیکت‌ها</option>${Object.entries(TST).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></div>
 ${rows.map(l=>{const o=LJ(l.text)||{msg:l.text||""};const ph=String(o.ph||"").replace(/[^\d+]/g,"");return `<div class="tk st-${E(l.st)}"><div class="row" style="justify-content:space-between"><h4>${E(o.sub||"تیکت")} ${o.tid?`<small class="ltr" style="color:var(--mut)">#${E(o.tid)}</small>`:""}</h4><select data-ls="${l.id}">${Object.entries(TST).map(([k,v])=>`<option value="${k}" ${l.st===k?"selected":""}>${v}</option>`).join("")}</select></div>
  <div class="meta"><span>${dt(l.t)}</span><span>${E(o.n||"بی‌نام")}</span><span class="ltr">${E(o.ph||"—")}</span>${o.p?`<span>پروژه: ${E(o.p)}</span>`:""}${l.usr?`<span class="ltr">@${E(l.usr)}</span>`:""}<span class="ltr">${E(l.ip||"")}</span><span>${E(DEV[l.dev]||l.dev||"")}</span></div>
  <div class="msg">${E(o.msg||"")}</div>
  <textarea data-ln="${l.id}" placeholder="پاسخ شما… (وقتی وضعیت «انجام شد» یا «بسته» باشد، این متن در زنگولهٔ سایت برای همان کاربر هم نشان داده می‌شود)">${E(l.note||"")}</textarea>
  <div class="row">${ph.replace(/\D/g,"").length>=8?`<button class="btn s g" data-wr="${l.id}">پاسخ در واتساپ</button>`:`<span style="color:var(--mut);font-size:13px">شماره‌ای برای پاسخ وارد نشده</span>`}${del(l)}</div></div>`}).join("")||`<p class="empty">تیکتی ثبت نشده</p>`}`}
 else{const rows=RQ.filter(l=>!f||l.st===f);
  body=`<div class="row" style="margin:0 0 12px"><select id="lf2"><option value="">همه</option>${Object.entries(LST).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></div>
 <p style="color:var(--mut)">هر بار که بازدیدکننده روی دکمه‌های واتساپ سایت می‌زند، متن درخواستش اینجا ثبت می‌شود.</p>
 <div class="scroll"><table><thead><tr><th>زمان</th><th>وضعیت</th><th>منبع</th><th>متن درخواست</th><th>کاربر</th><th>شمارهٔ تماس</th><th>IP</th><th>دستگاه</th><th>یادداشت</th><th></th></tr></thead><tbody>
 ${rows.map(l=>`<tr><td>${dt(l.t)}</td><td><select data-ls="${l.id}">${Object.entries(LST).map(([k,v])=>`<option value="${k}" ${l.st===k?"selected":""}>${v}</option>`).join("")}</select></td>
 <td>${E({project:"صفحهٔ پروژه",ai:"دستیار ← واتساپ",site:"سایت"}[l.src]||l.src||"")}</td><td class="w">${E(lTxt(l.text))}</td><td class="ltr">${l.usr?"@"+E(l.usr):"—"}</td><td class="ltr">${(()=>{const ph=lPh(l);return ph?`<a href="https://wa.me/${ph.replace(/\D/g,"")}" target="_blank" rel="noopener" style="white-space:nowrap">${E(ph)}</a>`:"—"})()}</td><td class="ltr">${E(l.ip||"—")}</td><td>${E(DEV[l.dev]||l.dev||"—")}</td>
 <td><input data-ln="${l.id}" value="${E(l.note||"")}" placeholder="یادداشت…" style="min-width:160px"></td><td>${del(l)}</td></tr>`).join("")||`<tr><td colspan="12" class="empty">درخواستی ثبت نشده</td></tr>`}</tbody></table></div>`}
 m.innerHTML=head("درخواست‌ها و تیکت‌ها")+tabs+body;
 m.querySelectorAll("[data-lt]").forEach(b=>b.onclick=()=>{Q.lt=b.dataset.lt;Q.l="";V.leads(m);bindReload(m)});
 const s=m.querySelector("#lf2")||m.querySelector("#tkf");if(s){s.value=f;s.onchange=()=>{Q.l=s.value;V.leads(m);bindReload(m)}}
 m.querySelectorAll("[data-ls]").forEach(x=>x.onchange=async()=>{const id=+x.dataset.ls||x.dataset.ls;try{await DB.update("leads",id,{st:x.value});const l=DATA.leads.find(l=>String(l.id)===String(id));l&&(l.st=x.value);toast("ذخیره شد ✓")}catch(e){toast(e.message)}});
 m.querySelectorAll("[data-ln]").forEach(x=>x.onchange=async()=>{const id=+x.dataset.ln||x.dataset.ln;try{await DB.update("leads",id,{note:x.value});const l=DATA.leads.find(l=>String(l.id)===String(id));l&&(l.note=x.value);toast("ذخیره شد ✓")}catch(e){toast(e.message)}});
 m.querySelectorAll("[data-wr]").forEach(x=>x.onclick=async()=>{const id=x.dataset.wr,l=DATA.leads.find(l=>String(l.id)===String(id));if(!l)return;const o=LJ(l.text)||{};const ta=m.querySelector(`[data-ln="${id}"]`),rep=(ta&&ta.value.trim())||"";
  if(!rep){toast("اول متن پاسخ را بنویسید");ta&&ta.focus();return}
  let ph=String(o.ph||"").replace(/[^\d]/g,"");if(ph.startsWith("00"))ph=ph.slice(2);else if(ph.startsWith("0"))ph="98"+ph.slice(1);
  const nm=String(o.n||"").trim(),sal=nm?(o.g==="m"?"جناب آقای "+nm+"،":o.g==="f"?"سرکار خانم "+nm+"،":nm+" گرامی،"):"همراه گرامی،",msg=`سلام و وقت بخیر\n${sal}\n\nاز اینکه با EuroTurk Capital در ارتباط هستید صمیمانه سپاسگزاریم.\nدر پاسخ به تیکت شما${o.sub?" دربارهٔ «"+o.sub+"»":""}${o.tid?" با شمارهٔ پیگیری #"+o.tid:""}:\n\n${rep}\n\nاگر پرسش دیگری داشتید، با کمال میل در خدمتتان هستیم.\n\nبا احترام،\nتیم مشاوران EuroTurk Capital`;window.open("https://wa.me/"+ph+"?text="+encodeURIComponent(msg),"_blank","noopener");
  try{await DB.update("leads",isNaN(+id)?id:+id,{note:rep,st:"done"});l.note=rep;l.st="done";V.leads(m);bindReload(m)}catch(e){}});
 m.querySelectorAll("[data-lx]").forEach(x=>x.onclick=()=>ask("این مورد حذف شود؟",async()=>{const id=+x.dataset.lx||x.dataset.lx;await DB.remove("leads",id);DATA.leads=DATA.leads.filter(l=>String(l.id)!==String(id));render()}))};
V.comments=m=>{const rows=[...DATA.comments].sort((a,b)=>!!a.approved-!!b.approved),nw=rows.filter(c=>!c.approved).length; /* waiting first */
 m.innerHTML=head("نظرات")+`<p style="color:var(--mut)">نظر جدید تا وقتی «تأیید و انتشار» را نزنید در سایت دیده نمی‌شود. ${nw?`<b style="color:#ffd77a">${nf(nw)} نظر منتظر تأیید شماست.</b>`:"الان نظری منتظر نیست."}</p>
 <div class="scroll"><table><thead><tr><th>زمان</th><th>وضعیت</th><th>نام</th><th>امتیاز</th><th>متن</th><th>پروژه</th><th>IP</th><th></th></tr></thead><tbody>
 ${rows.map(c=>`<tr><td>${dt(c.t)}</td><td>${c.approved?`<span class="pill ok">منتشرشده</span>`:`<span class="pill wait">منتظر تأیید</span>`}</td><td>${E(c.name||"—")}</td><td style="white-space:nowrap">${c.stars>=1&&c.stars<=5?`${nf(c.stars)} ★`:"—"}</td><td class="w">${E(c.text||"")}</td><td>${E(c.project||"")}</td><td class="ltr">${E(c.ip||"—")}</td>
 <td><button class="btn s ${c.approved?"":"g"}" data-ca="${c.id}">${c.approved?"پنهان کردن":"تأیید و انتشار"}</button> <button class="btn s r" data-cx="${c.id}">حذف</button></td></tr>`).join("")||`<tr><td colspan="8" class="empty">نظری ثبت نشده</td></tr>`}</tbody></table></div>`;
 m.querySelectorAll("[data-ca]").forEach(b=>b.onclick=async()=>{const c=DATA.comments.find(c=>String(c.id)===b.dataset.ca);try{await DB.update("comments",c.id,{approved:!c.approved});c.approved=!c.approved;render()}catch(e){toast(e.message)}});
 m.querySelectorAll("[data-cx]").forEach(b=>b.onclick=()=>ask("این نظر حذف شود؟",async()=>{const c=DATA.comments.find(c=>String(c.id)===b.dataset.cx);await DB.remove("comments",c.id);DATA.comments=DATA.comments.filter(x=>x!==c);render()}))};

/* projects */
/* project health: rules live in js/rules.js (same file builds the client status page) */
const health=p=>window.ETC_RULES.health(p);
if(!window.ETC_STATUS)fetch("data/status.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(j=>{if(j){window.ETC_STATUS=j;if(VIEW==="projects")try{render()}catch(e){}}}).catch(()=>{});
V.projects=m=>{const f=Q.pf||(Q.pf={tab:"site",reg:"all",st:"all",sort:"code",grp:false}),q=(Q.p||"").toLowerCase(),all=projects();
 
 const H=p=>p._h||(p._h=health(p));
 const live=all.filter(p=>p._st!=="del");
 const INB=(pov().inbox||[]).map(d=>({...d,_why:d.flag||""}));
 const T=[["inbox","🆕 تازه‌ها",INB],["site","روشن (روی سایت)",live.filter(p=>p._on)],["off","خاموش (مخفی)",live.filter(p=>!p._on)],["ok","✓ کامل",live.filter(p=>H(p).k==="ok")],["mid","⚠ کم‌اطلاعات",live.filter(p=>H(p).k==="mid")],["bad","⛔ مشکل‌دار",live.filter(p=>H(p).k==="bad")],["edit","ویرایش‌شده / جدید",all.filter(p=>p._st==="edit"||p._st==="new")],["del","حذف‌شده",all.filter(p=>p._st==="del")]];
 const cur=(T.find(t=>t[0]===f.tab)||T[0])[2];
 const SO={code:["کد (۰۰۱ ← ۱۱۳)",(a,b)=>a.code.localeCompare(b.code)],codeD:["کد (۱۱۳ ← ۰۰۱)",(a,b)=>b.code.localeCompare(a.code)],pa:["ارزان‌ترین",(a,b)=>(a.min||9e9)-(b.min||9e9)],pd:["گران‌ترین",(a,b)=>(b.min||0)-(a.min||0)],av:["بیشترین واحد موجود",(a,b)=>((b.u||[]).filter(u=>u[4]==="av").length)-((a.u||[]).filter(u=>u[4]==="av").length)]};
 const ISS=[...new Set(cur.flatMap(p=>[...H(p).big,...H(p).small].map(x=>x.t)))];if(f.iss&&!ISS.includes(f.iss))f.iss="";
 const rows=cur.filter(p=>(!f.iss||[...H(p).big,...H(p).small].some(x=>x.t===f.iss))&&(f.reg==="all"||p.reg===f.reg)&&(f.st==="all"||p.stage===f.st)&&(!q||[p.code,p.fa,p.en,p.area,p.areaEn].join(" ").toLowerCase().includes(q))).sort((SO[f.sort]||SO.code)[1]);
 const regs=Object.keys(RG).filter(k=>all.some(p=>p.reg===k));
 const o=(v,t,c)=>`<option value="${v}" ${c===v?"selected":""}>${t}</option>`;
 const det=p=>{const h=H(p),pr=[...h.big.map(x=>["bad",x]),...h.small.map(x=>["mid",x])];return `<tr class="hdet" data-hd="${E(p.code)}" hidden><td colspan="12"><div class="hbox2">
 <div class="hcol bad"><h4>✕ مشکلات (${nf(pr.length)})</h4>${pr.length?`<ul>${pr.map(([k,x])=>`<li class="${k}"><b>${k==="bad"?"⛔":"✕"} ${E(x.t)}</b><span>💡 راه اصلاح: ${E(x.fix)}</span></li>`).join("")}</ul>`:`<p class="none">مشکلی ندارد</p>`}</div>
 <div class="hcol ok"><h4>✓ درست است (${nf(h.good.length)})</h4>${h.good.length?`<ul>${h.good.map(g=>`<li><b>✓ ${E(g)}</b></li>`).join("")}</ul>`:`<p class="none">هنوز هیچ موردی کامل نیست</p>`}</div>
 <div class="hact"><button class="btn s g" data-pe="${E(p.code)}">✎ ویرایش و اصلاح ${E(p.code)}</button></div></div></td></tr>`};
 const row=p=>`<tr style="${p._st==="del"||!p._on?"opacity:.6":""}"><td>${p._st==="del"?"":`<input type="checkbox" class="pck" value="${E(p.code)}">`}</td><td>${p._st==="del"?"":`<button class="onsw ${p._on?"on":""}" data-pon="${E(p.code)}" title="${p._on?"روشن؛ برای خاموش کردن بزنید":"خاموش؛ برای روشن کردن بزنید"}"><i></i></button>`}</td><td>${p.img&&p.img[0]?`<img class="th" src="${E(IMG(p.img[0]))}" alt="" loading="lazy">`:`<span class="th"></span>`}</td><td class="ltr"><b>${E(p.code)}</b></td><td>${E(p.fa)}</td><td>${E(RG[p.reg]||p.area||"")}</td><td class="ltr">${p.min?eur(p.min):`<span class="pill new">بدون قیمت</span>`}</td>
 <td>${nf((p.u||[]).filter(u=>u[4]==="av").length)} / ${nf((p.u||[]).length)}</td><td>${p.stage==="ready"?"آماده":"در حال ساخت"}</td><td>${E(GVT[p.gv&&p.gv.t]||"")}</td>
 <td>${p._st==="del"?`<span class="pill new">حذف‌شده</span>`:p._st==="new"?`<span class="pill ok">جدید</span>`:p._st==="edit"?`<span class="pill wait">ویرایش‌شده</span>`:`<button class="hbtn ${H(p).k}" data-ph="${E(p.code)}">${H(p).k==="ok"?"✓ کامل":H(p).k==="bad"?"⛔ "+nf(H(p).big.length+H(p).small.length)+" مشکل":"⚠ "+nf(H(p).small.length)+" کمبود"}</button>`}</td>
 <td>${p._st==="del"?`<button class="btn s" data-pr="${E(p.code)}">بازگرداندن</button>`:`<button class="btn s g" data-pe="${E(p.code)}">ویرایش</button> <button class="btn s r" data-px="${E(p.code)}">حذف</button>`}</td></tr>`;
 const body=f.grp?regs.concat(["_"]).map(k=>{const g=rows.filter(p=>k==="_"?!RG[p.reg]:p.reg===k);return g.length?`<tr class="grp"><td colspan="12"><b>${k==="_"?"بدون منطقه":RG[k]}</b> · ${nf(g.length)} پروژه</td></tr>`+g.map(p=>row(p)+det(p)).join(""):""}).join(""):rows.map(p=>row(p)+det(p)).join("");
 const HB=`<button class="btn g" id="pupd">🔄 آپدیت پروژه‌ها از Drive</button><button class="btn" id="pscan">🔎 بررسی پروژه‌های جدید Drive</button><button class="btn" id="pdrv">📁 افزودن مستقیم از Google Drive</button><button class="btn g" id="padd">＋ افزودن پروژه</button>`;
 const TABS=`<div class="ltabs">${T.map(t=>`<button data-ptab="${t[0]}" class="${f.tab===t[0]?"on":""}${t[0]==="inbox"&&t[2].length?" nw":""}">${t[1]}<b>${nf(t[2].length)}</b></button>`).join("")}</div>`;
 if(f.tab==="inbox")return INBOX(m,INB,H,HB,TABS,f);
 m.innerHTML=head("پروژه‌ها",HB)+
 `<div class="rsync">${(()=>{const S=window.ETC_STATUS;if(!S)return "";const c={ok:0,mid:0,bad:0};live.forEach(p=>c[H(p).k]++);const df=live.filter(p=>S.k[p.code]&&S.k[p.code]!==H(p).k).map(p=>p.code).concat(live.filter(p=>!S.k[p.code]).map(p=>p.code+" (جدید)"));const same=!df.length&&c.ok===S.count.ok&&c.mid===S.count.mid&&c.bad===S.count.bad;
 return same?`<span class="ok">✓ با گزارش کارفرما یکی است (کامل ${nf(c.ok)} · کم‌اطلاعات ${nf(c.mid)} · مشکل‌دار ${nf(c.bad)})</span>`:`<span class="mid">⚠ ${nf(df.length)} پروژه با گزارش کارفرما فرق دارد، به‌خاطر ویرایش‌های پنل: ${E(df.slice(0,8).join("، "))}${df.length>8?" و …":""}. گزارش در به‌روزرسانی بعدی درست می‌شود.</span>`})()}
 <details><summary>قانون دسته‌بندی</summary>${window.ETC_RULES.DEFINE.map(d=>`<p><b>${d[1]}:</b> ${E(d[2])}</p>`).join("")}</details></div>
 ${TABS}
 <div class="pfil"><input id="pq" placeholder="جستجو: کد (مثلاً 081)، نام یا منطقه…" value="${E(Q.p||"")}">
 <select id="pfr">${o("all","همهٔ مناطق",f.reg)}${regs.map(k=>o(k,RG[k],f.reg)).join("")}</select>
 <select id="pfs">${o("all","آماده و در حال ساخت",f.st)}${o("ready","فقط آمادهٔ تحویل",f.st)}${o("build","فقط در حال ساخت",f.st)}</select>
 ${ISS.length?`<select id="pfi">${o("","همهٔ مشکل‌ها",f.iss||"")}${ISS.map(t=>o(t,"فقط: "+t,f.iss||"")).join("")}</select>`:""}
 <select id="pfo">${Object.entries(SO).map(([k,v])=>o(k,"مرتب‌سازی: "+v[0],f.sort)).join("")}</select>
 <label class="pgrp"><input type="checkbox" id="pfg" ${f.grp?"checked":""}> دسته‌بندی بر اساس منطقه</label></div>
 <p style="color:var(--mut)">${nf(rows.length)} پروژه نمایش داده می‌شود</p>
 ${f.tab!=="del"&&rows.length?`<div class="bulk"><span id="bsel">${nf(rows.length)} پروژهٔ این فهرست</span><button class="btn s g" data-bulk="1">👁 روشن کردن</button><button class="btn s r" data-bulk="0">🚫 خاموش کردن</button><small>اگر تیک نزنید، روی همهٔ پروژه‌های همین فهرست (با همین تب و فیلترها) اعمال می‌شود.</small></div>`:""}
 <div class="scroll"><table><thead><tr><th><input type="checkbox" id="pall" aria-label="انتخاب همه"></th><th>نمایش</th><th>عکس</th><th>کد</th><th>نام عمومی</th><th>منطقه</th><th>قیمت از</th><th>موجود</th><th>ساخت</th><th>گلدن ویزا</th><th>وضعیت</th><th></th></tr></thead><tbody>
 ${body||`<tr><td colspan="12" class="empty">پروژه‌ای با این فیلترها نیست</td></tr>`}</tbody></table></div>`;
 const rer=()=>{V.projects(m);bindReload(m)};
 const ck=()=>[...m.querySelectorAll(".pck:checked")].map(x=>x.value),bs=m.querySelector("#bsel"),upd=()=>{if(bs){const n=ck().length;bs.textContent=n?nf(n)+" پروژهٔ انتخاب‌شده":nf(rows.length)+" پروژهٔ این فهرست"}};
 m.querySelectorAll(".pck").forEach(x=>x.onchange=upd);{const pa=m.querySelector("#pall");if(pa)pa.onchange=()=>{m.querySelectorAll(".pck").forEach(x=>x.checked=pa.checked);upd()}}
 m.querySelectorAll("[data-bulk]").forEach(b=>b.onclick=()=>{const v=b.dataset.bulk==="1",sel=ck(),codes=sel.length?sel:rows.filter(p=>p._st!=="del").map(p=>p.code),ch=codes.filter(c=>{const p=all.find(x=>x.code===c);return p&&p._on!==v});
  if(!ch.length){toast(v?"همهٔ این پروژه‌ها از قبل روشن هستند":"همهٔ این پروژه‌ها از قبل خاموش هستند");return}
  ask(`${nf(ch.length)} پروژه ${v?"روشن شود و روی سایت نمایش داده شود":"خاموش شود و از سایت مخفی شود"}؟ (${ch.slice(0,12).join("، ")}${ch.length>12?" و …":""})`,async()=>{if(await setOn(ch,v))rer()})});
 m.querySelectorAll("[data-pon]").forEach(b=>b.onclick=async()=>{const p=all.find(x=>x.code===b.dataset.pon);if(p&&await setOn([p.code],!p._on))rer()});
 m.querySelectorAll("[data-ph]").forEach(b=>b.onclick=()=>{const d=m.querySelector(`[data-hd="${b.dataset.ph}"]`);if(d)d.hidden=!d.hidden});
 m.querySelectorAll("[data-ptab]").forEach(b=>b.onclick=()=>{f.tab=b.dataset.ptab;rer()});
 m.querySelector("#pfr").onchange=e=>{f.reg=e.target.value;rer()};m.querySelector("#pfs").onchange=e=>{f.st=e.target.value;rer()};m.querySelector("#pfo").onchange=e=>{f.sort=e.target.value;rer()};m.querySelector("#pfg").onchange=e=>{f.grp=e.target.checked;rer()};{const fi=m.querySelector("#pfi");if(fi)fi.onchange=e=>{f.iss=e.target.value;rer()}}
 m.querySelector("#pq").oninput=e=>{Q.p=e.target.value;clearTimeout(V._t);V._t=setTimeout(()=>{rer();const i=m.querySelector("#pq");i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)};
 bindScan(m);
 m.querySelector("#padd").onclick=()=>{const used=new Set(projects().map(p=>p.code).concat((pov().inbox||[]).map(p=>p.code),pov().ignore||[]));let n=114;while(used.has("GR-"+String(n).padStart(3,"0")))n++;
  editP({code:"GR-"+String(n).padStart(3,"0"),fa:"",en:"Apartments",area:"",areaEn:"",reg:"south",del:"",delEn:"",stage:"build",gv:{t:"verify",l:"گلدن ویزا: در حال بررسی",x:"",s:"",m:null},facts:[],desc:[],min:0,max:0,beds:[],nAv:0,img:[],u:[],goals:["invest"]},true)};
 m.querySelectorAll("[data-pe]").forEach(b=>b.onclick=()=>editP(projects().find(p=>p.code===b.dataset.pe),false));
 m.querySelectorAll("[data-px]").forEach(b=>b.onclick=()=>ask(`پروژهٔ ${b.dataset.px} از سایت حذف شود؟ (بعداً قابل بازگرداندن است)`,async()=>{const o=pov();o.del=[...new Set([...(o.del||[]),b.dataset.px])];await saveKV("pov",o);render()}));
 m.querySelectorAll("[data-pr]").forEach(b=>b.onclick=async()=>{const o=pov();o.del=(o.del||[]).filter(c=>c!==b.dataset.pr);await saveKV("pov",o);render()})};
function rowsHTML(kind,list){
 if(kind==="u")return list.map(u=>`<div class="r ur"><input value="${E(u[0]||"")}" placeholder="نوع واحد"><input type="number" value="${u[1]??""}" placeholder="خواب"><input type="number" step="0.1" value="${u[2]??""}" placeholder="متراژ"><input type="number" value="${u[3]??""}" placeholder="قیمت €">
  <select>${Object.entries(UST).map(([k,v])=>`<option value="${k}" ${u[4]===k?"selected":""}>${v}</option>`).join("")}</select><input value="${E(u[5]||"")}" placeholder="طبقه"><button class="btn s r" data-rm type="button" aria-label="delete">${svgI("x",15)}</button></div>`).join("");
 return list.map(d=>`<div class="r ${kind==="d"?"dr":"fr"}"><input value="${E(d[0]||"")}" placeholder="عنوان"><${kind==="d"?"textarea rows=2":"input"} placeholder="متن" ${kind==="d"?"":`value="${E(d[1]||"")}"`}>${kind==="d"?E(d[1]||"")+"</textarea>":""}<button class="btn s r" data-rm type="button" aria-label="delete">${svgI("x",15)}</button></div>`).join("")}
function readRows(box,kind){return [...box.querySelectorAll(".r")].map(r=>{const f=[...r.querySelectorAll("input,select,textarea")].map(x=>x.value);
 if(kind==="u")return [f[0],f[1]===""?null:+f[1],f[2]===""?null:+f[2],f[3]===""?null:+f[3],f[4],f[5]];return [f[0],f[1]]}).filter(r=>kind==="u"?r[0]||r[3]:r[0]||r[1])}
/* 360° photos: known place names get their English by themselves (tr/zh/ar come from the site dictionaries) */
const PNN={"سالن":"Living room","آشپزخانه":"Kitchen","اتاق خواب":"Bedroom","حمام":"Bathroom","بالکن":"Balcony","ورودی":"Entrance","تراس بام":"Roof terrace","نمای بیرون":"Outside","استخر":"Pool","لابی":"Lobby","پارکینگ":"Parking","حیاط":"Yard"};
let T360=null;
const load360=()=>T360||(T360=new Promise((ok,no)=>{const x=document.createElement("script");x.src=document.querySelector("link[data-t360]").getAttribute("href");x.onload=()=>ok();x.onerror=()=>{T360=null;x.remove();no(new Error("فایل نمایشگر باز نشد"))};document.head.appendChild(x)}));
/* only a full 360° picture is 2:1; a normal photo is refused so it can never pass for a real 360° view */
function pano360(f){return new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(f);im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("این عکس باز نشد"))};
 im.onload=()=>{const w=im.naturalWidth,h=im.naturalHeight;if(Math.abs(w/h-2)>.03||w<2000){URL.revokeObjectURL(u);rej(new Error(Math.abs(w/h-2)>.03?"این عکس ۳۶۰ کامل نیست (عرضش باید دقیقاً دو برابر ارتفاعش باشد)":"کیفیت این عکس کم است (حداقل عرض ۲۰۰۰ پیکسل)"));return}
  const c=document.createElement("canvas");c.width=Math.min(4096,w);c.height=c.width/2;c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(new File([b],"pano.jpg",{type:"image/jpeg"})):rej(new Error("این عکس آماده نشد")),"image/jpeg",.84)};im.src=u})}
function editP(p,isNew){p=JSON.parse(JSON.stringify(p));let imgs=[...(p.img||[])],panos=(p.pano||[]).map(x=>({...x,h:[...(x.h||[])]}));
 openM(`<h3>${isNew?"افزودن پروژهٔ جدید":"ویرایش "+E(p.code)}</h3>
 <p style="color:#ffd77a;margin:0">⚠️ قانون سایت: نام واقعی پروژه، نام سازنده، آدرس یا خیابان را وارد نکنید. فقط نام عمومی و منطقه.</p>
 <div class="fg"><label>کد<input id="fC" class="ltr" value="${E(p.code)}" ${isNew?"":"readonly"}></label><label>نام عمومی (فارسی)<input id="fFa" value="${E(p.fa)}"></label><label>نوع (انگلیسی)<input id="fEn" class="ltr" value="${E(p.en)}"></label>
 <label>منطقه (فارسی)<input id="fAr" value="${E(p.area)}"></label><label>منطقه (انگلیسی)<input id="fAe" class="ltr" value="${E(p.areaEn)}"></label>
 <label>ناحیه<select id="fRg">${Object.entries(RG).map(([k,v])=>`<option value="${k}" ${p.reg===k?"selected":""}>${v}</option>`).join("")}</select></label>
 <label>قیمت از (€)<input id="fMin" type="number" value="${p.min||""}"></label><label>قیمت تا (€)<input id="fMax" type="number" value="${p.max||""}"></label>
 <label>وضعیت ساخت<select id="fSt"><option value="build" ${p.stage==="build"?"selected":""}>در حال ساخت</option><option value="ready" ${p.stage==="ready"?"selected":""}>آمادهٔ تحویل</option><option value="" ${!p.stage?"selected":""}>نامشخص</option></select></label>
 <label>تحویل (فارسی)<input id="fDl" value="${E(p.del)}"></label><label>تحویل (انگلیسی)<input id="fDe" class="ltr" value="${E(p.delEn)}"></label>
 <label>گلدن ویزا<select id="fGt">${Object.entries(GVT).map(([k,v])=>`<option value="${k}" ${p.gv&&p.gv.t===k?"selected":""}>${v}</option>`).join("")}</select></label>
 <label>حداقل مبلغ گلدن ویزا (€)<input id="fGm" type="number" value="${p.gv&&p.gv.m||""}"></label><label>برچسب گلدن ویزا<input id="fGl" value="${E(p.gv&&p.gv.l||"")}"></label></div>
 <label style="display:grid;gap:4px;color:var(--mut);font-size:13px">توضیح گلدن ویزا<textarea id="fGx" rows="2">${E(p.gv&&p.gv.x||"")}</textarea></label>
 <div><h3>عکس‌ها</h3><p style="color:var(--mut);margin:4px 0">اولین عکس، عکس اصلی کارت است. با فلش‌ها ترتیب را عوض کنید.</p><div class="ph" id="fPh"></div>
 <label class="drop" id="fDrop">＋ برای آپلود عکس کلیک کنید یا عکس‌ها را اینجا بکشید<input type="file" id="fFile" accept="image/jpeg,image/png,image/webp" multiple hidden></label>
 <div class="imp"><button class="btn s" type="button" id="fGd">📁 انتخاب از Google Drive</button><button class="btn s" type="button" id="fUrl">🔗 از لینک عکس</button></div></div>
 <div><h3>نمای ۳۶۰ درجه</h3><p style="color:var(--mut);margin:4px 0">${(window.GRD_360||{})[p.code]?"این پروژه عکس داخلی مناسب دارد و نمای ۳۶۰ برایش روشن است. ":"این پروژه عکس داخلی مناسب ندارد و دکمهٔ ۳۶۰ رویش نیست. "}برای ۳۶۰ واقعی، از هر محل (سالن، آشپزخانه، بالکن…) یک عکس ۳۶۰ با نسبت ۲ به ۱ اضافه کنید، یا لینک تور آماده را بگذارید.</p>
 ${(window.GRD_360||{})[p.code]?`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fV3" style="width:auto" ${p.no360?"":"checked"}> نمای ۳۶۰ از روی عکس‌ها روشن باشد</label>`:""}
 <div class="pn" id="fPn"></div><label class="drop">＋ آپلود عکس ۳۶۰ (خروجی دوربین ۳۶۰ یا اپ گوشی)<input type="file" id="fPf" accept="image/jpeg,image/png,image/webp" multiple hidden></label>
 <div class="imp"><button class="btn s" type="button" id="fPe">🚪 گذاشتن در بین محل‌ها و پیش‌نمایش</button></div>
 <datalist id="pnL">${Object.keys(PNN).map(x=>`<option value="${x}">`).join("")}</datalist>
 <label style="display:grid;gap:4px;color:var(--mut);font-size:13px;margin-top:8px">لینک تور مجازی آماده (Matterport، Kuula و مثل آن)<input id="fTr" class="ltr" value="${E(p.tour||"")}" placeholder="https://my.matterport.com/show/?m=…"></label>
 <small style="color:#ffd77a">⚠️ اول تور را کامل ببینید: نام پروژه، نام سازنده یا آدرس نباید داخلش باشد.</small></div>
 <div><h3>واحدها</h3><div class="rows" id="fU">${rowsHTML("u",p.u||[])}</div><button class="btn s" type="button" data-add="u">＋ واحد</button></div>
 <div><h3>مشخصات کوتاه</h3><div class="rows" id="fF">${rowsHTML("f",p.facts||[])}</div><button class="btn s" type="button" data-add="f">＋ مشخصه</button></div>
 <div><h3>متن توضیحات</h3><div class="rows" id="fD">${rowsHTML("d",p.desc||[])}</div><button class="btn s" type="button" data-add="d">＋ پاراگراف</button></div>
 <div class="tools"><button class="btn g" id="fSave">ذخیره روی سایت</button>${!isNew&&p._st==="edit"&&BASE.some(b=>b.code===p.code)?`<button class="btn r" id="fReset">برگرداندن به نسخهٔ اصلی</button>`:""}<button class="btn" data-close>انصراف</button></div>`);
 const ph=mp.querySelector("#fPh");
 const drawPh=()=>{ph.innerHTML=imgs.map((x,i)=>`<figure><img src="${E(IMG(x))}" alt=""><div><button class="btn s" type="button" data-mv="${i},-1" aria-label="right">${svgI("ar",16)}</button><button class="btn s" type="button" data-mv="${i},1" aria-label="left">${svgI("al",16)}</button><button class="btn s r" type="button" data-dl="${i}">حذف</button></div></figure>`).join("")||`<p style="color:var(--mut)">عکسی ندارد</p>`;
  ph.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{const [i,d]=b.dataset.mv.split(",").map(Number),j=i+d;if(j<0||j>=imgs.length)return;[imgs[i],imgs[j]]=[imgs[j],imgs[i]];drawPh()});
  ph.querySelectorAll("[data-dl]").forEach(b=>b.onclick=()=>{imgs.splice(+b.dataset.dl,1);drawPh()})};drawPh();
 const up=async files=>{for(const f of files){if(!/^image\//.test(f.type))continue;if(f.size>30e6){toast("حجم عکس بیشتر از ۳۰ مگابایت است");continue}
  toast("در حال آپلود…");try{imgs.push(await DB.upload(await shrink(f),"projects/"+p.code));drawPh()}catch(e){toast("آپلود نشد: "+e.message)}}};
 mp.querySelector("#fGd").onclick=async()=>{try{const f=await drivePick();if(f.length){await up(f);toast(`${nf(f.length)} عکس از Drive اضافه شد ✓ (برای ثبت، «ذخیره» را بزنید)`)}}catch(e){toast("Google Drive: "+e.message)}};
 mp.querySelector("#fUrl").onclick=async()=>{const f=await urlPick();if(f.length)await up(f)};
 mp.querySelector("#fFile").onchange=e=>up([...e.target.files]);
 const dr=mp.querySelector("#fDrop");dr.ondragover=e=>{e.preventDefault();dr.classList.add("on")};dr.ondragleave=()=>dr.classList.remove("on");dr.ondrop=e=>{e.preventDefault();dr.classList.remove("on");up([...e.dataTransfer.files])};
 const pn=mp.querySelector("#fPn"),drawPn=()=>{pn.innerHTML=panos.map((x,i)=>`<div class="pnr"><img src="${E(x.u)}" alt=""><input list="pnL" data-pn="${i}" value="${E(x.n||"")}" placeholder="نام محل، مثلاً سالن"><input class="ltr" data-pg="${i}" value="${E(x.e||"")}" placeholder="English name"><small>${nf((x.h||[]).length)} در</small><button class="btn s" type="button" data-pv="${i}" aria-label="بالا">↑</button><button class="btn s r" type="button" data-pd="${i}">حذف</button></div>`).join("")};drawPn();
 pn.oninput=e=>{const d=e.target.dataset;if(d.pn!=null){const x=panos[+d.pn];x.n=e.target.value.trim();if(PNN[x.n]){x.e=PNN[x.n];pn.querySelector(`[data-pg="${d.pn}"]`).value=x.e}}else if(d.pg!=null)panos[+d.pg].e=e.target.value.trim()};
 pn.onclick=e=>{const d=e.target.closest("[data-pd]"),v=e.target.closest("[data-pv]");if(d){const x=panos.splice(+d.dataset.pd,1)[0];panos.forEach(q=>q.h=q.h.filter(h=>h.t!==x.id));drawPn()}else if(v&&+v.dataset.pv){const i=+v.dataset.pv;[panos[i-1],panos[i]]=[panos[i],panos[i-1]];drawPn()}};
 mp.querySelector("#fPf").onchange=async e=>{const fs=[...e.target.files];e.target.value="";for(const f of fs){try{const g=await pano360(f);toast("در حال آپلود…");const u=await DB.upload(g,"projects/"+p.code+"/360");panos.push({id:Math.random().toString(36).slice(2,8),n:"محل "+nf(panos.length+1),e:"Place "+(panos.length+1),u,y:0,h:[]});drawPn()}catch(x){toast(x.message)}}};
 mp.querySelector("#fPe").onclick=async()=>{if(!panos.length){toast("اول حداقل یک عکس ۳۶۰ اضافه کنید");return}try{await load360();ETC360.open({code:p.code,title:"چیدن درهای نمای ۳۶۰",panos,edit:true,F:a=>a,name:x=>x.n||x.e,onClose:drawPn})}catch(x){toast(x.message)}};
 mp.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const k=b.dataset.add,box=mp.querySelector(k==="u"?"#fU":k==="f"?"#fF":"#fD");box.insertAdjacentHTML("beforeend",rowsHTML(k,[k==="u"?["آپارتمان",1,null,null,"av",""]:["",""]]))});
 mp.addEventListener("click",e=>{const r=e.target.closest("[data-rm]");if(r)r.closest(".r").remove()});
 const rs=mp.querySelector("#fReset");if(rs)rs.onclick=()=>ask("همهٔ ویرایش‌های این پروژه پاک شود و نسخهٔ اصلی برگردد؟",async()=>{const o=pov();delete o.edit[p.code];await saveKV("pov",o);closeM();render()});
 mp.querySelector("#fSave").onclick=async()=>{const g=id=>mp.querySelector(id).value.trim();const code=g("#fC").toUpperCase();
  let tour=g("#fTr");const fr=/<iframe[^>]+src=["']([^"']+)/i.exec(tour);if(fr)tour=fr[1].replace(/&amp;/g,"&");
  if(tour){try{const u=new URL(tour);if(u.protocol!=="https:"||u.host===location.host)throw 0;tour=u.href}catch(x){toast("لینک تور درست نیست؛ باید با https شروع شود");return}}
  if(!/^GR-\d{3}$/.test(code)){toast("کد باید مثل GR-120 باشد");return}if(!g("#fFa")){toast("نام عمومی را بنویسید");return}
  if(isNew&&projects().some(x=>x.code===code)){toast("این کد قبلاً وجود دارد");return}
  const u=readRows(mp.querySelector("#fU"),"u"),beds=[...new Set(u.map(x=>x[1]).filter(x=>x!=null))].sort((a,b)=>a-b);
  const rec={code,fa:g("#fFa"),en:g("#fEn")||"Apartments",area:g("#fAr"),areaEn:g("#fAe"),reg:g("#fRg"),min:+g("#fMin")||0,max:+g("#fMax")||+g("#fMin")||0,stage:g("#fSt")||null,del:g("#fDl"),delEn:g("#fDe"),
   gv:{...(p.gv||{}),t:g("#fGt"),m:+g("#fGm")||null,l:g("#fGl")||GVT[g("#fGt")],x:g("#fGx")},img:imgs,u,beds,nAv:u.filter(x=>x[4]==="av").length,
   pano:panos,tour,no360:!!(mp.querySelector("#fV3")&&!mp.querySelector("#fV3").checked),facts:readRows(mp.querySelector("#fF"),"f"),desc:readRows(mp.querySelector("#fD"),"d"),goals:p.goals||["invest"]};
  const o=pov();o.edit=o.edit||{};o.add=o.add||[];
  if(BASE.some(b=>b.code===code))o.edit[code]=rec;else{o.add=o.add.filter(x=>x.code!==code);o.add.push(rec)}
  if(JSON.stringify(o).length>4.5e6&&!DB.cloud){toast("حافظهٔ پیش‌نمایش پر است؛ عکس‌های کمتری اضافه کنید");return}
  if(await saveKV("pov",o)){closeM();const h=health({...rec,code});setTimeout(()=>toast(`${code} ذخیره شد · بررسی خودکار: ${h.k==="ok"?"✓ کامل است":h.k==="bad"?"⛔ "+h.big.map(x=>x.t).join("، "):"⚠ "+nf(h.small.length)+" کمبود (در فهرست پروژه‌ها جزئیات و پیشنهاد اصلاح را ببینید)"}`),900);render()}}}
/* ---------- «تازه‌ها»: new projects found in Drive / the app, waiting for approval ---------- */
const DRIVE_DB="10xoh1lPRNw5wVuIaE4NMkN6W6Gv46u_C";
const APPU=()=>"https://euroturkcapital.github.io/app/"; /* the app lives on the Turkey github.io site, not on euroturkcapital.com */
const REN={south:"South Athens",center:"Central Athens",riviera:"Athens Riviera",north:"North Athens",piraeus:"Piraeus",west:"West Athens",east:"East Attica",thess:"Thessaloniki",other:"Greece"};
/* contacts must never reach the site: strip phones, emails, links */
const clean=t=>String(t==null?"":t).replace(/https?:\/\/\S+|www\.\S+/gi,"").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,"").replace(/(\+?[\d۰-۹][\d۰-۹\s()-]{7,}[\d۰-۹])/g,"").replace(/\s{2,}/g," ").trim();
function enName(fa){const w=[];[["ویلا","Villas"],["مزونت","Maisonettes"],["پنت‌هاوس","Penthouse"],["لافت","Lofts"],["دوبلکس","Duplexes"],["استودیو","Studios"]].forEach(([k,v])=>{if(fa.includes(k))w.push(v)});if(!w.length||/آپارتمان/.test(fa))w.push("Apartments");return (/لوکس/.test(fa)?"Luxury ":/نوساز/.test(fa)?"New ":"")+w.slice(0,2).join(" & ")}
function fromApp(p){const gv=p.gv||{},reg=p.region||"other";
 return {code:p.code,fa:clean(p.name)||("پروژهٔ "+p.code),en:enName(p.name||""),area:clean(p.areaFa||p.area||""),areaEn:REN[reg]||"Greece",reg,del:p.delivery||"",delEn:"",stage:p.stage||"",
  gv:{t:gv.tier||"verify",l:gv.label||"گلدن ویزا: در حال بررسی",x:clean(gv.text),s:clean(gv.small),m:gv.min||null},
  facts:(p.facts||[]).filter(f=>f&&f.length===2).map(f=>[clean(f[0]),clean(f[1])]),desc:(p.desc||[]).filter(d=>d&&d.length===2).map(d=>[clean(d[0]),clean(d[1])]),
  min:p.min||0,max:p.max||0,beds:p.beds||[],nAv:p.nAv||0,img:(p.img||[]).map(x=>/^https?:/.test(x)?x:APPU()+x),
  u:(p.units||[]).map(u=>[u.type||"",u.beds??null,u.m2??null,u.price??null,u.st||"",u.fl||""]),goals:p.goals||["invest"],_src:"app"}}
const knownCodes=()=>{const o=pov();return new Set([...BASE.map(d=>d.code),...(o.add||[]).map(d=>d.code),...(o.del||[]),...(o.inbox||[]).map(d=>d.code),...(o.ignore||[])])};
/* Drive: newest folder per GR code (only the code is kept, never the folder's real name) */
async function driveFolders(){const out={};let tok="";do{const r=await gApi(`files?q=${encodeURIComponent(`'${DRIVE_DB}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`)}&fields=nextPageToken,files(id,name,modifiedTime)&pageSize=1000${tok?"&pageToken="+tok:""}`);const j=await r.json();
 (j.files||[]).forEach(f=>{const m=/GR-?\s*(\d{3})/i.exec(f.name||"");if(!m)return;const c="GR-"+m[1];if(!out[c]||f.modifiedTime>out[c].t)out[c]={id:f.id,t:f.modifiedTime}});tok=j.nextPageToken||""}while(tok);return out}
async function driveImgs(folderId,max){const q=async pid=>(await (await gApi(`files?q=${encodeURIComponent(`'${pid}' in parents and trashed=false`)}&fields=files(id,name,mimeType,modifiedTime)&pageSize=200&orderBy=name`)).json()).files||[];
 let L=await q(folderId);const ph=L.find(f=>f.mimeType==="application/vnd.google-apps.folder"&&/photo|عکس|image/i.test(f.name));if(ph)L=await q(ph.id);
 const imgs=L.filter(f=>/^image\//.test(f.mimeType)).slice(0,max||12),out=[];
 for(const f of imgs){try{const b=await (await gApi(`files/${f.id}?alt=media`)).blob();out.push(await DB.upload(await shrink(new File([b],f.name||"d.jpg",{type:b.type||"image/jpeg"})),"projects/inbox"))}catch(e){}}return out}
/* photo check: 16x16 grey fingerprint; correlation >= 0.9 means the same photo (tested: same photo 0.9-1.0, different photos <= 0.87) */
const HC={};
function fpr(u){if(HC[u])return HC[u];return HC[u]=new Promise(res=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>{try{const N=16,c=document.createElement("canvas");c.width=c.height=N;const x=c.getContext("2d");x.drawImage(im,0,0,N,N);const d=x.getImageData(0,0,N,N).data,g=[];for(let i=0;i<N*N;i++)g.push(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11);const m=g.reduce((s,v)=>s+v,0)/g.length,sd=Math.sqrt(g.reduce((s,v)=>s+(v-m)**2,0)/g.length)||1;res(g.map(v=>(v-m)/sd))}catch(e){res(null)}};im.onerror=()=>res(null);im.src=u})}
const same=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s/a.length>=0.9};
async function photoCheck(list){const ex=[];for(const p of projects())for(const f of (p.img||[]))ex.push([p.code,f]);
 const exH=[];await Promise.all(ex.map(async([c,f])=>{const h=await fpr(IMG(f));if(h)exH.push([c,h])}));
 const seen=[];for(const p of list){const mine=[];for(const f of (p.img||[]).slice(0,8)){const h=await fpr(IMG(f));if(h)mine.push(h)}
  const hit=[...exH,...seen].find(([c,h])=>c!==p.code&&mine.some(m=>same(m,h)));if(hit)p.flag="عکس‌ها با "+hit[0]+" یکی است (عکس درست را از کارفرما بگیرید)";mine.forEach(h=>seen.push([p.code,h]))}}
async function stage(list,how){if(!list.length)return 0;toast("بررسی عکس‌ها…");await photoCheck(list);const o=pov(),now=new Date().toISOString();o.inbox=[...(o.inbox||[]),...list.map(d=>({...d,_found:now,_how:how}))];return (await saveKV("pov",o))?list.length:0}
async function scanNew(){const K=knownCodes(),add=[],note=[];let app=null,drive=null;
 toast("در حال بررسی پروژه‌های جدید…");
 try{const r=await fetch(APPU()+"data.json?t="+Date.now(),{cache:"no-store"});if(r.ok)app=await r.json()}catch(e){}
 if(!app)note.push("دیتای اپ (app/data.json) خوانده نشد");
 if(GD().key&&GD().client){try{drive=await driveFolders()}catch(e){note.push("Drive: "+e.message)}}else note.push("Drive هنوز وصل نیست؛ فقط دیتای اپ بررسی شد");
 const AP={};((app&&app.projects)||[]).forEach(p=>{if(/^GR-\d{3}$/.test(p.code))AP[p.code]=p});
 const codes=[...new Set([...Object.keys(AP),...Object.keys(drive||{})])].sort();
 for(const c of codes){if(K.has(c))continue;let d=AP[c]?fromApp(AP[c]):{code:c,fa:"پروژهٔ جدید "+c,en:"Apartments",area:"",areaEn:"",reg:"other",del:"",delEn:"",stage:"",gv:{t:"verify",l:"گلدن ویزا: در حال بررسی",x:"",s:"",m:null},facts:[],desc:[],min:0,max:0,beds:[],nAv:0,img:[],u:[],goals:["invest"],_src:"drive",flag:"فقط پوشه در Drive هست؛ اطلاعاتش هنوز در اپ ثبت نشده"};
  if(!d.img.length&&drive&&drive[c]){toast(`دریافت عکس‌های ${c} از Drive…`);try{d.img=await driveImgs(drive[c].id)}catch(e){}}
  add.push(d)}
 const n=await stage(add,"scan");
 const o=pov();o.lastScan=new Date().toISOString();await DB.kvSet("pov",o).then(k=>KV=k).catch(()=>{});
 Q.pf=Q.pf||{};Q.pf.tab="inbox";render();
 openM(`<h3>🔎 نتیجهٔ بررسی</h3><p>${n?`<b>${nf(n)}</b> پروژهٔ جدید پیدا شد و به «🆕 تازه‌ها» رفت: ${E(add.map(d=>d.code).join("، "))}`:"پروژهٔ جدیدی پیدا نشد. همهٔ پروژه‌ها از قبل در پنل هستند."}</p><p style="color:var(--mut)">${nf(codes.length)} کد بررسی شد. پروژه‌های قبلی دوباره اضافه نمی‌شوند.${note.length?"<br>"+E(note.join(" · ")):""}</p><div class="tools"><button class="btn g" data-close>باشه</button></div>`)}
/* direct add: pick one or more project folders in Drive */
async function driveAddFolders(){let docs;try{await gTok()}catch(e){toast(e.message);return}
 docs=await new Promise(res=>{const v=new google.picker.DocsView(google.picker.ViewId.FOLDERS).setParent(DRIVE_DB).setIncludeFolders(true).setSelectFolderEnabled(true).setMimeTypes("application/vnd.google-apps.folder");
  new google.picker.PickerBuilder().addView(v).enableFeature(google.picker.Feature.MULTISELECT_ENABLED).setOAuthToken(GTOK).setDeveloperKey(GD().key).setAppId(GD().client.split("-")[0]).setLocale("fa").setTitle("پوشهٔ پروژه‌های جدید را انتخاب کنید")
   .setCallback(d=>{if(d.action===google.picker.Action.PICKED)res(d.docs||[]);else if(d.action===google.picker.Action.CANCEL)res([])}).build().setVisible(true)});
 if(!docs.length)return;const K=knownCodes(),add=[],skip=[];let app=null;try{const r=await fetch(APPU()+"data.json?t="+Date.now(),{cache:"no-store"});if(r.ok)app=await r.json()}catch(e){}
 for(const f of docs){const m=/GR-?\s*(\d{3})/i.exec(f.name||"");if(!m){skip.push("یک پوشه بدون کد GR");continue}const c="GR-"+m[1];if(K.has(c)){skip.push(c+" (از قبل هست)");continue}
  const ap=app&&(app.projects||[]).find(p=>p.code===c);const d=ap?fromApp(ap):{code:c,fa:"پروژهٔ جدید "+c,en:"Apartments",area:"",areaEn:"",reg:"other",del:"",delEn:"",stage:"",gv:{t:"verify",l:"گلدن ویزا: در حال بررسی",x:"",s:"",m:null},facts:[],desc:[],min:0,max:0,beds:[],nAv:0,img:[],u:[],goals:["invest"],_src:"drive",flag:"اطلاعاتش هنوز در اپ ثبت نشده"};
  toast(`دریافت عکس‌های ${c}…`);try{const im=await driveImgs(f.id);if(im.length)d.img=im}catch(e){}add.push(d);K.add(c)}
 const n=await stage(add,"pick");Q.pf=Q.pf||{};Q.pf.tab="inbox";render();toast(`${nf(n)} پروژه به «تازه‌ها» رفت${skip.length?" · رد شد: "+skip.join("، "):""}`)}
/* ---------- «🔄 آپدیت پروژه‌ها از Drive»: read new/changed brochure PDFs of EXISTING projects,
   pull the unit table + delivery out of them (js/pdfunits.js) and show before/after; the admin applies. ---------- */
let PDFJS=null;
async function pdfLib(){if(PDFJS)return PDFJS;const b=new URL("js/vendor/pdfjs/",location.href).href;PDFJS=await import(b+"pdf.min.mjs");PDFJS.GlobalWorkerOptions.workerSrc=b+"pdf.worker.min.mjs";return PDFJS}
async function pdfText(buf){const L=await pdfLib(),doc=await L.getDocument({data:buf,isEvalSupported:false}).promise,out=[];
 for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i),tc=await pg.getTextContent();out.push(tc.items.map(x=>(x.str||"")+(x.hasEOL?"\n":" ")).join(""));pg.cleanup()}
 doc.destroy();return out.join("\n")}
async function codeFolders(){const out={};let tok="";do{const j=await (await gApi(`files?q=${encodeURIComponent(`'${DRIVE_DB}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`)}&fields=nextPageToken,files(id,name)&pageSize=1000${tok?"&pageToken="+tok:""}`)).json();
 (j.files||[]).forEach(f=>{const m=/GR-?\s*(\d{3})/i.exec(f.name||"");if(m)out[f.id]="GR-"+m[1]});tok=j.nextPageToken||""}while(tok);return out}
async function codeOf(f,FC,PC){let ids=f.parents||[];for(let lv=0;lv<5&&ids.length;lv++){const nx=[];
 for(const id of ids){if(FC[id])return FC[id];if(id===DRIVE_DB)continue;if(!(id in PC)){try{PC[id]=(await (await gApi(`files/${id}?fields=parents`)).json()).parents||[]}catch(e){PC[id]=[]}}nx.push(...PC[id])}ids=nx}return null}
function updStart(){if(!GD().key||!GD().client){toast("اول در «تنظیمات ← اتصال‌ها» دو کلید را وارد کن");return}
 const last=pov().updAt;
 openM(`<h3>🔄 گرفتن آپدیت پروژه‌ها از Drive</h3><p>هر PDF که توی پوشهٔ یه پروژه تو Drive گذاشتی یا عوضش کردی رو می‌خونه، جدول واحدها (قیمت، موجود/رزرو/فروخته) و زمان تحویل رو درمیاره و قبل/بعدش رو نشونت میده. تا خودت «اعمال» نزنی هیچی روی سایت عوض نمیشه.</p>
 <label style="display:grid;gap:4px;margin:10px 0">فایل‌های عوض‌شده از کی؟<select id="uSince" style="width:100%">${last?`<option value="last">از آخرین بار (${E(new Date(last).toLocaleString("fa-IR"))})</option>`:""}<option value="1">۲۴ ساعت اخیر</option><option value="7"${last?"":" selected"}>۷ روز اخیر</option><option value="30">۳۰ روز اخیر</option><option value="90">۹۰ روز اخیر</option></select></label>
 <label style="display:grid;gap:4px;margin:10px 0">یا فقط یه پروژه (اختیاری)<input id="uCode" style="width:100%" placeholder="مثلاً GR-081" dir="ltr"></label>
 <div class="tools"><button class="btn g" id="uGo">شروع بررسی</button><button class="btn" data-close>انصراف</button></div>`);
 mp.querySelector("#uGo").onclick=()=>{const v=mp.querySelector("#uSince").value,c=(mp.querySelector("#uCode").value||"").toUpperCase().replace(/^GR-?\s*(\d{1,3})$/,(m,d)=>"GR-"+d.padStart(3,"0")).trim();
  const since=v==="last"?last:new Date(Date.now()-Number(v)*864e5).toISOString();updScan(since,c).catch(e=>{toast("بررسی انجام نشد: "+e.message)})}}
async function updScan(since,only){await gTok();
 openM(`<h3>🔄 در حال بررسی…</h3><p id="uMsg">پیدا کردن پوشهٔ پروژه‌ها…</p>`);const msg=t=>{const el=mp.querySelector("#uMsg");if(el)el.textContent=t};
 const FC=await codeFolders(),PC={},files=[];let tok="";
 const q=only?`mimeType='application/pdf' and trashed=false`:`mimeType='application/pdf' and trashed=false and modifiedTime > '${since}'`;
 do{const j=await (await gApi(`files?q=${encodeURIComponent(q)}&fields=nextPageToken,files(id,name,modifiedTime,parents,size)&pageSize=200&orderBy=modifiedTime desc${tok?"&pageToken="+tok:""}`)).json();files.push(...(j.files||[]));tok=j.nextPageToken||""}while(tok&&files.length<600);
 msg(`${nf(files.length)} فایل PDF؛ پیدا کردن پروژهٔ هر فایل…`);
 const P=projects(),byCode={};P.forEach(p=>byCode[p.code]=p);const hits=[];
 for(const f of files){if(/persian|فارسی/i.test(f.name||""))continue;const c=await codeOf(f,FC,PC);if(!c||(only&&c!==only)||!byCode[c])continue;hits.push({...f,code:c})}
 if(!hits.length){openM(`<h3>🔄 نتیجه</h3><p>${only?`برای ${E(only)} هیچ PDFی تو پوشه‌اش پیدا نشد.`:"از اون زمان هیچ PDF تازه‌ای تو پوشهٔ پروژه‌ها نیست."}</p><div class="tools"><button class="btn g" data-close>باشه</button></div>`);return}
 const R=[];let i=0;
 for(const f of hits){i++;msg(`خوندن ${f.code} (${nf(i)} از ${nf(hits.length)})${f.size>2e7?" · فایل بزرگه، یه کم صبر کن":""}…`);const p=byCode[f.code],r={f,p};
  try{const buf=await (await gApi(`files/${f.id}?alt=media`)).arrayBuffer(),t=await pdfText(buf),X=window.ETC_PDFU;
   const nu=X.parseUnits(t),dl=X.parseDelivery(t);r.dl=dl&&dl.fa!==p.del?dl:null;
   if(nu.length){const c=X.compare(p.u||[],nu);Object.assign(r,c)}else r.err=t.replace(/\s/g,"").length<200?"این PDF متن نداره (احتمالاً عکسه)؛ دستی ویرایشش کن":"جدول واحدها توی این فایل پیدا نشد؛ دستی ویرایشش کن"}catch(e){r.err="فایل خونده نشد: "+e.message}
  R.push(r)}
 updShow(R)}
function updShow(R){const card=(r,k)=>{const ch=(r.ch||[]).filter(c=>c.k!=="gone"),gone=(r.ch||[]).filter(c=>c.k==="gone"),has=!r.err&&(ch.length||r.dl);
  return `<div style="margin:8px 0;padding:10px;border:1px solid var(--line,#8884);border-radius:12px"><b>${E(r.f.code)}</b> · ${E(r.p.fa||"")} <span style="color:var(--mut);font-size:.85em" dir="ltr">${E(r.f.name)} · ${E(new Date(r.f.modifiedTime).toLocaleString("fa-IR"))}</span>
  ${r.err?`<p style="color:#e5484d">⚠ ${E(r.err)}</p>`:`<p style="color:var(--mut);font-size:.9em">${nf(r.found)} واحد تو فایل · ${nf(r.matched)} تاش با سایت جور شد${r.skip?` · ${nf(r.skip)} واحد فروخته که از اول روی سایت نبود اضافه نشد`:""}</p>
  ${r.dl?`<p>📅 تحویل: ${E(r.p.del||"—")} ← <b>${E(r.dl.fa)}</b></p>`:""}
  ${ch.length?`<ul style="margin:4px 0;padding-inline-start:18px">${ch.map(c=>`<li>${E(c.t)}</li>`).join("")}</ul>`:has?"":`<p>✓ با سایت یکیه، تغییری نداره.</p>`}
  ${gone.length?`<details><summary style="cursor:pointer;color:var(--mut)">${nf(gone.length)} واحد سایت تو فایل نبود (دست نمی‌خوره)</summary><ul>${gone.map(c=>`<li>${E(c.t)}</li>`).join("")}</ul></details>`:""}
  ${r.ok===false?`<p style="color:#e5484d">⚠ کمتر از نصف واحدهای سایت تو فایل پیدا شد؛ قبل از اعمال چک کن.</p>`:""}
  ${has?`<label style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" style="width:auto;flex:none" data-uk="${k}"${r.ok===false?"":" checked"}> اعمال روی سایت</label>`:""}`}</div>`};
 const n=R.filter(r=>!r.err&&((r.ch||[]).some(c=>c.k!=="gone")||r.dl)).length;
 openM(`<h3>🔄 آپدیت پروژه‌ها از Drive</h3><p>${nf(R.length)} فایل خونده شد · ${nf(n)} پروژه تغییر داره.</p><div style="max-height:60vh;overflow:auto">${R.map(card).join("")}</div>
 <div class="tools">${n?`<button class="btn g" id="uApply">اعمال تغییرات تیک‌خورده</button>`:""}<button class="btn" id="uDone">${n?"انصراف":"باشه"}</button></div>`);
 const mark=async()=>{const o=pov();o.updAt=new Date().toISOString();await DB.kvSet("pov",o).then(k=>KV=k).catch(()=>{})};
 mp.querySelector("#uDone").onclick=async()=>{await mark();closeM()};
 const ap=mp.querySelector("#uApply");if(ap)ap.onclick=async()=>{const pick=[...mp.querySelectorAll("[data-uk]:checked")].map(x=>R[+x.dataset.uk]);if(!pick.length){toast("هیچی تیک نخورده");return}
  const o=pov();o.edit=o.edit||{};o.add=o.add||[];o.updAt=new Date().toISOString();
  for(const r of pick){const c=r.f.code,ch={};if(r.u){const pr=r.u.map(u=>u[3]).filter(Boolean);ch.u=r.u;ch.beds=[...new Set(r.u.map(u=>u[1]).filter(x=>x!=null))].sort((a,b)=>a-b);ch.nAv=r.u.filter(u=>u[4]==="av").length;if(pr.length){ch.min=Math.min(...pr);ch.max=Math.max(...pr)}}
   if(r.dl){ch.del=r.dl.fa;ch.delEn=r.dl.en}ch._upd={file:r.f.name,at:o.updAt};
   const ai=o.add.findIndex(x=>x.code===c);if(ai>=0)o.add[ai]={...o.add[ai],...ch};else o.edit[c]={...(o.edit[c]||{}),...ch}}
  if(await saveKV("pov",o)){closeM();render();setTimeout(()=>toast(`${nf(pick.length)} پروژه آپدیت شد: ${pick.map(r=>r.f.code).join("، ")} ✓`),700)}}}
function bindScan(m){const a=m.querySelector("#pscan"),b=m.querySelector("#pdrv"),c=m.querySelector("#pupd");if(c)c.onclick=updStart;if(a)a.onclick=async()=>{a.disabled=true;try{await scanNew()}catch(e){toast("بررسی انجام نشد: "+e.message)}a.disabled=false};if(b)b.onclick=()=>driveAddFolders().catch(e=>toast(e.message))}
async function approve(codes){const o=pov(),inb=o.inbox||[],go=inb.filter(d=>codes.includes(d.code));if(!go.length)return;
 const hide=new Set(o.hide||[]),off=[];o.add=[...(o.add||[])];go.forEach(d=>{const {_found,_how,_why,_src,...x}=d;o.add.push(x);if(window.ETC_RULES.health({...x,_why:x.flag||""}).k==="bad"){hide.add(x.code);off.push(x.code)}});
 o.hide=[...hide];o.inbox=inb.filter(d=>!codes.includes(d.code));
 if(await saveKV("pov",o)){render();setTimeout(()=>toast(`${nf(go.length)} پروژه به لیست اصلی رفت${off.length?" · "+off.join("، ")+" چون مشکل‌دار است خاموش ماند":" و روی سایت است"}`),700)}}
async function dropInbox(codes){const o=pov();o.inbox=(o.inbox||[]).filter(d=>!codes.includes(d.code));o.ignore=[...new Set([...(o.ignore||[]),...codes])];if(await saveKV("pov",o))render()}
async function unIgnore(c){const o=pov();o.ignore=(o.ignore||[]).filter(x=>x!==c);if(await saveKV("pov",o))render()}
function INBOX(m,INB,H,HB,TABS,f){const o=pov(),K={ok:"✓ کامل",mid:"⚠ کم‌اطلاعات",bad:"⛔ مشکل‌دار"},ign=o.ignore||[];
 const L=INB.slice().sort((a,b)=>a.code.localeCompare(b.code));
 m.innerHTML=head("پروژه‌ها",HB)+TABS+`<div class="inb">
 <p class="inote">اینجا پروژه‌هایی می‌آیند که تازه در Drive یا اپ اضافه شده‌اند و هنوز در سایت نیستند. پروژه‌های قبلی هیچ‌وقت دوباره اضافه نمی‌شوند. تا وقتی «افزودن به لیست اصلی» را نزنید، چیزی روی سایت نمی‌رود.${o.lastScan?` <small>آخرین بررسی: ${E(new Date(o.lastScan).toLocaleString("fa-IR"))}</small>`:""}</p>
 ${L.length?`<div class="bulk"><span id="ibs">${nf(L.length)} پروژهٔ تازه</span><button class="btn s g" data-iok="sel">✓ افزودن انتخاب‌شده‌ها به لیست اصلی</button><button class="btn s" data-iok="good">✓ افزودن همهٔ کامل‌ها</button><button class="btn s r" data-ino="sel">کنار گذاشتن انتخاب‌شده‌ها</button></div>
 <div class="icards">${L.map(p=>{const h=H(p),pr=[...h.big.map(x=>["bad",x]),...h.small.map(x=>["mid",x])];return `<div class="icard ${h.k}"><label class="ick"><input type="checkbox" class="ick2" value="${E(p.code)}"></label>
  ${p.img&&p.img[0]?`<img src="${E(IMG(p.img[0]))}" alt="" loading="lazy">`:`<div class="noimg">بدون عکس</div>`}
  <div class="ib"><div class="it1"><b class="ltr">${E(p.code)}</b> <span class="pill ${h.k}">${K[h.k]}</span> <small>${p._src==="drive"?"از Drive":"از اپ"}</small></div>
  <div>${E(p.fa||"")}</div><small style="color:var(--mut)">${E(p.area||"منطقه نامشخص")} · ${p.min?"از €"+Math.round(p.min).toLocaleString("en-US"):"بدون قیمت"} · ${nf((p.img||[]).length)} عکس · ${nf((p.u||[]).length)} واحد</small>
  ${pr.length?`<ul>${pr.map(([k,x])=>`<li class="${k}">${k==="bad"?"⛔":"✕"} ${E(x.t)} <span>💡 ${E(x.fix)}</span></li>`).join("")}</ul>`:`<p class="okl">✓ همه‌چیز کامل است</p>`}
  <div class="tools"><button class="btn s g" data-iok="${E(p.code)}">✓ افزودن به لیست اصلی</button><button class="btn s r" data-ino="${E(p.code)}">کنار گذاشتن</button></div></div></div>`}).join("")}</div>`
 :`<p class="empty">فعلاً پروژهٔ تازه‌ای نیست. دکمهٔ «🔎 بررسی پروژه‌های جدید Drive» را بزنید.</p>`}
 ${ign.length?`<details class="ign"><summary>کنارگذاشته‌ها (${nf(ign.length)})</summary>${ign.map(c=>`<span class="chip ltr">${E(c)} <button class="btn s" data-unig="${E(c)}">برگرداندن</button></span>`).join(" ")}<p style="color:var(--mut)">کنارگذاشته‌ها در بررسی بعدی دوباره نمی‌آیند، مگر برشان گردانید.</p></details>`:""}</div>`;
 const sel=()=>[...m.querySelectorAll(".ick2:checked")].map(x=>x.value);
 m.querySelectorAll(".ick2").forEach(x=>x.onchange=()=>{const n=sel().length,b=m.querySelector("#ibs");if(b)b.textContent=n?nf(n)+" پروژهٔ انتخاب‌شده":nf(L.length)+" پروژهٔ تازه"});
 m.querySelectorAll("[data-iok]").forEach(b=>b.onclick=()=>{const v=b.dataset.iok,cs=v==="sel"?sel():v==="good"?L.filter(p=>H(p).k==="ok").map(p=>p.code):[v];
  if(!cs.length){toast(v==="good"?"هیچ پروژهٔ کاملی در تازه‌ها نیست":"اول تیک پروژه‌ها را بزنید");return}
  const bad=cs.filter(c=>H(L.find(p=>p.code===c)).k==="bad");
  ask(`${nf(cs.length)} پروژه به لیست اصلی برود؟ (${cs.join("، ")})${bad.length?" · "+bad.join("، ")+" مشکل‌دار است و خاموش اضافه می‌شود.":""}`,()=>approve(cs))});
 m.querySelectorAll("[data-ino]").forEach(b=>b.onclick=()=>{const cs=b.dataset.ino==="sel"?sel():[b.dataset.ino];if(!cs.length){toast("اول تیک پروژه‌ها را بزنید");return}ask(`${cs.join("، ")} کنار گذاشته شود؟ (روی سایت نمی‌رود و در بررسی بعدی هم نمی‌آید)`,()=>dropInbox(cs))});
 m.querySelectorAll("[data-unig]").forEach(b=>b.onclick=()=>unIgnore(b.dataset.unig));
 m.querySelectorAll("[data-ptab]").forEach(b=>b.onclick=()=>{f.tab=b.dataset.ptab;V.projects(m);bindReload(m)});
 bindScan(m);m.querySelector("#padd").onclick=()=>{f.tab="site";V.projects(m);m.querySelector("#padd").click()};bindReload(m)}
/* ---------- photo import: Google Drive (Picker) and image link ---------- */
const GD=()=>{const c=(window.ETC_CFG&&window.ETC_CFG.gdrive)||{},s=site().gdrive||{};return {key:(s.key||c.key||"").trim(),client:(s.client||c.client||"").trim()}};
function loadJS(u){return new Promise((res,rej)=>{if(document.querySelector(`script[src="${u}"]`)){const w=()=>u.includes("gsi")?(window.google&&google.accounts?res():setTimeout(w,100)):(window.gapi?res():setTimeout(w,100));return w()}const x=document.createElement("script");x.src=u;x.async=true;x.onload=()=>res();x.onerror=()=>rej(new Error("بارگذاری گوگل انجام نشد (اینترنت/فیلترینگ)"));document.head.appendChild(x)})}
let GTOK=null,GTOKT=0;
/* one Google sign-in for everything Drive (read-only: pick photos, scan the Greece folder) */
async function gTok(){const g=GD();if(!g.key||!g.client)throw new Error("Drive وصل نیست: در «تنظیمات ← اتصال‌ها» دو کلید را وارد کنید");
 await loadJS("https://apis.google.com/js/api.js");await loadJS("https://accounts.google.com/gsi/client");await new Promise(r=>gapi.load("picker",r));
 if(!GTOK||Date.now()-GTOKT>50*60e3){GTOK=await new Promise((res,rej)=>{const tc=google.accounts.oauth2.initTokenClient({client_id:g.client,scope:"https://www.googleapis.com/auth/drive.readonly",callback:r=>r.error?rej(new Error(r.error)):res(r.access_token),error_callback:e=>rej(new Error(e.type||"popup"))});tc.requestAccessToken()});GTOKT=Date.now()}
 return GTOK}
const gApi=async(path)=>{const r=await fetch("https://www.googleapis.com/drive/v3/"+path,{headers:{Authorization:"Bearer "+await gTok()}});if(!r.ok)throw new Error("Drive HTTP "+r.status);return r}
async function drivePick(){const g=GD();if(!g.key||!g.client){toast("اول در «تنظیمات ← اتصال‌ها» دو کلید را وارد کنید");return []}
 await gTok();
 const docs=await new Promise(res=>{const v=new google.picker.DocsView(google.picker.ViewId.DOCS_IMAGES).setIncludeFolders(true).setSelectFolderEnabled(false).setMode(google.picker.DocsViewMode.GRID);
  new google.picker.PickerBuilder().addView(v).enableFeature(google.picker.Feature.MULTISELECT_ENABLED).setOAuthToken(GTOK).setDeveloperKey(g.key).setAppId(g.client.split("-")[0]).setLocale("fa").setTitle("عکس‌های پروژه را انتخاب کنید")
   .setCallback(d=>{if(d.action===google.picker.Action.PICKED)res(d.docs||[]);else if(d.action===google.picker.Action.CANCEL)res([])}).build().setVisible(true)});
 const out=[];for(const d of docs){toast(`در حال دریافت ${d.name}…`);try{const r=await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(d.id)}?alt=media`,{headers:{Authorization:"Bearer "+GTOK}});if(!r.ok)throw new Error("HTTP "+r.status);const b=await r.blob();out.push(new File([b],d.name||"drive.jpg",{type:b.type||d.mimeType||"image/jpeg"}))}catch(e){toast("دریافت نشد: "+(d.name||"")+" ("+e.message+")")}}
 return out}
function urlPick(){return new Promise(res=>{openM(`<h3>🔗 افزودن عکس از لینک</h3><p style="color:var(--mut)">لینک مستقیم عکس (با .jpg یا .png) را بچسبانید. هر خط یک لینک.</p><textarea id="uL" class="ltr" rows="4" style="width:100%" placeholder="https://…/photo.jpg"></textarea><div class="tools"><button class="btn g" id="uGo">افزودن</button><button class="btn" data-close>انصراف</button></div>`);
 mp.querySelector("#uGo").onclick=async()=>{const L=mp.querySelector("#uL").value.split(/\s+/).filter(u=>/^https:\/\//.test(u));closeM();const out=[];
  for(const u of L){try{const r=await fetch(u);if(!r.ok)throw 0;const b=await r.blob();if(!/^image\//.test(b.type))throw 0;out.push(new File([b],u.split("/").pop().split("?")[0]||"link.jpg",{type:b.type}))}catch(e){toast("این لینک دانلود نشد (سایت اجازه نمی‌دهد یا عکس نیست). عکس را ذخیره و آپلود کنید.")}}res(out)}})}
function shrink(f,max=1600){return new Promise(res=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
 c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b?new File([b],f.name.replace(/\.\w+$/,"")+".jpg",{type:"image/jpeg"}):f),"image/jpeg",.82)};im.onerror=()=>res(f);im.src=u})}


/* content tabs + live on-page text editor */
let CTAB="live",LVH=null;
const LSEC={header:"منوی بالا",top:"صفحهٔ اول",greece:"پروژه‌ها / گلدن ویزا",compare:"مقایسه",tools:"ماشین‌حساب‌ها",process:"مراحل خرید",assistant:"دستیار هوشمند",footer:"پایین سایت",dyn:"متن‌های صفحه"};
const LPG=[["top","خانه",'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],["greece","پروژه‌ها",'<path d="M3 21h18M5 21V7l7-4 7 4v14M10 21v-4h4v4"/>'],["compare","مقایسه",'<path d="M7 4 3 8l4 4M3 8h13M17 12l4 4-4 4M21 16H8"/>'],["tools","ماشین‌حساب‌ها",'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2"/>'],["assistant","دستیار",'<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/>'],["learn","آموزش سایت",'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c2 2.3 10 2.3 12 0v-4.500"/>'],["services","خدمات ما",'<path d="M3 8h18v12H3z"/><path d="M9 8V5h6v3M3 13h18"/>'],["about","درباره ما",'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>']];
const ic=(p,s=18)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function ctabs(){const T=[["live","ویرایش زنده روی سایت",'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',can("texts")],["list","فهرست همهٔ نوشته‌ها",'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',can("texts")]].filter(x=>x[3]);
 if(!T.some(x=>x[0]===CTAB))CTAB=(T[0]||["live"])[0];
 return `<div class="ctabs" role="tablist"><i class="cind"></i>${T.map(([k,l,p])=>`<button role="tab" data-ct="${k}" class="${CTAB===k?"on":""}">${ic(p)}<span>${l}</span></button>`).join("")}</div>`}
function ctabsBind(m){const bar=m.querySelector(".ctabs");if(!bar)return;const ind=bar.querySelector(".cind");
 const show=k=>{CTAB=k;bar.querySelectorAll("[data-ct]").forEach(b=>b.classList.toggle("on",b.dataset.ct===k));m.querySelectorAll("[data-pane]").forEach(p=>{const on=p.dataset.pane===k;if(on&&p.hidden){p.hidden=false;p.classList.remove("pin");void p.offsetWidth;p.classList.add("pin")}else if(!on)p.hidden=true});moveInd()};
 const moveInd=()=>{const b=bar.querySelector("[data-ct].on");if(!b||!ind)return;ind.style.width=b.offsetWidth+"px";ind.style.height=b.offsetHeight+"px";ind.style.transform=`translate(${b.offsetLeft}px,${b.offsetTop}px)`};
 bar.querySelectorAll("[data-ct]").forEach(b=>b.onclick=()=>show(b.dataset.ct));show(CTAB);requestAnimationFrame(moveInd);setTimeout(moveInd,400);addEventListener("resize",moveInd)}
const LITE=()=>matchMedia("(max-width:860px),(pointer:coarse)").matches;
function liteHTML(){return `<div class="lite box"><div class="lvempty"><div class="tap">${ic('<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',38)}</div>
 <h3>ویرایش مستقیم روی خود سایت</h3><p>روی گوشی، سایت داخل پنل باز نمی‌شود (آیفون حافظه‌اش کم می‌آید). به‌جایش خود سایت در حالت ویرایش باز می‌شود: روی هر نوشتهٔ قاب‌طلایی بزن، کادر ویرایش باز می‌شود، ذخیره کن. برای برگشتن به پنل، دکمهٔ طلایی «پنل ادمین» پایین سایت را بزن.</p></div>
 <p class="litel">کدام صفحه؟</p><div class="litepg">${LPG.map(([h,l,p])=>`<button class="btn" data-lo="${h}">${ic(p,18)}${l}</button>`).join("")}</div>
 <button class="btn g litego" data-lo="top">${ic('<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',18)}باز کردن سایت در حالت ویرایش</button></div>`}
function liveHTML(){if(!can("texts"))return "";if(LITE())return liteHTML();return `<div class="lv">
 <div class="lvbar"><div class="lvpg" role="tablist" aria-label="صفحه">${LPG.map(([h,l,p],i)=>`<button data-lp="${h}" class="${i?"":"on"}" style="--i:${i}">${ic(p,17)}${l}</button>`).join("")}</div>
 <div class="lvsw"><div class="seg" id="lvM"><button data-m="1" class="on">${ic('<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',16)}ویرایش</button><button data-m="0">${ic('<path d="M9 11V5a2 2 0 0 1 4 0v6M13 10V8a2 2 0 0 1 4 0v4M17 11a2 2 0 0 1 4 0v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-3-5a2 2 0 0 1 3.4-2L9 13"/>',16)}مرور</button></div>
 <div class="seg" id="lvL"><button data-l="fa" class="on">فارسی</button><button data-l="en">English</button><button data-l="tr">Türkçe</button><button data-l="zh">中文</button><button data-l="ar">العربية</button></div>
 <div class="seg lvzm" id="lvZ"><button data-z="-1" aria-label="کوچک‌تر">−</button><b id="lvZv">۱۰۰٪</b><button data-z="1" aria-label="بزرگ‌تر">+</button></div><div class="seg lvdv" id="lvD"><button data-d="pc" class="${innerWidth<=860?"":"on"}" title="کامپیوتر" aria-label="نمای کامپیوتر">${ic('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',17)}</button><button data-d="mob" class="${innerWidth<=860?"on":""}" title="موبایل" aria-label="نمای موبایل">${ic('<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',17)}</button></div></div></div>
 <div class="lvwrap"><div class="lvstage" id="lvS"><div class="lvdev" id="lvV"><div class="lvload" id="lvLd"><i></i><span>در حال باز کردن سایت…</span></div><iframe id="lvF" title="پیش‌نمایش زندهٔ سایت" src="${HOME}?embed=edit#top"></iframe></div></div>
 <aside class="lved" id="lvE"></aside></div></div>`}
function liveInit(m){m.querySelectorAll("[data-lo]").forEach(b=>b.onclick=()=>{try{sessionStorage.setItem("etc_edit","1")}catch(e){}location.href=HOME+"#"+b.dataset.lo});const F=m.querySelector("#lvF");if(!F)return;const S=m.querySelector("#lvS"),VW=m.querySelector("#lvV"),ED=m.querySelector("#lvE");
 let DEV=innerWidth<=860?"mob":"pc",ZM=1,PICK=null,LANG="fa";const ORG=location.origin;
 const post=x=>{try{F.contentWindow.postMessage(Object.assign({etc:1},x),ORG)}catch(e){}};
 const tt=()=>JSON.parse(JSON.stringify(site().t||{t:{},F:{}}));
 const nChg=()=>{const o=site().t||{};return Object.keys(o.t||{}).length+Object.keys(o.F||{}).length};
 const fit=()=>{const w=S.clientWidth,h=S.clientHeight;if(!w)return;S.classList.toggle("fill",DEV==="mob"&&w<=480);if(DEV==="mob"&&w<=480){VW.style.cssText=`width:${Math.round(w/ZM)}px;height:${Math.round(h/ZM)}px;transform:scale(${ZM});transform-origin:0 0;`;F.style.cssText="width:100%;height:100%";return}if(DEV==="mob"){const s=Math.min(1,(h-24)/760,(w-30)/390);VW.style.cssText=`width:390px;height:${Math.round((h-24)/s)}px;transform:scale(${s});`;F.style.cssText="width:100%;height:100%"}
  else{const W=Math.max(w,1280),s=w/W;VW.style.cssText=`width:${W}px;height:${Math.round(h/s)}px;transform:scale(${s});`;F.style.cssText="width:100%;height:100%"}};
 S.classList.toggle("mob",DEV==="mob");const ro=new ResizeObserver(fit);ro.observe(S);fit();
 const empty=n=>{PICK=null;ED.classList.remove("open");ED.innerHTML=`<div class="lvempty"><div class="tap">${ic('<path d="M9 11V5a2 2 0 0 1 4 0v6M13 10V8a2 2 0 0 1 4 0v4M17 11a2 2 0 0 1 4 0v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-3-5a2 2 0 0 1 3.4-2L9 13"/>',40)}</div>
  <h3>روی هر نوشته‌ای در سایت بزن</h3><p>نوشته‌هایی که قاب نقطه‌چین طلایی دارند قابل ویرایش‌اند. بزن رویش تا همین‌جا عوضش کنی؛ همین‌طور که تایپ می‌کنی، سایت کنارش عوض می‌شود.</p>
  <ul><li><i class="d1"></i>قاب طلایی: قابل ویرایش</li><li><i class="d2"></i>قاب سبز با ✓: قبلاً عوض شده</li><li><i class="d3"></i>برای رفتن بین صفحه‌ها، از دکمه‌های بالا یا حالت «مرور» استفاده کن</li></ul>
  <div class="lvst"><span><b id="lvN">${n==null?"…":nf(n)}</b>نوشتهٔ قابل ویرایش در این صفحه</span><span><b>${nf(nChg())}</b>نوشتهٔ تغییرکرده در کل سایت</span></div></div>`};
 const pick=x=>{PICK=x;const o=site().t||{},c=((o[x.kind]||{})[x.k])||{},was=Object.keys(c).length>0,l3=x.l3||"";
  ED.innerHTML=`<div class="lvf"><div class="lvh"><span class="pill gold">${E(LSEC[x.sec]||x.sec||"متن")}</span>${was?`<span class="pill ok">تغییر کرده</span>`:""}<button class="lvx" data-lx aria-label="بستن">${svgI("x",18)}</button></div>
   <div class="lvo"><small>متن اصلی سایت</small><p>${E(x.fa||"—")}</p><p class="ltr">${E(x.en||"")}</p></div>
   <label>فارسی<textarea id="lvFa" rows="4">${E(c.fa||x.fa||"")}</textarea></label>
   <label>English<textarea id="lvEn" rows="3" class="ltr">${E(c.en||x.en||"")}</textarea></label>
   ${l3?`<label>${{tr:"Türkçe",zh:"中文",ar:"العربية"}[l3]}<textarea id="lvL3" rows="3" ${l3==="ar"?"":'class="ltr"'}>${E(c[l3]||x.d3||"")}</textarea></label>`:""}
   <p class="lvhint"><span class="live"></span>پیش‌نمایش زنده است؛ تا «ذخیره» نزنی، روی سایت اصلی نمی‌رود.</p>
   <div class="lvbt"><button class="btn g" id="lvSv">${svgI("pen",16)}ذخیره روی سایت</button>${was?`<button class="btn r" id="lvRs">برگرداندن متن اصلی</button>`:""}<button class="btn" data-lx>لغو</button></div></div>`;
  ED.classList.remove("open");void ED.offsetWidth;ED.classList.add("open");
  const fa=ED.querySelector("#lvFa"),en=ED.querySelector("#lvEn"),t3=ED.querySelector("#lvL3");
  const val=()=>{const a=fa.value.trim(),b=en.value.trim(),v={...c};delete v.fa;delete v.en;if(t3){const d=t3.value.trim();delete v[l3];if(d&&d!==x.d3)v[l3]=d}if(a&&a!==x.fa)v.fa=a;if(b&&b!==x.en)v.en=b;return v};
  const withV=v=>{const o=tt();o[x.kind]=o[x.kind]||{};if(Object.keys(v).length)o[x.kind][x.k]=v;else delete o[x.kind][x.k];return o};
  let tm=null;const prev=()=>{clearTimeout(tm);tm=setTimeout(()=>post({type:"texts",t:withV(val())}),120)};fa.oninput=prev;en.oninput=prev;if(t3)t3.oninput=prev;
  (t3||(LANG==="en"?en:fa)).focus();
  ED.querySelectorAll("[data-lx]").forEach(b=>b.onclick=()=>{post({type:"texts",t:tt()});post({type:"sel",key:null});empty()});
  ED.querySelector("#lvSv").onclick=async e=>{const b=e.currentTarget;b.disabled=true;const o=withV(val());if(await saveKV("site",{...site(),t:o})){post({type:"texts",t:tt()});b.classList.add("done");b.innerHTML="✓ ذخیره شد";setTimeout(()=>{post({type:"sel",key:null});empty()},900)}else b.disabled=false};
  const rs=ED.querySelector("#lvRs");if(rs)rs.onclick=()=>ask("این نوشته به متن اصلی سایت برگردد؟",async()=>{if(await saveKV("site",{...site(),t:withV({})})){post({type:"texts",t:tt()});post({type:"sel",key:null});empty()}})};
 if(LVH)removeEventListener("message",LVH);
 LVH=e=>{if(e.source!==F.contentWindow||e.origin!==ORG||!e.data||!e.data.etc)return;const d=e.data;
  if(d.type==="ready"){m.querySelector("#lvLd").classList.add("gone");post({type:"texts",t:tt()});post({type:"lang",lang:LANG})}
  else if(d.type==="page"){const pg=d.page==="home"?"top":d.page;m.querySelectorAll("[data-lp]").forEach(b=>b.classList.toggle("on",b.dataset.lp===pg));if(!PICK)empty(d.n)}
  else if(d.type==="pick")pick(d)};
 addEventListener("message",LVH);
 F.addEventListener("load",()=>setTimeout(()=>{const l=m.querySelector("#lvLd");l&&l.classList.add("gone")},6000));
 m.querySelectorAll("[data-lp]").forEach(b=>b.onclick=()=>{m.querySelectorAll("[data-lp]").forEach(x=>x.classList.toggle("on",x===b));post({type:"sel",key:null});empty();post({type:"go",hash:b.dataset.lp})});
 const seg=(id,fn)=>m.querySelectorAll(id+" button").forEach(b=>b.onclick=()=>{m.querySelectorAll(id+" button").forEach(x=>x.classList.toggle("on",x===b));fn(b)});
 seg("#lvM",b=>{post({type:"mode",on:b.dataset.m==="1"});S.classList.toggle("browse",b.dataset.m!=="1")});
 seg("#lvL",b=>{LANG=b.dataset.l;post({type:"lang",lang:LANG})});
 m.querySelectorAll("#lvZ [data-z]").forEach(b=>b.onclick=()=>{const L=[.85,1,1.15,1.3];let i=L.indexOf(ZM);i=Math.max(0,Math.min(L.length-1,i+ +b.dataset.z));ZM=L[i];m.querySelector("#lvZv").textContent=nf(Math.round(ZM*100))+"٪";fit()});
 seg("#lvD",b=>{DEV=b.dataset.d;S.classList.toggle("mob",DEV==="mob");fit()});
 empty()}
/* content: texts */
let TXT=null;
V.content=async m=>{
 m.innerHTML=head("متن‌ها")+`${ctabs()}<div data-pane="live">${liveHTML()}</div><div data-pane="list" hidden><div class="box"><h3>همهٔ نوشته‌های سایت</h3><p style="color:var(--mut);margin-top:0">هر نوشته‌ای را تغییر دهید؛ خالی گذاشتن یعنی همان متن اصلی. نوشته‌های تغییرکرده با قاب طلایی مشخص می‌شوند.</p>
 <div class="tools"><input id="tq" placeholder="جستجو در نوشته‌ها…"><select id="ts"><option value="">همهٔ بخش‌ها</option></select><button class="btn g" id="tSave">ذخیرهٔ نوشته‌ها</button></div><p></p><div class="tx" id="tl">در حال بارگذاری…</div></div></div>`;
 ctabsBind(m);liveInit(m);
 bindReload(m);
 if(!TXT){try{TXT=await (await fetch("data/texts.json")).json()}catch(e){TXT=[]}}
 const SEC2={header:"منوی بالا",top:"صفحهٔ اول (هیرو)",greece:"بخش یونان / گلدن ویزا",compare:"مقایسه",tools:"ماشین‌حساب‌ها",process:"مراحل خرید",assistant:"دستیار هوشمند",footer:"پایین سایت",dyn:"کارت‌ها، درباره ما، فرم‌ها و سایر متن‌ها"};
 const ts=m.querySelector("#ts");[...new Set(TXT.map(x=>x.sec))].forEach(s=>ts.insertAdjacentHTML("beforeend",`<option value="${E(s)}">${E(SEC2[s]||s)}</option>`));
 const ov=()=>(site().t)||{t:{},F:{}};
 const draw=()=>{const q=m.querySelector("#tq").value.toLowerCase(),sc=ts.value,o=ov();
  const list=TXT.filter(x=>(!sc||x.sec===sc)&&(!q||(x.fa+" "+x.en).toLowerCase().includes(q))).slice(0,120);
  m.querySelector("#tl").innerHTML=list.map((x,i)=>{const c=(o[x.kind]||{})[x.k]||{};return `<div class="it ${Object.keys(c).length?"ch":""}" data-k="${E(x.k)}" data-kind="${x.kind}"><small>${E(SEC2[x.sec]||x.sec)}</small>
   <label>فارسی<textarea rows="2" data-l="fa" placeholder="${E(x.fa)}">${E(c.fa||"")}</textarea></label><label>English<textarea rows="2" class="ltr" data-l="en" placeholder="${E(x.en)}">${E(c.en||"")}</textarea></label></div>`}).join("")+(list.length===120?`<p style="color:var(--mut)">فقط ۱۲۰ مورد اول نشان داده شد؛ جستجو را دقیق‌تر کنید.</p>`:"")||`<div class="empty">موردی پیدا نشد</div>`};
 draw();m.querySelector("#tq").oninput=()=>{clearTimeout(V._t2);V._t2=setTimeout(draw,250)};ts.onchange=draw;
 m.querySelector("#tSave").onclick=async()=>{const o=JSON.parse(JSON.stringify(ov()));o.t=o.t||{};o.F=o.F||{};
  m.querySelectorAll("#tl .it").forEach(it=>{const k=it.dataset.k,kind=it.dataset.kind,fa=it.querySelector('[data-l="fa"]').value.trim(),en=it.querySelector('[data-l="en"]').value.trim();
   const v={...(o[kind]||{})[k]};delete v.fa;delete v.en;if(fa)v.fa=fa;if(en)v.en=en; // keeps the Turkish, Chinese and Arabic edits
   if(Object.keys(v).length)(o[kind]=o[kind]||{})[k]=v;else if(o[kind])delete o[kind][k]});
  await saveKV("site",{...site(),t:o});draw()}};
/* hero photos */
V.media=m=>{const st=site(),def=["img/hero/GR-057.webp","img/hero/GR-113.webp","img/hero/GR-069.webp","img/hero/GR-051.webp"],h=st.hero||[];
 m.innerHTML=head("عکس‌های صفحهٔ اول")+`<p style="color:var(--mut)">چهار عکس بزرگ اسلایدر بالای سایت. عکس‌های پروژه‌ها از بخش «پروژه‌ها» ← ویرایش عوض می‌شوند.</p>
 <div class="setln"><span>${st.heroAuto&&st.heroAuto.on?`🔄 عوض شدن خودکار روشن است (هر ${nf(+st.heroAuto.days||2)} روز). تا روشن باشد، عکس‌های دستی پایین روی سایت دیده نمی‌شوند.`:"عوض شدن خودکار خاموش است؛ همین عکس‌های پایین روی سایت هستند."}</span>${can("settings")?`<button class="btn s" data-set="gen">تغییر در تنظیمات</button>`:""}</div>
 <div class="hero4" style="${st.heroAuto&&st.heroAuto.on?"opacity:.45":""}">${def.map((d,i)=>`<figure><img src="${E(h[i]||d)}" alt=""><div class="tools"><label class="btn s g">جایگزینی<input type="file" accept="image/*" data-hi="${i}" hidden></label><button class="btn s" data-hg="${i}">📁 از Drive</button>${h[i]?`<button class="btn s r" data-hr="${i}">برگرداندن عکس اصلی</button>`:""}</div></figure>`).join("")}</div>`;
 bindReload(m);
 m.querySelectorAll("[data-hi]").forEach(x=>x.onchange=async()=>{const f=x.files[0];if(!f)return;toast("در حال آپلود…");try{const u=await DB.upload(await shrink(f,2240),"hero");const a=[...(site().hero||[])];a[+x.dataset.hi]=u;await saveKV("site",{...site(),hero:a});V.media(m)}catch(e){toast("آپلود نشد: "+e.message)}});
 m.querySelectorAll("[data-hr]").forEach(b=>b.onclick=async()=>{const a=[...(site().hero||[])];a[+b.dataset.hr]=null;await saveKV("site",{...site(),hero:a});V.media(m)});
 const hup=async(i,f)=>{toast("در حال آپلود…");try{const u=await DB.upload(await shrink(f,2240),"hero");const a=[...(site().hero||[])];a[i]=u;await saveKV("site",{...site(),hero:a});V.media(m);bindReload(m)}catch(e){toast("آپلود نشد: "+e.message)}};
 m.querySelectorAll("[data-hg]").forEach(b=>b.onclick=async()=>{try{const f=await drivePick();if(f[0])await hup(+b.dataset.hg,f[0])}catch(e){toast("Google Drive: "+e.message)}});
 goSet(m)};
/* ---------- settings and assistant: a menu of parts, each with one line that says what it is for ---------- */
const PI={gen:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',rates:'<path d="M17 6a7 7 0 1 0 0 12M3 10h9M3 14h9"/>',news:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/>',conn:'<path d="M9 7V3M15 7V3M6 7h12v4a6 6 0 0 1-12 0zM12 17v4"/>',admins:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',sec:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 over:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',miss:'<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.3-1 .8-1 1.700M12 17h.01"/>',all:'<path d="M4 4h16v12H7l-3 3z"/>',know:'<path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h14"/>'};
function parts(L,cur,attr){return `<nav class="sn">${L.map(([k,t,d,n])=>`<button data-${attr}="${k}" class="${cur===k?"on":""}" ${cur===k?'aria-current="true"':""}><span class="si">${ic(PI[k],19)}</span><b>${t}${n?` <span class="pill wait">${nf(n)}</span>`:""}</b><small>${d}</small></button>`).join("")}</nav>`}
function goSet(m){m.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>{Q.st=b.dataset.set;VIEW="settings";try{history.replaceState(null,"","#settings-"+Q.st)}catch(e){}render();scrollTo(0,0)})}
const setHash=h=>{try{history.replaceState(null,"","#"+h)}catch(e){}};
const enD=x=>String(x).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
const SETS=()=>[["gen","عمومی","شمارهٔ واتساپ و عکس‌های خودکار صفحهٔ اول",1],["rates","نرخ ارزها","یورو، دلار، تومان و لیر، خودکار از اینترنت",1],["news","اعلان و خبر","نوار بالای سایت و زنگوله",1],["conn","اتصال‌ها","Google Drive و دیتابیس",1],["admins","مدیران و دسترسی‌ها","چه کسی چه کاری می‌تواند بکند"],["sec","امنیت و رمز","رمز شما و IPهای مسدود"]].filter(x=>!x[3]||can("settings")).map(x=>x.slice(0,3));
V.settings=m=>{const L=SETS();if(!L.some(x=>x[0]===Q.st))Q.st=L[0][0];
 m.innerHTML=head("تنظیمات")+`<div class="sw">${parts(L,Q.st,"st")}<div class="sp" id="sp"></div></div>`;
 S[Q.st](m.querySelector("#sp"),m);bindReload(m);
 m.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{Q.st=b.dataset.st;setHash("settings-"+Q.st);V.settings(m);if(innerWidth<=1100)m.querySelector("#sp").scrollIntoView({behavior:"smooth",block:"start"})})};
const S={};
S.gen=(b,m)=>{const st=site(),ha=st.heroAuto||{};
 b.innerHTML=`<div class="box"><h3>شمارهٔ واتساپ</h3><p class="mu">همهٔ دکمه‌های واتساپ سایت به این شماره وصل می‌شوند.</p><div class="fg"><label>شماره با کد کشور<input id="sWa" class="ltr" inputmode="tel" value="${E(st.wa||"905555256752")}"></label></div><button class="btn g" id="sSave">ذخیرهٔ شماره</button></div>
 <div class="box"><h3>عوض شدن خودکار عکس‌های صفحهٔ اول</h3>
 <label class="chk"><input type="checkbox" id="haOn" ${ha.on?"checked":""}> خودکار عوض شوند</label>
 <div class="fg"><label>هر چند روز یک‌بار<select id="haD">${[1,2,3,7].map(d=>`<option value="${d}" ${(+ha.days||2)===d?"selected":""}>${nf(d)} روز</option>`).join("")}</select></label></div>
 <p class="mu" style="margin:12px 0 0">۴ عکس از ۴ پروژهٔ متفاوت که روی سایت هستند و قیمت دارند انتخاب می‌شود. روی گوشی عکس‌های عمودی (از بین ${nf((window.GRD_HERO_M||[]).length)} عکس) و روی کامپیوتر عکس‌های افقی (از بین ${nf((window.GRD_HERO||[]).length)} عکس) نشان داده می‌شوند. همهٔ عکس‌ها دست‌چین و از نمای بیرونی ساختمان هستند. وقتی خاموش باشد، عکس‌های دستی بخش «عکس‌ها» روی سایت می‌مانند.</p></div>`;
 b.querySelector("#sSave").onclick=()=>{const wa=enD(b.querySelector("#sWa").value).replace(/\D/g,"").replace(/^00/,"");if(wa.length<8){toast("شماره درست نیست");return}saveKV("site",{...site(),wa})};
 const sv=()=>saveKV("site",{...site(),heroAuto:{on:b.querySelector("#haOn").checked,days:+b.querySelector("#haD").value}});b.querySelector("#haOn").onchange=sv;b.querySelector("#haD").onchange=sv};
S.rates=b=>{const r=site().rates||{},fx=(n,d)=>Number(n).toLocaleString("fa-IR",{maximumFractionDigits:d});let now=null;
 b.innerHTML=`<div class="box"><h3>نرخ‌های الان</h3><div class="rt" id="rtN"></div><ul class="src" id="rtS"></ul><button class="btn" id="rtT">آزمایش اتصال</button></div>
 <div class="box"><h3>به‌روزرسانی خودکار</h3><label class="chk"><input type="checkbox" id="sRl" ${r.live===false?"":"checked"}> سایت خودش نرخ‌ها را از اینترنت بگیرد</label>
 <p class="mu" style="margin:0">خود سایت این کار را می‌کند و به هیچ اشتراک یا کلیدی نیاز ندارد. قیمت تومان تا هر ۲ دقیقه از صرافی‌های ایرانی گرفته می‌شود. اگر صرافی‌ها جواب ندهند (مثلاً بازدیدکنندهٔ خارج از ایران یا با VPN)، قیمت بازار آزاد از یک منبع دیگر می‌آید که معمولاً هر نیم ساعت و گاهی با چند ساعت فاصله تازه می‌شود. یورو به دلار و لیر هر یک ساعت بررسی می‌شود.</p></div>
 <div class="box"><h3>عدد پشتیبان</h3><p class="mu">فقط وقتی استفاده می‌شود که به‌روزرسانی خودکار خاموش باشد یا هیچ منبعی جواب ندهد.</p>
 <div class="fg"><label>قیمت یورو (تومان)<input id="sRi" class="ltr" inputmode="numeric" value="${E(r.eurirt||"")}" placeholder="خالی = عدد پیش‌فرض سایت"></label><label>هر یورو چند دلار<input id="sRu" class="ltr" inputmode="decimal" value="${E(r.eurusd||"")}" placeholder="خالی = عدد پیش‌فرض سایت"></label></div>
 <div class="tools"><button class="btn g" id="rtSave">ذخیرهٔ عدد پشتیبان</button><button class="btn" id="rtUse" disabled>گذاشتن نرخ‌های الان</button></div></div>`;
 const g=i=>b.querySelector(i),val=()=>{const n=x=>+enD(x).replace(/[^\d.]/g,"")||0,i=n(g("#sRi").value),u=n(g("#sRu").value);return {eurirt:i>=10000?Math.round(i):0,eurusd:u>.5&&u<3?u:0}};
 const save=o=>saveKV("site",{...site(),rates:{...(site().rates||{}),...o,t:new Date().toISOString()}});
 g("#sRl").onchange=()=>save({live:g("#sRl").checked});
 g("#rtSave").onclick=()=>{const v=val();if((g("#sRi").value.trim()&&!v.eurirt)||(g("#sRu").value.trim()&&!v.eurusd)){toast("عدد درست نیست");return}save(v)};
 g("#rtUse").onclick=()=>{g("#sRi").value=now.eurirt;g("#sRu").value=now.eurusd.toFixed(4);save(val())};
 const card=(t,v)=>`<div><small>${t}</small><b>${v}</b></div>`;
 const test=async()=>{const N=g("#rtN"),T=g("#rtT");T.disabled=true;T.textContent="در حال گرفتن نرخ‌ها…";if(!now)N.innerHTML=card("هر یورو","…");
  const x=await ETCRATES.check();if(!b.isConnected||!N.isConnected)return;T.disabled=false;T.textContent="آزمایش اتصال";now=x;g("#rtUse").disabled=!(x.eurirt&&x.eurusd);
  N.innerHTML=[x.eurirt?card("هر یورو",fx(x.eurirt)+" تومان"):"",x.eurirt&&x.eurusd?card("هر دلار",fx(Math.round(x.eurirt/x.eurusd))+" تومان"):"",x.eurusd?card("هر یورو",fx(x.eurusd,4)+" دلار"):"",x.eurtry?card("هر یورو",fx(x.eurtry,2)+" لیر"):""].join("")||`<div><b>هیچ منبعی جواب نداد</b><small>سایت فعلاً آخرین نرخ گرفته‌شده یا عدد پشتیبان را نشان می‌دهد.</small></div>`;
  const what={usdt:"قیمت تومان از صرافی",eur:"قیمت تومان، پشتیبان خارج از ایران",fx:"یورو به دلار و لیر"};
  g("#rtS").innerHTML=x.src.map(s=>`<li>${s.v?`<b class="pill ok">وصل</b>`:`<b class="pill wait">جواب نداد</b>`}<div>${E(s.name)} <span>${what[s.kind]}${s.v&&s.v.at?` · آخرین قیمت: ${dt(s.v.at)}`:""}</span></div></li>`).join("")};
 g("#rtT").onclick=test;test()};
S.news=b=>{const a=site().ann||{};
 b.innerHTML=`<div class="box"><h3>نوار اعلان بالای سایت</h3><p class="mu">یک جمله که بالای همهٔ صفحه‌ها دیده می‌شود. خالی یعنی نواری نباشد.</p><div class="fg"><label>فارسی<input id="sAf" value="${E(a.fa||"")}"></label><label>English<input id="sAe" class="ltr" value="${E(a.en||"")}"></label></div><button class="btn g" id="anSave">ذخیرهٔ اعلان</button></div>
 <div class="box"><h3>خبر برای زنگولهٔ سایت</h3><p class="mu">برای همهٔ بازدیدکننده‌ها در زنگوله نشان داده می‌شود (پروژهٔ تازه، تغییر قانون، تخفیف). ۵ خبر آخر دیده می‌شود.</p>
 <div class="fg"><label>عنوان (فارسی)<input id="nwF" maxlength="90" placeholder="مثلاً: ۳ پروژهٔ تازه در جنوب آتن اضافه شد"></label><label>توضیح کوتاه (فارسی)<input id="nwXF" maxlength="160"></label>
 <label>Title (English)<input id="nwE" class="ltr" maxlength="90"></label><label>Short text (English)<input id="nwXE" class="ltr" maxlength="160"></label>
 <label>لینک (اختیاری)<input id="nwL" class="ltr" placeholder="#greece یا https://…"></label></div><button class="btn g" id="nwS">ارسال خبر</button><div id="nwList"></div></div>`;
 const g=i=>b.querySelector(i).value.trim();
 b.querySelector("#anSave").onclick=()=>saveKV("site",{...site(),ann:{...(site().ann||{}),fa:g("#sAf"),en:g("#sAe")}});
 const draw=()=>{const l=b.querySelector("#nwList"),L=(site().news||[]).slice().reverse();l.innerHTML=L.length?`<h4 class="pg">خبرهای ارسال‌شده</h4>`+L.map(n=>`<p style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin:6px 0"><span><b>${E(n.fa||n.en)}</b> <small style="color:var(--mut)">${dt(n.t)}</small></span><button class="btn s r" data-nx="${E(n.id)}">حذف</button></p>`).join(""):"";
  l.querySelectorAll("[data-nx]").forEach(x=>x.onclick=()=>ask("این خبر از زنگوله حذف شود؟",async()=>{await saveKV("site",{...site(),news:(site().news||[]).filter(n=>String(n.id)!==x.dataset.nx)});draw()}))};draw();
 b.querySelector("#nwS").onclick=async()=>{const fa=g("#nwF"),en=g("#nwE");if(!fa&&!en){toast("عنوان خبر را بنویسید");return}
  const n={id:Date.now().toString(36),t:new Date().toISOString(),fa,en,xfa:g("#nwXF"),xen:g("#nwXE"),link:g("#nwL")};if(await saveKV("site",{...site(),news:[...(site().news||[]),n].slice(-20)})){["#nwF","#nwE","#nwXF","#nwXE","#nwL"].forEach(i=>b.querySelector(i).value="");draw()}}};
S.conn=b=>{const c=GD(),on=c.key&&c.client,own=site().gdrive||{};
 b.innerHTML=`<div class="box"><h3>Google Drive ${on?`<span class="pill ok">کلیدها ثبت شده</span>`:`<span class="pill wait">هنوز وصل نیست</span>`}</h3><p class="mu">برای برداشتن عکس از Drive، پیدا کردن پروژه‌های جدید و خواندن بروشورها. هر دو کلید عمومی هستند و رمز نیستند.</p>
 <div class="fg"><label>API key<input id="gdK" class="ltr" placeholder="AIza…" value="${E(own.key||"")}"></label><label>OAuth Client ID<input id="gdC" class="ltr" placeholder="….apps.googleusercontent.com" value="${E(own.client||"")}"></label></div>
 <div class="tools"><button class="btn g" id="gdS">ذخیره و اتصال</button><button class="btn" id="gdT" ${on?"":"disabled"}>آزمایش اتصال</button></div><p id="gdM" role="status" style="margin:12px 0 0"></p></div>
 <div class="box"><h3>دیتابیس سایت</h3><p class="mu">کاربران، درخواست‌ها، نظرها و تغییرهای پنل در Supabase نگه داشته می‌شوند.</p><button class="btn" id="dbT">آزمایش اتصال</button><p id="dbM" role="status" style="margin:12px 0 0"></p></div>`;
 const g=i=>b.querySelector(i),say=(i,t)=>{const e=g(i);if(e)e.textContent=t};
 const test=async()=>{const k=GD();say("#gdM","در حال آزمایش… اگر پنجرهٔ گوگل باز شد، با حساب Drive وارد شوید.");
  try{const r=await fetch("https://www.googleapis.com/drive/v3/files/"+DRIVE_DB+"?fields=id&key="+encodeURIComponent(k.key));
   /* a private folder answers 404 to a working key */
   if(!r.ok&&r.status!==404){say("#gdM","❌ گوگل API key را قبول نکرد. خود کلید یا محدودیت‌هایش را در Google Cloud بررسی کنید.");return}
   await gApi("files/"+DRIVE_DB+"?fields=id");say("#gdM","✓ وصل است و پوشهٔ پروژه‌ها باز شد.")}
  catch(e){say("#gdM",/popup/i.test(e.message)?"❌ پنجرهٔ ورود گوگل باز نشد یا بسته شد. اجازهٔ پنجرهٔ بازشو را بدهید و دوباره «آزمایش اتصال» را بزنید.":/404/.test(e.message)?"❌ ورود انجام شد، ولی این حساب به پوشهٔ پروژه‌ها دسترسی ندارد.":"❌ وصل نشد: "+e.message)}};
 g("#gdS").onclick=async()=>{const k=g("#gdK").value.trim(),cl=g("#gdC").value.trim();if(k&&!/^AIza/.test(k)){toast("API key باید با AIza شروع شود");return}if(cl&&!/\.apps\.googleusercontent\.com$/.test(cl)){toast("Client ID باید به apps.googleusercontent.com ختم شود");return}
  if(!await saveKV("site",{...site(),gdrive:{key:k,client:cl}}))return;GTOK=null;const n=GD();g("#gdT").disabled=!(n.key&&n.client);const p=g("h3 .pill");p.className="pill "+(n.key&&n.client?"ok":"wait");p.textContent=n.key&&n.client?"کلیدها ثبت شده":"هنوز وصل نیست";if(n.key&&n.client)await test();else say("#gdM","")};
 g("#gdT").onclick=test;
 g("#dbT").onclick=async()=>{if(!DB.cloud){say("#dbM","در حالت پیش‌نمایش دیتابیس وصل نیست.");return}say("#dbM","در حال آزمایش…");const t=performance.now();try{await DB.kvRefresh();say("#dbM",`✓ وصل است (${nf(Math.round(performance.now()-t))} میلی‌ثانیه).`)}catch(e){say("#dbM","❌ وصل نشد: "+e.message)}}};
S.admins=(b,m)=>{b.innerHTML=`<div class="box" id="adBox"><h3>مدیران سایت و دسترسی‌ها</h3>${DB.cloud?`<div id="adL">در حال بارگذاری…</div>`:"<p>فقط در نسخهٔ آنلاین.</p>"}</div>`;const L=b.querySelector("#adL");if(L)drawAdmins(m,L)};
S.sec=b=>{b.innerHTML=`<div class="box"><h3>تغییر رمز من</h3>${DB.cloud?`<div class="fg"><label>رمز جدید<input id="np" type="password" class="ltr" autocomplete="new-password"></label><label>تکرار رمز<input id="np2" type="password" class="ltr" autocomplete="new-password"></label></div><p class="mu" style="margin:8px 0 0">حداقل ۱۲ کاراکتر، شامل حرف و عدد.</p><button class="btn g" id="npS">تغییر رمز</button>`:`<p>در حالت پیش‌نمایش رمز قابل تغییر نیست. در نسخهٔ آنلاین از همین‌جا عوض می‌شود.</p>`}</div>
 ${DB.cloud?`<div class="box" id="ipBox"><h3>IPهای مسدودشده (ورود ادمین)</h3>${owner()||ALLP.every(can)?`<div id="ipL">در حال بارگذاری…</div>`:`<p class="mu">این فهرست فقط برای مدیر اصلی و ادمین‌هایی که همهٔ ${nf(ALLP.length)} دسترسی را دارند نمایش داده می‌شود.</p>`}</div>`:""}
 <div class="box"><h3>قانون‌های ورود ادمین</h3><ul>
 <li>رمز هرگز به‌صورت متن ذخیره نمی‌شود${DB.cloud?"؛ بررسی رمز روی سرور Supabase انجام می‌شود":"؛ فقط هش PBKDF2 با ۶۰۰ هزار تکرار"}.</li>
 <li>بعد از ۵ تلاش اشتباه، ورود قفل می‌شود و هر بار مدت قفل دو برابر می‌شود (تا ۶۰ دقیقه).</li>
 ${DB.cloud?"<li>روی سرور: ۵ ورود ناموفق یا ورود با حساب غیرادمین در ۱۵ دقیقه، آن IP را ۱ ساعت مسدود می‌کند (تکرار در یک هفته: ۲۴ ساعت). از IP مسدود، حتی با رمز درست هم دسترسی ادمین کار نمی‌کند.</li>":""}
 <li>نشست ادمین بعد از ۳۰ دقیقه بی‌فعالیتی یا ۸ ساعت، و با بستن تب، بسته می‌شود.</li>
 <li>دکمهٔ پنل فقط بعد از ورود ادمین در سایت دیده می‌شود و این صفحه برای موتورهای جستجو مخفی است.</li>
 ${DB.cloud?"<li>دسترسی به داده‌ها با قوانین RLS دیتابیس محدود شده: هر مدیر فقط کارهایی را می‌تواند انجام دهد که مدیر اصلی به او اجازه داده است.</li>":""}</ul></div>
 <div class="box"><h3>حساب کاربران سایت</h3><ul><li>رمز کاربران حداقل ۸ کاراکتر با حرف و عدد است و با قفل ۵ تلاش محافظت می‌شود.</li><li>${DB.cloud?"حساب کاربران روی Supabase Auth ذخیره می‌شود و روی هر دستگاهی کار می‌کند.":"در پیش‌نمایش، حساب کاربران فقط روی همان دستگاه است."}</li></ul></div>`;
 const s=b.querySelector("#npS");if(s)s.onclick=async()=>{const a=b.querySelector("#np").value,c=b.querySelector("#np2").value;
  if(a!==c){toast("دو رمز یکی نیستند");return}if(a.length<12||!/[a-zA-Z]/.test(a)||!/\d/.test(a)){toast("رمز ضعیف است: حداقل ۱۲ کاراکتر با حرف و عدد");return}
  const r=await DB.adminPassword(a);toast(r.ok?"رمز عوض شد ✓":"تغییر نکرد: "+r.err)};
 const I=b.querySelector("#ipL");if(I)drawIps(I)};

/* ---------- the site's assistant: what visitors ask, what it could not answer, what it knows ---------- */
const MISS="❓ بی‌پاسخ: ";
const AIC=[["کاربر دنبال مشاور یا تماس",/تماس|واتس|مشاور|مشاوره|شماره|آدرس|ادرس|دفتر|پشتیبان|contact|phone|address|advisor/i],["نرخ ارز و تبدیل پول",/نرخ|چند تومن|چند تومان|چند دلار|تتر|لیر|exchange rate/i],["اجاره و سود",/اجاره|سود|بازده|رنت|airbnb|rent|yield|roi/i],["مالیات و هزینه‌ها",/مالیات|هزینه|کارمزد|خرج|عوارض|شارژ|tax|cost|fee/i],["بانک، مدارک و وکالت",/بانک|حساب|مدرک|مدارک|وکالت|وکیل|ترجمه|afm|سفارت|bank|document|lawyer|embassy/i],["گلدن ویزا، اقامت و خانواده",/گلدن|ویزا|اقامت|پاسپورت|شهروند|تابعیت|همسر|فرزند|بچه|والدین|پدر|مادر|visa|residen|passport|citizen|family/i],["زندگی و محله‌ها",/زندگی|مدرسه|بیمارستان|محله|منطقه|دریا|هوا|مترو|گلیفادا|کالیتیا|پیرئا|live|school|area|weather/i],["پروژه‌ها، قیمت و خرید",/پروژه|خونه|خانه|آپارتمان|اپارتمان|واحد|ملک|قیمت|ارزان|ویلا|متر|خواب|خرید|بودجه|یورو|gr-?\s?\d|project|apartment|house|price|buy|budget|property/i],["سلام و احوالپرسی",/^(سلام|درود|خوبی|چطوری|مرسی|ممنون|hi|hello|thanks)/i]];
const aiCat=q=>(AIC.find(c=>c[1].test(q))||["بقیه"])[0];
const aiRows=()=>DATA.leads.filter(l=>l.src==="aiq").map(l=>{const o=LJ(l.text)||{q:l.text||""},r=String(o.q||""),miss=r.startsWith(MISS),q=(miss?r.slice(MISS.length):r).trim();return {l,q,a:o.a||"",miss,cat:aiCat(q)}});
/* the topics in js/ai-fa-data.js, put into the groups shown here */
const KG=[["سؤال‌های عمومی","gen"],["اقامت و گلدن ویزا","gv alt edu work conv own time sell jobs sch ren cit"],["خانواده","fam kid par cust"],["سفارت، ترجمه و وکالت","iran trip docs poa"],["پرونده و کارت اقامت","ins file bio trk card rej"],["بانک، پول و مالیات","afm bank src pay tax taxp loan"],["هزینه‌ها، اجاره و سود","buycost own2 payb rent yield breach resfee living"],["بررسی ملک و سند","title plan qual eco feat seller offplan deliv furn tenant land acc size reno limit cad"],["زندگی در یونان","life home car emer"],["خدمات شرکت","co"],["محله‌ها","area"]];
const KIND=Object.fromEntries(KG.flatMap(([n,d])=>d.split(" ").map(x=>[x,n])));
let KNOW=null;
function know(){return KNOW||(KNOW=new Promise((ok,no)=>{const x=document.createElement("script");x.src=document.querySelector("link[data-aid]").getAttribute("href");x.onload=()=>ok(window.ETCFA_DATA);x.onerror=()=>{KNOW=null;no(new Error("بارگذاری نشد"))};document.head.appendChild(x)}))}
V.ai=m=>{const R=aiRows(),L=[["over","نگاه کلی","چه می‌پرسند و دستیار چطور کار می‌کند"],["miss","بی‌پاسخ‌ها","سؤال‌هایی که جوابش را نداشت",new Set(R.filter(r=>r.miss).map(r=>r.q)).size],["all","همهٔ گفتگوها","هر سؤال با جوابی که گرفته"],["know","چه چیزهایی بلد است","موضوع‌ها و متن جواب‌ها"]];
 if(!L.some(x=>x[0]===Q.ait))Q.ait="over";
 m.innerHTML=head("دستیار هوشمند")+`<div class="sw">${parts(L,Q.ait,"ait")}<div class="sp" id="sp"></div></div>`;
 A[Q.ait](m.querySelector("#sp"),R,m);bindReload(m);
 m.querySelectorAll("[data-ait]").forEach(b=>b.onclick=()=>{Q.ait=b.dataset.ait;setHash("ai-"+Q.ait);V.ai(m);if(innerWidth<=1100)m.querySelector("#sp").scrollIntoView({behavior:"smooth",block:"start"})})};
const A={};
function aiTable(R){return `<div class="scroll"><table><thead><tr><th>زمان</th><th>سؤال و پاسخ</th><th>موضوع</th><th>کاربر</th><th>IP</th><th>دستگاه</th><th></th></tr></thead><tbody>
 ${R.slice(0,400).map(({l,q,a,miss,cat})=>`<tr><td>${dt(l.t)}</td><td class="w"><div class="qa"><b>${E(q)}</b>${miss?`<em class="pill wait" style="font-style:normal;justify-self:start">بی‌پاسخ</em>`:""}<span>${E(a)}</span></div></td><td>${E(cat)}</td><td class="ltr">${E(l.usr||"—")}</td><td class="ltr">${E(l.ip||"—")}</td><td>${E(DEV[l.dev]||l.dev||"—")}</td><td><button class="btn s r" data-lx="${l.id}">حذف</button></td></tr>`).join("")||`<tr><td colspan="7" class="empty">موردی نیست</td></tr>`}</tbody></table></div>${R.length>400?`<p class="mu">۴۰۰ مورد اول از ${nf(R.length)} مورد نشان داده شد؛ جستجو یا موضوع را انتخاب کنید.</p>`:""}`}
function aiDel(b){b.querySelectorAll("[data-lx]").forEach(x=>x.onclick=()=>ask("این مورد حذف شود؟",async()=>{const id=+x.dataset.lx||x.dataset.lx;await DB.remove("leads",id);DATA.leads=DATA.leads.filter(l=>String(l.id)!==String(id));render()}))}
A.over=(b,R)=>{const wk=R.filter(r=>Date.now()-new Date(r.l.t)<7*864e5),ms=R.filter(r=>r.miss).length,wa=DATA.leads.filter(l=>l.src==="ai").length;
 const K=(col,i,t,v,s)=>`<div class="kpi" style="--c:${col}"><div class="kh"><span class="ki">${ic(PI[i],20)}</span><small>${t}</small></div><b>${v}</b><i>${s}</i></div>`;
 b.innerHTML=`<div class="kpis">${K("#e879f9","all","سؤال در ۷ روز اخیر",nf(wk.length),`از ${nf(R.length)} سؤال ثبت‌شده`)}${K("#f3c24f","miss","بی‌پاسخ",nf(ms),R.length?`${nf(Math.round(ms/R.length*100))}٪ سؤال‌ها`:"—")}${K("#2fbf71","news","رفتن از دستیار به واتساپ",nf(wa),"درخواست ثبت‌شده")}</div>
 <div class="box"><h3>دربارهٔ چه می‌پرسند</h3>${hbars9(cnt(R,r=>r.cat))}</div>
 <div class="box"><h3>دستیار چطور کار می‌کند</h3><ul><li>جواب‌ها از موضوع‌های آماده‌ای می‌آیند که در «چه چیزهایی بلد است» می‌بینید. به هیچ سرویس یا اشتراک پولی وصل نیست.</li><li>قیمت، واحدهای موجود و زمان تحویل را از پروژه‌های سایت می‌خواند و پول را با نرخ روز تبدیل می‌کند.</li><li>وقتی جوابی ندارد، کاربر را به واتساپ راهنمایی می‌کند و سؤال به «بی‌پاسخ‌ها» می‌آید. این علامت فقط برای گفتگوهای فارسی ثبت می‌شود.</li></ul></div>`};
/* like hbars(), with every group and room for long names */
function hbars9(list){const mx=Math.max(1,...list.map(x=>x[1]));return list.length?`<div class="hb hb9">${list.map(([k,v],i)=>`<div><span>${E(k)}</span><s><em style="width:${v/mx*100}%;background:${PAL[(i+1)%7]}"></em></s><b>${nf(v)}</b></div>`).join("")}</div>`:`<div class="empty">هنوز سؤالی از دستیار پرسیده نشده</div>`}
A.miss=(b,R)=>{const G={};R.filter(r=>r.miss).forEach(r=>{(G[r.q]=G[r.q]||[]).push(r)});const L=Object.entries(G).sort((a,c)=>c[1].length-a[1].length),by={};L.forEach(x=>{const c=x[1][0].cat;(by[c]=by[c]||[]).push(x)});
 b.innerHTML=`<p class="mu" style="margin:0">سؤال‌های تکراری یک بار آمده‌اند و پرتکرارها بالاتر هستند. این‌ها نشان می‌دهند چه جواب‌هایی باید به دستیار اضافه شود.</p>`+(Object.entries(by).map(([c,x])=>`<div class="box"><h3>${E(c)} <small>${nf(x.length)} سؤال</small></h3>${x.map(([q,r])=>`<details class="kt"><summary>${E(q)}<small>${r.length>1?nf(r.length)+" بار · ":""}${dt(r[0].l.t)}</small></summary><p>${E(r[0].a)}</p></details>`).join("")}</div>`).join("")||`<div class="box empty">سؤال بی‌پاسخی ثبت نشده</div>`)};
A.all=(b,R,m)=>{const f=Q.aif||(Q.aif={q:"",c:""}),cs=cnt(R,r=>r.cat);
 b.innerHTML=`<div class="tools"><input id="aq" placeholder="جستجو در سؤال و جواب…" value="${E(f.q)}"><select id="ac"><option value="">همهٔ موضوع‌ها (${nf(R.length)})</option>${cs.map(([c,n])=>`<option value="${E(c)}">${E(c)} (${nf(n)})</option>`).join("")}</select></div><div id="aL"></div>`;
 const box=b.querySelector("#aL"),draw=()=>{const q=f.q.toLowerCase();box.innerHTML=aiTable(R.filter(r=>(!f.c||r.cat===f.c)&&(!q||(r.q+" "+r.a+" "+(r.l.usr||"")).toLowerCase().includes(q))));aiDel(box);gate(m)};
 b.querySelector("#ac").value=f.c;if(b.querySelector("#ac").selectedIndex<0){f.c="";b.querySelector("#ac").value=""}
 b.querySelector("#ac").onchange=e=>{f.c=e.target.value;draw()};b.querySelector("#aq").oninput=e=>{f.q=e.target.value.trim();clearTimeout(V._t3);V._t3=setTimeout(draw,200)};draw()};
A.know=async b=>{b.innerHTML=`<div class="box">در حال بارگذاری…</div>`;let D;try{D=await know()}catch(e){if(b.isConnected)b.innerHTML=`<div class="box">موضوع‌ها بارگذاری نشد. دوباره امتحان کنید.</div>`;return}if(!b.isConnected)return;
 b.innerHTML=`<p class="mu" style="margin:0">${nf(D.T.length)} موضوع فارسی، آخرین بررسی قانون‌ها: ${E(D.checked)}. این متن‌ها اینجا فقط برای دیدن هستند.</p><div class="tools"><input id="kq" placeholder="جستجو در موضوع‌ها و جواب‌ها…"></div><div id="kL"></div>`;
 const draw=()=>{const q=b.querySelector("#kq").value.trim(),by={};D.T.forEach(t=>{if(q&&!(t.t+" "+t.k+" "+t.a).includes(q))return;const k=KIND[t.d]||KG[0][0];(by[k]=by[k]||[]).push(t)});
  b.querySelector("#kL").innerHTML=KG.filter(([n])=>by[n]).map(([n])=>`<details class="kt" ${q?"open":""}><summary>${n}<small>${nf(by[n].length)} موضوع</small></summary>${by[n].slice(0,q?40:200).map(t=>`<details class="kt"><summary>${E(t.t)}</summary><p>${E(t.a)}</p></details>`).join("")}</details>`).join("")||`<div class="box empty">موضوعی پیدا نشد</div>`};
 b.querySelector("#kq").oninput=()=>{clearTimeout(V._t3);V._t3=setTimeout(draw,200)};draw()};
async function drawIps(I){let d;try{d=await DB.ipBlocks()}catch(e){I.innerHTML=/list_ip_blocks|404|function/i.test(e.message)?`<p style="color:var(--mut)">برای فعال شدن، فایل <b class="ltr">admin-login-ip-block.sql</b> را در Supabase اجرا کنید.</p>`:/owner only|full access/i.test(e.message)?`<p style="color:var(--mut)">برای اینکه ادمین‌های با دسترسی کامل هم این فهرست را ببینند، فایل <b class="ltr">admin-login-ip-block.sql</b> را در Supabase اجرا کنید.</p>`:`<p class="err">خوانده نشد: ${E(e.message)}</p>`;return}
 const fd=t=>new Date(t).toLocaleString("fa-IR",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}),B=d.blocks||[],F=d.fails||[];
 I.innerHTML=`<p style="color:var(--mut);font-size:13px">IP فعلی شما: <b class="ltr">${E(d.me||"-")}</b>. در ایران چند نفر ممکن است یک IP مشترک داشته باشند، برای همین مسدودی همیشه خودش تمام می‌شود.</p>
 ${B.length?`<div class="scroll"><table><thead><tr><th>IP</th><th>تا</th><th>تلاش</th><th>نام واردشده</th><th></th></tr></thead><tbody>${B.map(b=>`<tr><td class="ltr">${E(b.ip)}</td><td>${fd(b.until)}</td><td>${nf(b.hits)}</td><td class="ltr">${E(b.who||"-")}</td><td><button class="btn s" data-unb="${E(b.ip)}">رفع مسدودی</button></td></tr>`).join("")}</tbody></table></div>`:`<p>الان هیچ IPی مسدود نیست ✓</p>`}
 <details style="margin-top:10px"><summary>تلاش‌های ناموفق اخیر (${nf(F.length)})</summary>${F.length?`<div class="scroll"><table><thead><tr><th>زمان</th><th>IP</th><th>نوع</th><th>نام واردشده</th></tr></thead><tbody>${F.map(f=>`<tr><td>${fd(f.at)}</td><td class="ltr">${E(f.ip)}</td><td>${f.kind==="notadmin"?"حساب غیرادمین":"رمز اشتباه"}</td><td class="ltr">${E(f.who||"-")}</td></tr>`).join("")}</tbody></table></div>`:"<p>موردی نیست.</p>"}</details>`;
 I.querySelectorAll("[data-unb]").forEach(b=>b.onclick=async()=>{b.disabled=true;try{await DB.unblockIp(b.dataset.unb);toast("مسدودی برداشته شد ✓")}catch(e){toast("انجام نشد: "+e.message)}drawIps(I)})}
const pc=a=>(a||[]).filter(x=>ALLP.includes(x)).length;
async function drawAdmins(m,L){let a;try{a=await DB.admins()||[]}catch(e){L.innerHTML=`<p class="err">فهرست مدیران خوانده نشد: ${E(e.message)}</p>`;return}
 const me=a.find(x=>x.me)||{},legacy=a.length&&a[0].owner===undefined;
 if(legacy){L.innerHTML=`<p class="mode l">برای فعال شدن فهرست کامل و تعیین دسترسی‌ها، فایل admin-list-and-permissions.sql را یک بار در Supabase اجرا کنید.</p>`+a.map(x=>`<p class="ltr">${E(x.email)}</p>`).join("");return}
 if(!me.owner){const mine=new Set(me.perms||[]);L.innerHTML=`<p style="color:var(--mut)">فقط مدیر اصلی می‌تواند مدیر اضافه یا حذف کند و دسترسی‌ها را تغییر دهد. دسترسی‌های شما:</p>
  ${PERMS.map(([g,l])=>`<h4 class="pg">${g}</h4><ul class="pmine">${l.map(([k,t])=>`<li class="${mine.has(k)?"y":"n"}">${mine.has(k)?"✓":"✕"} ${E(t)}</li>`).join("")}</ul>`).join("")}`;return}
 L.innerHTML=`<p style="color:var(--mut);margin-top:0">مدیر اصلی همیشه همهٔ دسترسی‌ها را دارد. برای هر مدیر دیگر، روی «دسترسی‌ها» بزنید و دقیقاً مشخص کنید چه کارهایی در پنل و در خود سایت می‌تواند انجام دهد. این محدودیت‌ها روی سرور هم اعمال می‌شوند، نه فقط با پنهان کردن دکمه‌ها.</p>
 <div class="scroll"><table class="adt"><thead><tr><th>ایمیل</th><th>نقش</th><th>دسترسی‌ها</th><th>آخرین ورود</th><th>افزوده‌شده</th><th></th></tr></thead><tbody>
 ${a.map(x=>`<tr><td class="ltr">${E(x.email)}${x.me?` <span class="pill ok">شما</span>`:""}</td><td>${x.owner?`<span class="pill gold">مدیر اصلی</span>`:`<span class="pill">مدیر</span>`}</td>
  <td>${x.owner?"همه":`<span class="pcnt"><s><em style="width:${pc(x.perms)/ALLP.length*100}%"></em></s>${nf(pc(x.perms))} از ${nf(ALLP.length)}</span>`}</td><td>${dt(x.last_sign_in)}</td><td>${dt(x.added_at)}</td>
  <td>${x.owner?"":`<button class="btn s g" data-ap="${E(x.uid)}">دسترسی‌ها</button> <button class="btn s r" data-ar="${E(x.uid)}">حذف</button>`}</td></tr>`).join("")}</tbody></table></div>
 <h4 class="pg">افزودن مدیر جدید</h4><p style="color:var(--mut)">اول در Supabase بخش Authentication ← Add user یک حساب با ایمیل او بسازید، بعد ایمیل را اینجا وارد کنید. مدیر جدید در ابتدا فقط داشبورد را می‌بیند؛ بعد از افزودن، صفحهٔ دسترسی‌ها باز می‌شود.</p>
 <div class="tools"><input id="adE" type="email" class="ltr" placeholder="email@company.com"><button class="btn g" id="adA">افزودن مدیر</button></div>`;
 L.querySelectorAll("[data-ar]").forEach(b=>b.onclick=()=>ask("این مدیر حذف شود؟ دیگر نمی‌تواند وارد پنل شود.",async()=>{await DB.removeAdmin(b.dataset.ar);toast("حذف شد ✓");drawAdmins(m,L)}));
 L.querySelectorAll("[data-ap]").forEach(b=>b.onclick=()=>permEdit(a.find(x=>x.uid===b.dataset.ap),()=>drawAdmins(m,L)));
 L.querySelector("#adA").onclick=async()=>{const e=L.querySelector("#adE").value.trim();if(!/^\S+@\S+\.\S+$/.test(e)){toast("ایمیل درست نیست");return}
  try{const ok=await DB.addAdmin(e,["stats"]);if(!ok){toast("این ایمیل در Authentication پیدا نشد");return}toast("مدیر اضافه شد ✓ حالا دسترسی‌هایش را مشخص کنید");
   const n=(await DB.admins()||[]).find(x=>(x.email||"").toLowerCase()===e.toLowerCase());drawAdmins(m,L);if(n)permEdit(n,()=>drawAdmins(m,L))}catch(er){toast(er.message)}}}
function permEdit(x,done){const cur=new Set(x.perms||[]);
 openM(`<h3>دسترسی‌های <span class="ltr">${E(x.email)}</span></h3>
 <div class="tools"><span style="color:var(--mut)">انتخاب سریع:</span><button class="btn s" data-pp="all">همه</button><button class="btn s" data-pp="view">فقط مشاهده</button><button class="btn s" data-pp="support">پشتیبانی</button><button class="btn s" data-pp="content">محتوا</button><button class="btn s r" data-pp="none">هیچ</button></div>
 ${PERMS.map(([g,l])=>`<h4 class="pg">${g}</h4><div class="perms">${l.map(([k,t])=>`<label class="pchk"><input type="checkbox" value="${k}" ${cur.has(k)?"checked":""}><i></i><span>${E(t)}</span></label>`).join("")}</div>`).join("")}
 <p style="color:var(--mut);font-size:13px">«دیدن» هر بخش لازم است تا دکمه‌های همان بخش هم کار کنند. بخش امنیت و تغییر رمز برای همهٔ مدیران باز است، اما افزودن و حذف مدیر و تغییر دسترسی‌ها فقط با مدیر اصلی است.</p>
 <div class="tools"><button class="btn g" id="ppS">ذخیرهٔ دسترسی‌ها</button><button class="btn" data-close>انصراف</button></div>`);
 const boxes=[...mp.querySelectorAll(".perms input")];
 mp.querySelectorAll("[data-pp]").forEach(b=>b.onclick=()=>{const k=b.dataset.pp,set=new Set(k==="all"?ALLP:k==="none"?[]:PRESET[k]);boxes.forEach(c=>c.checked=set.has(c.value))});
 const dep={stats_del:"stats",users_del:"users",leads_edit:"leads",leads_del:"leads",rev_ok:"rev",rev_del:"rev"};
 boxes.forEach(c=>c.onchange=()=>{if(c.checked&&dep[c.value]){const d=boxes.find(z=>z.value===dep[c.value]);if(d)d.checked=true}
  if(!c.checked)boxes.forEach(z=>{if(dep[z.value]===c.value)z.checked=false})});
 mp.querySelector("#ppS").onclick=async()=>{const perms=boxes.filter(c=>c.checked).map(c=>c.value);try{await DB.setAdminPerms(x.uid,perms);closeM();toast("دسترسی‌ها ذخیره شد ✓");done&&done()}catch(e){toast("ذخیره نشد: "+e.message)}}}

/* password eye */
function eyeTog(b,i){const on=i.type==="password";i.type=on?"text":"password";b.classList.toggle("on",on);b.classList.remove("blink");void b.offsetWidth;b.classList.add("blink");b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",on?"hide password":"show password")}
function addEyes(r){r.querySelectorAll('input[type="password"]:not([data-eyed])').forEach(i=>{i.dataset.eyed=1;const w=document.createElement("span");w.className="pw";i.parentNode.insertBefore(w,i);w.appendChild(i);const b=document.createElement("button");b.type="button";b.className="eye";b.setAttribute("aria-label","show password");b.setAttribute("aria-pressed","false");b.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="eo"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></g><path class="es" d="M4 4l16 16"/></svg>`;b.onclick=()=>eyeTog(b,i);w.appendChild(b)})}
new MutationObserver(()=>addEyes(document)).observe(document.getElementById("root"),{childList:true,subtree:true});
/* modal + confirm */
function openM(h){mp.innerHTML=h;mod.hidden=false;document.body.style.overflow="hidden";mp.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeM);const f=mp.querySelector("input,select,textarea,button");f&&f.focus()}
function closeM(){mod.hidden=true;mp.innerHTML="";document.body.style.overflow=""}
mod.addEventListener("click",e=>{if(e.target===mod)closeM()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!mod.hidden)closeM()});
function ask(q,fn){openM(`<h3>${E(q)}</h3><div class="tools"><button class="btn r" id="yes">بله</button><button class="btn" data-close>انصراف</button></div>`);mp.querySelector("#yes").onclick=async()=>{closeM();try{await fn()}catch(e){toast(e.message)}}}

if(authed())start();else loginView("");
}
