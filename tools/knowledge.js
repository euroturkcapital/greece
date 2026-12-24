/* Extra static pages, called by the page builder (share-build.js, which release.py runs) when this file exists:
   - faq/ in five languages: every question and answer of the site assistant (js/ai-kb.js) as plain HTML. AI search bots
     (ChatGPT, Claude, Perplexity...) do not run the site's scripts, so this is how they can read the answers.
   - the Persian information pages of tools/articles.js and their index, knowledge/
   - llms.txt: a short description and the main links for AI assistants (experimental format, no ranking promise). */
const ART=require("./articles.js"),CHECK_DAYS=90;
const names=["EuroTurkCapital","Euro Turk Capital","یوروتورک کپیتال","یوروترک کپیتال","یورو ترک کپیتال","یورو تورک کپیتال"];
const PT={
 "Sources":["Kaynaklar","资料来源","المصادر"],
 "Questions and answers":["Sorular ve cevaplar","问答","أسئلة وأجوبة"],
 "Greek Golden Visa and property: questions and answers | EuroTurk Capital":["Yunanistan Golden Visa ve gayrimenkul: sorular ve cevaplar | EuroTurk Capital","希腊黄金签证与房产问答 | EuroTurk Capital","الإقامة الذهبية والعقارات في اليونان: أسئلة وأجوبة | EuroTurk Capital"],
 "Greek Golden Visa and property: questions and answers":["Yunanistan Golden Visa ve gayrimenkul: sorular ve cevaplar","希腊黄金签证与房产问答","الإقامة الذهبية والعقارات في اليونان: أسئلة وأجوبة"],
 "Answers from EuroTurk Capital on the Greek Golden Visa: minimum investment, family, costs, taxes, documents, timing and buying property in Greece.":["EuroTurk Capital'den Yunanistan Golden Visa hakkında cevaplar: asgari yatırım, aile, masraflar, vergiler, belgeler, süre ve Yunanistan'da gayrimenkul alımı.","EuroTurk Capital 解答希腊黄金签证问题：最低投资额、家庭成员、费用、税务、文件、办理时间及在希腊购房。","إجابات EuroTurk Capital عن الإقامة الذهبية في اليونان: الحد الأدنى للاستثمار والعائلة والتكاليف والضرائب والمستندات والمدة وشراء العقارات في اليونان."],
 "Rules as of December 2026; they may change. This is general information, not legal or tax advice.":["Kurallar Aralık 2026 itibarıyladır ve değişebilir. Bu genel bilgidir, hukuki veya vergi danışmanlığı değildir.","规定截至 2026 年 12 月，可能会有变动。本页为一般信息，不构成法律或税务建议。","القواعد حتى ديسمبر 2026 وقد تتغير. هذه معلومات عامة وليست استشارة قانونية أو ضريبية."]};
/* footer links of all static pages */
const links=(l,up,T)=>`<a href="${up}faq/${l==="fa"?"":l+"/"}">${l==="fa"?"سؤال‌ها و جواب‌ها":T("Questions and answers")}</a>${l==="fa"?` · <a href="${up}knowledge/">مرکز دانش</a> · <a href="${up}about/">دربارهٔ ما</a> · <a href="${up}contact/">تماس</a> · <a href="${up}privacy/">حریم خصوصی</a>`:""}<br>`;

function build({fs,path,vm,site,BASE,w,I,LANGS,P,RG,RO,ORG,T,seg,ql,hl,esc,fa,eur,regOf,imgU,head,top,foot,all,lang}){
vm.runInNewContext(fs.readFileSync(site+"/js/ai-kb.js","utf8"),{window:w});
["tr","zh","ar"].forEach((l,i)=>{w.addDict(l+"-ai");const s={};for(const k in PT)s[k]=PT[k][i];I.add(l,{s})});
const srcList=(a,h)=>a.length?`<h2>${h}</h2><ul class="d">${a.map(x=>`<li><a href="${esc(x[1])}" rel="noopener" target="_blank">${esc(x[0])}</a></li>`).join("")}</ul>`:"";
const FAQ_SRC=[["Ministry of Migration and Asylum: Golden Visa","https://migration.gov.gr/en/gold/"],["Mitos, Greek government services: Golden Visa (change of use)","https://en.mitos.gov.gr/index.php/%CE%94%CE%94:Permanent_golden_visa_(change_of_use)_%E2%80%93_Initial_issuance"],["International Bar Association: current Golden Visa rules","https://www.ibanet.org/the-greek-golden-visa-after-2024-2026-overhaul"],["IMI Daily: Law 5355/2026, 15% transfer tax","https://www.imidaily.com/program-updates/greek-parliament-passes-15-transfer-tax-on-homes-bought-by-non-eu-tax-residents/"]];
/* topics that only explain the site's own buttons and labels are left out */
const QA=w.ETCAI_KB.filter(t=>!["site","gvlabel"].includes(t.id));
/* LG = language being built */
function faqPage(en){const up=en?"../../":"../",url=BASE+"faq/"+seg(lang()),i=en?1:0,X=a=>en?T(a[1]):a[0];
 const title=en?T("Greek Golden Visa and property: questions and answers | EuroTurk Capital"):"سؤال و جواب گلدن ویزا و خرید ملک یونان | EuroTurk Capital";
 const desc=en?T("Answers from EuroTurk Capital on the Greek Golden Visa: minimum investment, family, costs, taxes, documents, timing and buying property in Greece."):"پاسخ‌های EuroTurk Capital (یوروترک کپیتال) دربارهٔ گلدن ویزای یونان: حداقل سرمایه، خانواده، هزینه‌ها، مالیات، مدارک، زمان و خرید ملک در یونان.";
 const ld={"@context":"https://schema.org","@graph":[ORG,{"@type":"FAQPage","@id":url+"#faq","url":url,"name":title,"inLanguage":hl(lang()),"publisher":{"@id":BASE+"#org"},
  "mainEntity":QA.map(t=>({"@type":"Question","name":X(t.t),"acceptedAnswer":{"@type":"Answer","text":[X(t.sum),...t.pts.map(X)].join("\n")}}))}]};
 return head(en,{title,desc,url,root:BASE+"faq/",img:imgU(P[0].img[0]),up,ld})
 +`<body>${top(en,up,en?"../":"")}<main class="w">
<nav class="bc" aria-label="breadcrumb"><a href="${up}${ql()}">EuroTurk Capital</a> › ${en?T("Questions and answers"):"سؤال‌ها و جواب‌ها"}</nav>
<h1>${en?T("Greek Golden Visa and property: questions and answers"):"سؤال و جواب گلدن ویزا و خرید ملک یونان"}</h1><p class="loc">${esc(desc)}</p>
<p class="loc">${en?T("Rules as of December 2026; they may change. This is general information, not legal or tax advice."):"قوانین تا دسامبر ۲۰۲۶ است و ممکن است تغییر کند. این صفحه اطلاعات عمومی است و مشاورهٔ حقوقی یا مالیاتی نیست."}</p>
<div class="d">${QA.map(t=>`<h2 id="${t.id}">${esc(X(t.t))}</h2><p>${esc(X(t.sum))}</p><ul>${t.pts.map(x=>`<li>${esc(X(x))}</li>`).join("")}</ul>`).join("\n")}</div>
${srcList(FAQ_SRC,en?T("Sources"):"منابع")}${foot(en,up)}</main></body></html>`}

function llms(){const k=id=>QA.find(t=>t.id===id),pt=id=>[k(id).sum[1],...k(id).pts.map(x=>x[1])].map(x=>"- "+x).join("\n"),pr=P.map(p=>p.min).filter(Boolean);
 const by=RO.map(r=>[RG[r][1],P.filter(p=>regOf(p)===r).length]).filter(x=>x[1]).map(x=>`${x[0]} (${x[1]})`).join(", ");
 return `# EuroTurk Capital (یوروترک کپیتال)

> ${k("company").sum[1]} The website lists ${P.length} property projects in Athens and the rest of Greece and is available in Persian, English, Turkish, Chinese and Arabic.

- Website: ${BASE}
- WhatsApp: +90 555 525 67 52
- Instagram: https://www.instagram.com/euroturkcapital/
- ${k("fees_us").sum[1]}
- Projects by area: ${by}
- Listed starting prices: from ${eur(Math.min(...pr))} to ${eur(Math.max(...pr))}
- Projects are identified by code (GR-001 and so on). Developer names and exact addresses are given in consultation.
- Prices, availability and delivery dates come from the developers and may change.

## Main pages

- [Home](${BASE}?lang=en): project filter, comparison of up to four projects, cost and return calculators
- [All projects](${BASE}p/en/): every project with price, Golden Visa route and delivery date
- [Questions and answers](${BASE}faq/en/): Golden Visa rules, costs, taxes, documents and the buying process
- [About the company](${BASE}about/) and [contact](${BASE}contact/) (in Persian)
- [Sitemap](${BASE}sitemap.xml)

## Guides in Persian

${ART.filter(a=>!a.kind).map(a=>`- [${a.h1}](${BASE}${a.slug}/): ${a.desc}`).join("\n")}

## Other languages

${LANGS.filter(l=>l!=="en").map(l=>`- ${I.LANGS[l].n}: [home](${BASE}${l==="fa"?"":"?lang="+l}), [projects](${BASE}p/${seg(l)}), [questions and answers](${BASE}faq/${seg(l)})`).join("\n")}

## Greek Golden Visa in brief (rules as of December 2026)

${pt("gv")}

### Minimum investment

${pt("price")}
`}


/* ---------- Persian information pages ---------- */
const CSS=`<style>.a{max-width:800px}.a .lead{font-size:18px;color:var(--txt)}.a li{margin:4px 0}.a main a,.a p a,.a li a{color:var(--lnk)!important}.a table{width:100%;border-collapse:collapse;margin:10px 0 16px;font-size:15px}.a td,.a th{border:1px solid var(--line);padding:8px 10px;text-align:start;vertical-align:top}.a th{background:var(--card)}.tw{overflow-x:auto}</style>`;
const bySlug=Object.fromEntries(ART.map(a=>[a.slug,a]));
const faDate=d=>new Intl.DateTimeFormat("fa-IR-u-ca-gregory",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(d));
const FILL={count:()=>fa(P.length),regions:()=>"| منطقه | تعداد پروژه | ارزان‌ترین شروع قیمت | میانهٔ شروع قیمت\n"+RO.map(r=>{const l=P.filter(p=>regOf(p)===r),m=l.map(p=>p.min).filter(Boolean).sort((a,b)=>a-b);
  const e=n=>fa(Math.round(n).toLocaleString("en-US")).replace(/,/g,"٬")+" یورو",mid=m.length%2?m[m.length>>1]:(m[m.length/2-1]+m[m.length/2])/2;return m.length?`| ${RG[r][0]} | ${fa(l.length)} | ${e(m[0])} | ${e(mid)}`:""}).filter(Boolean).join("\n")};
const fill=s=>s.replace(/\{\{(\w+)\}\}/g,(x,k)=>FILL[k]());
/* {{text}}: Latin text that must read left to right inside a Persian line */
const inl=(s,up)=>esc(s).replace(/\{\{(.+?)\}\}/g,'<span dir="ltr">$1</span>').replace(/\[([^\]]+)\]\(([^)]+)\)/g,(x,t,u)=>{if(!u.startsWith("/"))return `<a href="${u}" target="_blank" rel="noopener"><span dir="ltr">${t}</span></a>`;
  const s=u.slice(1).replace(/#.*/,"").replace(/\/$/,"");if(s&&s!=="p"&&s!=="faq"&&s!=="knowledge"&&!bySlug[s])throw Error("unknown link "+u);return `<a href="${up+u.slice(1)}">${t}</a>`});
/* lines -> paragraphs, lists and tables */
function text(s,up){const out=[];let kind="",buf=[];const flush=()=>{if(!buf.length)return;
  if(kind==="li")out.push(`<ul>${buf.map(x=>`<li>${inl(x,up)}</li>`).join("")}</ul>`);
  else if(kind==="tr"){const r=buf.map(x=>x.split(" | "));out.push(`<div class="tw"><table><thead><tr>${r[0].map(c=>`<th>${inl(c,up)}</th>`).join("")}</tr></thead><tbody>${r.slice(1).map(q=>`<tr>${q.map(c=>`<td>${inl(c,up)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`)}
  else out.push(...buf.map(x=>`<p>${inl(x,up)}</p>`));buf=[]};
 for(const l of fill(s).split("\n")){const k=l.startsWith("- ")?"li":l.startsWith("| ")?"tr":"p";if(k!==kind){flush();kind=k}buf.push(k==="p"?l:l.slice(2))}flush();return out.join("\n")}
const wa=a=>`<div class="cta"><a class="btn" href="https://wa.me/905555256752?text=${encodeURIComponent("سلام، دربارهٔ «"+a+"» سؤال دارم.")}" target="_blank" rel="noopener">پرسیدن از مشاور در واتساپ</a></div>`;
const relList=(l,up)=>`<h2>مطالب مرتبط</h2><ul>${l.map(s=>`<li><a href="${up}${s}/">${esc(bySlug[s].h1)}</a></li>`).join("")}</ul>`;
function shell(a,url,up,crumbs,inner,extraLd){
 const ld={"@context":"https://schema.org","@graph":[ORG,{"@type":"BreadcrumbList","itemListElement":[["EuroTurk Capital",BASE],...crumbs.map(c=>[c[0],BASE+c[1]])].map((c,i)=>({"@type":"ListItem","position":i+1,"name":c[0],"item":c[1]}))},extraLd]};
 return head(false,{title:a.title+" | EuroTurk Capital",desc:a.desc,url,root:url,img:imgU(P[0].img[0]),up,ld,langs:["fa"],extra:CSS})
 +`<body>${top(false,up,"",[])}<main class="w a"><nav class="bc" aria-label="breadcrumb"><a href="${up}">EuroTurk Capital</a>${crumbs.slice(0,-1).map(c=>` › <a href="${up+c[1]}">${esc(c[0])}</a>`).join("")} › ${esc(a.h1)}</nav>
<h1>${esc(a.h1)}</h1><p class="lead">${esc(a.lead)}</p>
${inner}
${foot(false,up)}</main></body></html>`}
function article(a){const url=BASE+a.slug+"/",up="../".repeat(a.slug.split("/").length),info=!a.kind;
 const crumbs=[...(info?[["مرکز دانش","knowledge/"]]:[]),[a.h1,a.slug+"/"]];
 const main=info?{"@type":"Article","@id":url+"#article","headline":a.h1,"description":a.desc,"inLanguage":"fa","mainEntityOfPage":url,"image":imgU(P[0].img[0]),"datePublished":a.published||a.checked,"dateModified":a.checked,"author":{"@id":BASE+"#org"},"publisher":{"@id":BASE+"#org"},"citation":a.src.map(x=>x[1])}
  :{"@type":a.kind,"@id":url+"#page","url":url,"name":a.h1,"description":a.desc,"inLanguage":"fa","mainEntity":{"@id":BASE+"#org"}};
 return shell(a,url,up,crumbs,`${info?`<p class="loc">آخرین بررسی منابع: ${faDate(a.checked)}</p>`:""}
${a.body.map(b=>`<section${b[2]==="en"?' lang="en" dir="ltr"':""}><h2>${esc(b[0])}</h2>${text(b[1],up)}</section>`).join("\n")}
${wa(a.h1)}${srcList(a.src,"منابع")}${info?'<p class="loc">این مطلب اطلاعات عمومی است و جای مشاورهٔ حقوقی یا مالیاتی را نمی‌گیرد.</p>':""}
${relList(a.rel,up)}`,main)}
function index(){const l=ART.filter(a=>!a.kind),a={h1:"مرکز دانش ملک و اقامت یونان",title:"مرکز دانش خرید ملک و گلدن ویزای یونان",desc:"راهنماهای فارسی خرید ملک در یونان، گلدن ویزا، هزینه‌ها، مالیات و بررسی حقوقی، همراه با منبع و تاریخ بررسی.",
  lead:"راهنماهای کوتاه و منبع‌دار برای کسانی که از ایران دربارهٔ ملک و اقامت یونان تحقیق می‌کنند."};
 return shell(a,BASE+"knowledge/","../",[[a.h1,"knowledge/"]],`<h2>راهنماها</h2><ul class="d">${l.map(x=>`<li><h3><a href="../${x.slug}/">${esc(x.h1)}</a></h3><p>${esc(x.desc)}</p></li>`).join("")}</ul>
<h2>سؤال‌های کوتاه</h2><ul>${QA.slice(0,12).map(t=>`<li><a href="../faq/#${t.id}">${esc(t.t[0])}</a></li>`).join("")}<li><a href="../faq/">همهٔ سؤال‌ها و جواب‌ها</a></li></ul>
<h2>این مطالب چطور نوشته می‌شوند</h2><ul><li>عددهای حقوقی و مالیاتی از منبعی که پایین هر صفحه آمده گرفته می‌شود و تاریخ بررسی آن نوشته می‌شود.</li><li>اگر قانونی تغییر کند، مطلب و تاریخ بررسی آن اصلاح می‌شود.</li><li>محدودیت‌ها و ریسک‌ها هم نوشته می‌شود و هیچ اقامت یا سودی تضمین نمی‌شود.</li><li>ما مشاور خرید ملک هستیم، نه مرجع دولتی؛ پیش از تصمیم با وکیل مستقل هم مشورت کنید.</li></ul>`,
 {"@type":"CollectionPage","@id":BASE+"knowledge/#page","url":BASE+"knowledge/","name":a.h1,"inLanguage":"fa","hasPart":l.map(x=>({"@id":BASE+x.slug+"/#article"}))})}

all(path.join(site,"faq"),faqPage);
const put=(s,html)=>{const d=path.join(site,s);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,"index.html"),html)};
for(const a of ART){for(const r of a.rel)if(!bySlug[r])throw Error("unknown related page "+r);put(a.slug,article(a));
 if(a.checked&&Date.now()-new Date(a.checked)>CHECK_DAYS*864e5)console.log("sources to check again:",a.slug,a.checked)}
put("knowledge",index());
fs.writeFileSync(path.join(site,"llms.txt"),llms());
/* the two counters of the home page, so readers without JavaScript don't see old numbers */
{const f=path.join(site,"index.html"),t=fs.readFileSync(f,"utf8"),n=(id,v)=>x=>x.replace(new RegExp(`(<b id="${id}">)[^<]*`),"$1"+fa(v.toLocaleString("en-US")).replace(/,/g,"٬"));
 const t2=n("stTr",P.reduce((s,p)=>s+(p.u||[]).filter(u=>u[4]==="av").length,0))(n("stGr",P.length)(t));if(t2!==t)fs.writeFileSync(f,t2)}
return [...LANGS.map(l=>"faq/"+seg(l)),"knowledge/",...ART.map(a=>a.slug+"/")]}
module.exports={names,links,build};
