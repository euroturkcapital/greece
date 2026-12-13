/* EuroTurk Capital: ONE source of truth for project health.
   Used by: admin panel (js/admin.js), client status page (tools/status-build.js), daily Drive check.
   Change the rules ONLY here, then bump RULES_VERSION. */
(function(root){
const VERSION="2026-12-13";
const fa=n=>String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
/* rule list: id, level (big = مشکل‌دار, small = کم‌اطلاعات), the text shown, and how to fix it */
const RULES=[
 {id:"flag",  lv:"big",  t:"مشکل ثبت‌شده توسط ادمین (مثلاً عکس‌های تکراری)", fix:"از کارفرما عکس/اطلاعات درست را بگیرید، بعد در «ویرایش» وارد کنید"},
 {id:"price", lv:"big",  t:"قیمت ندارد", fix:"قیمت شروع (و قیمت واحدها) را از سازنده بگیرید و در «ویرایش ← قیمت از» بنویسید"},
 {id:"photo", lv:"big",  t:"هیچ عکسی ندارد", fix:"از پوشهٔ درایو پروژه، عکس نما و داخل را در «ویرایش ← عکس‌ها» آپلود کنید"},
 {id:"photo1",lv:"small",t:"فقط ۱ عکس دارد", fix:"حداقل ۳ عکس (نما، داخل، اطراف) اضافه کنید"},
 {id:"units", lv:"small",t:"هیچ واحدی ثبت نشده", fix:"فهرست واحدها (نوع، متراژ، قیمت، وضعیت) را از سازنده بگیرید"},
 {id:"m2",    lv:"small",t:"متراژ واحدها نیامده", fix:"متراژ هر واحد را در جدول واحدها وارد کنید"},
 {id:"uprice",lv:"small",t:"قیمت تک‌تک واحدها نیامده", fix:"قیمت هر واحد را در جدول واحدها وارد کنید"},
 {id:"avail", lv:"small",t:"هیچ واحد «موجود» ثبت نشده", fix:"وضعیت واحدها را از سازنده بپرسید و موجودها را «موجود» کنید"},
 {id:"del",   lv:"small",t:"زمان تحویل مشخص نیست", fix:"تاریخ تحویل را از سازنده بپرسید"},
 {id:"stage", lv:"small",t:"وضعیت ساخت (آماده / در حال ساخت) مشخص نیست", fix:"در «ویرایش» آماده یا در حال ساخت را انتخاب کنید"},
 {id:"gv",    lv:"small",t:"گلدن ویزا در حال بررسی با سازنده", fix:"شرایط گلدن ویزا را با سازنده/وکیل تأیید کنید"}
];
const R={};RULES.forEach(r=>R[r.id]=r);
const DEFINE=[
 ["bad","⛔ مشکل‌دار","حداقل یکی از این‌ها: قیمت ندارد، هیچ عکسی ندارد، یا ادمین مشکلی برایش ثبت کرده (مثل عکس‌های تکراری). این پروژه‌ها روی سایت نمی‌روند."],
 ["mid","⚠ کم‌اطلاعات","قیمت و عکس دارد ولی یکی از این‌ها کم است: فقط ۱ عکس، فهرست واحدها، متراژ واحدها، قیمت تک‌تک واحدها، واحد «موجود»، تاریخ تحویل، وضعیت ساخت، یا گلدن ویزا هنوز در حال بررسی است."],
 ["ok","✓ کامل","هیچ‌کدام از موارد بالا را ندارد."]
];
/* p = a project in the site format (data/projects.js). p._why = admin flag text, if any. */
function health(p){
 const big=[],small=[],U=p.u||[],img=p.img||[];
 const add=(id,extra)=>{const r=R[id];(r.lv==="big"?big:small).push({id,t:id==="flag"?extra:r.t+(extra?" "+extra:""),fix:r.fix})};
 if(p._why&&!/قیمت|عکسی ندارد/.test(p._why))add("flag",p._why);
 if(!p.min)add("price");
 if(!img.length)add("photo");else if(img.length<2)add("photo1");
 if(!U.length)add("units");
 else{
  if(!U.some(u=>u[2]))add("m2");
  if(p.min&&!U.some(u=>u[3]))add("uprice");
  if(!U.some(u=>u[4]==="av")){const q=U.filter(u=>u[4]==="inq").length;add("avail",q?"("+fa(q)+" واحد در استعلام)":"")}
 }
 if(!p.del||/استعلام/.test(p.del))add("del");
 if(!p.stage)add("stage");
 if(p.gv&&p.gv.t==="verify")add("gv");
 const good=[],av=U.filter(u=>u[4]==="av").length;
 if(p.min)good.push("قیمت دارد");if(img.length)good.push(fa(img.length)+" عکس");if(av)good.push(fa(av)+" واحد موجود");
 if(U.some(u=>u[2]))good.push("متراژ واحدها");if(p.del&&!/استعلام/.test(p.del))good.push("تاریخ تحویل");
 if(p.stage)good.push(p.stage==="ready"?"آمادهٔ تحویل":"در حال ساخت");if(p.gv&&p.gv.t==="ok")good.push("گلدن ویزا تأییدشده");
 return {big,small,good,k:big.length?"bad":small.length?"mid":"ok"};
}
/* every project known to the site = shown + hidden (data/projects.js) */
function all(w){const HR=w.GRD_HID||{};return (w.GRD||[]).concat(w.GRD_HIDDEN||[]).map(d=>({...d,_why:HR[d.code]||""}))}
function count(list){const c={ok:0,mid:0,bad:0};list.forEach(p=>c[health(p).k]++);return c}
root.ETC_RULES={VERSION,RULES,DEFINE,health,all,count};
})(typeof window!=="undefined"?window:globalThis);
