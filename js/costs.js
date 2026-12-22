/* Buying costs in Greece: the one place for every rate and fee. Used by the calculator and the comparison
   (main.js) and by the assistant (ai.js, ai-fa.js). Amounts are estimates from the company's own cost sheet,
   22 Dec 2026, which is made for a main applicant and spouse. Each row: g = group (buy / gv), v = euros. */
(function(){
const VAT=1.24,OLD=.0309,NEW=.1545;           // transfer tax with the 3% municipal surcharge; NEW from 1 July 2027
const C={
 GVMIN:250000,
 rows(price,people,after){
  const n=Math.max(1,Math.round(people)||1),m=n-1,p=Math.max(0,+price||0),r=[
   {g:"buy",fa:"کد مالیاتی یونان (AFM)",en:"Greek tax number (AFM)",v:200},
   {g:"buy",fa:"حق‌الوکالهٔ خرید (۱٪ + مالیات ۲۴٪)",en:"Purchase lawyer (1% + 24% VAT)",v:p*.01*VAT},
   {g:"buy",fa:"کمیسیون مشاور املاک (۲٪ + مالیات ۲۴٪)",en:"Estate agent (2% + 24% VAT)",v:p*.02*VAT},
   {g:"buy",fa:"دفترخانه (حدود ۱٫۵٪)",en:"Notary (about 1.5%)",v:p*.015},
   {g:"buy",fa:"ثبت در کاداستر (حدود ۰٫۷٪)",en:"Cadastre registration (about 0.7%)",v:p*.007},
   after?{g:"buy",fa:"مالیات انتقال (۱۵٫۴۵٪، از جولای ۲۰۲۷)",en:"Transfer tax (15.45%, from July 2027)",v:p*NEW}
        :{g:"buy",fa:"مالیات انتقال (۳٫۰۹٪ ارزش مالیاتی)",en:"Transfer tax (3.09% of the taxable value)",v:p*OLD}];
  if(p>=C.GVMIN)r.push(
   {g:"gv",fa:"هزینهٔ دولتی گلدن ویزا",en:"Golden Visa state fees",v:2000+150*m,nfa:"۲٬۰۰۰ یورو متقاضی اصلی + ۱۵۰ یورو هر عضو بزرگسال",nen:"€2,000 main applicant + €150 per adult family member"},
   {g:"gv",fa:"صدور کارت اقامت",en:"Residence card printing",v:16*n,nfa:"۱۶ یورو برای هر نفر",nen:"€16 per person"},
   {g:"gv",fa:"بیمهٔ درمانی",en:"Health insurance",v:120*n,nfa:"حدود ۱۲۰ یورو برای هر نفر",nen:"about €120 per person"},
   {g:"gv",fa:"حق‌الوکالهٔ پروندهٔ گلدن ویزا",en:"Golden Visa lawyer",v:(1500+500*m)*VAT,nfa:"۱٬۵۰۰ یورو متقاضی اصلی + ۵۰۰ یورو هر عضو، به‌علاوهٔ مالیات ۲۴٪",nen:"€1,500 main applicant + €500 per member, plus 24% VAT"},
   {g:"gv",fa:"تأیید اسناد در دفترخانه",en:"Document certification",v:150},
   {g:"gv",fa:"وکالت‌نامه برای وکیل",en:"Power of attorney",v:150},
   {g:"gv",fa:"افتتاح حساب بانکی",en:"Opening a bank account",v:400});
  return r},
 sum:(rows,g)=>rows.reduce((a,r)=>a+(!g||r.g===g?r.v:0),0),
 /* purchase costs only, today's tax */
 buy:p=>C.sum(C.rows(p,1,false),"buy")};
window.ETCCOST=C;
})();
