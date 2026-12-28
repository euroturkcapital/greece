/* English for Persian-only project data (facts, unit types, floors, Golden Visa notes, delivery).
   ETC_EN(s) returns English, or "" when it cannot translate fully (callers then show a neutral fallback). */
(function(){
const D=s=>String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g,".").replace(/،/g,",");
const EX={
"تعداد واحد":"Units","تیپ":"Types","متراژ":"Size","متراژ مفید":"Net size","وضعیت":"Status","تحویل":"Handover","رده انرژی":"Energy class","ترکیب":"Mix","بازده اجاره":"Rental yield","پیش‌پرداخت":"Down payment",
"کاملاً مبله و مجهز":"Fully furnished & equipped","مبله":"Furnished","مبله با لوازم برقی":"Furnished with appliances",
"در حال ساخت":"Under construction","ساخته‌شده / آماده":"Completed / ready","بازسازی‌شده":"Renovated","در حال بازسازی":"Under renovation","نوساز":"Newly built",
"۴٪ ناخالص سالانه · ۳ سال (طبق قرارداد)":"4% gross per year · 3 years (per contract)",
"پیش‌پرداخت ۱۰٪ طبق لیست قیمت سازنده.":"10% down payment per the developer's price list.",
"حدود ۳۶ تا ۷۳ مترمربع":"Approx. 36–73 m²","۲۳ آپارتمان بوتیک":"23 boutique apartments","۱۰٪":"10%","حدود ۴۸٫۵ و ۵۶٫۵ مترمربع":"Approx. 48.5 and 56.5 m²","Lهمکف-همکف":"Lower ground-ground floor",
"—":"—",
/* Golden Visa */
"گلدن ویزا ۲۵۰ هزار":"Golden Visa €250k",
"گلدن ویزا ۸۰۰ هزار":"Golden Visa €800k",
"مناسب گلدن ویزا":"Suitable for the Golden Visa",
"گلدن ویزا ۲۵۰ هزار (تبدیل کاربری)":"Golden Visa €250k (change of use)",
"این پروژه مناسب گلدن ویزای یونان است؛ با حداقل سرمایه‌گذاری ۲۵۰ هزار یورو.":"This project is suitable for the Greek Golden Visa, with a minimum investment of €250,000.",
"این پروژه مناسب گلدن ویزای یونان است؛ با حداقل سرمایه‌گذاری ۸۰۰ هزار یورو و متراژ حداقل ۱۲۰ مترمربع.":"This project is suitable for the Greek Golden Visa, with a minimum investment of €800,000 and at least 120 m².",
"این پروژه مناسب گلدن ویزای یونان است.":"This project is suitable for the Greek Golden Visa.",
"این ساختمان از تجاری به مسکونی تبدیل شده و مناسب گلدن ویزای یونان است؛ با حداقل سرمایه‌گذاری ۲۵۰ هزار یورو.":"This building has been converted from commercial to residential use and is suitable for the Greek Golden Visa, with a minimum investment of €250,000.",
"این پروژه مناسب گلدن ویزای یونان است؛ با حداقل سرمایه‌گذاری ۸۰۰ هزار یورو و متراژ حداقل ۱۲۰ مترمربع. از واحدهای فهرست، قیمت DE9 و DE4 به این حد می‌رسد.":"This project is suitable for the Greek Golden Visa, with a minimum investment of €800,000 and at least 120 m². On the list, the prices of units DE9 and DE4 reach this amount.",
"این پروژه مناسب گلدن ویزای یونان است؛ با خرید واحدهای بالای ۸۰۰ هزار یورو و متراژ حداقل ۱۲۰ مترمربع.":"This project is suitable for the Greek Golden Visa with units priced above €800,000 and at least 120 m².",
"ملک گلدن ویزا اجازهٔ اجارهٔ کوتاه‌مدت (Airbnb) ندارد.":"A Golden Visa property cannot be rented short-term (Airbnb).",
"در این مسیر، تبدیل کاربری باید پیش از ثبت درخواست اقامت کامل شده باشد و ملک گلدن ویزا اجازهٔ اجارهٔ کوتاه‌مدت (Airbnb) ندارد.":"On this route the change of use must be completed before the residence application, and a Golden Visa property cannot be rented short-term (Airbnb).",
"حداقل خرید برای گلدن ویزا ۲۵۰ هزار یورو است. ملک گلدن ویزا اجازهٔ اجارهٔ کوتاه‌مدت (Airbnb) ندارد.":"The minimum purchase for the Golden Visa is €250,000. A Golden Visa property cannot be rented short-term (Airbnb).",
"مناسب سرمایه‌گذاری (غیر گلدن ویزا)":"Investment (not Golden Visa)",
"طبق بروشور، این پروژه برای گلدن ویزا عرضه نشده و صرفاً برای سکونت، تعطیلات یا سرمایه‌گذاری و اجاره معرفی شده است.":"According to the brochure, this project is not offered for the Golden Visa; it is marketed for living, holidays or rental investment only.",
"برای گزینه‌های دارای گلدن ویزا با مشاور تماس بگیرید.":"Contact an advisor for Golden Visa options."
};
/* words, longest first */
const W=[["پنت‌هاوس دوبلکس","duplex penthouse"],["آپارتمان تمام‌طبقه","full-floor apartment"],["مزونت باغ‌دار","garden maisonette"],["دوبلکس باغ‌دار","garden duplex"],["خانهٔ ویلایی","detached house"],["دو استودیو","two studios"],["ویلا/لافت","villa/loft"],
["همکف مرتفع","raised ground floor"],["نیم‌طبقه","mezzanine"],["زیرشیروانی","attic"],["پشت‌بام","roof"],["زیرزمین","basement"],["همکف","ground floor"],["پنت‌هاوس","penthouse"],
["چهارخوابه","4-bed"],["سه‌خوابه","3-bed"],["سه‌خواب","3-bed"],["دوخوابه","2-bed"],["یک‌خوابه","1-bed"],["یک‌خوا","1-bed"],["آپارتمان","apartment"],["استودیو","studio"],["دوبلکس","duplex"],["مزونت","maisonette"],["لافت","loft"],["ویلا","villa"],["تجاری","commercial"],
["واحد در فهرست","units listed"],["واحد موجود","available units"],["آپارتمان بوتیک","boutique apartments"],["واحد بوتیک","boutique units"],["واحد در","units in"],["واحد","units"],["طبقه","floors"],["ساختمان","buildings"],["دو","two"],["سطح","levels"],
["مترمربع","m²"],["م²","m²"],["حدود","approx."],[" تا ","–"],[" و ",", "]];
const cap=s=>s.replace(/(^|[·(]\s*)([a-z])/g,(m,a,b)=>a+b.toUpperCase());
function ETC_EN(s){if(s==null)return "";s=String(s);if(!/[؀-ۿ]/.test(s))return D(s);if(EX[s]!=null)return EX[s];
 let t=" "+s.replace(/([۰-۹])و([۰-۹])/g,"$1 و $2")+" ";for(const [a,b] of W)t=t.split(a).join(b);t=D(t).replace(/\s+/g," ").replace(/\s*,\s*/g,", ").trim();
 t=t.replace(/^1 units\b/,"1 unit").replace(/\bunits in (\d+) floors\b/,"units on $1 floors").replace(/\(\s*(\d+)\s*apartment \+ (\d+) maisonette\s*\)/,"($1 apartments + $2 maisonettes)").replace(/\+ mezzanine \((\d+)\)/,"+ mezzanine ($1)");
 if(/[؀-ۿ]/.test(t))return "";return cap(t)}
window.ETC_EN=ETC_EN;
})();
