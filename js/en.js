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
"گلدن ویزا ۸۰۰ هزار (واحدهای منتخب)":"Golden Visa €800k (selected units)",
"پروژه برای مسیر استاندارد گلدن ویزای یونان معرفی شده است؛ حداقل سرمایه‌گذاری ۸۰۰ هزار یورو. از واحدهای فهرست، DE9 و DE4 به این حد می‌رسند.":"Offered for the standard Greek Golden Visa route, with a minimum investment of €800,000. Units DE9 and DE4 on the list reach this threshold.",
"در مسیر ۸۰۰ هزار یورویی، متراژ ملک باید حداقل ۱۲۰ مترمربع باشد. شرایط هر واحد در مشاوره بررسی می‌شود.":"On the €800k route the property must be at least 120 m². Each unit is checked during consultation.",
"گلدن ویزا ۲۵۰ هزار (طبق اعلام سازنده)":"Golden Visa €250k (per developer)",
"این پروژه از سوی سازنده برای گلدن ویزا از مسیر تبدیل کاربری با حداقل ۲۵۰ هزار یورو معرفی شده است.":"The developer offers this project for the Golden Visa through the change-of-use route, from €250,000.",
"در این مسیر، تبدیل کاربری باید پیش از ثبت درخواست اقامت کامل شده باشد و ملک گلدن ویزا اجازهٔ اجارهٔ کوتاه‌مدت (Airbnb) ندارد. شرایط هر واحد در مشاوره بررسی می‌شود.":"On this route the change of use must be completed before the residence application, and a Golden Visa property cannot be rented short-term (Airbnb). Each unit is checked during consultation.",
"طبق بروشور، پروژه در مسیر تغییر کاربری با حداقل سرمایه‌گذاری ۲۵۰ هزار یورو معرفی شده است.":"According to the brochure, the project is offered on the change-of-use route with a minimum investment of €250,000.",
"گلدن ویزا: در حال بررسی":"Golden Visa: under review",
"شرایط گلدن ویزای این پروژه در حال بررسی با سازنده است و پس از تأیید اعلام می‌شود.":"Golden Visa eligibility for this project is being reviewed with the developer and will be announced once confirmed.",
"برای اطلاع از آخرین وضعیت، با مشاور تماس بگیرید.":"Contact an advisor for the latest status.",
"در بروشور این پروژه شرایط گلدن ویزا ذکر نشده و در حال بررسی با سازنده است.":"The brochure does not mention Golden Visa eligibility; it is being reviewed with the developer.",
"گلدن ویزا ۲۵۰ هزار (تبدیل کاربری)":"Golden Visa €250k (change of use)",
"این ساختمان تجاری به مسکونی تبدیل شده و پروژه از سوی سازنده برای گلدن ویزا از مسیر تبدیل کاربری با حداقل ۲۵۰ هزار یورو معرفی شده است.":"This commercial building has been converted to residential, and the developer offers it for the Golden Visa through the change-of-use route, from €250,000.",
"این ملک از سوی سازنده/فروشنده برای گلدن ویزا معرفی شده است. مسیر ۲۵۰ هزار یورویی مخصوص ساختمان‌هایی است که از کاربری تجاری به مسکونی تبدیل شده‌اند یا بنای مرمتی هستند.":"The developer/seller offers this property for the Golden Visa. The €250k route applies only to buildings converted from commercial to residential use or to restored listed buildings.",
"در این مسیر ملک اجازهٔ اجارهٔ کوتاه‌مدت (Airbnb) ندارد و مدارک هر واحد پیش از خرید بررسی می‌شود.":"On this route the property cannot be rented short-term (Airbnb), and each unit's documents are checked before purchase.",
"واحدهای زیر ۲۵۰ هزار یورو به‌تنهایی شرایط گلدن ویزا را ندارند. در این مسیر ملک اجازهٔ اجارهٔ کوتاه‌مدت (Airbnb) ندارد و مدارک هر واحد پیش از خرید بررسی می‌شود.":"Units under €250,000 do not qualify for the Golden Visa on their own. On this route the property cannot be rented short-term (Airbnb), and each unit's documents are checked before purchase.",
"شرایط گلدن ویزای این ملک در حال بررسی با فروشنده است و پس از تأیید اعلام می‌شود.":"Golden Visa eligibility for this property is being reviewed with the seller and will be announced once confirmed.",
"گلدن ویزا ۸۰۰ هزار (طبق اعلام سازنده)":"Golden Visa €800k (per developer)",
"این پروژه از سوی سازنده برای مسیر استاندارد گلدن ویزا معرفی شده است؛ حداقل سرمایه‌گذاری ۸۰۰ هزار یورو و متراژ حداقل ۱۲۰ مترمربع در آتیکا.":"The developer offers this project for the standard Golden Visa route: minimum investment €800,000 and at least 120 m² in Attica.",
"مدارک و واجد شرایط بودن هر واحد پیش از خرید بررسی می‌شود.":"Each unit's documents and eligibility are checked before purchase.",
"گلدن ویزا (طبق اعلام سازنده)":"Golden Visa (per developer)",
"این پروژه از سوی سازنده برای گلدن ویزا معرفی شده است. مسیر قانونی و حداقل سرمایه‌گذاری مناسب هر واحد در مشاوره مشخص می‌شود.":"The developer offers this project for the Golden Visa. The legal route and minimum investment for each unit are confirmed during consultation.",
"مناسب سرمایه‌گذاری (غیر گلدن ویزا)":"Investment (not Golden Visa)",
"طبق بروشور، این پروژه برای گلدن ویزا عرضه نشده و صرفاً برای سکونت، تعطیلات یا سرمایه‌گذاری و اجاره معرفی شده است.":"According to the brochure, this project is not offered for the Golden Visa; it is marketed for living, holidays or rental investment only.",
"برای گزینه‌های دارای گلدن ویزا با مشاور تماس بگیرید.":"Contact an advisor for Golden Visa options.",
"مسیر ۸۰۰ هزار: قابل بررسی":"€800k route: possible",
"قیمت و متراژ این ملک در محدودهٔ مسیر استاندارد گلدن ویزا (حداقل ۸۰۰ هزار یورو و ۱۲۰ مترمربع در آتیکا) است؛ مدارک ملک پیش از خرید بررسی می‌شود.":"This property's price and size fall within the standard Golden Visa route (at least €800,000 and 120 m² in Attica); its documents are checked before purchase.",
"شرایط نهایی برای هر خریدار در مشاوره بررسی می‌شود.":"Final eligibility for each buyer is checked during consultation.",
"قیمت و متراژ واحدهای بالای ۸۰۰ هزار یوروی این پروژه در محدودهٔ مسیر استاندارد گلدن ویزا (حداقل ۸۰۰ هزار یورو و ۱۲۰ مترمربع در آتیکا) است؛ مدارک ملک پیش از خرید بررسی می‌شود.":"Units in this project priced above €800,000 fall within the standard Golden Visa route (at least €800,000 and 120 m² in Attica); documents are checked before purchase."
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
