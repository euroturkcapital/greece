/* EuroTurk Capital: live euro rates, refreshed every 2 minutes.
   €/toman = USDT price in toman on Iranian exchanges (free market, reachable from Iran) × €/$.
   €/$ comes from public FX feeds (they change slowly, so it is refreshed once an hour).
   If a source is unreachable (VPN, outside Iran, filtering) the last good live rate is kept,
   and with no live rate at all the site keeps the rate set in Panel → متن‌ها و تنظیمات. */
(function(){
"use strict";
const EVERY=120000,FX_EVERY=3600000,TO=8000,K="etc_rates_live";
const num=v=>{v=+String(v==null?"":v).replace(/,/g,"");return isFinite(v)?v:0};
const inR=(v,a,b)=>{v=num(v);if(v>a&&v<b)return v;throw new Error("out of range "+v)};
function get(u){const c=window.AbortController?new AbortController():null,t=setTimeout(()=>c&&c.abort(),TO);
 return fetch(u,{signal:c&&c.signal,cache:"no-store",credentials:"omit"}).then(r=>{clearTimeout(t);if(!r.ok)throw new Error("HTTP "+r.status);return r.json()},e=>{clearTimeout(t);throw e})}
/* USDT in toman (1 toman = 10 rials) */
const USDT=[
 ()=>get("https://api.nobitex.ir/market/stats?srcCurrency=usdt&dstCurrency=rls").then(j=>inR(j.stats["usdt-rls"].latest/10,10000,5e6)),
 ()=>get("https://api.wallex.ir/v1/markets").then(j=>{const s=j.result.symbols.USDTTMN.stats;return inR(s.lastPrice||s.bidPrice,10000,5e6)})
];
/* € in $ */
const FX=[
 ()=>get("https://open.er-api.com/v6/latest/EUR").then(j=>inR(j.rates.USD,.6,2)),
 ()=>get("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD").then(j=>inR(j.rates.USD,.6,2)),
 ()=>get("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/eur.json").then(j=>inR(j.eur.usd,.6,2))
];
/* first source that answers wins */
function any(list){return new Promise((ok,no)=>{let left=list.length;list.forEach(f=>{let p;try{p=f()}catch(e){p=Promise.reject(e)}p.then(ok,()=>{if(--left===0)no(new Error("no source"))})})})}

function load(){try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}}
function save(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
let last=load(),R=null,cb=null,timer=0,busy=false;

/* apply a live reading to the site's rates object */
function apply(){if(!R)return false;let ch=false;
 const age=Date.now()-(last.at||0);
 if(last.usdt&&last.eurusd&&age<864e5){const e=Math.round(last.usdt*last.eurusd/10)*10;if(e!==R.eurirt){R.eurirt=e;ch=true}R.at=last.at}
 const lv=!!(last.usdt&&age<6e5);if(lv!==!!R.live){R.live=lv;ch=true}
 if(last.eurusd){const u=Math.round(last.eurusd*10000)/10000;if(u!==R.eurusd){R.eurusd=u;ch=true}}
 R.usdirt=Math.round(R.eurirt/R.eurusd);return ch}

async function tick(force){if(busy||(!force&&document.hidden))return;busy=true;
 try{const now=Date.now(),jobs=[any(USDT).then(v=>{last.usdt=v;last.at=now},()=>{})];
  if(force||!last.eurusd||!last.fxAt||now-last.fxAt>FX_EVERY)jobs.push(any(FX).then(v=>{last.eurusd=v;last.fxAt=now},()=>{}));
  await Promise.all(jobs);save(last);
  if(apply()&&cb)try{cb(R)}catch(e){console.warn("rates cb",e)}
 }finally{busy=false}}

window.ETCRATES={
 /* rates: the site's RATES object (changed in place); onChange: called after a change */
 start(rates,onChange){R=rates;cb=onChange||null;
  /* use a saved live rate right away if it is less than a day old */
  if(last.at&&Date.now()-last.at<864e5)apply();
  clearInterval(timer);timer=setInterval(()=>tick(),EVERY);tick();
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(!last.at||Date.now()-last.at>EVERY))tick()})},
 stop(){clearInterval(timer);timer=0;if(R)R.live=false},
 /* one reading without touching the site (used by the admin panel) */
 async read(){const o={usdt:0,eurusd:0};await Promise.all([any(USDT).then(v=>o.usdt=v,()=>{}),any(FX).then(v=>o.eurusd=v,()=>{})]);
  if(o.usdt&&o.eurusd)o.eurirt=Math.round(o.usdt*o.eurusd/10)*10;return o},
 last:()=>last
};
})();
