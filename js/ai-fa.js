/* EuroTurk Capital assistant, Persian engine (runs in the browser, no outside AI service).
   Knowledge: js/ai-fa-data.js, built from tools/ai/*.txt by tools/build-ai.js. Projects and prices: the site's own live list.
   Loaded by main.js the first time the panel is opened. The other languages use js/ai.js. */
window.ETCFA_MAKE=C=>{"use strict";
const A=window.ETCFA_DATA,{esc,P,R}=C;
/* a support message carries what the visitor typed, not our corrected copy */
let WAQ=["",""];const wa=s=>C.wa(s&&s===WAQ[0]?WAQ[1]:s);

/* ---------- text ---------- */
const dig=s=>String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
const norm=s=>dig(s).toLowerCase().replace(/<[^>]*>/g," ").replace(/[يىئ]/g,"ی").replace(/ك/g,"ک").replace(/[ۀة]/g,"ه").replace(/[أإآ]/g,"ا").replace(/ؤ/g,"و").replace(/ء/g,"").replace(/[\u064B-\u065F\u0670\u0640]/g,"")
 .replace(/(\d)[,٬](?=\d{3})/g,"$1").replace(/٫/g,".").replace(/[\u200c\u200f\u200e\u00a0]/g," ").replace(/[؟?!،؛;:«»"“”'’()\[\]…\/\\|*_,-]/g," ").replace(/\.(?!\d)/g," ")
 .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu," ").replace(/\s+/g," ").trim().replace(/(چه|چی) ?کار(?= |$)/g,"چیکار")
 .replace(/(^| )(ن?می) (?=\S)/g,"$1$2").replace(/ (ها|های|هام|هاش|هاشون|هایم|هایش|ام|ات|اش|مون|تون|شون)(?= |$)/g,"$1");
/* words that mean the same thing get one form, in the knowledge and in the question */
const SYNL={"پاسپورت":"گذرنامه پاس پاسپورتم passport","شهروندی":"تابعیت سیتیزن citizenship","اقامت":"اقامتم residence residency رزیدنسی","گلدن":"طلایی golden gv","ویزا":"visa ویزام ویزای","سند":"سندم قباله","رد":"ریجکت ریجکتی ریجکتم مردود رفیوز","اخراج":"دیپورت دیپورتم deport","خانه":"خونه خونم خونمو خونمون منزل home house خونمه خونش","آپارتمان":"اپارتمان اپارتمانم","فرزند":"بچه کودک پسر دختر پسرم دخترم بچم بچمو بچهام بچهها بچهمون فرزندم فرزندان","همسر":"زن زنم شوهر شوهرم خانمم زوجین همسرم زنمو",
"فروش":"بفروشم بفروشیم فروختن فروختم میفروشم بفروشه بفروشمش بفروشی","خرید":"بخرم بخریم خریدن خریدم میخرم بخره خریدیم خریده بخری","اجاره":"کرایه rent","مستاجر":"مستاجرم","گم":"گمشده مفقود مفقودی گمشدن گمش","پایان":"تموم تمام انقضا انقضای منقضی اتمام","خودرو":"ماشین ماشینم اتومبیل","دانشگاه":"یونیورسیتی","هزینه":"هزینهها مخارج خرج خرجش هزینهش هزینش","والدین":"والد پدرم مادرم پدر مادر بابام مامانم بابا مامان","نشانی":"ادرس ادرسم","قانون":"قوانین قانونها مقررات","وکیل":"وکیلم","یونان":"greece یونانی","اتن":"athens آتن","دانشجو":"دانشجوی دانشجویی دانشجویم","تغییر":"عوض تعویض عوضش","نرسیده":"نیومده نیامده نرسید نیومد","گران":"گرون گرونه گرونتر گرانتر","ارزان":"ارزون ارزونه ارزونتر","بانکی":"بانک","بیعانه":"بیعانم بیعانمو دپوزیت","پول":"پولم پولمو پولمون","مدارک":"مدرک مدارکم مدارکش","قسط":"قسطی اقساط اقساطی قسطم","شنگن":"شینگن schengen","پارکینگ":"parking","مالیات":"tax مالیاتش","گلیفادا":"گلیفاداه glyfada","کار":"شغل استخدام کارم","وام":"mortgage loan وامم","بازدید":"visit","قرارداد":"قراردادم قراردادمون"};
const SYN={};for(const k in SYNL)SYNL[k].split(" ").forEach(w=>SYN[norm(w)]=norm(k));
const NEAR={"خانه":["ملک","مسکن","اپارتمان"],"ملک":["خانه","مسکن"],"ملکم":["ملک"],"کارت":["اقامت"],"درامد":["سود"],"سود":["بازده"]};
const STOP=new Set(("و یا از به در با برای که را رو تا هم من ما شما این اون ان یک یه هر چه چی چیه چیست چطور چگونه چجوری چطوری ایا ا است هست هستش هستم هستیم هستند نیست باشه باشد باشم بشه بشود بشم شد شده شدن شود میشه میشود میشم نمیشه نمیشود کنم کنیم کنه کند کنید کردن کرد کردم کرده میکنم میکنه میکنند میکند نمیکنه نمیکند دارم داره دارد دارند داریم دارید دارین دارن داشته داشتن داشت میتونم میتونه میتوانم میتواند میتونیم بتونم بتوانم میخوام میخواهم میخواد میخواهد بخوام خواستم میخوایم باید لازم لازمه نیازه نیاز اگر اگه ولی اما پس بعد قبل خودم خود خودش خیلی فقط همین همون همه هیچ دیگه دیگر الان حالا لطفا ممنون مرسی سلام بدونم بگید بگو بگین توضیح بده بدید بدم دادن میده میدن داد دادم گفت گفتن گفته مورد درباره دربارهی راجع بابت مربوط موضوع روی توی تو داخل طریق صورت کدوم کدام کجا کی چند چقدر چقدره بود بودن بودم نه بله اره خب چون مثل طور جور چیز کاری کارهای چیکار میرم برم بره رفتن رفت بیاد میاد بیام بیارم بیاریم ببرم ببریم بردن اوردن خوب خوبه خوبی خوبید بهترین بهتر بهتره عالی یکی یکیه بکنم بکنیم کارایی چطوره کجای کجاش بدن میدین کجاست یعنی شرایط شرط شرایطش امکان ممکن ممکنه وقتی زمانی ش م نظر سوال سوالم سوالی داخلی بعدش اول بهم بهش ازم ازش واسه مال شان ایشان ای ها های بشیم بگم پرسیدم کسی اینا اینها اونا هنوز دقیقا راهنمایی بگیرم بگیره میگیرم میگیره میگیرن میگیریم گرفتن گرفتم بگیریم میدید چیا چیه؟ دوست انجام").split(" ").map(norm));
"میشم اقدام یکم میخوره اونجا کمک".split(" ").forEach(w=>STOP.add(w));
const SUF=/(هایم|هایش|هاشون|هامون|هام|هاش|های|ها|مون|تون|شون|مو|شو|تو|ام|ات|اش|ای|م|ش|ت|ی|و)$/;
const canon=w=>SYN[w]||w,rawTok=s=>norm(s).split(" ").filter(Boolean),strip1=w=>{if(w.length<4)return w;const x=w.replace(SUF,"");return x.length>=2?x:w};
const stem=w=>{if(SYN[w])return SYN[w];const x=w.length>4?w.replace(/(هایم|هایش|هام|هاش|های|ها|ی)$/,""):w;return SYN[x]||(x.length>2?x:w)};
const tok=s=>rawTok(s).filter(w=>!STOP.has(w)).map(stem).filter(w=>!STOP.has(w));
const lev=(a,b)=>{const m=a.length,n=b.length;if(Math.abs(m-n)>1)return 9;let p=[...Array(n+1).keys()];for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]};

/* ---------- index ---------- */
const VOC=new Map(),STR=new Map();
const DOC=A.T.map(t=>{const W=new Map(),add=(ws,w)=>ws.forEach(x=>W.set(x,Math.max(W.get(x)||0,w))),tt=tok(t.t);
 add(tok(t.a),.25);add(tt,3);const ks=t.k.split("،").map(x=>x.trim()).filter(Boolean),ph=ks.map(tok).filter(x=>x.length);ph.forEach(x=>add(x,x.length>1?2:2.4));ph.push(tt);
 return{t,W,ph,tt,nt:norm(t.t),np:ks.map(norm)}});
DOC.forEach(d=>d.W.forEach((v,w)=>{VOC.set(w,(VOC.get(w)||0)+1);if(v>=2)STR.set(w,(STR.get(w)||0)+1)}));
const N=DOC.length,idf=w=>Math.log(1+(N-(VOC.get(w)||0)+.5)/((VOC.get(w)||0)+.5)),VL=[...STR.keys()].filter(w=>w.length>3),cache={};
/* bring a typed word to a known one: spoken form, suffix, then one-letter typo */
function known(w){if(w in cache)return cache[w];let r=null;const o=w.replace(/ون(ه|م|ی)?$/,"ان$1");
 if(VOC.has(w))r=w;else if(o!==w&&VOC.has(canon(o)))r=canon(o);else{let x=w;for(let i=0;i<2&&r===null;i++){const y=strip1(x);if(y===x)break;x=y;const c=canon(x);if(STOP.has(c)){r="";break}if(VOC.has(c))r=c;else if(VOC.has(c+"ه"))r=c+"ه"}
  if(r===null&&w.length>4&&!/\d/.test(w)){let b=null,bs=0;for(const v of VL)if(Math.abs(v.length-w.length)<2&&(v[0]===w[0]||v[1]===w[1])&&lev(v,w)<=1){const s=STR.get(v);if(s>bs){bs=s;b=v}}r=b}}
 return cache[w]=r}
function qtok(s){const o=[],unk=[];tok(s).forEach(w=>{if(/^\d+(\.\d+)?$/.test(w))return;const k=known(w);if(k===null)unk.push(w);else if(k&&!STOP.has(k)&&!o.includes(k))o.push(k)});return{o,unk}}
/* ---------- spelling: joined words («توکی هستی»), stretched letters, split words, near-misses, Finglish and Persian typed on an English keyboard.
   Only words the assistant does not know are touched. ---------- */
const CHATW=`سلام درود بخیر صبح شب روز عصر وقت خوبی خوبید خوبین چطوری چطورید حالت حالتون چه خبر ممنون مرسی تشکر سپاس خداحافظ خدافظ فعلا بای باشه اوکی حله اره بله نه نخیر هیچی بیخیال ولش تو شما من ما ایشون کی چی کیه کیست کیو چیه چیست هستی هستید هستین هستم هستیم هست نیست نیستی بودی
اسم اسمت اسمتون نام معرفی خودت خودتو خودتون ربات رباتی ادم ادمی انسان انسانی واقعی هوش مصنوعی ساخته سازنده ساختت طرف مال کدوم شرکت شرکتی شرکتتون سایت سایتتون تیم تیمتون خدمات خدماتی چیکار میکنی میکنید میکنه میکنین کارایی کارهایی کار بلدی بلدید بلد میدونی میدونید میتونی میتونید میتونم میتونیم درد میخوری
حرف حرفت حرفای میزنم میزنی صحبت میکنم چت گپ الان دارم داری دارید دارین داره دارن سوال سوالی سوالم سوالت بپرسم پرسیدم داشتم میشه نمیشه کمک کمکم راهنما راهنمایی راهنماییم شروع کنم کنیم کن کنید کنه بده بدید بدین بگو بگید بگین جواب جوابم نمیدی نمیدید میدی میدید انلاین کسی چرا نمیدونم نمیدانم نفهمیدم نمیفهمم متوجه نشدم شدم یعنی ساده کوتاه خلاصه بیشتر کامل دقیق توضیح ادامه مطمینی مطمین واقعا جدی راست درست اشتباه غلط منبع منبعت منظورم منظورت نبود نظر نظرت نظرتون بهترین بهتر بهتره کدومه پیشنهاد میخوام میخواهم میخوایم میخواد نمیخوام
گرون گرونه گران ارزون ارزونه پول پولم پولمو بودجه بودجم ندارم کمه کم میترسم نگرانم ناراحتم خسته حالم خوب نیستم مهاجرت برم بریم بیام بمونم زندگی زندگیم خونه خونم خانه ملک اپارتمان ویلا بخرم بخریم بگیرم بگیریم بفروشم اجاره خرید فروش قیمت قیمتش قیمتا چند چنده چقدر چقدره چجوری چطور چگونه کجا کجاست کجایی کیلو اقامت پاسپورت ویزا گلدن مدارک مدارکش هزینه هزینش مالیات سند وام قسط قسطی نقد وکیل وکیلی مشاور کارشناس پشتیبانی واتساپ شماره تماس زنگ یورو دلار تومن تومان هزار میلیون متر متری خوابه خواب پروژه پروژهها پروژتون واحد محله شهر دریا ساحل مترو فرودگاه مدرسه دانشگاه بچه بچم همسر همسرم زنم شوهرم پدر مادر خانواده خانوادم سگ گربه ماشین بیمه بانک حساب ایران ایرانی ایرانیا یونان ترکیه اتن استانبول اروپا شنگن
از به در با برای واسه که را رو تا هم یا اگه اگر ولی اما پس بعد قبل خیلی فقط همین همون این اون یه یک هر همه دیگه لطفا ببخشید شرمنده عزیزم امروز فردا دیروز حالا هنوز باید لازم لازمه لازمش نیاز چقد چقدم سرمایه گذاری عاشقتم دوست افرین عالی جالبه خنگی احمق چرت مزخرف نگو رایگان رایگانه پولی پولیه فارسی انگلیسی هتل بلیط پرواز تور گردش هوا حقوق درامد تفریح دیدنی چندمه جاییه کشوریه شهریه خسته نباشید نباشی بودجم جوابمو زندگی هزینه خوبم مرسی نامزدم مجردم شماره شمارتون ادرستون تلفنتون دستت درد نکنه مچکرم متشکرم متشکر امید دیدار اصلا اینجوری اونجوری چیزی بدونم بدونیم اونجا اینجا میتونن بیان میان بیاد امن امنه خطرناک خطرناکه سرده گرمه هواش غذا غذاش خوشمزه زیاده تضمین تمدید تمدیدش رد قسطیه سود سودش تضمینی ارزش سخته راحته اسونه خوبن ساختت ساختتون یوروتورک کپیتال`.split(/\s+/).map(norm).filter(w=>w.length>1);
const TWO=new Set("تو کی چی با از به در یه که من ما هر چه را رو تا هم یا نه".split(" "));
const DICT=new Set([...VOC.keys(),...STOP,...Object.keys(SYN),...CHATW]),CW=new Set(CHATW),na=w=>w.replace(/آ/g,"ا");
A.T.forEach(t=>rawTok(t.k+" "+t.t).forEach(w=>DICT.add(w)));[...DICT].forEach(w=>DICT.add(na(w)));
/* ordinary Persian words that look like two joined words or a slip of another word; they stay as typed (chosen with the word list of the hazm library) */
const GUARD=new Set("اتشبار اتشخانه اران ارین ازادراه ازادشده ازادکرده ازرده اسان اشنایی الما امال ابلاغیه اثاث اثربخش اثربخشی اثرگذار اثرگذاری اجراکننده اخطاریه ارزن ارسی اروپایی ازجمله ازهر استاندار استراحت استقرار اصیل اطلاعیه اظهارنظر اعلامیه اعلی افتتاحیه امضاکننده املایی امیدبخش انباردار اولیا اگرچه ایرنا بابیت باتری باثبات باخبر بادنما بادیه بارانداز باربرداری باردار بارنامه بارگذاری بارگیری بازارچه بازخرید بازدارنده بازداری بازداشتن بازدیدکننده بازشده بازماندن بازمانده بازنده بازیافته باسابقه باصرفه باغدار باغچه بالادست بامداد بانمک بانه بانکداری بانی باهدف بخشاینده بخشدار بخشداری بخشش بخشنامه بدلی بدهکار بدوی برادر برهمن برهنه برهه بریتانیا بزرگداشت بزرگمهر بعید بلندبالا بلندپایه بلندپرواز بلوچی بنادر بناشده بنداندازی بندانگشت بندباز بندکشی بهاره بهبود بهبودیافته بهتان بهداد بهدار بهداشت بهروز بهسازی بهشهر بهمن بهنام تاییدیه تابه تاتو تاجر تارا تاریخچه تازیانه تحصیلدار ترحیم ترکمن ترکه تصویربردار تصویربرداری تصویرسازی تعمیرکار تعهدنامه توامان توافقنامه توبره توبه توخالی توربین توهم توکار توکیو تکلف تکیه تیرانداز تیربار تیرباران تیرخورده تیرماه تیرچه تیمم تیمچه ثلاث جالب جانباز جداجدا جداکننده جدیدالورود جلوبندی جلودار جلوگیری جناب جنگلداری جوابیه حامل حضار حیات خاسته خاصه خاطرنشان خامنه خبردار خبرساز خبرنامه خبرنگار خبرگزاری خجسته خدمتکار خرابکار خرابکاری خراج خشکبار خطابه خطرافرین خطرساز خلاص خواه خوداموز خودبین خودخواسته خوددار خوددرمانی خودروساز خودروسازی خودساخته خودنویس خودکشی دادنامه دارایی داربست داروساز داروسازی داروین دارچین دانشنامه دایر دایره دراوردن دراز درازمدت دربار دربست دربسته دربند دردار دررسیدن دررو درستکار درمانده درهم درکه دریادار دستاورد دستبند دستمال دستگیرشده دفتردار دفترچه دلاور دلدار دماسنج دنیاداری دورافتاده دوربین دورخیز دوردست دورنگار دوستاره دوستدار دیروقت دیرکرد دینا دیوارنویس دیگچه رویا راحله رادار رازیانه راستا راسته رافایل راهدار راهرو راهکار رایانه رباط رمزدار رمزگذار رمزگذاری رهاسازی رهاشده رهنما روباز روبنا روبند روبه روراست روزبه روزنه رومن رونما رویداد رویه رویکرد زندگینامه زننده زنگنه زودبازده زیرانداز زیردریایی زیردست زیرساخت زیرسازی سالخورده سالروز سالنامه سایز سبزواری سجاده سرایت سربازخانه سردخانه سفارتخانه سفرنامه سفرکرده سندباد سندسازی سودبخش سومالی سپاسگزاری شخیص شمار شهرری شهرکرد شهیر صادرکننده صالح صدابردار صدابرداری صداسنج صداگذاری صفرا صندوقخانه صندوقچه ضمان طبعی طرفدار طلافروش ظاهرسازی عاقلی عالیه عزیز عصمت عضوگیری عملکرد غیردولتی غیرقانونی غیرمستقیم غیرممکن فاعل فرضیه فشارسنج فضایی فوتسال قالب قبرستان قرارگرفته قرارگیری قضاییه قضایی مابعد مابین مادربزرگ مافوق ماقبل مالیه ماما مانند مانور ماهایا ماهر ماهرو ماهنامه ماهیچه مایل مایه متروکه مدرس مدیرمسیول مردادماه مستتر مسدودکننده مسرت مسری ملاک ممالک منابع مناره منبت منبعث منتشرشده منحرف منطبق منظور منظوم منعکس منفرد منقطع منقلب منقول مهرداد مهرسازی مهرشهر مهرماه مهریه موجز موجه میداندار میدانداری میسر میلیونر نابود ناراحت ناصب نامحدود نامدار نامشخص نامشروع نامنظم نبوت نخجیر نسوان نظارت نظامنامه نظرباز نظریه نقدنامه نماسازی نمایه نمود ننوشته نهایی نورباران نوربالا نورسنج نگارخانه نگران نیروبخش نیمرو نیمروز نیمسال نیمچه هامون هتلدار هرساله هرچقدر هرچند هرچه هماره همتا همدرد همدست همدیگر همسال همشهری همنام همنوع همهمه همچنین همچون همکار همگون هوادار هواداری هواگیری هومن واردشده واردکردن واردکننده وامدار ولیعصر پاستور پاسخنامه پاسدار پاسداشت پاسکال پایبند پایمال پدربزرگ پرهیزکار پرهیزکرده پروا پروتون پستچی پسربچه پشتکار پولدار پیداشده پیشخدمت پیشرو پیشروی پیشکار چاپخانه چرنده چهارباغ چهارخانه چهارراه چهارزانو چهارمحال چینه کارامد کاراموز کاراییب کارافتاده کاردار کاردانش کارساز کارکرد کارکرده کاریابی کرات کمال کمینه کهنه کهکیلویه کوته کومه کوهه کوهپایه کیاست کیلومتر کیلوگرم کینه گاری گازدار گذرا گردون گردونه گرمابخش گرمابه گرماگرم گروه گونه یارا یارو یاقوت تونم تونه تونن تونید مرسین الانیا ماهه ساله روزه راهه خورند منمن مینی مروسی مندی کاله تاکسی وزارتخانه صاحبخانه پدرشوهر مادرشوهر برادرزن دانشجویه پرسید امیر اسوه خوندم بخونم ببره کالاماتا بیتکوین تنهایی راهنمای بالایی غذایی شهرهایی پیشگیری بورسیه چهارنفره برگزاری بریان بنیاد بنیان بیانیه بیداد بینا دیار ربانی زاده سبزینه سرزده سروده مجرم مکرم مینا هلال بهترند".split(" "));
const PARTW=new Set("ام ات اش ای ها های هام هاش مون تون شون ان ید یم ین اند ایم اید تان شان تر ترین تری ند نه یه".split(" "));
const isW=w=>w.length>2?DICT.has(w)&&!PARTW.has(w):TWO.has(w);
const suffixed=w=>{let x=w.replace(/(تان|شان|تری|ترین|ترند|یی|یان|ند|ه|ست)$/,"");if(x!==w&&x.length>2&&(DICT.has(x)||GUARD.has(x)))return true;x=w;for(let i=0;i<2;i++){const y=strip1(x);if(y===x||y.length<3)return false;if(DICT.has(y)||GUARD.has(y))return true;x=y}return false};
/* best way to cut a joined word into two or three known words */
function cut(w,d){let b=null,bs=0;for(let i=2;i<=w.length-2;i++){const a=w.slice(0,i),r=w.slice(i);if(!isW(a))continue;let t=null;if(isW(r))t=[r];else if(d&&r.length>4)t=cut(r,d-1);if(!t)continue;const p=[a,...t],s=p.reduce((x,y)=>x+(CW.has(y)?2:0)+(TWO.has(y)?-.5:0)+Math.min(y.length,6)/6,0)/p.length-p.length*.3;if(s>bs||!b){bs=s;b=p}}return b}
const PH=[[/[صث]/g,"س"],[/[ذضظ]/g,"ز"],[/ط/g,"ت"],[/غ/g,"ق"],[/ح/g,"ه"],[/خوا/g,"خا"],[/ع/g,"ا"]],fold=w=>PH.reduce((x,[a,b])=>x.replace(a,b),na(w));
const FOLD=new Map();[...STR.keys(),...CHATW].forEach(w=>{if(w.length>3){const f=fold(w);if(!FOLD.has(f))FOLD.set(f,w)}});
const DOTS=new Set("کگ گک بپ پب جچ چج زژ ژز سش شس تن نت یب بی".split(" "));/* letters that differ by a dot or a stroke */
/* one letter missing, extra or two swapped, for short words the search does not repair itself */
function slip(w){if(FOLD.has(fold(w)))return FOLD.get(fold(w));if(w.length<4)return null;let b=null,bs=-1;const sw=[];for(let i=1;i<w.length-1;i++)sw.push(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2));
 for(const s of sw)if(CW.has(s)||STR.has(s))return s;
 if(w.length>4)for(const v of CW)if(v.length===w.length){let d=0,ok=0;for(let i=0;i<v.length&&d<2;i++)if(v[i]!==w[i]){d++;ok=DOTS.has(v[i]+w[i])}if(d===1&&ok)return v}
 for(const v of CW)if(v.length>3&&v[0]===w[0]&&v.length!==w.length&&lev(v,w)===1){const s=(STR.get(v)||0)+v.length/10+(v.length>w.length?.5:0);if(s>bs){bs=s;b=v}}return b}
function fixW(w){w=w.replace(/گزاری$/,"گذاری");if(/^(وزا|ویضا|ویزه)$/.test(w))return"ویزا";if(w==="چن")return"چند";if(w==="سرمایهگذاری")return"سرمایه گذاری";if(w.length<4||/\d|[a-z]/.test(w)||DICT.has(w)||GUARD.has(w))return w;
 const q1=w.replace(/(.)\1+/g,"$1"),q2=w.replace(/(.)\1{2,}/g,"$1");if(q1!==w){const q3=w.replace(/(.)\1{2,}/g,"$1$1");if(q3!==w&&CW.has(q3))return q3;if(q2!==w){if(DICT.has(q1))return q1;w=q2}else if(CW.has(q1)&&!/(تت|شش|مم)$/.test(w))return q1}
 if(suffixed(w))return w;const c=cut(w,1);if(c)return c.join(" ");
 if(known(w)!==null)return w;return slip(w)||w}
/* Finglish. WEAK words are also English, so they never decide alone. */
const FNG={};`بخیر=bekheir,bekhair,bkheir|وقت=vaght,vaqt|روز=rooz|شب=shab|سلام=salam,slm,salaam,salm|خوبی=khobi,khoobi,khubi,xobi|خوبید=khobid,khoobid,khobin|چطوری=chetori,chetory,chtori|چه خبر=chekhabar,khabar|تو=to,too|کی=ki,key|کیه=kie,kiye|هستی=hasti,hsti|هستید=hastid,hastin|هست=hast,hastesh|نیست=nist|شما=shoma,shma|من=man,mn|اسمت=esmet,esmt|اسم=esm|چیه=chie,chiye,chieh,chye|چی=chi|چه=che|چرا=chera|چند=chand,chan|قانون=ghanun,ghanoon,qanun|عوض=avaz|شده=shode,shodeh|بچه هامو=bachehamo|بچم=bacham|بیارم=biaram,biyaram|زنم=zanam|مدارک=madarek|زندگی=zendegi,zendegy|کار=kar|ساعت=saat,saaat|پرواز=parvaz|پروازه=parvaze|شمارهتون=shomaretoon|شماره=shomare,shomareh|بدید=bedid,bedin|چنده=chande,chandeh|چقدر=cheghadr,cheqadr,chghd,cheghad,chqd,cheghadre|چطور=chetor|چجوری=chejoori,chejori,chejuri,chjori|کجا=koja|کجاست=kojast|کجایی=kojai,kojaei|میخوام=mikham,mikhaam,mikhm,mikhaham|میخواستم=mikhastam|میتونم=mitonam,mitoonam,mitunam|میشه=mishe,misheh,mishe|دارم=daram|دارید=darid,darin|داری=dari|بگیرم=begiram,bgiram|بخرم=bekharam,bkharam|خرید=kharid,xarid|خونه=khone,khoone,khune,khooneh,xone|خانه=khane,khaneh|ملک=melk|اقامت=eghamat,aghamat,eqamat,eghamt,egamat|یونان=yunan,yoonan,younan,yonan,greece|ترکیه=torkiye,turkiye,torkie,turkey|آتن=aten,athen,athens|استانبول=estanbol,istanbul|ویزا=viza,visa|گلدن=golden,goldan|پاسپورت=pasport,passport,pasaport|شهروندی=shahrvandi|مدارک=madarek|هزینه=hazine,hazineh|زندگی=zendegi,zndgi|اجاره=ejare,ejareh|مهاجرت=mohajerat|بچه=bache|بچم=bacham|همسر=hamsar|خانواده=khanevade,khanevadeh|کار=kar|دانشگاه=daneshgah|شروع=shoro,shoroo|از=az|با=ba|به=be,beh|در=dar|برای=baraye,baray|رو=ro|یه=ye,yeh|یا=ya|سوال=soal,soaal|جواب=javab,jvb|بده=bede,bdeh,bedeh|کمک=komak|کمکم=komakam|کن=kon|کنید=konid,konin|کنم=konam|بگو=begoo,bego,begu|گرون=geron,geroon,gerun|گرونه=gerone,geroone|ارزون=arzoon,arzon|ارزان=arzan|ربات=robat|رباتی=robati|آدمی=adami|خودتو=khodeto|معرفی=moarefi|وکیل=vakil|مشاور=moshaver|مشاوره=moshavere|پروژه=proje,poroje,project|قسطی=ghesti,qesti|قیمت=gheymat,qeymat,gheimat,qeimat|حرف=harf|بزنم=bezanam|راهنمایی=rahnamayi,rahnamaei,rahnamai|هزار=hezar|میلیون=milyon,melyon,million|یورو=yoro,yuro,euro,uro|دلار=dolar,dollar|تومن=toman,tomen|متر=metr|خوابه=khabe,khabeh|دریا=darya|برم=beram|بیام=biam|لازم=lazem|لازمه=lazeme|الان=alan|پول=pool,pul,pol|بودجه=boodje,budje,bodje|مالیات=maliat,maliyat|سند=sanad|بیمه=bime,bimeh|مدرسه=madrese,madreseh|ممنون=mamnoon,mamnon|مرسی=mersi,merc,merci|خداحافظ=khodahafez,khodafez|آره=are,areh|بله=bale,baleh|نه=na|باشه=bashe,basheh|لطفا=lotfan|خیلی=kheyli,kheili,kheyly|خوبه=khobe,khoobe|نمیدونم=nemidonam,nemidoonam|چیکار=chikar|میکنی=mikoni|بلدی=baladi|هوش مصنوعی=ai,hosh|شرایط=sharayet,sharayt`.split("|").forEach(x=>{const[f,l]=x.split("=");l.split(",").forEach(e=>FNG[e]=f)});
const WEAK=new Set("to too man be are na ye ya dar key visa golden euro million passport project athens greece turkey istanbul pol ba ki che kar dollar ai pool chan hast".split(" "));
const KEYS={};[..."qwertyuiop[]asdfghjkl;'zxcvbnm,`\\"].forEach((k,i)=>KEYS[k]=[..."ضصثقفغعهخحجچشسیبلاتنمکگظطزرذدئوپپ"][i]);
/* a Persian message written with Latin letters -> Persian, or null when it is not one */
function latin(q){const s=String(q).toLowerCase().trim();if(!/[a-z]/.test(s))return null;const pure=!/[\u0600-\u06ff]/.test(s);
 const w=s.split(/[^a-z']+/).filter(Boolean),hit=w.filter(x=>FNG[x]),strong=hit.some(x=>!WEAK.has(x));
 if(strong&&hit.length>=w.length*.6||w.length===2&&s.replace(/[?!. ]+$/,"")==="to ki")return s.replace(/[a-z']+/g,x=>FNG[x]||x).replace(/\?/g,"؟");
 const k=s.replace(/[?؟!. ]+$/,"").split(/\s+/).map(x=>[...x].map(c=>KEYS[c]||c).join(""));
 return pure&&k.join("").length>3&&k[0].length>1&&k.every(x=>DICT.has(norm(x)))&&k.some(x=>x.length>3)?k.join(" "):null}
/* the message as it should have been typed; digits, codes and punctuation stay as they are */
function fix(q){q=latin(q)||String(q);let r=q.replace(/[\u0621-\u064a\u0670-\u06d3\u064b-\u065f]+/g,(w,i)=>{const n=norm(w);if(!n||n.includes(" ")||q[i-1]==="\u200c"||q[i+w.length]==="\u200c")return w;const f=fixW(n);return f===n?w:f});
 r=r.replace(/(^|\s)(ده|بیست|سی|چهل|پنجاه|شصت|هفتاد|هشتاد|نود) (?=(میلیارد|میلیون|هزار)(\s|$))/g,(m,a,b)=>a+{"ده":10,"بیست":20,"سی":30,"چهل":40,"پنجاه":50,"شصت":60,"هفتاد":70,"هشتاد":80,"نود":90}[b]+" ").replace(/(نیم|نصف) (میلیون|ملیون)(?=\s|$)/g,"500 هزار").replace(/(میلیارد|ملیارد)(?=\s*(دارم|داریم|پول|بودجه|چی|$))/,"$1 تومان").replace(/^(بودجم|بودجه ام|بودجمون) (?=[\d۰-۹])/,"بودجه ");
 /* a word broken in two: «خو بی», «راهنما ییم» */
 return r.replace(/([\u0621-\u06d3]+) ([\u0621-\u06d3]+)(?![\u0621-\u06d3\u200c])/g,(m,a,b)=>{const x=norm(a),y=norm(b);return(!DICT.has(x)&&!suffixed(x)||!DICT.has(y)&&!suffixed(y)&&y!=="و")&&CW.has(x+y)?x+y:m})}
function search(s,f){const{o,unk}=qtok(s),ns=" "+norm(s)+" ";if(!o.length)return{list:[],cov:0,o,unk};
 const cw=w=>idf(w)*(STR.has(w)?1:.4),tot=o.reduce((x,w)=>x+cw(w),0)+unk.length*2.4,L=[];
 DOC.forEach(d=>{if(f&&!f(d.t))return;let sc=0,cv=0,pb=0;
  o.forEach(w=>{let v=d.W.get(w)||0;if(v<1&&NEAR[w])NEAR[w].forEach(x=>{const y=d.W.get(x)||0;if(y*.7>v)v=y*.7});if(v){sc+=idf(w)*v/(v+1.2)*2.2;cv+=cw(w)*(v>=1?1:.35)}});
  if(!sc)return;
  d.ph.forEach(p=>{if(p.every(x=>o.includes(x))){const v=p.reduce((a,x)=>a+idf(x),0)*(p.length>1?1:.45);if(v>pb)pb=v}});
  d.np.concat(d.nt).forEach(p=>{if(p.length>3&&ns.includes(" "+p+" ")){const v=1.5+p.split(" ").length*1.6;pb=Math.max(pb,v+pb*.5)}});
  const tc=d.tt.length?d.tt.filter(x=>o.includes(x)).reduce((a,x)=>a+idf(x),0)/(d.tt.reduce((a,x)=>a+idf(x),0)||1):0;
  L.push({d,s:sc+pb+tc*4,cv:cv/tot})});
 L.sort((a,b)=>b.s-a.s);return{list:L.slice(0,6),cov:L[0]?L[0].cv:0,o,unk}}

/* ---------- which side of the topic is asked ---------- */
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const TPL=A.Q.map(([g,k,q])=>[g,k,new RegExp("^"+norm(q.replace("§"," qqq ")).split("qqq").map(x=>rx(x.trim())).join(" ?(.+?) ?")+"$"),q.length]).sort((a,b)=>b[3]-a[3]);
const FAC=[["urgent",/(تا )?(فردا|امروز|امشب) (بیشتر )?(وقت|مهلت|فرصت)|فردا اخرین/],["family",/^(و |پس )?(برای |واسه )?(همسر|زن|شوهر|خانم|بچه|فرزند|خانواد)\S* (رو )?(چی|چطور|چه|هم)\S*( میشه)?$/],
["duration",/(چقدر|چه مدت|چند (روز|هفته|ماه|وقت)) ?\S* ?(طول|زمان می|میکشه)|چقدر زمان|طول میکشه|کی (اماده|حاضر|جواب) ?(میشه|میاد|میدن)?/],["docs",/چه مد(ا)?رک\S*( لازم\S*| میخواد| میخوان| نیاز\S*)?|مدارک\S*( لازم\S*| میخواد| میخوان| نیاز\S*| چیه)?/],
["refused",/قبلا.{0,25}رد (شده|شدم|شد)|سابقه رد/],["name",/(اسم|نام)\S*.{0,30}(دو جور|فرق داره|متفاوت|غلط|اشتباه)/],["risk",/اشتباه(ات)? رایج|به چی دقت کنم|حواسم به چی|چه خطری|ریسکش/],["law",/(قانونش|متن قانون|منبع رسمی)/],["who",/(کدوم|کدام|چه) (اداره|مرجع|سازمان|نهاد)|به کجا مراجعه|کجا (باید )?(برم|مراجعه)/],
["online",/(انلاین|اینترنتی|غیر ?حضوری)/],["rep",/(حضور خودم|بدون حضور|خودم باید (باشم|بیام|برم)|وکیل (میتونه|هم میتونه|انجام)|با وکالت|از راه دور)/],["abroad",/(از ایران|هنوز ایران|ایران هستم|ایرانم)/],["alt",/(راه|مسیر|گزینه) ?(قانونی )?(دیگه|دیگری|جایگزین)/],
["cost",/(هزینه|هزینش|خرج|تعرفه)\S*( چقدر\S*| چند\S*)?|چقدر (میشه|پول|اب می|در میاد|هزینه)|چنده|رایگانه/],["start",/از کجا شروع|اول(ش)? (باید )?چیکار|قدم اول|مراحلش/]];
const FM={family:{RES:"خانواده"},docs:{RES:"مدارک",STEP:"مدرک",CO:"مدرک",PROP:"بیعانه",COST:"سند"},cost:{RES:"هزینه",STEP:"هزینه",PROP:"هزینه",CO:"هزینه",COST:"نمونه"},duration:{STEP:"زمان",CO:"زمان"},refused:{RES:"سابقه"},name:{STEP:"خطا",RES:"تغییر"},risk:{RES:"خطر",PROP:"ریسک"},law:{RES:"مرجع",STEP:"مرجع"},who:{RES:"تغییر",STEP:"مرجع",COST:"مرجع",CO:"مسئول"},online:{STEP:"آنلاین",CO:"آنلاین",RES:"خارج"},rep:{RES:"وکالت",STEP:"حضور",CO:"آنلاین"},abroad:{RES:"خارج",STEP:"ایران",CO:"ایران"},alt:{RES:"جایگزین"},start:{RES:"ترتیب",STEP:"شروع",CO:"شروع"}};
const grpOf=d=>A.parent[d]||"";
const facet=(d,k)=>{const g=grpOf(d);if(FM[k]){k=FM[k][g];if(!k)return null}return(A.F[d]&&A.F[d][k])||(A.F[g]&&A.F[g][k])||null};

/* ---------- small helpers ---------- */
const fa=x=>String(x).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]).replace(/\./g,"٫"),grp=n=>fa(Math.round(n).toLocaleString("en-US")).replace(/,/g,"٬");
const eur=n=>n>=1e6?fa(+(n/1e6).toFixed(2))+" میلیون یورو":n>=1e4?(n%1000?grp(n)+" یورو":fa(n/1000)+" هزار یورو"):grp(n)+" یورو";
const M={t:null,f:null,seen:{},code:null,list:null,spec:null,lf:null,urg:0};
const para=s=>`<p>${s}</p>`;
const supBtns=q=>`<div class="ai-act"><a class="b1" href="${esc(wa(q||"برای مشاوره پیام می‌دهم."))}" target="_blank" rel="noopener">واتساپ پشتیبانی</a><a class="b2" href="#support">ثبت تیکت</a></div>`;
const srcLine=d=>{const s=A.src[d];return s?`<small class="ai-src">منبع رسمی: <a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a> · بررسی‌شده در ${A.checked}</small>`:""};
const NEXT={RES:["docs","cost","abroad","risk"],STEP:["start","docs","online","rep"],PROP:["docs","risk","cost"],COST:["cost","who"],CO:["start","docs"]};
const NQ={docs:"چه مدارکی لازم است؟",cost:"هزینه‌اش چقدر است؟",abroad:"از ایران چه کاری می‌شود کرد؟",risk:"به چه چیزی دقت کنم؟",start:"از کجا شروع کنم؟",online:"آنلاین می‌شود؟",rep:"حضور خودم لازم است؟",who:"کدام اداره مسئول است؟",family:"برای همسر و بچه‌ها چی؟",alt:"راه دیگری هم هست؟"};
const NQK={};Object.keys(NQ).forEach(k=>NQK[norm(NQ[k])]=k);
const SUPQ="صحبت با پشتیبانی",GEN=["شرایط گلدن ویزای یونان","با ۴۰۰ هزار یورو چه می‌شود خرید؟","بهترین محله‌های آتن",SUPQ];
const uniq=a=>a.filter((x,i)=>x&&a.indexOf(x)===i);
function chipsFor(t,f){if(t.d==="area")return["خانه در "+t.t,"حد گلدن ویزا در "+t.t,"رفت‌وآمد در "+t.t,"بهترین محله‌های آتن"];
 const c=(NEXT[grpOf(t.d)]||[]).filter(k=>k!==f&&facet(t.d,k)).slice(0,3).map(k=>NQ[k]),m=t.i.match(/^(\d{3})-0(\d)$/);
 if(m&&t.d!=="co"){const s=byId(m[1]+"-0"+(m[2]%5+1));if(s)c.push(s.t)}
 return uniq(t.d==="gen"||t.d==="co"||!c.length?GEN.filter(x=>x!==SUPQ||t.d!=="co"):c)}
const byId=i=>A.T.find(t=>t.i===i);

/* ---------- areas ---------- */
const AR=A.AR.map(a=>({...a,nk:[a.n].concat(a.k).map(norm).filter(x=>x.length>2)}));
const areaIn=n=>{let b=null,l=0;for(const a of AR)for(const k of a.nk)if(k.length>l&&new RegExp("(^| )"+rx(k)+"(ی|م)?(?= |$)").test(n)){b=a;l=k.length}return b};
const SCH={south:"نزدیک‌ترین گزینهٔ شناخته‌شده در جنوب، سنت لارنس کالج (St. Lawrence College) در کوروپی است؛ مدرسه‌های بیشتری مثل ACS در خالاندری در شمال آتن قرار دارند.",north:"شمال آتن بیشترین انتخاب را دارد: ACS Athens در خالاندری، International School of Athens در کیفیسیا و St. Catherine's در لیکووریسی.",thess:"در تسالونیکی، Pinewood و Anatolia College شناخته‌شده‌ترین گزینه‌های انگلیسی‌زبان‌اند.",
 island:"مدرسهٔ بین‌المللی در جزایر کم است؛ پیش از خرید، وجود پایهٔ فرزندتان را از خود مدرسه بپرسید.",other:"گزینهٔ بین‌المللی در این شهر کم است؛ بیشتر خانواده‌ها مدرسهٔ خصوصی یونانی یا آتن را بررسی می‌کنند."};
SCH.center="داخل مرکز، گزینهٔ بین‌المللی کم است و بیشتر خانواده‌ها از سرویس مدرسه‌های شمال آتن، مثل ACS در خالاندری، استفاده می‌کنند.";SCH.west=SCH.piraeus=SCH.center;
function areaAns(a,f){const t=byId(a.i);M.t=t;M.f=f;let h="",ch=chipsFor(t,f);
 const live=(o,l)=>{const r=find({...o,area:a});return r.length?para(l+":")+list(r,o,4):para(`فعلاً پروژه‌ای با این مشخصات در ${a.n} روی سایت نیست.`)+nearArea(a,o)};
 if(f==="بودجه")h=live({hi:3e5},`واحدهای تا ۳۰۰ هزار یورو در ${a.n}`);
 else if(f==="خانواده")h=live({bedMin:2},`گزینه‌های دو خواب به بالا در ${a.n}`)+para("برای خانوادهٔ چهار نفره، دو یا سه خواب و حدود ۸۰ متر به بالا راحت‌تر است.");
 else if(f==="نوساز")h=live({by:202712},`پروژه‌های آماده یا با تحویل اعلامی تا پایان ۲۰۲۷ در ${a.n}`)+para("تاریخ تحویل اعلام سازنده است و باید در قرارداد با جریمهٔ تأخیر بیاید.");
 else if(f==="list")h=live({},`پروژه‌های سایت در ${a.n}`);
 else if(f==="اقامت")h=para(a.gv===8e2?`حد عادی گلدن ویزا در ${a.n} <b>۸۰۰ هزار یورو</b> برای یک ملک با دست‌کم ۱۲۰ متر فضای اصلی است. مسیر ۲۵۰ هزار یورویی هم در این منطقه باز است و حداقل متراژ ندارد، ولی فقط برای ملک تبدیل‌شده از تجاری به مسکونی یا بنای تاریخی.`:`حد عادی گلدن ویزا در ${a.n} <b>۴۰۰ هزار یورو</b> برای یک ملک با دست‌کم ۱۲۰ متر فضای اصلی است. ملک تبدیل‌شده یا بنای تاریخی از ۲۵۰ هزار یورو و با هر متراژی ممکن است.`)+srcLine("gv");
 else if(f==="دسترسی")h=para(a.tr);
 else if(f==="مدرسه")h=para(SCH[a.sc]+" ظرفیت و شهریهٔ امسال را از خود مدرسه بگیرید.");
 else if(f==="پزشکی")h=para(`مرکز درمانی مهم نزدیک ${a.n}: ${a.ho}. در فوریت با ۱۶۶ (آمبولانس) یا ۱۱۲ تماس بگیرید.`);
 else if(f==="فرودگاه")h=para((a.sc==="thess"?"نزدیک‌ترین فرودگاه، «ماکدونیا»ی تسالونیکی است. ":a.sc==="island"?"خود جزیره فرودگاه دارد و پروازها در تابستان بیشتر است. ":a.sc==="other"?"":"فرودگاه بین‌المللی آتن در شرق شهر است. ")+A.F.AREA["فرودگاه"]);
 else if(f&&A.F.AREA[f])h=para(A.F.AREA[f])+`<p class="ai-core"><b>${a.n}:</b> ${t.a}</p>`;
 else{const r=find({area:a});h=para(t.a)+para(a.tr)+(r.length?para(`${fa(r.length)} پروژه از سایت در این محدوده است؛ ارزان‌ترین: ${pick(r[0],{})}.`):"")}
 return{h,chips:ch.filter(x=>!(f==="list"&&/^خانه در/.test(x))),topic:a.i,facet:f}}
function nearArea(a,o){const r=find({...o,sc:a.sc}).slice(0,3);return r.length?para("نزدیک‌ترین گزینه‌های همان بخش شهر:")+list(r,o,3):""}

/* ---------- numbers and money ---------- */
const NW={"یک":1,"دو":2,"سه":3,"چهار":4,"پنج":5,"شش":6,"شیش":6,"هفت":7,"هشت":8,"نه":9,"ده":10,"بیست":20,"سی":30,"چهل":40,"پنجاه":50,"شصت":60,"هفتاد":70,"هشتاد":80,"نود":90,"صد":100,"یکصد":100,"دویست":200,"سیصد":300,"چهارصد":400,"پانصد":500,"پونصد":500,"ششصد":600,"شیشصد":600,"هفتصد":700,"هشتصد":800,"نهصد":900};
const MUL={"هزار":1e3,"هزارتا":1e3,"k":1e3,"کا":1e3,"میلیون":1e6,"ملیون":1e6,"m":1e6,"میلیارد":1e9,"ملیارد":1e9};
const CUR=[["usd",/^(دلار|دلاری|\$|usd|dollar)/],["eur",/^(یورو|یورویی|eur|euro|€)/],["irt",/^(تومان|تومن|تومنی|تومانی|irt)/]];
function amounts(n){const w=n.replace(/([€$]) ?(\d[\d.]*) ?(k|m)?/g,(m,c,d,u)=>`${d} ${u||""} ${c==="€"?"یورو":"دلار"}`).replace(/(\d)(k|m)\b/g,"$1 $2").replace(/(\d)(دلار|هزار|میلیون|یورو|تومن|تومان)/g,"$1 $2").split(" ").filter(Boolean),out=[];
 for(let i=0;i<w.length;i++){let tot=0,cur=0,any=false,mul=0,j=i,lm=0;
  for(;j<w.length;j++){const x=w[j];if(/^\d+(\.\d+)?$/.test(x)){if(any&&cur&&!mul&&w[j-1]!=="و")break;if(any&&w[j-1]==="و"&&!mul&&+x>=cur)break;cur+=+x;any=true}
   else if(x==="نیم"&&(any||MUL[w[j+1]])){if(MUL[w[j+1]]){cur+=.5;any=true}else if(tot)tot+=lm/2;else cur+=.5}
   else if(x in NW&&(any||NW[x]>=100||MUL[w[j+1]]||(w[j+1]==="و"&&w[j+2] in NW))){cur+=NW[x];any=true}
   else if(MUL[x]&&any){lm=MUL[x];tot+=(cur||1)*lm;cur=0;mul=lm}
   else if(x==="و"&&any&&(w[j+1] in NW||w[j+1]==="نیم"||/^\d/.test(w[j+1]||""))&&(mul||w[j-1] in NW)&&!(NW[w[j+1]]>=(cur||1e9)))continue;
   else break}
  if(any){if(w[j-1]==="و")j--;let c=null;const nx=w[j]||"";for(const[k,r]of CUR)if(r.test(nx))c=k;out.push({v:tot+cur,c,mul,nx,pv:w[i-1]||""});i=j-1}}
 /* «بین ۲۵۰ و ۲۶۰ هزار یورو»: the first number shares the unit of the second */
 for(let i=0;i<out.length-1;i++)if(!out[i].mul&&!out[i].c&&out[i+1].mul&&out[i].v<1000&&out[i].nx==="و"){out[i].v*=out[i+1].mul;out[i].mul=out[i+1].mul;out[i].c=out[i+1].c}
 return out}
const toEur=a=>!a.c||a.c==="eur"?a.v:a.c==="usd"?a.v/(R.eurusd||1.1):a.v/(R.eurirt||3e5);
const big=n=>amounts(n).filter(a=>(a.c||a.mul)&&!/^(نفر|متر|سال|روز|ماه|خواب|جمعیت)/.test(a.nx)).map(a=>({...a,e:toEur(a)})).filter(a=>a.e>=3e4&&a.e<5e7);
const CN={usd:"دلار",eur:"یورو",irt:"تومان"},tmn=v=>v>=1e9?fa(+(v/1e9).toFixed(v<1e10?2:1))+" میلیارد تومان":v>=1e6?grp(v/1e6)+" میلیون تومان":grp(v)+" تومان";
const status=(e)=>e>=8e5?"این مبلغ به حد گلدن ویزا در همه‌جای یونان می‌رسد (ملک عادی در آتن: ۸۰۰ هزار یورو و دست‌کم ۱۲۰ متر). مسیر تبدیل کاربری از ۲۵۰ هزار یورو هم باز است و حداقل متراژ ندارد.":e>=4e5?"با این مبلغ در آتن هم گلدن ویزا ممکن است: ملک تبدیل‌شده یا بنای تاریخی، از ۲۵۰ هزار یورو و با هر متراژی. ملک عادیِ دست‌کم ۱۲۰ متری هم خارج از مناطق ۸۰۰ هزار یورویی، از ۴۰۰ هزار یورو قبول است.":e>=2.5e5?"با این مبلغ گلدن ویزا ممکن است، در آتن هم و با هر متراژی؛ ولی فقط با ملکی که از تجاری به مسکونی تبدیل شده یا بنای تاریخی است (از ۲۵۰ هزار یورو).":"این مبلغ از کمترین حد گلدن ویزا (۲۵۰ هزار یورو) پایین‌تر است؛ می‌توانید ملک بخرید، ولی با آن گلدن ویزا نمی‌گیرید.";

/* ---------- projects ---------- */
const link=p=>`<a href="#greece" data-aip="${p.code}">${p.code}</a>`;
const MON=["ژانویه","فوریه","مارس","آوریل","می","جون","جولای","آگوست","سپتامبر","اکتبر","نوامبر","دسامبر"];
const NOW=new Date().getFullYear()*100+new Date().getMonth()+1;
const dDate=p=>{if(p.stage==="ready")return 0;const s=dig(p.del.fa),y=s.match(/20\d\d/g);if(!y)return 0/0;const Y=+y[y.length-1]*100;let m=MON.findIndex(x=>s.includes(x+" "));if(m>=0)return Y+m+1;const q=["اول","دوم","سوم","چهارم"].findIndex(x=>s.includes(x));return Y+(q>=0?(q+1)*3:12)};
const dTxt=p=>p.stage==="ready"?"آمادهٔ تحویل":dDate(p)<NOW?"تاریخ تحویل در استعلام":"تحویل "+esc(p.del.fa);
const full=p=>[p.name.fa,p.loc.fa].concat((p.desc||[]).map(d=>d.join(" ")),(p.facts||[]).map(d=>d.join(" "))).join(" ");
const FEAT=[["استخر",/استخر/],["ویوی دریا",/(ویو|دید|رو به|چشم انداز).{0,12}دریا|دریا.{0,8}(ویو|دید)/,/دریا/],["باغ یا فضای سبز",/باغ|فضای سبز|حیاط/,/باغ|حیاط/],["روف یا فضای بام",/روف|(^| )بام( |$)/,/روف|بام/],["پارکینگ",/پارکینگ/,/پارکینگ/],["آسانسور",/اسانسور/,/آسانسور/],["شارژر خودرو",/شارژر/,/شارژر/],["مبله",/مبله/,/مبله/],["دید کوهستان",/کوه/,/کوه/],["نزدیکی دانشگاه",/دانشگاه|دانشجو/,/دانشگاه|دانشجو/],["مترو",/مترو/,/مترو/],["تبدیل کاربری",/تغییر کاربری|تبدیل کاربری/,/تبدیل|تغییر کاربری/],["تراس یا بالکن",/تراس|بالکن/,/تراس|بالکن/],["انباری",/انباری/,/انباری/]].map(f=>f[2]?f:[f[0],f[1],f[1]]);
const NOTE=[["نزدیکی مدرسه",/مدرسه/],["نزدیکی بیمارستان",/بیمارستان/],["دید آکروپولیس",/اکروپولیس/],["نگهبانی و لابی",/نگهبان|لابی/],["تعداد واحد ساختمان",/(هشت|\d+) واحدی|تک واحدی/],["اتاق مستر و تعداد حمام",/مستر|حمام/],["متراژ تراس یا باغ",/(تراس|باغ) بالای/],["سابقهٔ درآمد یا تضمین اجاره",/سابقه درامد|تضمین اجاره|مدیریت اجاره/],["سابقهٔ مرمت",/سابقه مرمت/],["سند آمادهٔ انتقال",/انتقال فوری سند|سند مسکونی/],["زمان دقیق بازدید",/همین هفته/],["فاصلهٔ دقیق",/\d+ متر تا|کیلومتر تا|دسترسی پیاده|نزدیک مراکز/],["شرایط پرداخت دلخواه",/تسویه|قسط|پیش پرداخت|پرداخت مرحله/],["مبلغ شارژ",/شارژ پایین/],["عمر ساختمان",/سال ساخت/]];
const REGS=[["riviera",/ریویرا|(کنار|نزدیک|لب) (ساحل|دریا)/,"ریویرای آتن"],["south",/جنوب اتن/,"جنوب آتن"],["north",/شمال اتن/,"شمال آتن"],["center",/مرکز اتن|مرکز شهر|بافت تاریخی|بدون ماشین/,"مرکز آتن"],["west",/غرب اتن/,"غرب آتن"],["east",/شرق (اتن|اتیکا)/,"شرق آتن"],["piraeus",/پیریوس|پیرایوس/,"پیرئوس"],["thess",/تسالونیک|سالونیک/,"تسالونیکی"],["other",/جزیره|جزایر/,"سایر مناطق یونان"]];
const SCR={south:["riviera","south"],north:["north"],center:["center"],west:["west"],piraeus:["piraeus"],thess:["thess"],island:["other"],other:["other"]};
const MINP=Math.min(...P.flatMap(p=>p.units.filter(u=>u[4]==="av"&&u[3]).map(u=>u[3])));
/* what the visitor wants, read from the sentence */
function spec(n){const o={feat:[],note:[]},B=big(n),pn=n.match(/(\d+|سه|چهار|پنج|شش) (نفر|نفره|نفری)/),around=/(حدود|نزدیک|حوالی|تقریبا) (یک |دو |سه )?[\d€]/.test(n)||/(حدود|نزدیک) \S*صد/.test(n);
 if(B.length>1&&/بین|از/.test(n)){o.lo=Math.min(B[0].e,B[1].e);o.hi=Math.max(B[0].e,B[1].e)}
 else if(B.length){const e=B[0].e;if(/(بالاتر از|بالای|بیشتر از|بیش از|حداقل) (یک |دو |سه )?[\d€]|بالاتر از|بیشتر از/.test(n))o.lo=e;else if(around){o.lo=e*.9;o.hi=e*1.1;o.mid=e}else o.hi=e;if(/با (بودجه کل|مخارج|هزینه)|بودجه کل|با مخارج/.test(n)&&o.hi){o.all=o.hi;o.hi=Math.round(o.hi/1.08)}}
 const bw=n.match(/(\d|یک|تک|دو|سه|چهار) ?(خواب|اتاق خواب|اتاقه)/);if(bw)o.bed={"یک":1,"تک":1,"دو":2,"سه":3,"چهار":4}[bw[1]]||+bw[1];if(/استودیو/.test(n))o.bed=0;if(pn&&o.bed==null){const k={"سه":3,"چهار":4,"پنج":5,"شش":6}[pn[1]]||+pn[1];if(k>2&&k<9)o.bedMin=k>4?3:2}
 let m=n.match(/(?:حداقل|بالای|از) (\d{2,3}) متر(?! تا)/);if(m&&!/(تراس|باغ) بالای/.test(n))o.szMin=+m[1];m=n.match(/(?:زیر|تا|حداکثر) (\d{2,3}) متر(?! تا)/);if(m)o.szMax=+m[1];if(!o.szMin&&!o.szMax&&(m=n.match(/(\d{2,3}) متری/))){o.szMin=+m[1]*.9;o.szMax=+m[1]*1.1}
 if(/شارژ پایین|واحد کوچک/.test(n)&&!o.szMax)o.szMax=50;
 if(/همکف/.test(n)&&!/زیر/.test(n))o.floor=/همکف/;if(/لوفت/.test(n))o.word=/لوفت|سقف بلند|مزونت|نیم‌طبقه/;if(/ویلا/.test(n)){o.word=/ویلا/;o.wn="ویلا"}if(/پنت هاوس/.test(n)){o.word=/پنت/;o.wn="پنت‌هاوس"}if(/مزونت|دوبلکس/.test(n))o.word=/مزونت|دوبلکس/;
 if(/(اماده|فوری|قبل از مهر)/.test(n)&&!/امادگی/.test(n))o.ready=1;if((m=n.match(/(?:تا پایان|تا اخر|تا) (20\d\d)/)))o.by=+m[1]*100+12;
 o.area=areaIn(n);if(!o.area){const r=REGS.find(r=>r[1].test(n));if(r)o.reg=r}
 if(/گلدن|اقامت|مرمت|(^| )gv( |$)/.test(n)&&!/حقوقی/.test(n))o.gv=1;
 FEAT.forEach(f=>{if(f[1].test(n)&&!(f[0]==="مترو"&&/متر تا/.test(n)&&0))o.feat.push(f)});NOTE.forEach(f=>{if(f[1].test(n))o.note.push(f[0])});
 if(/(ارزان ?ترین|(^| )(ارزان|ارزون)( |$)|ارزون ?ترین|کمترین قیمت|ارزانترین)/.test(n))o.sort="cheap";if(/(گران ?ترین|گرون ?ترین|لوکس)/.test(n))o.sort="exp";if(/(بزرگ ?ترین|بیشترین متراژ)/.test(n))o.sort="big";
 o.any=!!(o.bedMin||B.length||bw||o.szMin||o.szMax||o.floor||o.word||o.ready||o.by||o.area||o.reg||o.gv||o.feat.length||o.sort||/استودیو/.test(n));return o}
const units=(p,o)=>p.units.filter(u=>u[4]==="av"&&u[3]&&(!o.hi||u[3]<=o.hi*1.002)&&(!o.lo||u[3]>=o.lo*.99)&&(o.bed==null||u[1]===o.bed)&&(!o.bedMin||u[1]>=o.bedMin)&&(!o.szMin||u[2]>=o.szMin)&&(!o.szMax||u[2]&&u[2]<=o.szMax)&&(!o.floor||o.floor.test(u[5]||"")));
function find(o){let L=P.map(p=>({p,u:units(p,o).sort((a,b)=>a[3]-b[3])})).filter(x=>x.u.length);
 if(o.area)L=L.filter(x=>o.area.en.some(e=>x.p.loc.en.includes(e))||x.p.loc.fa.includes(o.area.n)&&o.area.n.length>4);
 if(o.sc)L=L.filter(x=>SCR[o.sc].includes(x.p.reg));if(o.reg)L=L.filter(x=>x.p.reg===o.reg[0]||o.reg[0]==="south"&&x.p.reg==="riviera");
 if(o.ready)L=L.filter(x=>x.p.stage==="ready");if(o.by)L=L.filter(x=>{const d=dDate(x.p);return d===0||d>=NOW&&d<=o.by});
 if(o.gv)L=L.filter(x=>x.p.res!=="dev"&&(x.u=x.u.filter(u=>u[3]>=2.5e5)).length);if(o.word)L=L.filter(x=>o.word.test(full(x.p)+x.u.map(u=>u[0]).join(" ")));
 (o.feat||[]).forEach(f=>{L=L.filter(x=>f[2].test(full(x.p)))});
 const c=o.mid;L.sort(o.sort==="exp"?(a,b)=>b.p.max-a.p.max:o.sort==="big"?(a,b)=>Math.max(...b.u.map(u=>u[2]||0))-Math.max(...a.u.map(u=>u[2]||0)):c?(a,b)=>Math.abs(a.u[0][3]-c)-Math.abs(b.u[0][3]-c):o.hi&&o.sort!=="cheap"&&o.hi>=4e5?(a,b)=>b.u[b.u.length-1][3]-a.u[a.u.length-1][3]:(a,b)=>a.u[0][3]-b.u[0][3]);
 return L}
const pick=(x,o)=>`${link(x.p)} · ${esc(x.p.loc.fa)} · از ${eur(x.u[0][3])}`;
const bedT=b=>b==null?"":b?fa(b)+" خواب":"استودیو";
function list(L,o,k){M.sh=L.slice(0,k||4).map(x=>x.p.code);return`<ul class="ai-l">${L.slice(0,k||4).map(x=>{const u=o&&o.hi>=4e5&&!o.mid&&o.sort!=="cheap"?x.u[x.u.length-1]:x.u[0];return`<li>${link(x.p)} · ${esc(x.p.loc.fa)}<br>${[bedT(u[1]),u[2]?grp(u[2])+" متر":"",`<b>${eur(u[3])}</b>`,dTxt(x.p)].filter(Boolean).join(" · ")}</li>`}).join("")}</ul>`}
const words=o=>[o.area?"در "+o.area.n:o.reg?"در "+o.reg[2]:"",o.bed!=null?bedT(o.bed):"",o.mid?"حدود "+eur(o.mid):o.lo&&o.hi?`بین ${eur(o.lo)} و ${eur(o.hi)}`:o.hi?"تا "+eur(o.hi):o.lo?"از "+eur(o.lo)+" به بالا":"",o.bedMin?`دست‌کم ${fa(o.bedMin)} خواب`:"",o.szMin&&o.szMax?`${grp((o.szMin+o.szMax)/2)} متری`:o.szMin?`از ${grp(o.szMin)} متر`:o.szMax?`تا ${grp(o.szMax)} متر`:"",o.ready?"آمادهٔ تحویل":"",o.by?"تحویل تا پایان "+fa(Math.floor(o.by/100)):"",o.gv?"با ادعای گلدن ویزا":"",o.floor?"همکف":"",o.wn||"",...o.feat.map(f=>f[0])].filter(Boolean).join("، ");
/* drop conditions one by one until something fits */
function relax(o){for(const s of[{word:null,wn:""},{feat:[]},{feat:[],floor:null,word:null,wn:""},{feat:[],floor:null,word:null,wn:"",szMin:0,szMax:0},{feat:[],floor:null,word:null,wn:"",szMin:0,szMax:0,bed:null,by:0,ready:0,bedMin:0},{feat:[],floor:null,word:null,wn:"",szMin:0,szMax:0,bed:null,by:0,ready:0,gv:0,bedMin:0,area:null,reg:null},{feat:[],floor:null,word:null,wn:"",szMin:0,szMax:0,bed:null,by:0,ready:0,gv:0,bedMin:0,area:null,reg:null,mid:0,lo:0,hi:o.hi?o.hi*1.25:0}]){const x={...o,...s},r=find(x);if(r.length)return[x,r]}return[{feat:[],note:[]},find({})]}
function live(o,f,q){M.spec=o;M.lf=f;M.t=null;let L=find(o),used=o,miss="";const w=words(o);
 if(!L.length){[used,L]=relax(o);miss=para(`با همهٔ این شرایط${w?" ("+w+")":""} فعلاً واحد موجودی روی سایت نیست. نزدیک‌ترین گزینه‌ها${words(used)?" ("+words(used)+")":""}:`)}
 M.list=L.map(x=>x.p.code);M.code=L[0]&&L[0].p.code;
 const note=o.note.length?para(`<small>این‌ها برای پروژه‌ها روی سایت ثبت نشده و باید مشاور تأیید کند: ${uniq(o.note).join("، ")}.</small>`):"",st=A.F.LIVE[f],codes=L.slice(0,3).map(x=>x.p),d=[];let h;
 const topb=()=>(miss||para(`${fa(L.length)} پروژه${w?" ("+w+")":""} پیدا شد:`))+list(L,used,4);
 if(f==="ارزان"){const x=L.slice().sort((a,b)=>a.u[0][3]-b.u[0][3])[0],u=x.u[0];h=miss+para(`کمترین قیمت: ${link(x.p)} در ${esc(x.p.loc.fa)}، ${[bedT(u[1]),u[2]?grp(u[2])+" متر":""].filter(Boolean).join("، ")}، <b>${eur(u[3])}</b>. هزینه‌های جانبی جدا حساب می‌شود.`)}
 else if(f==="متراژ"){const all=L.flatMap(x=>x.u.filter(u=>u[2]).map(u=>[x.p,u])).sort((a,b)=>b[1][2]-a[1][2])[0];h=miss+(all?para(`بزرگ‌ترین واحد موجود: ${link(all[0])} با <b>${grp(all[1][2])} متر</b>، ${eur(all[1][3])}. خالص یا ناخالص بودن متراژ را در نقشه تأیید کنید.`):para("متراژ این واحدها روی سایت ثبت نشده است."))}
 else if(f==="اقامت"){const g=L.filter(x=>x.p.res!=="dev");h=miss+(g.length?para("این پروژه‌ها ادعای گلدن ویزا یا مدرک قابل بررسی دارند:")+list(g,used,4):para("برای گزینه‌های این فهرست، مدرک گلدن ویزا روی سایت ثبت نشده است."))+para("«به گفتهٔ سازنده» تأیید نهایی نیست؛ پیش از بیعانه وکیل باید حد قیمت و مدرک‌ها را بررسی کند: در مسیر ۲۵۰ هزار یورویی مدرک تبدیل کاربری، و در مسیرهای ۴۰۰ و ۸۰۰ هزار یورویی متراژ دست‌کم ۱۲۰ متر.")}
 else if(f==="قسط"){const g=L.filter(x=>/پیش‌پرداخت|پرداخت \S*٪|پرداخت مرحله/.test(full(x.p)));h=miss+(g.length?para("برنامهٔ پرداختی که روی سایت ثبت شده:")+`<ul class="ai-l">${g.slice(0,4).map(x=>{const m=full(x.p).match(/(پیش‌پرداخت \S*٪[^.؛]*|پرداخت [^.؛]*)/);return`<li>${link(x.p)}: ${esc(m?m[0]:"")}</li>`}).join("")}</ul>`:"")+para(st)}
 else if(f==="تحویل"){const r=L.map(x=>[x,dDate(x.p)]).filter(x=>x[1]===0||x[1]>=NOW).sort((a,b)=>a[1]-b[1]);h=miss+(r.length?para(`زودترین تحویل اعلام‌شده: ${link(r[0][0].p)}، ${dTxt(r[0][0].p)}${r[1]?`؛ بعد ${link(r[1][0].p)}، ${dTxt(r[1][0].p)}`:""}.`):para("تاریخ تحویل این گزینه‌ها در استعلام است."))+para("این تاریخ را سازنده اعلام کرده؛ تأیید کتبی و جریمهٔ تأخیر را در قرارداد بخواهید.")}
 else if(f==="مقایسه")h=miss+(codes.length>1?table(codes.slice(0,2)):list(L,used,1)+para("گزینهٔ دومی با این شرایط روی سایت نیست."));
 else if(f==="طبقه"){h=miss+`<ul class="ai-l">${L.slice(0,4).map(x=>`<li>${link(x.p)}: ${esc(uniq(x.u.map(u=>u[5])).slice(0,7).join("، ")||"ثبت نشده")}</li>`).join("")}</ul>`+para("این‌ها طبقهٔ واحدهای موجود است؛ طبقهٔ دقیق واحد شما در قرارداد نوشته می‌شود.")}
 else if(f==="پارکینگ"){const g=L.filter(x=>/پارکینگ/.test(full(x.p)));h=miss+(g.length?para("در توضیح این پروژه‌ها پارکینگ آمده است:")+list(g,used,3):"")+para(st)}
 else if(f==="انرژی"){const rk=e=>{const m=String(e||"").match(/([A-G])(\+*)/);return m?m[1].charCodeAt(0)*10-m[2].length:9999},g=L.map(x=>[x,x.p.energy||(full(x.p).match(/رده انرژی ([A-G]\+*)/)||[])[1]]).filter(x=>x[1]).sort((a,b)=>rk(a[1])-rk(b[1]));h=miss+(g.length?para(`بهترین ردهٔ ثبت‌شده: ${g.slice(0,3).map(x=>link(x[0].p)+" (ردهٔ <bdi>"+esc(x[1])+"</bdi>)").join("، ")}.`):para("ردهٔ انرژی این گزینه‌ها روی سایت ثبت نشده است."))+para("در پروژهٔ در حال ساخت، گواهی نهایی انرژی بعد از پایان کار صادر می‌شود.")}
 else if(f==="هزینه"){const e=L[0].u[0][3];h=miss+costText(e)}
 else if(f==="جایگزین"){const r=miss?[used,L]:(()=>{const c=[[{...o,hi:o.hi?o.hi*1.15:0},"۱۵ درصد بودجهٔ بیشتر"],[{...o,area:null,reg:null},"محلهٔ دیگر"],[{...o,by:0,ready:0},"زمان تحویل دیرتر"]].map(c=>[c[0],find(c[0]),c[1]]).filter(c=>c[1].length>L.length);return c[0]?[c[0][0],c[0][1],c[0][2]]:null})();h=miss?miss+list(L,used,3):para(`الان ${fa(L.length)} پروژه با همین شرایط هست:`)+list(L,used,2)+(r?para(`با ${r[2]}، انتخاب‌ها به ${fa(r[1].length)} پروژه می‌رسد.`):"")}
 else if(st)h=para(st)+(L.length?(miss||para("گزینه‌های مرتبط:"))+list(L,used,3):"");
 else if(o.gv&&(o.hi||o.mid)&&/(میگیرم|میشه|میده|میدن|میتونم|کافیه|میرسه)/.test(norm(q||""))&&!/پروژه|واحد|خونه|خانه/.test(norm(q||"")))h=para(status(o.mid||o.hi))+(miss||para("پروژه‌هایی از سایت که ادعای گلدن ویزا دارند:"))+list(L,used,3)+para("این ادعا را سازنده اعلام کرده؛ پیش از بیعانه، وکیل باید مدرک تبدیل کاربری یا حد قیمت را تأیید کند.");
 else h=topb()+(o.all?para(`برای بودجهٔ کل ${eur(o.all)}، قیمت ملک را تا حدود ${eur(o.hi)} گرفتم تا هزینه‌های جانبی هم جا شود.`):"")+(o.hi&&!o.area?para(status(o.all||o.hi)):"");
 const c=codes.length>1&&f!=="مقایسه"?["مقایسهٔ "+codes[0].code+" و "+codes[1].code]:[];
 c.push(...codes.slice(0,2).map(p=>"جزئیات "+p.code),SUPQ);if(!f&&L.length>4)c.unshift("گزینه‌های بیشتر");
 return{h:h+note,chips:c,topic:"live",facet:f}}
function table(ps){const r=(l,g)=>`<tr><th>${l}</th>${ps.map(p=>`<td>${g(p)}</td>`).join("")}</tr>`;return`<table class="ai-tb"><tr><th></th>${ps.map(p=>`<th>${link(p)}</th>`).join("")}</tr>${r("منطقه",p=>esc(p.loc.fa))}${r("شروع قیمت",p=>p.min?eur(p.min):"استعلام")}${r("هر متر از",p=>p.ppm?grp(p.ppm)+" یورو":"—")}${r("متراژ",p=>esc(p.size.fa))}${r("خواب",p=>fa(p.beds))}${r("تحویل",p=>dTxt(p).replace(/^تحویل /,""))}${r("گلدن ویزا",p=>esc(p.gvL.fa.replace(/^گلدن ویزا:?\s*/,"")))}</table>`}
function project(q,n){
 const codes=uniq([...n.matchAll(/gr ?(\d{1,3})(?!\d)/g)].map(m=>"GR-"+m[1].padStart(3,"0")).concat([...n.matchAll(/(?:کد|پروژه|شماره) (?:پروژه )?0*(\d{1,3})(?= |$)(?! ?(?:هزار|میلیون|یورو|دلار|متر))/g)].map(m=>"GR-"+m[1].padStart(3,"0"))));
 const ps=codes.map(c=>P.find(p=>p.code===c)).filter(Boolean);
 if(codes.length&&!ps.length)return{h:para("پروژه‌ای با کد "+esc(codes[0])+" الان روی سایت نیست. بودجه یا محله را بنویسید تا گزینه‌های موجود را نشان بدهم."),chips:GEN};
 if(!codes.length&&M.list&&M.list.length>1&&/^(کدوم|کدام)(ش|شون)? بهتره?$|^(مقایسه|مقایسشون|مقایسه کن|این دو تا رو مقایسه)/.test(n))ps.push(...M.list.slice(0,2).map(c=>P.find(p=>p.code===c)));
 if(ps.length>1){M.code=ps[0].code;return{h:table(ps.slice(0,3))+para("برای زندگی، اجاره یا اقامت می‌خواهید؟ بگویید تا بگویم کدام نزدیک‌تر است."),chips:ps.slice(0,3).map(p=>"جزئیات "+p.code)}}
 let p=ps[0];if(!p&&M.code&&/(این|اون|همین|همون) (پروژه|واحد|یکی)|^(قیمتش|تحویلش|اقساطش|متراژش|کی تحویل|امکاناتش|گلدن ویزاش|متراژش)/.test(n))p=P.find(x=>x.code===M.code);
 if(!p&&C.cur&&C.cur()&&/(این|همین) (پروژه|واحد|یکی|ملک)/.test(n))p=P.find(x=>x.code===C.cur());
 if(!p)return null;M.code=M.focus=p.code;M.t=null;
 const d=k=>{const x=(p.desc||[]).find(y=>k.test(y[0]));return x?esc(x[1]):""},av=p.units.filter(u=>u[4]==="av"&&u[3]).sort((a,b)=>a[3]-b[3]);let a;
 if(/(اسم|نام) ?(اصلی|واقعی|پروژه|سازنده|شرکت)|سازنده\S* کی|(ادرس|لوکیشن|نشانی)/.test(n))a=para(byId("G-28").a)+supBtns("مشخصات کامل "+p.code+" را می‌خواهم.");
 else if(/(قسط|پرداخت|پیش پرداخت)/.test(n)){const m=full(p).match(/(پیش‌پرداخت \S*٪[^.؛]*|پرداخت [^.؛]*٪[^.؛]*|پرداخت مرحله[^.؛]*)/);a=para(m?"پرداخت: "+esc(m[0])+".":"برنامهٔ پرداخت این پروژه روی سایت ثبت نشده؛ پشتیبانی کتبی اعلام می‌کند.")}
 else if(/(هزینه|مالیات|خرج)/.test(n)&&p.min)a=costText(p.min);
 else if(/(اجاره|بازده|سود)/.test(n)&&p.min)a=rentText(p.min);
 else if(/تحویل|کی (اماده|تموم)/.test(n))a=para("وضعیت: "+dTxt(p)+". تاریخ را در قرارداد با جریمهٔ تأخیر بنویسید.");
 else if(/(امکانات|استخر|پارکینگ|مشخصات|انرژی)/.test(n))a=para(d(/امکانات|کیفیت|ویژگی/)||d(/مشخصات/)||"فهرست امکانات روی سایت ثبت نشده؛ از پشتیبانی بپرسید.");
 else if(/(گلدن|اقامت|پاسپورت)/.test(n))a=para("<b>"+esc(p.gvL.fa)+"</b>. "+esc(p.gvX))+para("تأیید نهایی با وکیل اقامت است، پیش از بیعانه.");
 else if(/(قیمت|چنده|متراژ|چند متر|خواب|واحد|طبقه)/.test(n)&&av.length)a=para(`${fa(p.nAv)} واحد موجود، ارزان‌ترین‌ها:`)+`<ul class="ai-l">${av.slice(0,5).map(u=>`<li>${[bedT(u[1])||esc(u[0]),u[2]?grp(u[2])+" متر":"",u[5]?"طبقهٔ "+esc(u[5]):"",`<b>${eur(u[3])}</b>`].filter(Boolean).join(" · ")}</li>`).join("")}</ul>`;
 else a=para(`${p.min?"از <b>"+eur(p.min)+"</b>"+(p.max>p.min?" تا "+eur(p.max):""):"قیمت با استعلام"} · ${esc(p.size.fa)} · ${fa(p.beds)==="۰"?"استودیو":fa(p.beds)+" خواب"} · ${dTxt(p)} · ${fa(p.nAv)} واحد موجود`)+(d(/موقعیت/)?para(d(/موقعیت/)):"")+para(esc(p.gvL.fa)+".");
 const c=p.code;return{h:`<p>${link(p)} · <b>${esc(p.name.fa)}</b>، ${esc(p.loc.fa)}</p>`+a,chips:[`واحدها و قیمت ${c}`,`گلدن ویزای ${c}`,`هزینهٔ خرید ${c}`,"بازدید از پروژه"],topic:"project"}}

/* ---------- quick calculations ---------- */
function costText(e,q){const y=Date.now()>=Date.UTC(2027,6,1),K=window.ETCCOST,m=String(q||"").match(/(\d{1,2}) ?نفر/),n=m?Math.min(12,Math.max(1,+m[1])):2,r=K.rows(e,n,y),k=x=>grp(Math.round(x))+" یورو",tr=(a,b)=>`<tr><th>${a}</th><td>${b}</td></tr>`,part=(g,t)=>r.filter(x=>x.g===g).map(x=>tr(x.fa,k(x.v))).join("")+tr("<b>"+t+"</b>","<b>"+k(K.sum(r,g))+"</b>"),gv=r.some(x=>x.g==="gv");
 return para(`هزینه‌های تقریبی خرید ملک ${eur(e)}:`)+`<table class="ai-tb">${part("buy","جمع خرید و انتقال")}${gv?part("gv","جمع پروندهٔ گلدن ویزا، "+(n===1?"یک نفر":fa(n)+" نفر")):""}${tr("<b>جمع کل با قیمت ملک</b>","<b>"+k(e+K.sum(r))+"</b>")}</table>`+para(`مبالغ تقریبی‌اند و مالیات بر اساس ارزش مالیاتی ملک حساب می‌شود. هزینهٔ خانوادهٔ بیش از دو نفر جداگانه و دقیق محاسبه می‌شود.${y?"":` اگر سند بعد از اول ژوئیهٔ ۲۰۲۷ امضا شود، مالیات خریدار غیراروپاییِ غیرمقیم حدود ${k(e*.1545)} می‌شود.`} رقم نهایی را وکیل پیش از سند می‌دهد.`)}
const rentText=e=>para(`برآورد اجارهٔ بلندمدت ملک ${eur(e)}: حدود <b>${grp(Math.round(e*.03/12/10)*10)} تا ${grp(Math.round(e*.05/12/10)*10)} یورو در ماه</b> (بازده ناخالص ۳ تا ۵ درصد).`)+para("مالیات، شارژ، مدیریت و ماه‌های خالی از آن کم می‌شود. این برآورد بازار است، نه تضمین. اجارهٔ کوتاه‌مدت با ملک گلدن ویزا ممنوع است.");
function calc(q,n){
 if(/ساعت (چنده|چند است|اتن|یونان)|الان ساعت/.test(n)&&!/اختلاف|کاری/.test(n))return{h:para("ساعت آتن الان <b>"+new Intl.DateTimeFormat("fa-IR",{timeZone:"Europe/Athens",hour:"2-digit",minute:"2-digit"}).format(new Date())+"</b> است.")};
 const am=amounts(n).filter(a=>a.c||a.mul),B=big(n);
 if(/(چند|چقدر|به|خبر از|وضع|وضعیت|بازار) ?(تومن|تومان|دلار|یورو)|تبدیل (کن|یورو|دلار|تومن)|معادل|(قیمت|نرخ) (دلار|یورو|ارز)|(دلار|یورو) (امروز|چنده|چند)/.test(n)&&!/(اجاره|بازده|سند|خونه|خانه|ملک)/.test(n)){
  const a=am.find(x=>x.c)||am[0]||{v:1,c:"eur"},e=toEur(a),o=[];if(a.c&&a.c!=="eur")o.push("<b>"+(e<100?fa(e.toFixed(2)):grp(e))+" یورو</b>");if(a.c!=="irt")o.push("<b>"+tmn(e*R.eurirt)+"</b>");if(a.c!=="usd")o.push("<b>"+(e<100?fa((e*R.eurusd).toFixed(2)):grp(e*R.eurusd))+" دلار</b>");
  return{h:para(`${a.c==="irt"?tmn(a.v):grp(a.v)+" "+CN[a.c||"eur"]} حدود ${o.join(" یا ")} است.`)+para(R.live?"با نرخ امروز بازار آزاد؛ نرخ صرافی هنگام انتقال کمی فرق دارد.":"با نرخ مرجع سایت؛ نرخ روز را از صرافی بپرسید."),chips:e>=5e4?["با "+eur(Math.round(e/1e4)*1e4)+" چه می‌شود خرید؟",...GEN.slice(0,2)]:GEN.slice(0,3),topic:"fx"}}
 let m=n.match(/(\d{1,2}) سال/);
 if(m&&/(پسر|دختر|بچه|بچم|فرزند)/.test(n)&&/(پاسپورت|اقامت|با من|همراه|گلدن|کارت|میگیره|شامل)/.test(n)&&!/خرید قبل|ساخت/.test(n)||m&&/^(پسرم|دخترم|بچم|بچهم|فرزندم) \d+ سال/.test(n)&&n.split(" ").length<5){const g=+m[1];M.t=byId(g>=21?"012-03":g>=20?"012-02":"012-01");
  return{h:para(g>=21?`فرزند ${fa(g)} ساله دیگر همراه پروندهٔ شما ثبت نمی‌شود. اگر قبلاً با شما کارت داشته، تا ۲۴ سالگی می‌تواند اقامت مستقل بگیرد؛ وگرنه تحصیل یا سرمایه‌گذاری خودش راه اوست.`:`بله، فرزند مجرد ${fa(g)} ساله در پروندهٔ گلدن ویزای شما جا دارد (سقف، زیر ۲۱ سال است).${g>=19?" چون به ۲۱ سالگی نزدیک است، خرید و ثبت درخواست را عقب نیندازید.":""}`)+srcLine("gv"),chips:[NQ.docs,"تمدید فرزند پس از ۲۱ سالگی",...GEN.slice(1,2)],topic:"calc"}}
 m=n.match(/(\d{1,3}) روز.{0,20}(موندم|بودم|ماندم|استفاده)/);
 if(m&&/(چند|چقدر|دیگه|باقی|میتونم)/.test(n)){const d=+m[1];return{h:para(d<90?`اگر این ${fa(d)} روز در ۱۸۰ روز اخیر بیرون از یونان و داخل شنگن بوده، حدود <b>${fa(90-d)} روز</b> دیگر باقی مانده است.`:`سقف سفر در بقیهٔ شنگن ۹۰ روز در هر ۱۸۰ روز است؛ با ${fa(d)} روز، سهم شما تمام شده است.`)+para("روز ورود و خروج هر دو حساب می‌شوند. روزهای داخل یونان با کارت یونان در این سقف نمی‌آید."),chips:["سفر به فرانسه با کارت یونان"],topic:"calc"}}
 if(am.length>1&&/(اجاره|بازده)/.test(n)){const u=am.map(toEur).sort((a,b)=>b-a),pr=u[0],r=u[1];if(pr>3e4&&r>50&&r<pr/15){const y=/سالانه|سالی/.test(n)?r:r*12;return{h:para(`بازده ناخالص حدود <b>${fa((y/pr*100).toFixed(1))}٪</b> در سال است و اصل پول تقریباً در ${fa((pr/y).toFixed(1))} سال برمی‌گردد.`)+para("بعد از مالیات، شارژ و ماه خالی، خالص آن کمتر می‌شود."),chips:["مالیات درآمد اجاره","بازده سالانه پس از مالیات"],topic:"calc"}}}
 if(B.length===1&&/(هزینه|مالیات|خرج|جانبی)/.test(n)&&!/زندگی|ماهانه|هدیه|ارث|زیر |پروژه|بودجه کل/.test(n))return{h:costText(B[0].e,n),chips:["با "+eur(B[0].e)+" چه می‌شود خرید؟","تغییرات تازهٔ قانون"],topic:"calc"};
 if(B.length===1&&/(اجاره|بازده|درامد)/.test(n)&&/(ملک|خونه|خانه|اپارتمان|سرمایه)/.test(n)&&!/(پروژه|دارید|نشون)/.test(n))return{h:rentText(B[0].e),chips:["مالیات درآمد اجاره","با "+eur(B[0].e)+" چه می‌شود خرید؟"],topic:"calc"};
 return null}
function refine(o){const z={...M.spec};Object.keys(o).forEach(k=>{if(o[k]!=null&&!(Array.isArray(o[k])&&!o[k].length)&&k!=="any")z[k]=o[k]});if(o.area)z.reg=null;if(o.reg)z.area=null;return z}
/* a budget or a shopping sentence without a code */
function shop(q,n){const o=spec(n),B=big(n);
 if(/(گزینه|مورد)\S* بیشتر|^(بیشتر|بقیه|بازم|باز هم)( نشون بده| نشان بده)?$/.test(n)&&M.spec&&!M.t){const L=find(M.spec).slice(4,10);return L.length?{h:para("گزینه‌های بعدی:")+list(L,M.spec,6),chips:["ارزان‌ترین پروژه",...GEN.slice(1,2),SUPQ]}:{h:para("گزینهٔ دیگری با این شرایط روی سایت نیست. بودجه یا محله را کمی تغییر دهید."),chips:GEN}}
 if(B.length&&/(سپرده|بیعانه|جریمه|حقوق|هدیه|ارث|اوراق|صندوق|استارت|وام|معافیت|بیمه|پرونده \d)/.test(n))return null;
 if(M.spec&&M.spec.any&&!B.length&&n.split(" ").length<5&&!/(پروژه|خونه|خانه|ملک|واحد|دارید|دارین)/.test(n)&&(o.bed!=null||o.area||o.reg||o.ready||o.sort||o.feat.length||o.szMin||o.szMax||o.gv&&/فقط/.test(n)))return live(refine(o),null,q);
 if(/(\d+ متری|\d خوابه?|استودیو)\S* .{0,12}(چند|چنده|چقدر)/.test(n)){o.sort="cheap";return live(o,null,q)}
 const thing=/(پروژه|واحد|خونه|خانه|ملک|اپارتمان|ویلا|استودیو|لوفت|پنت هاوس|مزونت|دوبلکس|خواب|فایل|گزینه)/.test(n),want=/(دارید|دارین|داری|موجود|نشون|نشان|معرفی|پیشنهاد|میخوام|میخواهم|میخواستم|دنبال|لیست|سراغ|چیا|هست( |$))/.test(n);
 const legal=/(سند|قانون|مالیات|تمدید|جریمه|مستاجر|بفروشم|فروختم|ارث|طلاق|رهن|توقیف|مجوز|اقامت با|شراکت|شریک|مشترک|مهندس|بازسازی|(^| )(نم|برق|اب|گاز|حق)( |$)|بیمه|کار کنم|رسیده|چه شرایط|چطور|چجوری|مراحل|دزد|حیوان|پلیس)/.test(n);
 if(/^(پروژه|پروژهها|لیست پروژهها|پروژههاتون|ملک|خونه|خونه میخوام|خانه میخواهم|ملک میخوام|فایلها)$/.test(n)||(/^(پروژه|خونه|خانه|ملک)\S* (چی |چیا )?(دارید|دارین|داری)$/.test(n))){M.spec=o;const L=find({});M.list=L.map(x=>x.p.code);return{h:para(`${fa(P.length)} پروژه روی سایت است؛ شروع قیمت از ${eur(L[0].u[0][3])}. بودجه یا محله را بنویسید تا دقیق‌تر پیدا کنم. چند نمونه:`)+list(L.filter((x,i)=>i%Math.ceil(L.length/4)===0),{},4),chips:["تا ۲۵۰ هزار یورو","پروژه‌های آمادهٔ تحویل","خانه در گلیفادا","با استخر"]}}
 if(B.length===1&&!legal&&B[0].e<MINP&&!/(اجاره|ماهی|ماهانه|حقوق|درامد|بیعانه|پیش پرداخت|هزینه)/.test(n)&&/(دارم|داریم|بودجه|پول|سرمایه|خرید|بخرم|گیرم|میشه|اقامت)/.test(n)){M.t=null;const L=find({sort:"cheap",feat:[]});return{h:para(`${B[0].c&&B[0].c!=="eur"?`این مبلغ حدود <b>${eur(Math.round(B[0].e/1e3)*1e3)}</b> است. `:""}ارزان‌ترین واحد روی سایت از ${eur(MINP)} شروع می‌شود و کمترین حد گلدن ویزا ۲۵۰ هزار یورو است.`)+para("اگر می‌توانید بودجه را بیشتر کنید، ارزان‌ترین گزینه‌ها این‌هاست:")+list(L,{},3),chips:["راه‌های اقامت بدون خرید ملک","خرید قسطی",SUPQ],topic:"low"}}
 if(B.length&&!legal&&(/(دارم|داریم|بودجه|پول|سرمایه|با|تا|زیر|بین|چی|چه|کجا)/.test(n)||qtok(n).o.filter(w=>w!=="یورو").length<1||thing))return live(o,null,q);
 if(!o.any)return null;
 if(!legal&&(thing&&(want||o.bedMin||o.feat.length||o.sort||o.bed!=null||o.area||o.reg||o.ready)||want&&(o.area||o.bed!=null||o.ready||o.sort)||o.bed!=null&&n.split(" ").length<4||o.sort&&thing||/^پروژه/.test(n)||/^(با |دارای )?(استخر|ویوی? دریا|باغ|پارکینگ)$/.test(n)))return live(o,null,q);
 if(M.spec&&!M.t&&!legal&&n.split(" ").length<6&&(o.bed!=null||o.area||o.reg||o.ready||o.sort||o.feat.length||o.szMin||o.szMax)&&/(ش|ی|چی|ها|باشه|فقط|بده|ترین|خوابه?|اماده|در|تو)( |$)/.test(n))return live(refine(o),null,q);
 return null}

/* ---------- small talk, safety ---------- */
const ME="من هوش مصنوعی سایت یوروتورک کپیتال هستم";
const hello=(c)=>{const h=+new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Tehran",hour:"2-digit",hour12:false}).format(new Date())%24;return c==="day"?(h<11?"صبح بخیر":h<17?"وقت بخیر":h<20?"عصر بخیر":"شب بخیر"):"سلام"};
const nm=()=>{const x=C.name&&C.name();return x?" \u2068"+esc(x)+"\u2069":""};
const hi=()=>para(`سلام${nm()}، خوبید؟ ${ME}.`)+para("دربارهٔ اقامت، خرید ملک، هزینه‌ها یا زندگی در یونان هر سؤالی دارید، راحت بپرسید.");
function talk(q,n){const w=n?n.split(" ").length:0,R1=(h,c)=>({h:h.startsWith("<")?h:para(h),chips:c||GEN,topic:"talk"});
 if(!n)return R1(/[\p{Extended_Pictographic}]/u.test(q)?"در خدمتم. دربارهٔ یونان چه چیزی می‌خواهید بدانید؟":"سؤالتان را بنویسید؛ مثلاً «با ۴۰۰ هزار یورو اقامت می‌گیرم؟»");
 if(/^(سلا+م+|درو+د|hi+|hello|hey|salam|slm|سلم|یاسو|yasas|yassou|kalimera|الو|هلو|(وقت|روز|شب|صبح|عصر|ظهر) (تون |شما )?بخیر)( |$)/.test(n)&&w<7){const rest=n.replace(/^(سلا+م+|درو+د|hi+|hello|hey|salam|slm|سلم|یاسو|yasas|yassou|kalimera|الو|هلو|(وقت|روز|شب|صبح|عصر|ظهر) (تون |شما )?بخیر)/,"").replace(/(^| )(سلام|علیکم|جان|عزیز|دوست|من|به|شما|وقت|بخیر|خوبی|خوبید|خوبین|چطوری|چطورید|حالت|حالتون|چطوره|خوبه|چه|خبر|خسته|نباشید|نباشی|هوش|مصنوعی|ربات|روز|شب|و|احوال)(?= |$)/g,"").replace(/(^| )(سلام|علیکم|جان|عزیز|دوست|من|به|شما|وقت|بخیر|خوبی|خوبید|خوبین|چطوری|چطورید|حالت|حالتون|چطوره|خوبه|چه|خبر|خسته|نباشید|نباشی|هوش|مصنوعی|ربات|روز|شب|و|احوال)(?= |$)/g,"").trim();
  if(!rest){const how=/(خوبی|خوبید|خوبین|چطور|حال|چه خبر|احوال)/.test(n),tired=/خسته/.test(n);if(M.hi&&!how)return R1("سلام دوباره. بفرمایید، سؤالتان چیست؟");M.hi=1;
   if(how||tired)return R1(para(`سلام${nm()}، ${tired?"ممنون، سلامت باشید":"ممنون، خوبم. امیدوارم شما هم خوب باشید"}. ${ME}.`)+para("چه کمکی از من برمی‌آید؟ اقامت، خرید ملک یا زندگی در یونان؟"));
   if(/بخیر/.test(n))return R1(para(`${hello("day")}${nm()}. ${ME}.`)+para("دربارهٔ اقامت، خرید ملک یا زندگی در یونان چه چیزی می‌خواهید بدانید؟"));return R1(hi())}}
 if(/^(خوبی|خوبید|خوبین|چطوری|چطورید|حالت|حالتون|چه خبر|چخبر|احوال)/.test(n)&&w<6&&!/(دلار|یورو|قیمت|پرونده|بازار)/.test(n))return R1("ممنون، خوبم. امیدوارم شما هم خوب باشید. دربارهٔ یونان چه کمکی می‌توانم بکنم؟");
 if(/^(خسته نباشی)/.test(n)&&w<5)return R1("ممنون، سلامت باشید. در خدمتم؛ سؤالتان را بنویسید.");
 if(/^(خیلی |باشه |خب |اوکی |ok |عالی )?(ممنون|مرسی|تشکر|مچکرم|متشکر|دستت|دمت|سپاس|عالی بود|thanks|thank|thx|merci|لطف)/.test(n)&&w<8)return R1("خواهش می‌کنم. اگر سؤال دیگری داشتید، همین‌جا هستم.");
 if(/^(خداحافظ|خدافظ|خدانگهدار|بای|bye|فعلا|شب خوش|به امید دیدار)( |$)/.test(n)&&w<5)return R1("خدانگهدار. هر وقت سؤالی بود، در خدمتم.",[]);
 if(/^(عالی|عالیه|خوبه|باشه|اوکی|ok|okay|اوکیه|حله|فهمیدم|متوجه شدم|چه خوب|چه عالی|جالبه|درسته|خب|خوب|اها|آها|اهان)$/.test(n))return R1("خوب است. اگر بخواهید ادامه می‌دهیم؛ یکی از این‌ها را بزنید یا سؤالتان را بنویسید.",M.t?chipsFor(M.t,M.f):GEN);
 if(/^(اره|بله|بلی|yes|اوهوم)$/.test(n))return M.t&&M.t.d!=="co"?R1("کدام بخش را بیشتر توضیح بدهم؟",chipsFor(M.t,M.f)):R1("بسیار خوب. دقیق‌تر بفرمایید دربارهٔ چه موضوعی: اقامت، خرید ملک، هزینه‌ها یا زندگی در یونان؟");
 if(/^(نه|نخیر|no|هیچی|هیچ|بیخیال|ولش کن|مهم نیست)$/.test(n))return R1("باشه. هر وقت سؤالی بود، همین‌جا بنویسید.");
 if(/^(ها|چی|چیه|یعنی چی|یعنی چه|متوجه نشدم|نفهمیدم|واضح تر بگو|ساده تر بگو|ساده بگو)$/.test(n)&&!M.t)return R1("دربارهٔ کدام موضوع توضیح بدهم؟");
 if(/^(تست|test|امتحان|آزمایش|ازمایش)$/.test(n))return R1("کار می‌کنم. یک سؤال واقعی دربارهٔ یونان بپرسید تا جواب بدهم.");
 if(/(تو|شما) (رباتی|ربات هستی|ادمی|انسانی|کی هستی|کی هستید|هوش مصنوعی|چی هستی)|^(ربات|رباتی|ادمی|کی هستی|تو کی|شما کی|اسمت|اسم شما|هوش مصنوعی|خودتو معرفی|خودت رو معرفی|chatgpt|چت جی پی تی)|(ادم|انسان) واقعی|who are you/.test(n)&&w<9)return{h:para(`${ME}؛ انسان یا وکیل نیستم.`)+para("دربارهٔ یونان جواب می‌دهم و پروژه‌های سایت را بر اساس بودجهٔ شما پیدا می‌کنم. اگر بخواهید با کارشناس صحبت کنید، از این‌جا وصل می‌شوید:")+supBtns(""),chips:GEN.slice(0,3),topic:"talk"};
 if(/(چی|چه).{0,8}(بلدی|کمکی|میدونی)|چیکار (میکنی|میتونی|بلدی)|^(کمک|راهنما|راهنمایی|منو|help|کمکم کن|کمک میخوام|سوال دارم|یه سوال|سوال داشتم|یه سوال دارم|راهنمایی میخوام)$/.test(n)&&w<8)return R1(/سوال/.test(n)?"بفرمایید، سؤالتان را بنویسید.":"می‌توانم شرایط اقامت و گلدن ویزا، مدارک، هزینه‌ها و مالیات را توضیح بدهم، با بودجه و محلهٔ شما پروژه پیدا کنم، دو پروژه را مقایسه کنم و یورو را به تومان تبدیل کنم.");
 if(/(عوضی|احمق|بیشعور|بی شعور|خنگ|چرت|مزخرف|کصشر|کسشر|گوه|کیر|لعنتی|خیلی بدی|بدرد نمیخوری|به درد نمیخوری|بی ?فایده|fuck|نفهم)/.test(n)&&w<8)return R1("متوجهم که جواب به کارتان نیامده. سؤال را یک بار دیگر، کمی دقیق‌تر بنویسید تا درست جواب بدهم؛ یا مستقیم با پشتیبانی صحبت کنید.",[...GEN.slice(0,2),SUPQ]);
 if(/(دوستت دارم|عاشقتم|ازدواج میکنی|باهوشی|خوشگلی|بامزه)/.test(n)&&w<6)return R1("لطف دارید. من بیشتر به کار سؤال‌های یونان می‌آیم؛ بفرمایید.");
 if(/^(خنده|هه|ها ها|خخ+|لول|lol|haha)/.test(n)&&w<4)return R1("امیدوارم روز خوبی داشته باشید. سؤالی دربارهٔ یونان دارید؟");
 return null}
/* things that have nothing to do with Greece or property */
const OFF=/(?:^| )(فوتبال|پرسپولیس|استقلال( |$)|رئال|بارسا|جوک|لطیفه|شعر|اهنگ|موسیقی|فیلم سینما|سریال|دستور پخت|اشپزی|قورمه|کیک|رژیم غذا|لاغر|فال|طالع|خواب دیدم|برنامه نویسی|پایتون|python|جاوا|کد بزن|ریاضی|مشق|انشا|رییس جمهور|انتخابات|ترامپ|پوتین|گوشی|ایفون|سامسونگ|لپ تاپ|بازی( |$)|گیم( |$)|پیتزا|ماه تولد|عشق|دوست دختر پیدا|هوای تهران|بورس تهران|طلا (امروز|چنده)|سکه|(امروز )?(چندمه|چند شنبه)|\d+ ?[+×x] ?\d+)/;
function safe(n){
 if(/(خودکشی|خودمو بکشم|خودم رو بکشم|نمیخوام زنده|میخوام بمیرم)/.test(n)){if(C.crisis)C.crisis();return{h:para("خیلی متأسفم که این‌قدر سخت می‌گذرد. لطفاً همین حالا با کسی که به او اعتماد دارید صحبت کنید یا کنارش بمانید. در ایران ۱۲۳ (اورژانس اجتماعی) و در یونان و اروپا ۱۱۲ پاسخ می‌دهند. این مهم‌تر از هر پرونده‌ای است."),chips:[]}}
 if(/(جعلی|تقلبی|فیک|قلابی|صوری|(^| )الکی( |$))/.test(n)&&!/(تشخیص|بفهمم|مطمین|نباشه|بدونم|گزارش|شکایت|بهم دادن|کلاهبردار|از کجا|دادن بهم)/.test(n)||/(رشوه|دور زدن (قانون|تحریم)|دور بزنم|پولشویی|قاچاق|غیر ?قانونی (برم|رد بشم|کار کنم|بمونم)|بدون اینکه بفهمن|قیمت \S*سند\S* کمتر)/.test(n))return{h:para("در این کار کمک نمی‌کنم. مدرک یا قیمت غیرواقعی و مسیر غیرقانونی می‌تواند به رد پرونده، جریمه و ممنوعیت ورود برسد.")+para("بگویید هدفتان چیست و الان چه مدرک و بودجه‌ای دارید تا راه قانونی را بگویم."),chips:["گلدن ویزای یونان","بررسی قانونی انتقال از ایران",SUPQ],topic:"safe"};
 return null}

/* ---------- company ---------- */
const CO=/(کلاه ?بردار(ید|ین|ی)? (ن?یستید|ن?یستین|هستید)|(قرارداد|معامله) (ببندم|ببندیم|امضا) .{0,8}(شما|شمایی)|(با شما|باهاتون) .{0,14}قرارداد|شرکت (شما|تون|یوروتورک|یوروترک)|شرکتتون|تیم (شما|تون)|تیمتون|یورو ?تورک|یورو ?ترک|euroturk|پشتیبان|مشاور(تون|ای شما| شما)|مشاوره( |$)|کارشناس(تون|ای شما| شما)|(دفتر|نمایندگی|شعبه)(تون| شما)|(قرارداد|قراردادم) با شما|از شما (شکایت|راضی|ناراضی|خرید)|(به|با) شما (اعتماد|تماس|زنگ|حرف|صحبت|پیام)|بهتون (اعتماد|زنگ)|باهاتون|شما (کلاهبردار|معتبر|مجوز|چقدر میگیر|چند میگیر|تضمین|چند ساله|دفتر|چه خدمات|تخفیف|ضمانت|پول\S* پس)|(مدیر|رییس)(تون| شما| شرکت)|(حق الزحمه|کارمزد|کمیسیون|تعرفه)(تون| شما|اتون)|تخفیف|تیکت|واتساپ|(شماره|تلفن) (تماس|تون|شما|بدید|بدین)|شمارتون|(گفتید|گفته بودید|قول داد)|(رزرو|کنسل|لغو) بازدید|بازدید (از )?(پروژه|حضوری|تصویری|ویدیویی|انلاین)|(بیام|از نزدیک|حضوری) ببین|(مستقیم|خودم) .{0,8}از سازنده|از سازنده مستقیم|بدون واسطه|کلاه ?بردار(ید|ین)|با (یه )?(ادم|کارشناس|نفر) (حرف|صحبت)|اپراتور|پیام تبلیغاتی|(اطلاعات|شماره|حساب)\S* (رو |و )?(پاک|حذف) کنید|استخدام (دارید|میکنید)|همکاری با شما)/;
/* the two office addresses, word for word as in the footer and on /contact/ */
const officeP=()=>`<p><b>دفتر تهران:</b> شهرک غرب، بلوار فرحزادی، بلوار دریا، بین فرحزادی و پاکنژاد، پلاک ۲۳۲، واحد ۲</p><p><b>دفتر آتن:</b> <span dir="ltr">58 Xanthou Street, Elliniko, Athens, Greece</span></p>`+para("ساعت کار و قرار حضوری را پیش از آمدن با پشتیبانی هماهنگ کنید.");
function company(q,n){
 if(/(معتبر|کلاه ?بردار|اعتماد|مجوز دارید|ثبت شد|واقعی هستید)/.test(n))return{h:para("سؤال درستی است. پیش از هر پرداخت، مدارک ثبت شرکت و قرارداد خدمات را از پشتیبانی بخواهید، با وکیل مستقل خودتان چک کنید و پول را فقط بانکی و با رسید بدهید.")+supBtns(q),chips:GEN.slice(0,3),topic:"co"};
 if(/(دفتر|نمایندگی|شعبه|ادرس شما|ساعت کار)/.test(n))return{h:officeP()+supBtns(q),chips:GEN.slice(0,3),topic:"co"};
 if(/از سازنده|بدون واسطه/.test(n)&&/(مستقیم|خودم|واسطه)/.test(n))return{h:para("خرید مستقیم از سازنده هم قانونی است. در آن حالت بررسی سند، مقایسهٔ واحدها، ترجمه و پیگیری اقامت با خودتان است. اگر دو پیشنهاد دارید، قیمت، شرایط پرداخت و مدارک هر دو را کتبی کنار هم بگذارید.")+supBtns(q),chips:GEN.slice(0,3),topic:"co"};
 const b=search(n,t=>t.d==="co").list[0];if(b&&b.s>5)return compose(b.d.t,null,q);
 M.t=byId("100-05");return{h:para("این موضوع مربوط به خود شرکت است و جواب دقیقش را پشتیبانی می‌دهد. یک پیام کوتاه بفرستید؛ اگر کد پروژه یا شمارهٔ تیکت دارید، همان را هم بنویسید.")+supBtns(q),chips:GEN.slice(0,3),topic:"co"}}

/* ---------- answer for a topic ---------- */
function compose(t,f,q){if(f==="family"&&grpOf(t.d)==="RES"){const n=norm(q),x=byId(/(بچه|فرزند|پسر|دختر)/.test(n)?"012-01":/(پدر|مادر|والد)/.test(n)?"013-01":"011-01");if(x)return compose(x,null,q)}
 if(t.d==="area"){const a=AR.find(a=>a.i===t.i);return areaAns(a,f&&A.F.AREA[f]!==undefined||/^(بودجه|اقامت|دسترسی|مدرسه|پزشکی|خانواده|نوساز|list)$/.test(f||"")?f:null)}
 const again=M.t===t;M.t=t;M.f=f;M.spec=null;const ft=f&&f!=="urgent"?facet(t.d,f):null;
 if(t.d==="co")return{h:para(ft||t.a)+supBtns(q),chips:chipsFor(t,f),topic:t.i,facet:f};
 const urgent=f==="urgent"||t.d==="rej"||t.d==="emer";let h="";
 if(urgent&&!M.urg)h+=`<p class="ai-urg">${t.d==="emer"?"اگر در خطر هستید، اول با ۱۱۲ تماس بگیرید.":"این موضوع مهلت دارد. تاریخ ابلاغ را همین حالا یادداشت کنید و امروز با وکیل مهاجرت یونانی صحبت کنید."}</p>`;M.urg=urgent;
 if(ft)h+=para(ft)+(again?"":`<p class="ai-core"><b>${esc(t.t)}:</b> ${t.a}</p>`);
 else if(again&&f==="duration")h+=para(byId("G-05").a);
 else h+=para(t.a);
 return{h:h+srcLine(t.d),chips:chipsFor(t,f),topic:t.i,facet:f}}
/* ---------- conversation: who am I, everyday talk, reactions to the last answer, guided start ---------- */
const CH={say:"",last:null,wiz:null,told:[]};/* say: last question that was answered, wiz: guided start */
let q0="";
const START=["برای اقامت اروپا","برای سرمایه‌گذاری","برای زندگی با خانواده","برای کار یا تحصیل"],WB=["تا ۲۵۰ هزار یورو","۲۵۰ تا ۴۰۰ هزار یورو","۴۰۰ تا ۸۰۰ هزار یورو","بالای ۸۰۰ هزار یورو","هنوز نمی‌دانم"];
const WHO="من هوش مصنوعی سایت یوروتورک کپیتال هستم. انسان یا وکیل نیستم، ولی دربارهٔ اقامت و گلدن ویزا، خرید ملک، هزینه‌ها، مالیات و زندگی در یونان راهنمایی‌تان می‌کنم و با بودجهٔ شما پروژه پیدا می‌کنم.";
const ABOUT="یوروتورک کپیتال یک تیم فارسی‌زبان مشاورهٔ املاک و سرمایه‌گذاری است که در خرید ملک و گرفتن اقامت یونان کنار شماست: از مشاوره و انتخاب ملک تا قرارداد، سند و پروندهٔ اقامت با وکیل.";
const HELP=`<p>این کارها از من برمی‌آید:</p><ul class="ai-l"><li>توضیح راه‌های اقامت، گلدن ویزا، مدارک، هزینه و زمان</li><li>پیدا کردن پروژه با بودجه، محله و تعداد خواب</li><li>مقایسهٔ پروژه‌ها و محله‌ها</li><li>حساب هزینهٔ خرید، بازده اجاره و تبدیل یورو به تومان</li><li>جواب سؤال‌های زندگی، مدرسه، درمان و کار در یونان</li></ul>`;
const CAN=["از کجا شروع کنم؟","پروژه‌های سایت را نشان بده",...GEN.slice(0,2)];
const spread=k=>{const L=find({});return L.filter((x,i)=>i%Math.ceil(L.length/k)===0)};
const showAll=t=>{const L=find({});M.t=null;M.spec=spec("");M.list=L.map(x=>x.p.code);return{h:para(t||`${fa(P.length)} پروژه روی سایت است؛ شروع قیمت از ${eur(L[0].u[0][3])}. چند نمونه از بودجه‌های مختلف:`)+list(spread(4),{},4)+para("بودجه یا محله را بنویسید تا دقیق‌تر پیدا کنم."),chips:["تا ۲۵۰ هزار یورو","پروژه‌های آمادهٔ تحویل","ارزان‌ترین پروژه",SUPQ],topic:"live"}};
const priceAns=()=>({h:para(`قیمت پروژه‌های سایت از ${eur(MINP)} شروع می‌شود. هزینهٔ جانبی خرید هم با کمیسیون مشاور حدود ۹٪ است.`)+para("بودجه یا محلهٔ موردنظرتان چیست؟"),chips:["تا ۲۵۰ هزار یورو","با ۴۰۰ هزار یورو چه می‌شود خرید؟","هزینه‌های جانبی خرید",SUPQ],topic:"price"});
const wizard=lead=>{CH.wiz={s:1};return{h:para((lead||"")+"برای اینکه دقیق راهنمایی کنم، اول بگویید یونان را برای چه می‌خواهید؟"),chips:START,topic:"wizard"}};
const goalOf=n=>/(پاسپورت|شهروندی|تابعیت)/.test(n)?"cz":/(سرمایه|سود|اجاره دادن|درامد)/.test(n)?"inv":/(اقامت|گلدن|ویزا|اروپا)/.test(n)?"gv":/(کار|شغل|تحصیل|دانشگاه|درس)( |$)/.test(n)?"work":/(زندگی|خانواده|سکونت|بچه|مهاجرت)/.test(n)?"live":null;
function wizStep(q,n){const w=CH.wiz;if(!w)return null;CH.wiz=null;
 if(w.s===1){const g=n.split(" ").length<=6&&!big(n).length&&!/(چقدر|چند|چطور|چرا|چیه|کجا|کی |ایا|میشه|میتونم|مدارک)/.test(n)&&goalOf(n);if(!g)return null;
  if(g==="work"){const t=byId("001-05"),s=byId("019-02");M.t=t;return{h:`<p class="ai-core"><b>کار:</b> ${t.a}</p><p class="ai-core"><b>تحصیل:</b> ${s.a}</p>`,chips:["اقامت کاری","اقامت تحصیلی","راه‌های مهاجرت به یونان"],topic:t.i}}
  if(g==="cz"){const r=compose(byId("G-04"),null,q);return r}
  CH.wiz={s:2,g};return{h:para("خوب است. حدود بودجه‌تان چقدر است؟ عدد تقریبی هم کافی است."),chips:WB,topic:"wizard"}}
 const g=w.g;
 if(/نمی ?(دانم|دونم)|مطمین نیستم/.test(n)){M.t=byId("G-52");return{h:para("اشکالی ندارد. این عددها کمک می‌کند: گلدن ویزا از <b>۲۵۰ هزار یورو</b> با ملک تبدیل کاربری‌شده، از <b>۴۰۰ هزار یورو</b> بیرون از آتن و تسالونیکی، و از <b>۸۰۰ هزار یورو</b> در آتن شروع می‌شود. حدود ۹٪ هم هزینهٔ خرید دارد و پروندهٔ گلدن ویزا برای زوج حدود ۵٬۶۰۰ یورو است.")+para("هر وقت بودجه روشن شد بنویسید تا گزینه‌ها را نشان بدهم."),chips:["شرایط گلدن ویزای یونان","هزینه‌های جانبی خرید","ارزان‌ترین پروژه"],topic:"wizard"}}
 let hi=0,lo=0;const rg=n.match(/^(?:بین |از )?(\d{2,3}) (?:تا|و) (\d{2,3})/),bare=n.match(/^\D{0,24}?(\d{2,3})(?: تا)?(?: (?:دارم|یورو|بودجه))?$/),B=big(n);
 if(rg){lo=rg[1]*1e3;hi=rg[2]*1e3}else if(B.length)hi=Math.max(...B.map(a=>a.e));else if(bare)hi=bare[1]*1e3;else return null;
 if(/(بالای|بیشتر|به بالا)/.test(n)){lo=hi;hi=0}
 const o={feat:[],note:[],lo,hi,gv:g==="gv"?1:0};let L=find(o);if(!L.length){o.gv=0;L=find(o)}M.t=null;M.spec=o;M.list=L.map(x=>x.p.code);
 const s=g==="inv"?"برای درآمد اجاره، واحد کوچک نزدیک مترو یا دانشگاه معمولاً راحت‌تر اجاره می‌رود؛ اجارهٔ کوتاه‌مدت با ملک گلدن ویزا ممنوع است. سود را هیچ‌کس نمی‌تواند تضمین کند.":g==="live"?"برای زندگی خانواده، نزدیکی به مدرسه، مترو و درمان را اول نگاه کنید. برای زندگی در یونان به اقامت هم نیاز دارید.":"";
 return{h:(s?para(s):"")+para(status(hi||lo))+(L.length?para("پروژه‌های سایت که به بودجه‌تان می‌خورد:")+list(L,o,4):para(`ارزان‌ترین واحد سایت از ${eur(MINP)} شروع می‌شود و الان پروژه‌ای در این بودجه نیست.`))+(o.gv&&L.length?para("ادعای گلدن ویزا را سازنده اعلام کرده؛ پیش از بیعانه، وکیل باید مدرک آن را تأیید کند."):"")+supBtns("هدفم "+{gv:"اقامت",inv:"سرمایه‌گذاری",live:"زندگی"}[g]+" است و بودجه‌ام: "+q),chips:L.length?["گزینه‌های بیشتر",g==="inv"?"بازده سالانه پس از مالیات":"چه مدارکی لازم است؟","هزینه‌های جانبی خرید",SUPQ]:["راه‌های اقامت بدون خرید ملک","خرید اقساطی",SUPQ],topic:"wizard"}}
const firstS=h=>{const s=h.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().match(/^.{25,}?[.؛](?= |$)/);return s?s[0].replace(/؛$/,"."):h};
const nearT=(s,x)=>search(s).list.map(y=>y.d.t).filter(t=>t!==x&&t.d!=="co").slice(0,3).map(t=>t.t);
/* about the last answer: simpler, shorter, more, are you sure, that was wrong */
function react(q,n){const L=M.t,has=!!L&&CH.last===L;
 if(/^((خیلی )?(ممنون|مرسی) )?(نفهمیدم|متوجه (نشدم|نمیشم)|نمیفهمم|گیج شدم|یعنی چی|یعنی چه|منظورت چیه|منظورتون چیه|واضح نبود|خلاصه( بگو\S*| کن\S*)?|خلاصش\S*( بگو| چیه)?|(ساده|کوتاه|راحت|واضح) ?تر( بگو\S*| توضیح بده\S*)?|ساده بگو\S*|کوتاه بگو\S*)$/.test(n)){
  if(!has)return{h:para("کدام قسمت را روشن‌تر بگویم؟ موضوع را بنویسید تا کوتاه و روشن جواب بدهم."),chips:GEN};
  return{h:para("خلاصه‌اش این است:")+para("<b>"+esc(L.t)+":</b> "+firstS(L.a))+para("اگر جایی هنوز روشن نیست، همان قسمت را بپرسید."),chips:chipsFor(L,M.f),topic:L.i}}
 if(!(M.spec&&!L)&&/^((یه (کم|ذره)|یکم) )?((بیشتر|کامل تر|کاملتر|دقیق تر|دقیقتر)( توضیح\S*( بده\S*| بدید| بدین)?| بگو\S*)?|توضیح( بیشتر)?( بده\S*| بدید)|ادامه( بده\S*)?|دیگه چی|خب بعدش|بعدش چی|همین)$/.test(n)){
  if(!has)return{h:para("دربارهٔ چه موضوعی بیشتر بگویم؟"),chips:GEN};
  const ks=(NEXT[grpOf(L.d)]||[]).filter(k=>k!==M.f&&!CH.told.includes(L.i+k)).slice(0,2),x=ks.map(k=>[k,facet(L.d,k)]).filter(y=>y[1]);
  if(x.length&&L.d!=="gen"&&L.d!=="co"){CH.told=CH.told.concat(x.map(y=>L.i+y[0]));return{h:para("دربارهٔ «"+esc(L.t)+"» این‌ها هم مهم است:")+x.map(y=>`<p class="ai-core"><b>${NQ[y[0]]}</b> ${y[1]}</p>`).join("")+srcLine(L.d),chips:chipsFor(L,x[0][0]),topic:L.i}}
  const o=nearT(L.t,L);return{h:para("دربارهٔ «"+esc(L.t)+"» اصل مطلب همان بود. این موضوع‌های نزدیک هم به کارتان می‌آید، یا بگویید کدام بخش را دقیق‌تر بگویم."),chips:o.length?o:GEN,topic:L.i}}
 if(/^((واقعا|جدی|حتما|تو|الان) )?(مطمینی|مطمین هستی\S*|مطمینید|راست میگی\S*|درست میگی\S*|جدی میگی\S*|واقعا|جدی|درسته|راسته)$/.test(n)||/^(از کجا (میدونی|میگی|معلوم)\S*|منبعت\S*|منبع(ت|تون|ش)? (چیه|کجاست)|منبعتون\S*( چیه)?|(اطلاعات|حرف|جواب)\S* (درست|دقیق|معتبر|به ?روز|قابل اعتماد)\S*)$/.test(n)){
  const s=has&&srcLine(L.d);return{h:para("شرط‌ها و مبلغ‌های رسمی از منابع دولتی یونان گرفته شده و آخرین بررسی آن‌ها "+A.checked+" بوده است. قیمت پروژه‌ها از فهرست همین سایت می‌آید. قانون عوض می‌شود؛ پیش از پرداخت یا امضا، همان مورد را با وکیل یونانی چک کنید.")+(s||""),chips:has?chipsFor(L,M.f):GEN}}
 if(/^(نه )?((این|جوابت?|حرفت|جوابتون)\S* )?(اشتباه|غلط)\S*( گفتی\S*| میگی\S*| بود| است| جواب دادی)?$|^(جواب (درست|بهتر|منو) بده|جوابم(و)? ندادی|جواب (من|سوالم) این نبود|ربطی نداشت|چه ربطی داشت|بی ?ربط( بود)?|منظورم این نبود|اینو نپرسیدم|نه منظورم این نبود)$/.test(n)){
  const o=CH.say?nearT(CH.say,L):[];
  return{h:para("ببخشید که جواب به کارتان نیامد. "+(o.length?"منظورتان یکی از این‌ها بود؟ اگر نه، سؤال را با چند کلمهٔ بیشتر بنویسید.":"سؤال را با چند کلمهٔ بیشتر بنویسید؛ مثلاً نوع اقامت، محله یا بودجه."))+(o.length?"":supBtns(CH.say)),chips:o.length?o.concat(SUPQ):GEN,miss:CH.say?1:0}}
 if(/^((اره|بله|باشه|اوکی|اوکیه|ok|okay|yes|خب|خوبه|خوب|حله|چشم|اها|اهان|هوم|فهمیدم|متوجه شدم|عالیه|عالی|چه خوب|چه عالی|چه جالب|جالبه|درسته|گرفتم|که اینطور|اوهوم|اره بگو|بله بگو) ?){1,3}$/.test(n)){
  if(/بگو$/.test(n)&&has)return react(q,"بیشتر توضیح بده");
  return{h:para(has?"خوب است. دربارهٔ «"+esc(L.t)+"» اگر چیز دیگری لازم دارید، یکی از سؤال‌های پایین را بزنید یا خودتان بنویسید.":M.spec?"خوب است. اگر بخواهید با محله، تعداد خواب یا بودجهٔ دیگری هم می‌گردم.":"خوب است. هر سؤالی دارید بنویسید؛ اگر نمی‌دانید از کجا شروع کنید، قدم‌به‌قدم جلو می‌رویم."),chips:has?chipsFor(L,M.f):M.spec?["گزینه‌های بیشتر","ارزان‌ترین پروژه",SUPQ]:["از کجا شروع کنم؟",...GEN.slice(0,3)]}}
 if(/^(نه|نخیر|no|نمیخوام|نه (ممنون|مرسی)|هیچی|هیچ|هیچی ممنون|فعلا نه|بیخیال|ولش کن|مهم نیست|بعدا( میگم| میپرسم)?|(باید )?فکر (میکنم|کنم)\S*( .{0,18})?)$/.test(n))return{h:para("باشه. هر وقت خواستید همین‌جا بنویسید."),chips:GEN};
 return null}
const evalMath=s=>{const t=s.match(/\d+(?:\.\d+)?|[-+*/()]/g);if(!t)return null;let i=0;const e=()=>{let v=m();while(t[i]==="+"||t[i]==="-"){const o=t[i++],w=m();v=o==="+"?v+w:v-w}return v},m=()=>{let v=f();while(t[i]==="*"||t[i]==="/"){const o=t[i++],w=f();v=o==="*"?v*w:v/w}return v},f=()=>{if(t[i]==="("){i++;const v=e();i++;return v}if(t[i]==="-"){i++;return-f()}return parseFloat(t[i++])};const v=e();return i>=t.length&&isFinite(v)?v:null};
const num=v=>fa((Math.round(v*100)/100).toLocaleString("en-US").replace(/,/g,"٬"));
function sums(q,n){
 const raw=dig(q).replace(/[×xX]/g,"*").replace(/÷/g,"/").replace(/(\d)[,٬](?=\d{3})/g,"$1").replace(/[=؟?]|چند\S* ?(می ?شود|می ?شه|است)?|مساوی/g,"").replace(/ضربدر|ضرب در/g,"*").replace(/تقسیم بر/g,"/").replace(/به ?علاوه|بعلاوه/g,"+").replace(/منهای/g,"-").trim();
 if(/^[\d\s.+*/()-]+$/.test(raw)&&/\d\s*[-+*/]\s*\(?\d/.test(raw)&&!/^\d[\d\s-]{7,}$/.test(raw)&&!/^\d{2,4}[-/]\d{1,2}[-/]\d{1,4}$/.test(raw)&&!/^\d\s?\+\s?1$/.test(raw)){const v=evalMath(raw);if(v!==null)return{h:para("می‌شود <b>"+num(v)+"</b>."),chips:GEN,topic:"calc"}}
 const m=n.match(/^(\d+(?:\.\d+)?) ?(?:درصد|%|٪) ?(?:از )?(.+?)(?: (?:چقدر|چند)\S*.*| میشه.*)?$/);if(m&&/^(\d|(یک|دو|سه|چهار|پنج|صد|دویست|سیصد|چهارصد|پانصد|هشتصد) )/.test(m[2])){const a=amounts(m[2])[0];if(a&&a.v){const v=a.v*m[1]/100;return{h:para(num(+m[1])+"٪ از "+num(a.v)+" "+(a.c?CN[a.c]:"")+" می‌شود <b>"+num(v)+(a.c?" "+CN[a.c]:"")+"</b>."),chips:GEN,topic:"calc"}}}
 if(/^(امروز (چندمه|چند شنبه\S*|چه روزی\S*|چه تاریخی\S*)|(الان )?(چه روزیه|چندمه)|تاریخ امروز\S*( چیه| چنده)?|چند شنبه است)$/.test(n)){const d=new Date(),o={timeZone:"Europe/Athens",day:"numeric",month:"long",year:"numeric"};return{h:para("امروز <b>"+new Intl.DateTimeFormat("fa-IR",{timeZone:"Europe/Athens",weekday:"long"}).format(d)+"، "+new Intl.DateTimeFormat("fa-IR-u-ca-persian",{...o,year:undefined}).format(d)+"</b> است؛ به میلادی "+new Intl.DateTimeFormat("fa-IR-u-ca-gregory",o).format(d)+"."),chips:GEN,topic:"calc"}}
 return null}
/* [pattern, answer]. The patterns cover the whole message, so real questions about Greece never land here. */
const TALK=[
 [/^(کی|چه کسی) (باهام|با من|داره باهام) (حرف|چت|صحبت) \S+$/,()=>({h:para(WHO),chips:GEN})],
 [/^(خوبی|خوبید|خوبین|چطوری|چطورید|چطورین)( شما| تو)?$/,()=>({h:para("ممنون، خوبم. امیدوارم شما هم خوب باشید. دربارهٔ یونان چه کمکی می‌توانم بکنم؟"),chips:GEN})],
 [/^(میشه |لطفا |یه |یک )*(راهنمایی|راهنماییم|کمک|کمکم|مشورت)\S*( (میخوام|میخواستم|لازم دارم|کنی|کنید|کنین|کن|بده|بدید|بدین))*$|^(چجوری|چطور|چگونه|از کجا) (باید )?شروع (کنم|کنیم|میشه)$/,()=>wizard()],
 [/^(یه |یک )?(مشاور|مشاوره|کارشناس)( {0,1}(میخوام|میخواستم|لازم دارم|معرفی کنید))+$/,()=>({h:para("مشاورهٔ اولیه در واتساپ شروع می‌شود. هدف، بودجه و تعداد اعضای خانواده را بنویسید تا دقیق‌تر راهنمایی‌تان کنند.")+supBtns(""),chips:GEN})],
 [/^((خب|خوب|باشه|اوکی|حله|عالی|خیلی|بود|عالیه) )+(مرسی|ممنون|ممنونم|دمت گرم|دمتون گرم|دستت درد نکنه|تشکر)$/,()=>({h:para("خواهش می‌کنم. اگر سؤال دیگری داشتید، همین‌جا بنویسید."),chips:GEN})],
 [/^(تحویل )?(فوری|سریع)$|^(اماده تحویل|تحویل فوری)( دارید| میخوام| دارین)?$/,()=>live(spec("اماده تحویل"),null,q0)],
 [/^((تو|شما|یعنی|ببخشید) )*(یه |یک )?(وکیل|مشاور|ادمین|کارشناس|پشتیبان|پشتیبانی|املاکی|کارمند)(ی|ید|ین)?( هستی\S*| هستید| هستین)?$/,n=>/^(وکیل|مشاور|کارشناس|پشتیبان|پشتیبانی)$/.test(n)?null:({h:para("نه، من هوش مصنوعی سایت هستم، نه وکیل و نه مشاور انسانی. اطلاعات می‌دهم؛ برای تصمیم دربارهٔ پروندهٔ خودتان با مشاور یا وکیل صحبت کنید.")+supBtns(""),chips:GEN.slice(0,3)})],
 [/^(تو|شما)? ?(کی|چی) هستی\S* (و|از) .{2,30}$|^(شما |اینجا |این )?(چه|کدوم) (شرکتی|مجموعه ای|تیمی)\S*( هستی\S*| هستید| هستین| است)?$/,()=>({h:para(WHO)+para(ABOUT),chips:["چه کارهایی بلدی؟","پروژه‌های سایت را نشان بده",SUPQ]})],
 [/^(جواب (میدی|میدید|میدین|بده|بدید)|کسی (هست |نیست )?(جواب (بده|میده|نمیده)|اونجاست|هست|نیست)|چرا (انقدر |اینقدر )?(دیر |کند )?جواب (نمیدی|نمیدید|نمیدین|میدی|میدید)|چرا ساکتی|انلاینی|انلاین هستی\S*)$/,()=>({h:para("من همین‌جا هستم و هر ساعتی جواب می‌دهم. سؤالتان را بنویسید."),chips:GEN})],
 [/^((به )?نظر(ت|تون|شما|ت رو)( چیه| بگو| چی)?|نظر(ت|تون) (درباره|راجع به) (این|خرید|ملک)\S*( چیه)?|(تو |خودت )?(اگه )?(جای من )?بودی (چیکار|چی|کدوم).{0,20}|به نظرت (چیکار کنم|کدوم بهتره|چی بهتره|چی بخرم|کجا بخرم))$/,()=>{const w=wizard();return{...w,h:para("من نظر شخصی ندارم، ولی گزینه‌ها را با هدف و بودجهٔ شما می‌سنجم.")+w.h}}],
 [/^(لطفا )?(منو |من رو )?(به |با |وصلم کن به )?(یه |یک )?(ادم|انسان|نفر|کارشناس|مشاور|پشتیبان|پشتیبانی|اپراتور)( واقعی)? ?(وصل\S*|حرف|صحبت|ارتباط)\S*( (کن\S*|بزنم|کنم|میخوام|بده))*$/,()=>({h:para("حتماً. با این دکمه مستقیم به یک نفر از تیم پیام می‌دهید:")+supBtns(CH.say||""),chips:GEN.slice(0,3),topic:"100-05"})],
 [/^(الان |من )?(الان |من )?(دارم )?(با )(کی|چه کسی|کدوم ادم)( دارم| الان)?( دارم)? (حرف|صحبت|چت|گپ)\S*( میزنم| میکنم| دارم)?$|^(با )?(کی|چه کسی) (پشت|اونور|اون طرف) .{0,14}$|^(کی|چه کسی) (جواب|داره جواب) .{0,12}$/,()=>({h:para(WHO)+para("اگر بخواهید با یک نفر از تیم صحبت کنید، از این‌جا پیام بدهید:")+supBtns(""),chips:["چه کارهایی بلدی؟",...GEN.slice(0,2)]})],
 [/^((تو|شما|خودت|خودتون|ببخشید شما|جنابعالی|اصلا تو|اصن تو|خب تو) )?(کی|چی|چه کسی)( هستی| هستید| هستین|ی| ای)( تو| شما| اصلا| دقیقا)?$|^(تو|شما) (کی|چی|کیی)$|^(این|اون) کیه$|^خودت(و|ون|ون رو| رو|ونو)? ?(رو )?معرفی\S*( کن\S*| میکنی)?$|^معرفی (کن\S*|میکنی)( خودت\S*)?$|^(hello )?who are you$/,()=>({h:para(WHO),chips:["چه کارهایی بلدی؟","یوروتورک کپیتال چه کار می‌کند؟",...GEN.slice(0,2)]})],
 [/^((تو|شما) )?(اسم|نام)(ت|تون|تان|ت رو|ت چی|تو| شما| تو)? ?(چیه|چیست|چی هست|چی بود|بگو|چی)$|^(اسم|نام) داری$|^چی صدات\S* (کنم|بزنم)$/,()=>({h:para("اسم جداگانه‌ای ندارم؛ هوش مصنوعی سایت یوروتورک کپیتال هستم. دربارهٔ یونان چه چیزی می‌خواهید بدانید؟"),chips:GEN})],
 [/^(تو |شما )?(از طرف|مال|برای|نماینده|واسه) (کی|چی|کجا|کدوم شرکت\S*|چه شرکتی|چه کسی)( هستی\S*| هستید| کار میکنی\S*| کار میکنید| حرف میزنی\S*|ی)?$|^(برای|واسه) (کی|کدوم شرکت|چه شرکتی|کجا) کار (میکنی|میکنید|میکنین)$|^(این|اینجا) (سایت|چت|ربات)?\S* ?(مال|برای) (کیه|کی هست|کیست|کدوم شرکته|چه شرکتیه|کجاست)$|^سایت (مال کیه|کیه)$|^اینجا کجاست$/,()=>({h:para("من هوش مصنوعی همین سایت هستم و از طرف تیم یوروتورک کپیتال جواب می‌دهم.")+para(ABOUT),chips:["چه کارهایی بلدی؟","پروژه‌های سایت را نشان بده",SUPQ]})],
 [/^(شرکت|تیم|سایت|مجموعه)(تون|تان| شما|ت)? (چیکار میکن\S*|چه (کاری|خدماتی|کارهایی) \S+( \S+)?|چیه|درباره چیه|کارش چیه)$|^(یورو ?ت[و]?رک( کپیتال)?|euroturk( ?capital)?) (چیه|چیست|کیه|کیست|چیکار میکن\S*|چه کاری? میکند|چه کار میکند|یعنی چی)$|^(درباره|راجع به) (شما|شرکت\S*|یورو ?ت[و]?رک( کپیتال)?)( بگو\S*| توضیح بده)?$|^شما چیکار میکنید$|^(چه )?خدمات\S*( شما| تون)?( چیه| دارید| چیست)?$/,()=>({h:para(ABOUT)+para('بیشتر: <a href="#services">خدمات ما</a> و <a href="#about">درباره ما</a>. جزئیات خدمات و قرارداد را پشتیبانی می‌گوید.')+supBtns(""),chips:["پروژه‌های سایت را نشان بده",...GEN.slice(0,2)],topic:"co"})],
 [/^((تو|شما|یعنی) )?(یه )?(ربات|رباتی|روبات|روباتی|بات|ماشینی|هوش مصنوعی|هوش مصنوعیی|ai|ادمی|ادم|انسانی|انسان|واقعی|واقعیی)( هستی\S* یا \S+| هستی\S*| هستید| یا (ادم|انسان|ربات|هوش مصنوعی|واقعی)\S*( هستی\S*)?|ی)?$/,()=>({h:para("انسان نیستم؛ هوش مصنوعی سایت یوروتورک کپیتال هستم. اگر ترجیح می‌دهید با یک نفر واقعی صحبت کنید، همین‌جا پیام بدهید:")+supBtns(""),chips:GEN.slice(0,3)})],
 [/(چت ?جی ?پی ?تی|chat ?gpt|gpt|جی پی تی|جمنای|gemini|claude|کلود) ?(هستی\S*|هستید|ی|ای)?$/,()=>({h:para("من هوش مصنوعی اختصاصی همین سایت هستم و فقط روی یونان کار می‌کنم: قانون‌ها، ملک، هزینه‌ها و زندگی. با دانشی جواب می‌دهم که برای این سایت آماده شده است."),chips:GEN})],
 [/^(کی|چه کسی) (تو رو|شما رو|تورو|تو را|تو)? ?(ساخته|درست کرده|طراحی کرده|ساختت\S*)$|^(سازنده|خالق)(ت|تون) کیه$/,()=>({h:para("برای تیم یوروتورک کپیتال ساخته شده‌ام تا به سؤال‌های یونان جواب بدهم."),chips:GEN})],
 [/^(تو )?چند سالت(ه|ونه)?$|^(تو )?(اهل کجایی|اهل کجا|ایرانی|یونانی)( هستی\S*| ای)$|^(زن|شوهر|بچه|خانواده|دوست دختر|دوست پسر) داری$|^(ازدواج کردی|مجردی|متاهلی)$|^(دختری|پسری|مردی|زنی|خانمی|اقایی)( یا (دختر|پسر|مرد|زن|خانم|اقا)\S*)?$|^کجا(یی)? زندگی میکنی$/,()=>({h:para("من یک برنامه‌ام و سن، خانواده یا شهر ندارم؛ ولی یونان را خوب می‌شناسم. شما دنبال چه چیزی هستید؟"),chips:START})],
 [/^(عاشقتم|دوستت دارم|دوست دارم|عزیزمی|قربونت\S*( برم)?|نازی|چه خوبی|چه باحالی|خیلی (خوبی|باحالی|باهوشی|خوب جواب میدی|عالی هستی)|باهوشی|افرین|ایول|باریکلا|کارت درسته|عالی هستی|بهترینی)$/,()=>({h:para("لطف دارید. خوشحالم که به کارتان می‌آید. سؤال بعدی چیست؟"),chips:GEN})],
 [/^(تو )?(چقدر |خیلی |واقعا )*(خنگ|احمق|بیشعور|بی شعور|نفهم|مزخرف|بدردنخور|به درد نخور|مسخره|ضعیف|گیج|افتضاح|بد)(ی|ه| هستی\S*| جواب میدی)?$|^(چرت|چرند|مزخرف|شر و ور)\S*( و پرت)? ?(نگو|میگی|گفتی|بود)?$|^(خفه شو|ساکت شو|گمشو|برو بابا|گم شو)$/,()=>({h:para("ببخشید که خوب کمک نکردم. سؤال را یک بار دیگر، با چند کلمهٔ بیشتر بنویسید؛ یا مستقیم با پشتیبانی صحبت کنید.")+supBtns(CH.say||""),chips:GEN.slice(0,3)})],
 [/^(حالم (خوب نیست|بده|خوش نیست|گرفته\S*)|ناراحتم|دلم گرفته\S*|تنهام|خیلی تنهام|استرس دارم|نگرانم|خیلی نگرانم|میترسم|خسته ام|خستم|خسته شدم|افسرده\S*)$/,()=>({h:para("متأسفم که حالتان خوب نیست. کمی به خودتان فرصت بدهید و اگر شد با کسی که به او نزدیکید حرف بزنید.")+para("اگر نگرانی‌تان دربارهٔ یونان یا یک پرونده است، بنویسید چه شده تا قدم بعدی را روشن کنیم."),chips:["نگران پرونده‌ام هستم","از کجا شروع کنم؟",SUPQ]})],
 [/^نگران پرونده\S*( هستم)?$/,()=>({h:para("کدام پرونده؟ یکی را انتخاب کنید یا مشکل را در یک جمله بنویسید."),chips:["تمدید گلدن ویزا","اقامتم رد شده","زمان گرفتن گلدن ویزا","کارت اقامت نرسیده"]})],
 [/^(از ایران خسته\S*|خسته شدم از ایران)( شدم)?$|^(من )?(میخوام|میخواهم|میخوایم|قصد دارم|دوست دارم|تصمیم دارم) (از ایران )?(برم|بریم|بیام|بیایم|کوچ کنم)( به)?( یونان| اتن| اروپا)?( زندگی (کنم|کنیم))?$|^(من )?(میخوام|میخواهم|قصد دارم) (در |تو |توی )?(یونان|اتن) (زندگی کنم|بمونم|ساکن بشم)$/,()=>wizard("تصمیم بزرگی است؛ قدم‌به‌قدم جلو می‌رویم. ")],
 [/^(من )?((یه |یک )(خونه|خانه|ملک|اپارتمان|واحد) (میخوام|میخواهم|لازم دارم|میخوایم)|(دنبال|در جستجوی) (یه |یک )?(خونه|خانه|ملک|اپارتمان|واحد)\S*( ام| هستم| میگردم| خوب)?|(میخوام|میخواهم) (یه |یک )?(خونه|خانه|ملک|اپارتمان) (بخرم|بگیرم)|(خونه|خانه|ملک|اپارتمان) (میخوام|میخواهم) بخرم|(میخوام|میخواهم) (تو|در|توی) (یونان|اتن) (یه )?(خونه|خانه|ملک|اپارتمان) (بخرم|بگیرم))( (تو|در|توی) (یونان|اتن))?$/,()=>wizard()],
 [/^سرمایه گذاری( (در|تو|توی) (یونان|اتن)| یونان)?( (میخوام|چطوره|خوبه|چجوریه|کنم))?$/,()=>{CH.wiz={s:2,g:"inv"};return{h:para("در یونان بیشتر سرمایه‌گذاری فارسی‌زبان‌ها خرید ملک است: برای اجاره، برای حفظ ارزش یا همراه با گلدن ویزا. بازده ناخالص اجارهٔ بلندمدت معمولاً ۳ تا ۵ درصد در سال است و کسی نمی‌تواند سود را تضمین کند.")+para("حدود بودجه‌تان چقدر است؟"),chips:WB,topic:"wizard"}}],
 [/^(من )?(بلد نیستم|نمیدونم|نمیدانم)( (از کجا|چی|چه|باید|چیکار).{0,28})?$|^(خب )?از کجا (باید )?شروع (کنم|کنیم|میشه)$|^(چی|چه چیزی) بپرسم$|^(میشه |میتونی |لطفا )?(راهنماییم|راهنمایی|کمکم|کمک)( کن\S*| کنید| کنین| میکنی\S*| میخوام| لازم دارم)$|^(یه |یک )?(پیشنهاد|راهنمایی)\S* (بده\S*|میخوام|بدید|چیه)$|^(به من )?(چی|چه) (پیشنهاد|توصیه) (میدی|میکنی|میدید|میکنید|میدین)( به من)?$/,()=>wizard("حتماً. ")],
 [/^(من )?(پول|بودجه)\S*( خیلی)? ?(کمه|ندارم|نیست|محدوده|کافی ندارم|کم است)( دارم| است|ه)?( چیکار (کنم|میتونم بکنم))?$|^(با|بدون) (پول کم|بودجه کم|پول|بودجه)( چیکار (کنم|میشه کرد))?$|^(خیلی |چقدر )?(پول|بودجه) ندارم$/,()=>{M.t=byId("G-48");return{h:para("بدون خرید ملک هم راه قانونی هست: اقامت تمکن مالی با درآمد ثابت خارج از یونان، تحصیل، کار با مجوزی که کارفرما می‌گیرد، یا پیوستن به خانواده.")+para("کدام به وضع شما نزدیک‌تر است؟"),chips:["اقامت تمکن مالی","اقامت تحصیلی","اقامت کاری","خرید اقساطی"],topic:"G-48"}}],
 [/^(میترسم|نگرانم|می ?ترسم) .{0,14}(سرم(و|ون)? ?(رو )?کلاه|کلاهبردار|گول|پولم|فریب).{0,14}$|^(چطور|چیکار کنم) (سرم کلاه نره|کلاه سرم نره|گول نخورم).{0,8}$/,()=>({h:para("نگرانی درستی است. این پنج کار جلوی بیشتر کلاهبرداری‌ها را می‌گیرد:")+`<ul class="ai-l"><li>پیش از بیعانه، وکیل مستقل خودتان سند و کاداستر را ببیند.</li><li>نام فروشنده با سند یکی باشد.</li><li>پول را فقط بانکی، با قرارداد و رسید بدهید.</li><li>مهندس مستقل بنا و مجوزها را بررسی کند.</li><li>به قیمت خیلی پایین و عجلهٔ فروشنده شک کنید.</li></ul>`,chips:["خرید مطمئن","به شما اعتماد کنم؟",SUPQ],topic:"G-20"})],
 [/^(تو |شما )?(زبون |زبان )?(فارسی|انگلیسی|ترکی|عربی|چینی|یونانی)( هم)? (بلدی\S*|بلدید|حرف میزنی\S*|میفهمی\S*|متوجه میشی\S*|صحبت میکنی\S*)$|^(do you )?speak (english|turkish|farsi|persian)$/,()=>({h:para("فارسی را کامل جواب می‌دهم. سایت به انگلیسی، ترکی، عربی و چینی هم هست؛ زبان را از بالای صفحه عوض کنید."),chips:GEN})],
 [/^(اطلاعات|حرف|پیام|چت|سوال)\S* (من )?(محفوظ\S*|امنه|امن است|ذخیره\S*( میشه| میکنید| میشود)?|ثبت میشه|(کجا میره)|(پیش شما )?(محرمانه\S*|میمونه))$|^(کسی )?(حرف|پیام|چت)\S* (رو )?(میخونه|میبینه)$|^(چت|پیام|حرف)\S* (رو )?کسی (میخونه|میبینه)$/,()=>({h:para("متن سؤال‌ها ثبت می‌شود تا تیم سایت جواب‌ها را بهتر کند؛ شماره‌های بلند در آن پوشانده می‌شود. برای همین شمارهٔ پاسپورت، کارت بانکی، رمز و کد پیامک را این‌جا ننویسید."),chips:["حذف اطلاعات شخصی",...GEN.slice(0,2)]})],
 [/^(این |چت |سوال پرسیدن |استفاده\S* |مشاوره )?(پولی|رایگان|مجانی)(ه|یه| هستی\S*| است|ی|یی)?$|^(باید )?پول بدم$/,()=>CH.last&&CH.last.d!=="gen"?null:({h:para("پرسیدن از من و مشاورهٔ اولیه رایگان است. هزینهٔ خدمات بعدی را پشتیبانی پیش از شروع و کتبی می‌گوید."),chips:GEN})],
 [/^(چه |چی |تو چه |شما چه )?(سوال|سوالا|سوالی|سوالایی|سوالهایی|سوالات)\S* (میتونم|میشه|میتوانم) (بپرسم|پرسید)( ازت| ازتون)?$|^(تو |شما )?(چیکار|چه (کار|کاری|کارایی|کارهایی|کمکی))( هایی)? (میتونی|میتوانی|میتونید|بلدی|بلدید|میکنی|ازت برمیاد|از دستت برمیاد|برام میکنی).{0,20}$|^(تو )?چی (بلدی|میدونی)$|^(برام|برای من) چیکار (میکنی|میتونی بکنی)$|^(چطور|چجوری) کمکم میکنی$|^(راهنما|کمک|help|منو)$|^به چه دردی میخوری$|^کارت چیه$/,()=>({h:HELP,chips:CAN})],
 [/^چرا (اینجوری|اینطوری|بد|اشتباه|پرت) جواب \S+$/,()=>({h:para("اگر جوابم به سؤالتان نخورد، کمی دقیق‌تر بنویسید تا درست جواب بدهم. اگر بخواهید، تیم پشتیبانی هم پاسخ می‌دهد.")+supBtns(""),chips:GEN})],
 [/^(خسته ?نباشی|خسته ?نباشید|خسته ?نباشین)$/,()=>({h:para("سلامت باشید. دربارهٔ یونان چه کمکی می‌توانم بکنم؟"),chips:GEN})],
 [/^(جواب|جوابم|جوابمو|جواب منو|جواب من رو)\S* (رو )?(بده|بدید|نمیدی|نمیدید)$/,()=>({h:para("من همین‌جا هستم و هر ساعتی جواب می‌دهم. سؤالتان را بنویسید."),chips:GEN})],
 [/^(نمیفهمم|متوجه نمیشم|نفهمیدم|نمیدونم) چی (میگی|میگید|میگین|گفتی|نوشتی)$/,()=>({h:para("کدام قسمت را روشن‌تر بگویم؟ موضوع را بنویسید تا کوتاه و روشن جواب بدهم."),chips:GEN})],
 [/^(خیلی )?عجله دارم$|^(زود|سریع|فوری) (میخوام|باشه|لازم دارم)$/,()=>({h:para("سریع‌ترین شروع این است: مدارک خانواده و مدرک منشأ پول را آماده کنید و هم‌زمان ملک آمادهٔ تحویل ببینید. زمان صدور کارت دست ادارهٔ مهاجرت یونان است و کسی نمی‌تواند تضمینش کند."),chips:["آمادهٔ تحویل چی دارید؟","زمان گرفتن گلدن ویزا","چه مدارکی لازم است؟"]})],
 [/^(اقامت )?(برای |واسه )?(خواهر|برادر|دوست|خاله|عمو|عمه|دایی|پسرعمو|دخترخاله)(م|مو|ام|هام)?( رو| را)?( هم| چی)?( .{0,16})?$/,()=>({h:para("خواهر، برادر، بستگان دیگر و دوستان همراه پروندهٔ گلدن ویزای شما اقامت نمی‌گیرند. همراهان مجاز همسر، فرزند مجرد زیر ۲۱ سال و پدر و مادر دو طرف‌اند؛ هر نفر دیگر باید پروندهٔ جداگانه داشته باشد."),chips:["گلدن ویزا با خرید آپارتمان","راه‌های اقامت بدون خرید ملک","اقامت پدر و مادر"]})],
 [/(پناهند|پناهجو)/,()=>({h:para("پناهندگی یک مسیر حقوقی برای کسی است که در کشورش جانش یا آزادی‌اش در خطر است و با اقامت از راه سرمایه‌گذاری فرق دارد. ما در آن خدمتی نمی‌دهیم؛ برای راهنمایی رسمی با وکیل مهاجرت یا دفتر UNHCR یونان صحبت کنید."),chips:["راه‌های اقامت بدون خرید ملک","شرایط گلدن ویزای یونان"]})],
 [/^(نقشه|پلان|طرح|پلن)\S* .{0,22}$|^(نقشه|پلان)$/,()=>({h:para("پلان واحد را پشتیبانی برایتان می‌فرستد. کد پروژه را بنویسید تا مشخصات ثبت‌شده‌اش را هم همین‌جا بگویم.")+supBtns(""),chips:["پروژه‌های سایت را نشان بده",...GEN.slice(0,2)]})],
 [/^(خوبم|منم خوبم|خوب|بد نیستم)( (مرسی|ممنون|شکر|خداروشکر|تو چطوری|شما چطوری\S*|تو خوبی|شما خوبی\S*))*$/,()=>({h:para("خدا را شکر. دربارهٔ یونان چه کمکی می‌توانم بکنم؟"),chips:GEN})],
 [/^(تو )?به چه دردی? (میخوری|میخورید)$|^فایده(ت|تون) چیه$/,()=>({h:para("می‌توانم شرایط اقامت و گلدن ویزا، مدارک، هزینه‌ها و مالیات را توضیح بدهم، با بودجه و محلهٔ شما پروژه پیدا کنم و یورو و تومان را حساب کنم."),chips:GEN})],
 [/^(حال نداری|حوصله نداری|بلد نیستی|نمیتونی) .{0,8}جواب\S*( بدی| بدید)?$|^چرا هیچی نمیدونی$/,()=>({h:para("من همین‌جا هستم و هر ساعتی جواب می‌دهم. سؤالتان را بنویسید."),chips:GEN})],
 [/^(حوصله|وقت|حال) (ندارم|نمیکنم)( بخونم| خوندن\S*| این همه بخونم)?$|^(چقدر |خیلی )(طولانی|زیاد)( بود| نوشتی| شد|ه)?$/,()=>{const w=wizard();return{...w,h:para("کوتاه می‌گویم: با خرید ملک از ۲۵۰، ۴۰۰ یا ۸۰۰ هزار یورو، بسته به نوع و محل ملک، می‌شود اقامت ۵ سالهٔ یونان را گرفت.")+w.h}}],
 [/^(نمونه ?کار|رزومه|سابقه کار|مشتری\S* قبلی|رضایت مشتری)\S*( (دارید|دارین|چیه|کو|نشون بدید|بدید))?$/,()=>({h:para("نمونهٔ کار و سابقهٔ پرونده‌ها را از پشتیبانی بخواهید تا مدرکش را ببینید؛ من عددی دربارهٔ آن اعلام نمی‌کنم.")+supBtns(""),chips:["چطور به شما اعتماد کنم؟",...GEN.slice(0,2)]})],
 [/^(عکس|عکسا|عکسها|تصویر)\S*( (بده|بدید|بفرست\S*|میخوام|دارید|دارین|داری|نشون بده|کو|رو ببینم))*$/,()=>{const x=showAll("عکس هر پروژه با بازکردن همان پروژه دیده می‌شود. چند نمونه:");return x}],
 [/^(من )?(کارمند|کارگر|معلم|پزشک|دکتر|مهندس|تاجر|مغازه دار|فریلنسر|برنامه نویس|پرستار|بازاری)(م| هستم| ام)$/,()=>{const w=wizard();return{...w,h:para("شغل شما مانع خرید ملک یا گلدن ویزا نیست؛ مهم این است که منشأ پول با مدرک روشن باشد.")+w.h}}],
 [/^(من )?ایرانی?(م|ام| هستم)$/,()=>{const w=wizard();return{...w,h:para("ایرانی‌ها می‌توانند در یونان ملک بخرند و برای گلدن ویزا درخواست بدهند.")+w.h}}],
 [/^(واسه|برای) (زندگی|خودم|زندگی خودم)( میخوام| میخواهم)?$|^میخوام خودم زندگی کنم$/,()=>{const w=wizard();return{...w,h:para("برای زندگی، محله و نوع اقامت هر دو مهم‌اند.")+w.h}}],
 [/^((خب|خوب|حالا|بعد|بعدش|الان) )+(چیکار|چه کار|چی کار) (کنم|کنیم|باید بکنم)$|^قدم بعدی( چیه)?$/,()=>CH.last?one("مراحل گلدن ویزا"):wizard()],
 [/^(شماره|تلفن|موبایل|واتساپ|ایدی|ایمیل|ادرس|نشانی|دفتر)(ت|تون|تان| شما|تو|تونو|تون رو|ت رو)?( دفتر\S*| تماس| شرکت)?( (بده|بدید|بدین|چنده|چیه|کجاست|کجاس|بفرست|بفرستید|میخوام|دارید|دارین|کو|لطفا))*$|^(دفتر|شعبه|نمایندگی)\S* .{0,16}(تهران|ایران|یونان|اتن|کجاست)$|^کجا (هستید|هستین|مستقرید)$/,()=>({h:para("راه تماس با ما همین واتساپ و فرم پشتیبانی است.")+officeP()+supBtns(""),chips:["چطور به شما اعتماد کنم؟",...GEN.slice(0,2)]})],
 [/^(?!.*(اسناد|وکیل|خرید|بخر|تبدیل|کاربری|اداری|ملک|اجاره|بانک|مالیات|هزینه|GR|gr)).*((ادرس|نشانی|ساعت کار|لوکیشن)\S* .{0,12}(دفتر|شعبه)|(دفتر|شعبه)\S* .{0,14}(تهران|اتن|ایران|یونان|کجا|دارید|دارین|هست)|(تهران|اتن|ایران|یونان) .{0,6}(دفتر|شعبه)|(حضوری|بیام|بیایم|مراجعه|سر بزنم).{0,16}(دفتر|شعبه)|(دفتر|شعبه).{0,14}(حضوری|بیام|بیایم|مراجعه|سر بزنم))/,()=>({h:officeP()+supBtns(""),chips:["چطور به شما اعتماد کنم؟",...GEN.slice(0,2)]})],
 [/^(خب |خوب )?(که چی|به من چه|بعدش چی|خب بعدش)$/,()=>{const w=wizard();return{...w,h:para("برای اینکه به کار شما مربوط شود، هدفتان را بگویید تا دقیق جواب بدهم.")+w.h}}],
 [/^(میتونم |میشه |اجازه هست )?(یه |یک |چند ?تا )?(سوال)\S* ?(دارم|داشتم|بپرسم|هست|بود|کنم)?$|^(میتونم |میشه |میخوام |میخواستم )?(یه |ازت |ازتون )?(چیزی|سوالی|چیز) (بپرسم|بدونم|بگم)$/,()=>({h:para("بله، بفرمایید."),chips:GEN})],
 [/^(ببخشید|معذرت\S*( میخوام)?|شرمنده|عذر میخوام|لطفا|الو|هستی|هستید|کسی هست|اونجایی|کجایی|هی)$/,()=>({h:para("بفرمایید، در خدمتم. سؤالتان را بنویسید."),chips:GEN})],
 [/^(چرا |چقدر |انقدر |اینقدر |خیلی |وای |این |اینا |قیمتا )*(گرون|گران)(ه|ن| است| هست| تره)?( نیست)?$/,()=>{const x=find({})[0];return{h:para(`حق دارید قیمت را بسنجید. کمترین قیمت روی سایت: ${pick(x,{})}.`)+para("بودجه‌تان را بنویسید تا ببینیم چه راهی با آن ممکن است."),chips:WB.slice(0,3)}}],
 [/^(بهترین|بهترینن?|کدوم|کدام|چه) (پروژه|پروژتون|پروژتان|پروژه تون|واحد)\S*( شما)?( رو)?( (کدومه|کدام است|چیه|بهتره|بهتر است|خوبه|پیشنهاد (میدی|میکنی|میدید|میکنید)|رو پیشنهاد میدی|بخرم|بگیرم|توصیه میکنی\S*))?$|^(یه )?پروژه (خوب )?(پیشنهاد|معرفی) (بده\S*|کن\S*|بدید)$/,()=>{const r=showAll("«بهترین» به هدف شما بستگی دارد. چند نمونه از بودجه‌های مختلف:"),w=wizard();return{h:r.h.replace(/<p>بودجه یا محله.*$/,"")+w.h,chips:w.chips,topic:"live"}}],
 [/^(چند ?تا|چند) (پروژه|واحد|فایل|ملک|خونه)\S* (دارید|دارین|داری|هست|تو سایته)\S*$|^(همه )?(ی )?(پروژه|فایل) ?\S*( سایت| شما)?( رو| را)? (نشون|نشان)( بده| بدید| میدی)$/,()=>showAll()],
 [/^((شما )?کلاه ?بردار(ید|ین|ی)?( نیستی\S*| نباشی\S*)?|(چند|چندین) (سال|ساله|وقته) (که )?(کار میکنید|هستید|فعالیت\S*|سابقه\S*).*|سابقتون\S*( چقدره| چند ساله)?|به شما اعتماد کنم)$/,()=>/چند|سابق/.test(norm(q0))?{h:para("سابقهٔ شرکت را من نمی‌توانم با عدد تأیید کنم؛ از پشتیبانی بخواهید سال ثبت و مدارک شرکت را کتبی نشان بدهند.")+supBtns(q0),chips:GEN.slice(0,3),topic:"co"}:company(q0,"شما معتبر اعتماد")],
 [/^(یونان|اتن|یونان زندگی) (بهتره|خوبه|بهتر است) یا (ایران|تهران)$|^(ایران|تهران) (بهتره|خوبه) یا (یونان|اتن)$/,()=>compose(byId("G-11"),null,q0)],
 [/^(کمترین |ارزونترین |پایین ?ترین )?(قیمت|قیمتا|قیمتاتون|قیمتها|نرخ)\S*( ها)?( (چنده|چقدره|چند است|چطوره|چقدر است|چنده الان))?$/,()=>M.code||M.t?null:priceAns()],
 [/^(قیمت|نرخ) (خونه|خانه|ملک|اپارتمان|مسکن)\S* ?(تو|در|توی)? ?(یونان)?( الان)?( چنده| چقدره| چند است| چطوره| چقدر است)?$|^(خونه|خانه|ملک|اپارتمان)( (تو|در|توی))? (یونان|اتن) (چنده|چقدره|چند است|چند)$/,()=>priceAns()],
];
/* everyday wordings that the word search reads wrongly -> the topic that really answers them */
const ROUTE=[
 [/^(از کجا|چطور|چجوری) (بفهمم|مطمین بشم|بدونم|مطمئن بشم) .{0,30}(کلاهبردار|کلاه|واقعی|جعلی|قلابی).{0,16}$/,"G-20"],
 [/^(هزینه|مخارج|خرج)\S*( ها| هاش)? .{0,20}(کلا|در کل|روی هم)$/,"G-06"],
 [/^(برای )?بدون (خرید )?(خونه|خانه|ملک)( خریدن)? .{0,6}اقامت.{0,14}$|^اقامت بدون (خرید )?(خونه|خانه|ملک).{0,10}$/,"G-48"],
 [/^(گرفتن )?اقامت\S* (گرفتن(ش)? )?(سخت|راحت|اسون)\S*$/,"G-01"],
 [/^(هزینه|هزینه ها|هزینهها|مخارج)\S*( ها)? (چقدر|چقد|چند|چنده|چقدره)( (درمیاد|میشه|هست))?( کلا| کلاً)?$|^(کلا|در کل|روی هم) (چقدر|چقد|چند) (هزینه|میشه|درمیاد|خرج).{0,8}$/,"G-06"],
 [/^سند\S* (خونه |ملک )?(کی|چه موقع) .{0,16}$/,"G-02"],
 [/^وام (به|برای) (ایرانی|ایرانیا|ایرانیها|خارجی)\S* .{0,10}$/,"063-01"],
 [/(ایر ?بی ?ان ?بی|ایربیانبی|airbnb)/,"G-16"],
 [/^قیمت روز( ملک| خونه| مسکن| بازار)?$/,"G-37"],
 [/^(گرونی|قیمتا|قیمتها)\S* (چطور|چجور)\S*( اونجا)?$/,"G-07"],
 [/^نمیخوام (اونجا |تو \S+ |در \S+ )?(زندگی کنم|بمونم)$/,"017-01"],
 [/^مالیات (خرید|انتقال|انتقل)( ملک| خونه| سند)?( چقدره| چنده| چقدر است)?$/,"056-01"],
 [/^(پدر مادر|پدر و مادر|مادر پدر|مامان بابا|مامان و بابا|والدین)\S*( (چی|هم|رو|میشن|میان|میتونن|بیارم|ببرم|بیان))+$/,"013-01"],
 [/^(میخوام |برای )?بازدید( میخوام| حضوری)?( بیام| کنم| بکنم)?$/,"097-02"],
 [/^(برای |واسه )?(زن|همسر|زنم|همسرم) و (بچه|بچم|بچه هام)\S* .{0,20}$/,"011-01"],
 [/^(به )?نظرت (درباره|راجع به) (یونان|اتن)|^(یونان|اتن) (کشور |شهر |جای )?(خوب|خوبی|بد|چطور|چجور)\S*( است| جاییه| کشوریه| شهریه)?$|^زندگی (تو|در|توی) (یونان|اتن) (سخت|خوب|راحت|چطور|چجور)\S*( است)?$/,"G-11"],
 [/^(بهترین|راحت ?ترین|ساده ?ترین|اسون ?ترین|اسان ?ترین|سریع ?ترین|ارزون ?ترین|ارزان ?ترین|کم هزینه ?ترین) (راه|روش|مسیر)\S* ?(برای )?(گرفتن )?(اقامت|مهاجرت|رفتن|زندگی)( به| در| گرفتن)?( یونان| اروپا)?( چیه| کدومه)?$|^راههای اقامت بدون خرید ملک$/,"G-48"],
 [/^(اتن|یونان|زندگی (تو|در|توی) (اتن|یونان)) (گرون|گران|ارزون|ارزان)\S*( است)?$|^خرج (زندگی )?(تو|در|توی) (اتن|یونان).{0,12}$/,"G-07"],
 [/(ایرانی|ایرانیا|خارجی|خارجیا|مهاجر)\S* .{0,16}(اذیت|نژادپرست|تبعیض|بدرفتاری|بد رفتاری|دوست ندارن|بدشون)|^(یونانیا|یونانیها|یونانی|مردم)\S* .{0,16}(نژادپرست|با ایرانی|از ایرانی|چطورن|خوبن|چجورین)/,"G-60"],
 [/^(پول|پولم|پولمو|سرمایه|سرمایم\S*)( رو| را)? ?(چطوری|چجوری|چطور|چگونه) (بیارم|ببرم|انتقال بدم|منتقل کنم|بفرستم|وارد)( به| تو)?( یونان)?.{0,8}$|^(چطوری|چجوری|چطور) (پول|پولم\S*|سرمایه)\S* (رو )?.{0,14}(بیارم|ببرم|انتقال بدم|منتقل کنم|بفرستم).{0,12}$/,"028-01"],
 [/^(پزشکی|دندانپزشکی|دندون پزشکی|داروسازی) .{0,8}بدون (کنکور|ازمون).{0,10}$/,"G-51"],[/^(دانشگاه|تحصیل)\S* .{0,8}بدون (کنکور|ازمون).{0,10}$/,"019-02"],
 [/^(تور|گردش|جاهای دیدنی|دیدنی|دیدنیهای|کجاها برم|کجا بگردم)\S*( (یونان|اتن|میخوام|تو یونان|چیه)){0,2}$/,"G-61"],
 [/^(حقوق|دستمزد|درامد)( (کار|ماهانه|کارگر|متوسط|پایه))?( (در|تو|توی) (یونان|اتن)| یونان)? (چقدره|چنده|چقدر است|چطوره|چند است)$/,"G-62"],
 [/^(کار|شغل) (پیدا میشه|پیدا میکنم|گیر میاد|هست|پیدا کردن)( (تو|در) یونان)?( (سخته|راحته))?$/,"001-05"],
 [/^(بچم|بچه|بچمو|پسرم|دخترم|فرزندم|بچه هام)\S*( رو)? (کجا |چطور |چجوری )?(ثبت ?نام|مدرسه)( .{0,16})?$/,"037-01"],
 [/^(برای|واسه) (اقامت|گلدن( ویزا)?|ویزا) (یونان )?(چقدر|چقد|چند) .{0,14}$|^(گلدن ویزا|اقامت)\S*( یونان)? (چقدر|چقد|چند) (پول|هزینه|سرمایه|میخواد|لازم).{0,10}$|^کمترین (پول|مبلغ|سرمایه) .{0,14}$/,"G-52"],
 [/^(زن|همسر) (دوم|دومم)( .{0,20})?$/,"011-01"],[/^(دانشجو)(ام|م| هستم)?$/,"001-04"],
 [/^سند(ش)? (به|ب) (اسم|نام) (خودم|خودمون|کی|من)\S*( میشه| میخوره| هست)?$/,"G-03"],[/^سند(ش|شون|ها)? (شیش|شش|6) ?دونگ\S*$/,"G-31"],
 [/^(.{0,18}\s)?([1-9]\d|1[01]\d) ?متر(ی)?.{0,14}(اقامت|گلدن|ویزا).{0,16}$/,"008-01"],
 [/^(چند وقت|چقدر|چند ماه|چند روز|هر سال|سالی چند\S*) .{0,16}(بمونم|باشم|بیام|زندگی کنم|بمونیم)( اونجا| یونان| تو یونان)?$|^(هر سال|سر سال|سر ساله) .{0,14}باید بیام$/,"017-01"],
 [/^(ویزای )?شنگن (هم )?(میده|میدن|میدید|میشه|داره)$|^ویزای شنگن هم (میده|میدن|میدید|داره)$/,"016-01"],
 [/^(حجاب|روسری)\S*( .{0,14})?$/,"G-60"],[/^(یونان |کشورش )?(فقیر|ورشکسته|بدهکار)\S*( است| شده)?$|^(وضعیت|اوضاع)(ش| یونان)? (چطور|چجور|خوب|بد|خراب)\S*( الان)?$|^الان (وضعیت|اوضاع)(ش| یونان)? (چطور|چجور)\S*$/,"G-44"],
 [/^(کار|شغل) (پیدا میشه|پیدا میکنم|گیر میاد|هست) (اونجا|یونان|اتن)$|^(اونجا )?کار (هست|پیدا میشه)$/,"001-05"],
 [/^(مترو|اتوبوس|حمل و نقل)( داره| هست|ش چطوره)$/,"065-02"],[/^(چند ساعت|چند ساعته?) (پرواز|راه)\S*$|^پرواز\S* چند ساعت\S*$/,"G-24"],
 [/^تبدیل کاربری( چیه| یعنی چی)?$/,"003-01"],
 [/^(میتونم |میشه )?(بعدا|بعد|کی|هر وقت) .{0,10}(بفروشم|بفروشمش|بفروشیم)( .{0,8})?$|^(میتونم|میشه) (بعدا )?(بفروشم|بفروشمش)$/,"010-01"],
 [/^(کارت( اقامت)?|کارتم|اقامتم?) (کی|چند وقته|چقدر طول) .{0,12}$/,"G-05"],[/^(قانون|قوانین|شرایط)\S* (عوض|تغییر|جدید)\S*( .{0,8})?$|^(قراره |میخواد )?(قانون|گلدن ویزا|اقامت)?\S* ?(قراره )?(گرون شه|گرون بشه|گرونتر بشه|تموم بشه|حذف بشه|حذف شه|بسته بشه)( گلدن ویزا| اقامت)?$|^تا کی (وقت|فرصت) (دارم|هست)$/,"G-18"],
 [/(دندون ?پزشک|دندانپزشک|دندون ?پزشکی|دندانپزشکی)/,"G-15"],[/^(غذا|خورد و خوراک|رستوران|خرید روزانه|زندگی)\S* (گرون|گران|ارزون|ارزان)\S*$/,"G-07"],
 [/^(دریا|ساحل|ساحلا)\S* (خوب|قشنگ|تمیز|چطور)\S*$/,"G-61"],[/^برف (میاد|داره|میباره)$|^(بارون|باران) (میاد|زیاد)\S*$/,"G-08"],
 [/^(گرین کارت|کارت سبز)( یونان| اروپا)?$/,"G-01"],[/^کار ازاد( .{0,12})?$/,"015-05"],
 [/^(ارث|خونه|ملک|سند)\S* (به )?(بچه|وراث|خانواده|زن|پسر|دختر)\S* .{0,6}(میرسه|میرسد|ارث)$/,"058-04"],
 [/^(من )?(با )?(پاسپورت|شهروندی|اقامت) (ترکیه|دومینیکا|دومنیکا|وانواتو|سنت کیتس|گرنادا|کانادا|المان|امریکا)\S* (دارم|رو دارم).{0,10}$/,"G-46"],
 [/^(برگشت|بازگشت) سرمایه( چند ساله| چقدره| چند سال)?\S*$/,"061-03"],[/^(پول|پولم|سرمایم)\S* (تو|در|داخل) ایران\S* .{0,22}$/,"028-01"],
 [/^(چقدر|چقد|چند|حداقل) (باید )?(درامد|حقوق)\S* (داشته باشم|باید داشته باشم|لازمه|میخواد|کافیه)$/,"G-53"],
 [/^(گلدن( ویزا)?|ویزای طلایی|اقامت) (چنده|چقدره|چند است|چند)$/,"G-52"],
 [/^((زن|همسر|شوهر|خانوم|خانم|خانواده)\S* (و|رو|هم) .{0,24}(بیان|بیارم|ببرم|میتونن|میان|میشن|بیاد)|(زن|همسر|شوهر|خانواد)\S* (چی )?(چی|چطور|هم)( میشن| میشه)?)$/,"011-01"],
 [/^(حتما |باید |لازمه )+(اونجا|یونان|تو یونان|در یونان|اونجا هم) (زندگی کنم|بمونم|باشم|زندگی کنیم)$|^(زندگی|سکونت) (تو یونان |در یونان |اونجا )?(اجباری|لازم|شرط)\S*$/,"017-01"],
 [/^(بعد|بعد از) (5|پنج) سال (چی|چه اتفاقی)\S*( میشه| میوفته| میفته)?$|^تمدید(ش)? (چجوری|چطور|چگونه|سخت)\S*$/,"G-59"],
 [/^(پاسپورت|شهروندی)\S* (چند ساله|کی|بعد چند سال|بعد از چند سال) (میدن|میده|میگیرم|میشه|میدید)$/,"018-01"],
 [/^(خطرناک|امن|ناامن)\S*( نیست| هست)?$/,"G-14"],[/^(دکتر|پزشک|بیمارستان)\S* (خوب |خوبی )?(هست|داره|دارن|خوبه|چطوره|گرونه)$/,"G-15"],
 [/^(هوا|هواش|اب و هواش?|زمستونش?|تابستونش?) (چطور|چجور|خوب|سرد|گرم)\S*$|^(خیلی )?(گرمه|سرده|بارونیه)$/,"G-08"],
 [/^(غذا|غذاش|غذاهاش|غذای یونان\S*) (خوب|چطور|چجور|خوشمزه|حلال)\S*$|^غذای حلال( (هست|داره|پیدا میشه))?$/,"G-64"],
 [/^ایرانی\S* (اونجا|تو یونان|در یونان) .{0,24}$|^ایرانی\S* (زیاد|هست|داره|زندگی میکنن)\S*$/,"G-33"],[/^کجا(ش|ی یونان|ی اتن)? (بهتره|خوبه|بهتر است)( برای)?( زندگی( کنم)?| خرید| بخرم)?$/,"G-09"],
 [/^(الان |امسال )?(وقت |زمان )?(خوبه |خوبیه )?(بخرم یا (صبر|نخرم)|الان بخرم|خوبه بخرم یا صبر|وقت خرید|زمان خرید|الان خوبه).{0,14}$|^(الان خوبه بخرم).{0,14}$|^(قیمت\S* |ملک |خونه )?(گرون|گرونتر|ارزون|ارزونتر) (میشه|میشن|نمیشه)$|^قیمت\S* (میاد|میره|میرن|میان|داره میره) (پایین|بالا)$/,"G-37"],
 [/^قسطی(ه|یه)?( میشه| میدید| میدین)?$/,"G-21"],[/^(خودتون|شما) وکیل (دارید|دارین|معرفی میکنید)$/,"096-03"],
 [/^(حضوری|خودم) (باید|لازمه) (بیام|باشم|حضور)\S*$|^(از ایران|از راه دور|غیر ?حضوری|انلاین) (میشه |میتونم )?(خرید|بخرم|خرید کرد|خرید کنم)$/,"024-01"],
 [/^(ویزا ندارم|بدون ویزا) .{0,20}(ببینم|بازدید|بیام).{0,8}$/,"021-02"],[/^(ممکنه |احتمال داره )?رد (میشم|بشم|میشیم|میکنن)$/,"G-19"],[/^(سابقه|سوسابقه|سو پیشینه) (دارم|کیفری دارم)$/,"G-41"],
 [/^(اجاره بدم|اجارش|اجاره بدمش) (چقدر|چقد|چند|ماهی چند).{0,12}$|^(ماهی|سالی) (چقدر|چقد|چند) (درمیاد|در میاد|درامد داره|سود میده)$/,"061-01"],
];
const HELLO=/^\s*(سلام\s*علیکم|سلام|سلامم|درود( بر شما)?|salam|slm|hi|hello|(وقت|روز|شب|صبح|عصر|ظهر)(تون|تان|ت)?\s*(بخیر|به خیر|شما بخیر|خوش)|خسته نباشی(د|ن)?|(خوبی(د|ن)?|خوب هستی(د|ن)?|چطوری(د|ن)?|حالت(ون)? (چطوره|خوبه)|چه خبر(ا)?)(?=\s*([،,.!؟?]|$|خوبی|چه خبر|چطوری|عزیزم))|عزیزم?|دوست من|جناب|آقا|ببخشید|لطفا|لطفاً|راستی|(یه|یک|چند ?تا) سوال(ی)? (داشتم|دارم))(?=[\s،,.!؟?:]|$)[\s،,.!؟?:]*/i;
/* takes the greeting off the front, so «سلام، وقتتون بخیر، شرایط اقامت چیه» is answered as a question */
function greet(q){const s=q.replace(/\u200c/g," ");let r=s,g=0,m;while((m=r.match(HELLO))&&m[0]){if(/سلام|درود|salam|slm|^\s*hi|hello|بخیر|به خیر/i.test(m[0]))g=1;r=r.slice(m[0].length)}return{r:r.trim(),g,cut:r.trim()!==s.trim()}}
function chat(q,n){q0=q;const w=wizStep(q,n);if(w)return w;
 const r=react(q,n)||sums(q,n);if(r)return r;
 for(const[x,f]of TALK)if(x.test(n)){const a=f(n);if(a)return{topic:"talk",...a}}
 for(const[x,t]of ROUTE)if(x.test(n))return compose(byId(t),null,q);
 if(/(ویزای? توریستی|ویزا|توریستی|گردشگری)/.test(n)&&/(بمونم|بمانم|بمونیم|موندگار)/.test(n)&&n.length<45)return{h:para("نه. ویزای توریستی شنگن حداکثر ۹۰ روز در هر ۱۸۰ روز اجازهٔ ماندن می‌دهد و ماندن بیشتر، جریمه و ممنوعیت ورود دارد. برای ماندن باید یکی از راه‌های اقامت را داشته باشید؛ اگر ملک خریده‌اید، وکیل می‌گوید پرونده را کی و چطور ثبت کنید.")+srcLine("gv"),chips:["راه‌های مهاجرت به یونان","شرایط گلدن ویزای یونان",SUPQ],topic:"021-02"};
 if(/بدون (پاسپورت|گذرنامه|ویزا)/.test(n)&&/(رفت|برم|سفر|بیام|وارد)/.test(n)&&n.length<45)return{h:para("نه. ایرانی‌ها برای سفر به یونان هم پاسپورت معتبر لازم دارند و هم ویزای شنگن یا کارت اقامت معتبر یک کشور شنگن.")+para(byId("021-02").a),chips:["وقت سفارت یونان","راه‌های مهاجرت به یونان",GEN[0]],topic:"021-02"};
 if(/(افغان|عراقی|سوری|پاکستانی|تاجیک|ازبک)\S*/.test(n)&&/(خونه|خانه|ملک|پاسپورت|شهروندی|اقامت|گلدن)/.test(n))return{h:para("خرید ملک و گلدن ویزای یونان برای شهروندان بیرون از اتحادیهٔ اروپاست و مخصوص ایرانی‌ها نیست؛ ولی ویزای ورود، مدارک و بررسی بانک برای هر ملیت فرق دارد و جواب‌های من بیشتر برای پاسپورت ایرانی آماده شده است. پیش از هر پرداخت، شرایط ملیت خودتان را از وکیل یونانی بپرسید.")+supBtns(q),chips:["مراحل خرید خانه در یونان",GEN[0]],topic:"nat"};
 if(/^(من )?ایرانی(م|ام| هستم)?( و)? .{0,10}(پاسپورت|شهروندی|اقامت|گلدن ویزا) (بگیرم|میتونم|میشه|میگیرم).{0,10}$/.test(n)){const z=/(پاسپورت|شهروندی)/.test(n),x=compose(byId(z?"018-01":"G-01"),null,q);x.h=para(z?"ایرانی‌ها هم می‌توانند درخواست بدهند، ولی زمان‌بر است.":"بله، ایرانی‌ها هم می‌توانند.")+x.h;return x}
 if(/^(یه |یک )?(واحد|خونه|خانه|اپارتمان)? ?(نقلی|کوچیک|کوچک|جمع و جور)( میخوام| دارید)?$/.test(n))return live({...spec("ارزانترین"),sort:"cheap"},null,q);
 if(/^(تو |در |توی )?مرکز (شهر|اتن)( باشه| میخوام| دارید)?$/.test(n))return live(spec("پروژه در مرکز اتن"),null,q);
 {const m=n.match(/(\d{3}) هزار( یورو)?/);if(m&&/اقامت/.test(n)&&/(بگیرم|بگیریم|گرفت|میدن|راهی|میشه)/.test(n)&&!/(کار|تحصیل|تمکن)/.test(n)&&n.length<75)return live(spec(m[1]+" هزار یورو اقامت"),null,q)}
 if(/(زندگی کنیم|زندگی کنم|مهاجرت کنیم|مهاجرت کنم|بیایم یونان|بیام یونان)/.test(n)&&/(همسر|خانم|شوهر|بچه|خانواد|بفروشم|میخوایم|میخوام)/.test(n)&&!/(مدرسه|دانشگاه|(^| )کار |درمان|پاسپورت)/.test(n)&&n.length<110){const x=/(چقدر|چند)/.test(n)?compose(byId("G-52"),null,q):compose(byId("G-48"),null,q);if(/(همسر|خانم|شوهر|بچه|خانواد)/.test(n))x.h+=para("با گلدن ویزا، همسر، فرزندان مجرد زیر ۲۱ سال و پدر و مادر دو طرف با همان یک خرید همراه شما اقامت می‌گیرند.");return x}
 {const m=n.match(/^(همون |اون )?(اولی|دومی|سومی|چهارمی|اخری)\S*( رو| را| چی| چیه| چطوره| بیشتر)?( .{0,18})?$/);if(m&&M.sh&&M.sh.length){const i={"اولی":0,"دومی":1,"سومی":2,"چهارمی":3}[m[2]],c=M.sh[i==null?M.sh.length-1:i];if(c)return one(c+(/عکس/.test(n)?"":" "+(m[4]||"").replace(/(بیشتر|بگو|توضیح|بده|رو)/g,"").trim()))}}
 if(/^(یه )?(ارزون|ارزان|کم قیمت) ?تر\S*( (نداری|ندارید|دارید|داری|چی|هست|نیست|میخوام|بده|باشه|از این))*( ندارید| نداری| دارید)?$/.test(n)&&(M.sh||M.code))return live({...(M.spec&&M.spec.area?{area:M.spec.area}:{}),feat:[],note:[],sort:"cheap",any:1},null,q);
 if(/^(عکس|عکسا|تصویر)\S*( رو)?( (ببینم|بده|بدید|نشون بده|کو|دارید|میخوام|هست))*$/.test(n)&&(M.code||M.sh&&M.sh.length))return{h:para("روی اسم پروژه بزنید تا عکس‌ها و مشخصاتش باز شود:")+`<ul class="ai-l">${(M.code?[M.code]:M.sh).map(c=>P.find(p=>p.code===c)).filter(Boolean).map(p=>`<li>${link(p)} · ${esc(p.loc.fa)}</li>`).join("")}</ul>`,chips:GEN,topic:"live"};
 if(/^(من )?مجرد(م| هستم)?( (میشه|میتونم|هم میشه|مشکلی نیست|چی))?$/.test(n)){const x=compose(byId("G-01"),null,q);x.h=para("مجرد بودن مشکلی ایجاد نمی‌کند؛ یک نفر هم می‌تواند به‌تنهایی درخواست بدهد.")+x.h;return x}
 if(/^(گرون|گران) ?ترین (خونه|خانه|خون|ملک|واحد|پروژه|اپارتمان)/.test(n)){const L=find({sort:"exp",feat:[]});if(L.length)return{h:para("گران‌ترین پروژه‌های روی سایت:")+list(L,{hi:1e9},3),chips:GEN,topic:"live"}}
 {const m=n.match(/^(?:من |با )?(\d{3}) (?:تومن|تومان)(?: (?:دارم|پول دارم|بودجه دارم))?$/);if(m)return{h:para(`منظورتان ${fa(m[1])} میلیون تومان است یا ${fa(m[1])} هزار یورو؟ (${fa(m[1])} میلیون تومان با نرخ امروز حدود ${eur(Math.round(m[1]*1e6/(R.eurirt||3e5)/100)*100)} می‌شود.)`),chips:[fa(m[1])+" هزار یورو دارم",fa(m[1])+" میلیون تومان دارم"],topic:"ask"}}
 if(/^(خونه |واحد |ملک |پروژه )?(با |دارای )?(استخر|ویوی? دریا|ساحلی|باغ|پارکینگ|تراس|نوساز)( دار)? (میخوام|میخوایم|دارید|دارین|داری|چی دارید)$/.test(n)||/^(خونه|خانه|اپارتمان|واحد) .{0,8}خوابه? .{0,8}(زیر|تا|حدود|کمتر از) \d{2,3}$/.test(n)||/^\d{3} هزار یورو(یی|ی) (دارید|دارین|داری|میخوام)$/.test(n)){let x=n.replace(/یورو(یی|ی)/,"یورو").replace(/(^| )یه خواب/,"$1یک خواب");if(/(زیر|تا|حدود|کمتر از) \d{2,3}$/.test(x))x+=" هزار یورو";if(/ساحلی/.test(x))x=x.replace("ساحلی","ویو دریا");const o=spec(x);if(/نوساز/.test(n))o.by=(new Date().getFullYear()+2)*100+12;return live(o,null,q)}
 if(/(سرباز ?فراری|سربازی نرفتم|خدمت نرفتم|غایب سربازی|مشمول(م| هستم| سربازی))/.test(n))return compose(byId("G-40"),null,q);
 if(/(فیلترشکن|فیلتر شکن|vpn|وی پی ان|فیلتر)( |$|ه)/.test(n)&&n.length<45)return{h:para("نه، اینترنت یونان باز است و سایت‌ها و شبکه‌های اجتماعی بدون فیلترشکن کار می‌کنند."),chips:["اینترنت و سیم‌کارت در یونان",...GEN.slice(1,3)],topic:"net"};
 if(/^(یه |یک )?(هتل|بلیط|بلیت|پرواز)( خوب| ارزون)? (میخوام|میخواهم|رزرو\S*|بگیر\S*)( کن\S*| کنم)?$/.test(n))return{h:para("رزرو هتل و بلیت کار من نیست و باید از ایرلاین یا سایت رزرو انجام شود. اگر برای دیدن ملک می‌آیید، تاریخ سفرتان را به پشتیبانی بگویید تا بازدیدها هماهنگ شود.")+supBtns("برای بازدید به یونان می‌آیم."),chips:["دیدنی‌های یونان","پرواز به یونان",GEN[0]],topic:"trip"};
 return null}
/* one bare word: the topic people mean by it */
const ROOT={"اقامت":"G-01","گلدن":"G-01","ویزا":"021-02","شهروندی":"018-01","پاسپورت":"018-01","خانه":"G-02","ملک":"G-02","خرید":"G-02","سند":"035-01","کار":"001-05","تمدید":"G-59","دانشگاه":"019-02","تحصیل":"001-04","مدرسه":"037-01","وکیل":"096-03","اجاره":"G-17","زبان":"G-13","مالیات":"056-01","هزینه":"G-06","همسر":"011-01","فرزند":"012-01","والدین":"013-01","خانواده":"011-01","بیمه":"029-01","مدارک":"030-01","بانکی":"026-01","پول":"028-01","وام":"063-01","قسط":"G-21","شنگن":"016-01","فروش":"010-01","بیعانه":"059-01","زندگی":"G-07","هوا":"G-08","کارت":"033-01","رد":"034-02","قانون":"G-18","یونان":"G-11","زمین":"002-04","محله":"G-09","نوبت":"021-01","سفارت":"021-01","ترجمه":"023-01","وکالت":"024-01","سفر":"016-01"};
const other=()=>({h:para("تخصص من یونان است و دربارهٔ کشورهای دیگر جواب دقیق نمی‌دهم. اگر هدفتان (اقامت، سرمایه‌گذاری یا زندگی) و بودجه را بگویید، می‌گویم یونان برای شما مناسب است یا نه."),chips:["مزایا و معایب یونان",...GEN.slice(0,2)],topic:"other"});
const FOLLOW=/^(و |پس |خب |حالا |بعد |اگه |اگر )?(برای |واسه |مال )?(این|اون|همین|همون|اونم|اینم|همسر\S*|بچه\S*|خانواده\S*|چی|چطور|چقدر|کی|کجا|چرا|بیشتر|ادامه|مدارکش|هزینش|هزینه\S*|قیمتش|مهلتش|چند)(?= |$)/;
function detect(n){for(const[g,k,r]of TPL){const m=n.match(r);if(m)return{g,f:k,rest:m.slice(1).join(" "),tpl:1}}
 if(NQK[n])return{f:NQK[n],rest:"",follow:1};
 for(const[k,r]of FAC){const m=n.match(r);if(m)return{f:k,rest:(n.slice(0,m.index)+" "+n.slice(m.index+m[0].length)).trim(),hit:m[0]}}
 return{f:null,rest:n}}
const GD={RES:t=>grpOf(t.d)==="RES",STEP:t=>grpOf(t.d)==="STEP",PROP:t=>grpOf(t.d)==="PROP",COST:t=>grpOf(t.d)==="COST",CO:t=>t.d==="co",AREA:t=>t.d==="area"};
const VS=/(ترکیه|دبی|کانادا|المان|قبرس|اسپانیا|پرتغال|انگلیس|امریکا|گرجستان|عمان|فرانسه|ایتالیا)/;
function one(q){let n=norm(q),r=safe(n);if(r)return r;
 const G=greet(q);if(G.cut){if(!G.r)return talk(q,n)||chat(q,n)||{h:G.g?hi():para("بفرمایید، در خدمتم. سؤالتان را بنویسید."),chips:GEN,topic:"talk"};const x=one(G.r);if(G.g&&x.h&&!M.hi)x.h=para("سلام.")+x.h;M.hi=1;return x}
 r=chat(q,n)||talk(q,n);if(r)return r;
 /* «۲۵۰ تا دارم»: in this trade it means thousand euros */
 const bm=n.match(/^(?:من )?(?:با |تا |زیر |حدود |بودجه\S* )?(\d{3})(?: تا)?(?: (?:دارم|بودجه|بودجمه|بودجه دارم|پول دارم|چی دارید|چی میشه|چی میدن))?$/);if(bm&&+bm[1]>=150){n=`بودجه ${bm[1]} هزار یورو`;q=n}
 if(/^(چند|چنده|چقدر|چقدره|قیمت|قیمتا|قیمت ها|قیمتها)$/.test(n)&&!M.t&&!/^GR/.test(M.focus||""))return priceAns();
 if(VS.test(n)&&/یونان/.test(n)&&/(بهتر|یا یونان|یونان یا|مقایسه|فرق|در برابر|نسبت به)/.test(n)&&!/(زندگی در|از المان|حساب)/.test(n))return{h:para("بستگی به هدف شما دارد. یونان عضو اتحادیهٔ اروپا و شنگن است: با خرید ملک از ۲۵۰، ۴۰۰ یا ۸۰۰ هزار یورو، اقامت ۵ سالهٔ قابل تمدید برای خانواده می‌گیرید و زندگی در آنجا شرط نیست؛ ولی پاسپورت سریع نمی‌دهد.")+para("شرایط کشور دیگر را باید از منبع رسمی همان کشور بگیرید. هدف اصلی‌تان اقامت اروپا، پاسپورت، اجاره یا زندگی است؟"),chips:["مزایا و معایب یونان",...GEN.slice(0,2)],topic:"other"};
 
 const d0=q.replace(/[\s-]/g,"");
 if(/[\d۰-۹٠-٩]{16}/.test(d0)||/(پسورد|رمز|کد پیامک)\S* (من )?(اینه|هست|\d)/.test(n)||/(^| )[a-z]\d{7,9}( |$)/.test(n))return{h:para("لطفاً شمارهٔ کارت، پاسپورت، رمز یا کد پیامک را اینجا ننویسید. برای جواب دادن به آن‌ها نیازی ندارم و ذخیره‌شان نمی‌کنم."),chips:GEN,priv:1};
 if(/(?:\+|00)?\d{10,14}/.test(dig(q).replace(/[\s()-]/g,""))&&!/(هزار|میلیون|یورو|دلار|تومن|تومان)/.test(n))return{h:para("شمارهٔ شما در این گفتگو ذخیره نمی‌شود. برای تماس، از همین دکمه در واتساپ پیام بدهید تا کارشناس جواب بدهد.")+supBtns("لطفاً با من تماس بگیرید."),chips:GEN.slice(0,3),priv:1};
 const tt=A.T.find(t=>norm(t.t)===n);if(tt)return compose(tt,null,q);
 const D=detect(n);
 /* the 10,000-question patterns */
 if(D.tpl){
  if(D.g==="LIVE"&&D.f!=="موجودی"||D.g==="LIVE"&&!areaOnly(D.rest))return live(spec(D.rest),D.f==="موجودی"?null:D.f,q);
  if(D.g==="AREA"){const a=areaIn(D.rest);if(a)return areaAns(a,D.f)}
  else if(D.g!=="LIVE"){const nr=norm(D.rest),ex=DOC.find(d=>d.nt===nr&&GD[D.g](d.t))||DOC.find(d=>d.nt===nr);if(ex)return compose(ex.t,D.f,q);
   const b=search(D.rest,GD[D.g]).list[0];if(b&&b.cv>.55)return compose(b.d.t,D.f,q)}}
 if(new RegExp("^"+norm(SUPQ)+"$").test(n))return compose(byId("100-05"),null,q);
 r=project(q,n);if(r)return r;
 if(CO.test(n)&&!/(وکیل|بانک|کارفرما|واسطه|مشاور)\S* (گفت|قول|بهم)/.test(n)&&!/(خودش|سازنده) تخفیف/.test(n))return company(q,n);
 if(/(ترکیه|استانبول|انتالیا|دبی|کانادا|المان|قبرس|اسپانیا|پرتغال|انگلیس|گرجستان|عمان|فرانسه|ایتالیا|استرالیا|امریکا|هلند|سوید|سوییس|سوئیس|اتریش|ارمنستان)/.test(n)&&/(ویزا|مهاجرت|اقامت|پاسپورت|خونه|خانه|ملک|خرید|چطوره|شهروندی)/.test(n)&&!/(یونان|سفر|برم|با (این )?کارت|مقیم|حساب|زندگی در المان|پول|فروش|شنگن)/.test(n))return other();
 r=calc(q,n);if(r)return r;
 const a=areaIn(n);
 if(/(متری (چند|چقدر)|قیمت (هر )?متر|متر(ی|ش)? چنده)/.test(n)){const x=find(a?{area:a}:{}).map(x=>x.p.ppm).filter(Boolean).sort((a,b)=>a-b);if(x.length)return{h:para(`در پروژه‌های سایت${a?" در "+a.n:""}، قیمت هر متر از <b>${grp(x[0])}</b> تا <b>${grp(x[x.length-1])} یورو</b> است${x.length>3?` و میانهٔ آن حدود ${grp(x[x.length>>1])} یورو`:""}.`)+para("این عدد قیمت اعلامی است، نه معاملهٔ ثبت‌شده؛ طبقه، نوساز بودن و فاصله تا مترو یا ساحل آن را عوض می‌کند."),chips:["بهترین محله‌های آتن","ارزان‌ترین پروژه",...GEN.slice(1,2)],topic:"ppm"}}
 if(a&&!/(گلدن ویزا|اقامت).{0,12}(پاتراس|کرت|تسالونیکی)$/.test(n)){const w=qtok(a.nk.reduce((s,k)=>s.replace(k," "),n));
  const nar=AR.filter(x=>x.nk.some(k=>(" "+n+" ").includes(" "+k+" "))&&!(a!==x&&a.nk.some(k=>x.nk.some(j=>k!==j&&k.includes(j)))));
  if(nar.length>1&&!big(n).length)return{h:nar.slice(0,3).map(x=>{const L=find({area:x});return`<p class="ai-core"><b>${x.n}:</b> ${byId(x.i).a}${L.length?` ارزان‌ترین پروژهٔ سایت: ${pick(L[0],{})}.`:""}</p>`}).join("")+para("هدفتان زندگی، اجاره یا اقامت است؟ با هدف و بودجه دقیق‌تر مقایسه می‌کنم."),chips:nar.slice(0,3).map(x=>"خانه در "+x.n),topic:"compare"};
  const F1=[["اقامت",/(حد|گلدن|اقامت)/],["دسترسی",/(مترو|رفت و ?امد|رفتامد|رفت و امد|حمل|اتوبوس)/],["مدرسه",/مدرسه/],["پزشکی",/(بیمارستان|دکتر|درمان)/],["فرودگاه",/فرودگاه/],["پارکینگ",/پارکینگ/],["آرامش",/(اروم|ارام|ساکت|شلوغ)/],["زیست",/(سیل|زلزله|اتش)/],["فصل",/فصل/]].find(f=>f[1].test(n));
  if(F1&&!big(n).length)return areaAns(a,F1[0]);
  r=shop(q,n);if(r)return r;
  if(/(خونه|خانه|ملک|پروژه|واحد|اپارتمان)/.test(n)||/قیمت/.test(n))return areaAns(a,"list");
  if(w.o.length+w.unk.length<2)return areaAns(a,null)}
 r=shop(q,n);if(r)return r;
 /* topic */
 if(!/(مهلت|وقت|رد شد|ابلاغ|اعتراض|نوبت|پرواز)/.test(n))n=n.replace(/(^| )(امروز|فردا)(?= |$)/g," ").trim();
 let s=search(n),f=D.tpl?null:D.f;
 if(f&&!D.follow){const qr=qtok(D.rest);if(M.t&&!qr.o.length&&!qr.unk.length)return compose(M.t,f,q);
  const s2=search(D.rest),b=s.list[0],hw=qtok(D.hit||"").o,absorbed=b&&hw.length&&hw.every(w=>(b.d.W.get(w)||0)>=2)&&b.cv>.42;
  if(absorbed)f=null;else if(s2.o.length&&s2.list.length)s=s2;else if(M.t)return compose(M.t,f,q)}
 if(D.follow&&M.t)return compose(M.t,f,q);
 const b=s.list[0],c=s.list[1],info=s.o.length+s.unk.length,w0=s.o.filter(w=>w!=="یونان"&&w!=="اتن");
 if(info&&!s.unk.length&&(w0.length===1&&ROOT[w0[0]]||!w0.length&&s.o[0]==="یونان")&&!(M.t&&FOLLOW.test(n))&&!(b&&b.d.np.includes(n)))return compose(byId(ROOT[w0[0]||"یونان"]),f,q);
 if(M.t&&(FOLLOW.test(n)||f)&&info<=1&&(!b||b.cv<.99||b.s<8)){if(f)return compose(M.t,f,q);
  const s3=search(M.t.t+" "+s.o.concat(s.unk).join(" "));if(s3.list[0]&&s3.list[0].s>7&&s3.list[0].d.t!==M.t)return compose(s3.list[0].d.t,null,q)}
 const off=OFF.test(n)&&!/(یونان|اتن|اقامت|ویزا|خانه|خونه|ملک)/.test(n);
 if(!off&&b&&(b.cv>=.62&&b.s>5||b.cv>=.45&&b.s>11||b.cv>=.33&&b.s>16||b.cv>=.4&&b.s>9&&(!c||b.s>c.s*1.35))){
  if(info===1&&b.s<8&&c&&c.s>b.s*.93&&!f){return{h:para("دربارهٔ کدام می‌خواهید بدانید؟"),chips:s.list.slice(0,3).map(x=>x.d.t.t).concat(SUPQ),topic:"ask"}}
  return compose(b.d.t,f,q)}
 if(/(ترکیه|دبی|کانادا|المان|قبرس|اسپانیا|پرتغال|انگلیس|امریکا|گرجستان|عمان|فرانسه)/.test(n)&&!/یونان/.test(n))return other();
 if(off||OFF.test(n))return{h:para("این موضوع بیرون از کار من است. من دربارهٔ یونان جواب می‌دهم: اقامت، خرید ملک، هزینه‌ها و زندگی آنجا."),chips:GEN,topic:"off"};
 const near=s.list.filter(x=>x.cv>.3&&x.s>5&&s.unk.length<=s.o.length&&s.o.some(w=>x.d.tt.includes(w))).slice(0,3).map(x=>x.d.t.t);
 return{miss:1,h:near.length?para("مطمئن نیستم درست متوجه شده باشم. منظورتان یکی از این‌هاست؟"):para("متوجه منظورتان نشدم و نمی‌خواهم حدس بزنم. کمی دقیق‌تر بنویسید؛ مثلاً نوع اقامت، محله یا بودجه.")+supBtns(q),chips:near.length?near.concat(SUPQ):GEN}}
const areaOnly=s=>{const a=areaIn(norm(s));return a&&!qtok(a.nk.reduce((x,k)=>x.replace(k," "),norm(s))).o.length};
function reply(q){const typed=q;q=fix(q);WAQ=[q,typed];CH.last=M.t;const sf=safe(norm(typed));if(sf)return sf;
 /* several questions in one message */
 let seg=q.split(/[؟?\n]+/).map(x=>x.trim()).filter(Boolean);if(seg.length>1&&!/[؟?]\s*$/.test(q)&&qtok(seg[seg.length-1]).o.length<3)seg=[seg.slice(0,-1).join("؟ ")+" "+seg[seg.length-1]];
 const parts=seg.filter(x=>qtok(x).o.length+amounts(norm(x)).length>0);let r;
 if(parts.length>1&&parts.length<6&&!/[\d۰-۹]{10}/.test(q)){const a=parts.slice(0,3).map(p=>[p,one(p)]).filter(x=>!x[1].miss),ids=new Set(),u=a.filter(x=>{const k=x[1].topic+"/"+(x[1].facet||"");if(x[1].topic&&ids.has(k))return false;ids.add(k);return true});
  if(u.length>1)r={h:u.map(x=>`<p class="ai-q">${esc(x[0])}؟</p>`+x[1].h).join(""),chips:u[u.length-1][1].chips,topic:u.map(x=>x[1].topic).join("+")};else if(u.length)r=u[0][1]}
 r=r||one(q);if(r.topic&&r.topic!=="talk"||r.miss&&!CH.say)CH.say=q;return r}
const mask=q=>dig(q).replace(/[a-zA-Z]?\d[\d\s-]{7,}\d/g,"•••").slice(0,300);
return{reply,one,hi,mask,latin,fix,GEN,M,search,norm,amounts,spec,find}};
