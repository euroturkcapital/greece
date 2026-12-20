/* Reads the unit table and delivery date out of a developer brochure (PDF text),
   and compares it with the units the site already has. Used by the admin panel's
   «گرفتن آپدیت پروژه‌ها از Drive» button. Plain text in, plain data out (no DOM). */
(function(root){
const FA=n=>String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
const ORD={"1st":1,first:1,"2nd":2,second:2,"3rd":3,third:3,"4th":4,fourth:4};
const QFA=["","اول","دوم","سوم","چهارم"];
const MON=["january","february","march","april","may","june","july","august","september","october","november","december"];
const MFA=["ژانویه","فوریه","مارس","آوریل","مه","ژوئن","ژوئیه","اوت","سپتامبر","اکتبر","نوامبر","دسامبر"];

function norm(t){return String(t||"")
 .replace(/\\\+/g,"+").replace(/[\u00a0\u2009\u202f]/g," ")
 .replace(/m²/gi,"m2").replace(/(\d),(\d)/g,"$1.$2")
 .replace(/(\d)\s*(m2|sqm)\b/gi,"$1 $2")
 .replace(/\s+/g," ")}

/* a unit id: GF1, GF.2, M3, 1.1, 5.12 (not a size, distance, price or plan label) */
const UID=/(?<![\w.=+\-])(GF\.?\d{1,2}|M\.?\d{1,2}|\d{1,2}\.\d{1,2})(?![\w.+=\-–]|\s*(?:m2|sqm|km|m\b|%|cm\b))/g;
const TYPE=/\b(Apartments?|Maisonettes?|Mezzanine|Studio|Penthouse|Loft|Villa|Duplex|House)\b/i;

function floorFa(lv,mezz){if(lv==null)return "";const p=String(lv).split("+").map(Number);
 if(p.length>1)return mezz?`${FA(p[0])} + نیم‌طبقه (${FA(p[1])})`:`${FA(p[0])} و ${FA(p[1])}`;
 return p[0]===0?"همکف":FA(p[0])}

function parseUnits(text){const s=norm(text),ids=[];let m;UID.lastIndex=0;
 while((m=UID.exec(s)))ids.push({id:m[1].replace(".","").replace(/^(\d)(\d)/,"$1.$2"),raw:m[1],at:m.index,end:m.index+m[0].length});
 const out=[],seen=new Set();
 ids.forEach((x,i)=>{const rec=s.slice(x.end,i+1<ids.length?ids[i+1].at:x.end+400);
  const m2=[...rec.matchAll(/(\d+(?:\.\d+)?)\s(?:m2|sqm)\b/gi)];if(!m2.length)return;
  const vals=m2.map(a=>parseFloat(a[1])),tot=Math.max(...vals);if(!(tot>=12&&tot<=2000))return;
  const tail=rec.slice(m2[m2.length-1].index+m2[m2.length-1][0].length);
  const sold=/\bSOLD\b/i.test(tail),res=/\b(RESERVED|RESERVATION|ON HOLD|UNDER OFFER)\b/i.test(tail);
  const pm=/(?:^|\s)(\d{1,3}(?:[.,]\d{3})+|\d{5,7})(?=\s|$)/.exec(tail);let price=pm?Number(pm[1].replace(/[.,]/g,"")):null;if(price!=null&&price<20000)price=null;
  if(price==null&&!sold&&!res)return;
  const head=rec.slice(0,m2[0].index),tm=TYPE.exec(head);
  if(!tm&&!/^\s*(?:[A-Z ]{0,25}\s)?\d{1,2}(?:\+\d{1,2})?\s/.test(head))return;
  const lm=/(?:^|\s)(\d{1,2}(?:\+\d{1,2})?)\s+(?:\d{1,2}\+)?(?:Apartments?|Maisonettes?|Mezzanine|Studio|Penthouse|Loft|Villa|Duplex|House)/i.exec(head)||/^\s*(?:[A-Z][A-Z ]{0,24}\s)?(\d{1,2}(?:\+\d{1,2})?)\s/.exec(head);
  let lv=lm?lm[1]:null;if(lv==null){lv=/^GF/i.test(x.id)?"0":/^\d/.test(x.id)?x.id.split(".")[0]:null}
  const mezz=/Mezzanine|Maisonette/i.test(head)||/^M/i.test(x.id);
  const bm=/^\s*(STUDIO|\d)\b/i.exec(tail);let beds=bm?(/STUDIO/i.test(bm[1])?0:Number(bm[1])):null;
  const ty=mezz?"مزونت":/Penthouse/i.test(head)?"پنت‌هاوس":/Villa/i.test(head)?"ویلا":/Loft/i.test(head)?"لافت":/Duplex/i.test(head)?"دوبلکس":beds===0||/Studio/i.test(head)?"استودیو":"آپارتمان";
  if(seen.has(x.id))return;seen.add(x.id);
  out.push({id:x.id,type:ty,beds,m2:Math.round(tot*10)/10,price,st:res?"rs":sold?"sold":"av",fl:floorFa(lv,mezz)})});
 return out}

function parseDelivery(text){const s=norm(text);let fa="",en="",m;
 const g=/\+\s*(\d{1,2})\s*months?\s*(?:of\s*)?grace/i.exec(s),gr=g?Number(g[1]):0;
 if((m=/\b(1st|2nd|3rd|4th|first|second|third|fourth)\s+quarter\s+(?:of\s+)?(20\d\d)/i.exec(s))){const q=ORD[m[1].toLowerCase()];fa=`سه‌ماههٔ ${QFA[q]} ${FA(m[2])}`;en=`Q${q} ${m[2]}`}
 else if((m=/\bQ([1-4])\s*[\/-]?\s*(20\d\d)/i.exec(s))){fa=`سه‌ماههٔ ${QFA[+m[1]]} ${FA(m[2])}`;en=`Q${m[1]} ${m[2]}`}
 else if((m=new RegExp(`Delivery\\s*:?\\s*(${MON.join("|")})\\s+(20\\d\\d)`,"i").exec(s))){const i=MON.indexOf(m[1].toLowerCase());fa=`${MFA[i]} ${FA(m[2])}`;en=`${m[1][0].toUpperCase()+m[1].slice(1).toLowerCase()} ${m[2]}`}
 if(!fa)return null;if(gr){fa+=` (+${FA(gr)} ماه)`;en+=` (+${gr} months)`}return {fa,en}}

/* match new units to the site's units (same floor, size within 0.6 m², same type first).
   Units the site has keep their place; sold/reserved units the site never listed are not added;
   units missing from the file are left as they are and only reported. */
function compare(oldU,newU){const left=(oldU||[]).map((u,i)=>({u,i})),rows=[];
 newU.forEach(n=>{let best=null,bd=9;left.forEach(o=>{if(o.n)return;const d=Math.abs((o.u[2]||0)-n.m2)+(o.u[5]===n.fl?0:5)+(o.u[0]===n.type?0:.3)+(o.u[3]&&n.price&&o.u[3]!==n.price?.2:0);if(d<bd){bd=d;best=o}});
  if(best&&bd<1)best.n=n;else rows.push(n)});
 const ch=[],P=x=>"€"+Number(x).toLocaleString("en"),lab=n=>`واحد ${n.id} (طبقه ${n.fl||"—"}، ${FA(n.m2)} متر)`;let skip=0;
 const row=(n,o)=>[n.type,n.beds!=null?n.beds:(o?o[1]:null),n.m2,n.price||(o&&o[3])||null,n.st==="av"?"av":"rs",n.fl||(o?o[5]:"")];
 const u=left.map(({u:o,n})=>{if(!n){ch.push({k:"gone",t:`واحد طبقه ${o[5]||"—"}، ${FA(o[2])} متر در فایل نبود (دست نخورد)`});return o}
  if((o[4]==="av")!==(n.st==="av"))ch.push({k:"st",t:`${lab(n)}: ${o[4]==="av"?"موجود":"رزرو/فروخته"} ← ${n.st==="av"?"موجود":n.st==="sold"?"فروخته شد":"رزرو شد"}`});
  if(n.price&&o[3]&&n.price!==o[3])ch.push({k:"pr",t:`${lab(n)}: قیمت ${P(o[3])} ← ${P(n.price)}`});
  return row(n,o)});
 rows.forEach(n=>{if(n.st!=="av"){skip++;return}ch.push({k:"new",t:`جدید: ${lab(n)}: موجود${n.price?" · "+P(n.price):""}`});u.push(row(n,null))});
 const matched=left.filter(x=>x.n).length;
 return {u,ch,matched,skip,found:newU.length,ok:!oldU||!oldU.length||matched>=Math.ceil(oldU.length/2)}}

const api={norm,parseUnits,parseDelivery,compare,floorFa};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.ETC_PDFU=api;
})(typeof window!=="undefined"?window:globalThis);
