/* EuroTurk Capital: live rates, fetched by the visitor's own browser. No key, no account, no server and no scheduled task behind it.
   €/toman, first choice: USDT price in toman on Iranian exchanges × €/$ (every 2 minutes).
   €/toman, when no exchange answers (visitor outside Iran, VPN, filtering): the open JSON feed github.com/hidevs/tabloo (tgju.org prices; meant to be renewed every 30 minutes, seen 3.5 hours old at night).
   €/$ and €/lira: public FX feeds; they change once a day, so they are asked once an hour.
   If nothing answers, the last good reading of the past day is kept, and after that the backup number from Panel → تنظیمات → نرخ ارزها. */
(function(){
"use strict";
const EVERY=120000,MKT_EVERY=600000,FX_EVERY=3600000,DAY=864e5,TO=8000,K="etc_rates_live";
const num=v=>{v=+String(v==null?"":v).replace(/,/g,"");return isFinite(v)?v:0};
const inR=(v,a,b)=>{v=num(v);if(v>a&&v<b)return v;throw new Error("out of range "+v)};
function get(u){const c=window.AbortController?new AbortController():null,t=setTimeout(()=>c&&c.abort(),TO);
 return fetch(u,{signal:c&&c.signal,cache:"no-store",credentials:"omit"}).then(r=>{clearTimeout(t);if(!r.ok)throw new Error("HTTP "+r.status);return r.json()},e=>{clearTimeout(t);throw e})}
/* USDT in toman (1 toman = 10 rials) */
const nob=h=>get("https://"+h+".nobitex.ir/market/stats?srcCurrency=usdt&dstCurrency=rls").then(j=>inR(j.stats["usdt-rls"].latest/10,10000,5e6));
const USDT=[["نوبیتکس",()=>nob("apiv2").catch(()=>nob("api"))],
 ["والکس",()=>get("https://api.wallex.ir/v1/markets").then(j=>{const s=j.result.symbols.USDTTMN.stats;return inR(s.lastPrice||s.bidPrice,10000,5e6)})]];
/* € in toman, reachable from everywhere; checked_at = when the feed last looked at the market */
const MKT=[["بازار آزاد (tgju)",()=>get("https://raw.githubusercontent.com/hidevs/tabloo/main/data/popular.json").then(j=>{const e=j.data.find(x=>x.symbol==="EUR_IRR_FREE"),at=Date.parse(e.checked_at);
 if(e.stale||e.currency!=="IRT"||!(Date.now()-at<DAY))throw new Error("old");return {eur:inR(e.price,10000,5e6),at:Math.min(at,Date.now())}})]];
/* € in $ and lira */
const fx=(u,t)=>({usd:inR(u,.6,2),try:num(t)>5&&num(t)<5000?num(t):0});
const FX=[["ExchangeRate-API",()=>get("https://open.er-api.com/v6/latest/EUR").then(j=>fx(j.rates.USD,j.rates.TRY))],
 ["Frankfurter",()=>get("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,TRY").then(j=>fx(j.rates.USD,j.rates.TRY))],
 ["Currency-API",()=>get("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/eur.json").then(j=>fx(j.eur.usd,j.eur.try))]];
/* first source that answers wins */
function any(list){return new Promise((ok,no)=>{let left=list.length;list.forEach(([,f])=>{let p;try{p=f()}catch(e){p=Promise.reject(e)}p.then(ok,()=>{if(--left===0)no(new Error("no source"))})})})}

function load(){try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}}
function save(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
let last=load(),R=null,cb=null,timer=0,busy=false;

/* the best €/toman reading there is: exchange price if fresh, then the open feed, then whichever is newer (one day at most) */
function toman(){const now=Date.now(),xa=now-(last.at||0),ma=now-(last.mAt||0),x=last.usdt&&last.eurusd&&xa<DAY?Math.round(last.usdt*last.eurusd/10)*10:0,m=last.eur&&ma<DAY?last.eur:0;
 if(x&&(xa<6e5||!m||xa<=ma))return {v:x,at:last.at,live:xa<6e5};
 return m?{v:m,at:last.mAt,live:ma<72e5}:null}
/* apply a live reading to the site's rates object */
function apply(){if(!R)return false;let ch=false;const t=toman(),set=(k,v)=>{if(v!==R[k]){R[k]=v;ch=true}};
 if(t){set("eurirt",t.v);R.at=t.at}
 set("live",!!(t&&t.live));
 if(last.eurusd)set("eurusd",Math.round(last.eurusd*10000)/10000);
 if(last.eurtry)set("eurtry",Math.round(last.eurtry*100)/100);
 R.usdirt=Math.round(R.eurirt/R.eurusd);return ch}

async function tick(force){if(busy||(!force&&document.hidden))return;busy=true;
 try{const now=Date.now(),jobs=[any(USDT).then(v=>{last.usdt=v;last.at=Date.now()},()=>{
   /* no exchange: ask the open feed, at most every 10 minutes */
   if(force||now-(last.mTry||0)>MKT_EVERY){last.mTry=now;return any(MKT).then(v=>{last.eur=v.eur;last.mAt=v.at},()=>{})}})];
  if(force||!last.eurusd||!last.eurtry||!last.fxAt||now-last.fxAt>FX_EVERY)jobs.push(any(FX).then(v=>{last.eurusd=v.usd;if(v.try)last.eurtry=v.try;last.fxAt=Date.now()},()=>{}));
  await Promise.all(jobs);save(last);
  if(apply()&&cb)try{cb(R)}catch(e){console.warn("rates cb",e)}
 }finally{busy=false}}

window.ETCRATES={
 /* rates: the site's RATES object (changed in place); onChange: called after a change */
 start(rates,onChange){R=rates;cb=onChange||null;
  apply(); /* a saved reading of the past day shows at once */
  clearInterval(timer);timer=setInterval(()=>tick(),EVERY);tick();
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(!last.at||Date.now()-last.at>EVERY))tick()})},
 stop(){clearInterval(timer);timer=0;if(R)R.live=false},
 /* ask every source once, without touching the site (Panel → تنظیمات → نرخ ارزها) */
 async check(){const one=(kind,[name,f])=>f().then(v=>({kind,name,v}),()=>({kind,name,v:null})),
   r=await Promise.all([...USDT.map(x=>one("usdt",x)),...MKT.map(x=>one("eur",x)),...FX.map(x=>one("fx",x))]),
   g=k=>(r.find(x=>x.kind===k&&x.v)||{}).v,u=g("usdt"),m=g("eur"),f=g("fx");
  return {src:r,eurusd:f?f.usd:0,eurtry:f&&(f.try||(r.find(x=>x.kind==="fx"&&x.v&&x.v.try)||{v:{}}).v.try)||0,eurirt:u&&f?Math.round(u*f.usd/10)*10:m?m.eur:0}},
 last:()=>last
};
})();
