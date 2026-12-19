/* EuroTurk Capital — projects map (#map page).
   Loaded only when the map page is opened. Projects are pinned at NEIGHBOURHOOD level only:
   every pin sits on the centre of the area, never on a building or street. One pin per area, with a count.
   Needs window.L (Leaflet, js/leaflet/) and window.ETCM (helpers exposed by index.html). */
(function(){
"use strict";
/* area centres (approximate, neighbourhood level). k = words looked for in the project's English area, first match wins */
const HOODS=[
 ["kato-elliniko",["kato elliniko"],37.885,23.737,"کاتو الینیکو","Kato Elliniko"],
 ["elliniko",["elliniko"],37.893,23.746,"الینیکو","Elliniko"],
 ["ano-glyfada",["ano glyfada"],37.882,23.767,"آنو گلیفادا","Ano Glyfada"],
 ["glyfada",["glyfada"],37.864,23.752,"گلیفادا","Glyfada"],
 ["vouliagmeni",["vouliagmeni","kavouri"],37.815,23.777,"کاووری و وولیاگمنی","Kavouri & Vouliagmeni"],
 ["voula",["voula","pigadakia"],37.846,23.777,"وولا","Voula"],
 ["alimos",["alimos"],37.911,23.719,"آلیموس","Alimos"],
 ["palaio-faliro",["palaio faliro"],37.928,23.700,"پالایو فالیرو","Palaio Faliro"],
 ["neo-faliro",["neo faliro"],37.944,23.668,"نئو فالیرو","Neo Faliro"],
 ["rentis",["rentis"],37.962,23.672,"آگیوس یوانیس رنتیس","Agios Ioannis Rentis"],
 ["keratsini",["keratsini"],37.962,23.620,"کراتسینی","Keratsini"],
 ["piraeus",["piraeus"],37.942,23.647,"پیرائوس","Piraeus"],
 ["moschato",["moschato"],37.952,23.680,"موسخاتو","Moschato"],
 ["kallithea",["kallithea"],37.955,23.701,"کالیتئا","Kallithea"],
 ["nea-smyrni",["nea smirni","nea smyrni"],37.944,23.713,"نئا اسمیرنی","Nea Smyrni"],
 ["agios-dimitrios",["agios dimitrios"],37.934,23.733,"آگیوس دیمیتریوس","Agios Dimitrios"],
 ["dafni",["dafni"],37.948,23.737,"دافنی","Dafni"],
 ["ilioupoli",["ilioupoli"],37.931,23.757,"ایلیوپولی","Ilioupoli"],
 ["neos-kosmos",["neos kosmos"],37.959,23.728,"نئوس کوسموس","Neos Kosmos"],
 ["vyronas",["vyronas","vironas"],37.958,23.753,"ویروناس","Vyronas"],
 ["pangrati",["pangrati"],37.968,23.745,"پانگراتی","Pangrati"],
 ["syntagma",["syntagma","historic center","plaka"],37.975,23.734,"سینتاگما و مرکز تاریخی","Syntagma & historic centre"],
 ["gazi",["gazi","thiseio","kerameikos"],37.978,23.713,"گازی، تیسیو و کرامیکوس","Gazi, Thiseio & Kerameikos"],
 ["metaxourgeio",["metaxourgeio"],37.985,23.721,"متاکسورگیو","Metaxourgeio"],
 ["omonia",["omonia"],37.984,23.728,"اومونیا","Omonia"],
 ["exarcheia",["exarcheia","exarchia"],37.987,23.735,"اگزارخیا","Exarcheia"],
 ["ampelokipoi",["ampelokipoi"],37.987,23.757,"آمبلوکیپی","Ampelokipoi"],
 ["kypseli",["kypseli"],38.000,23.738,"کیپسلی","Kypseli"],
 ["pedion",["pedion","areos"],37.995,23.732,"پدیون آرئوس","Pedion tou Areos"],
 ["peristeri",["peristeri"],38.013,23.691,"پریستری","Peristeri"],
 ["egaleo",["egaleo","aigaleo"],37.993,23.680,"اگالئو","Egaleo"],
 ["nea-ionia",["nea ionia"],38.036,23.755,"نئا یونیا","Nea Ionia"],
 ["chalandri",["chalandri"],38.021,23.799,"چالاندری","Chalandri"],
 ["agia-paraskevi",["agia paraskevi"],38.011,23.822,"آگیا پاراسکوی","Agia Paraskevi"],
 ["marousi",["marousi","maroussi"],38.050,23.806,"ماروسی","Marousi"],
 ["nea-erythraia",["nea erythraia"],38.098,23.817,"نئا اریتریا","Nea Erythraia"],
 ["kryoneri",["kryoneri"],38.138,23.854,"کریونری","Kryoneri"],
 ["gerakas",["gerakas","glyka nera"],38.023,23.856,"گراکاس","Gerakas"],
 ["pikermi",["pikermi","rafina"],38.003,23.937,"پیکرمی","Pikermi"],
 ["markopoulo",["markopoulo"],37.885,23.931,"مارکوپولو","Markopoulo"],
 ["thess-analipsi",["analipsi"],40.623,22.958,"آنالیپسی، تسالونیکی","Analipsi, Thessaloniki"],
 ["thessaloniki",["thessaloniki"],40.632,22.946,"مرکز تسالونیکی","Thessaloniki centre"],
 ["aegina",["aegina","souvala"],37.766,23.488,"سوالا، اگینا","Souvala, Aegina"],
 ["lefkada",["lefkada","nikiana"],38.763,20.719,"نیکیانا، لفکادا","Nikiana, Lefkada"],
 ["diakopto",["diakopto"],38.198,22.199,"دیاکوپتو","Diakopto"],
 ["athens-centre",["central athens","athens center","athens centre"],37.979,23.727,"مرکز آتن","Central Athens"]
];
/* fallback when an area is not in the list: centre of its region */
const REGC={center:[37.979,23.727],south:[37.945,23.712],riviera:[37.87,23.75],north:[38.04,23.8],piraeus:[37.943,23.647],west:[38.0,23.685],east:[37.98,23.9],thess:[40.632,22.946],other:[38.3,22.9]};
const RCOL={center:"#1e5bd8",south:"#e0702b",riviera:"#0ea5b7",north:"#1faa59",piraeus:"#3b4cc0",west:"#8a5cf6",east:"#c9a24a",thess:"#e04848",other:"#64748b"};
/* what the view buttons show */
const VIEWS={athens:[[37.80,23.58],[38.16,23.98]],all:null};

let M=null,TL=null,LAY=null,SEL=null,REG="all",AV=false,GROUPS=[],TERR=0,X=null;
const E=s=>X.esc(String(s==null?"":s));
const F=(a,b)=>X.F(a,b);

function hoodOf(p){
 const en=String(p.loc&&p.loc.en||"").toLowerCase(),fa=String(p.loc&&p.loc.fa||"");
 if(fa.includes("پدیون"))return HOODS.find(h=>h[0]==="pedion");
 for(const h of HOODS)if(h[1].some(k=>en.includes(k)))return h;
 if(/مرکز آتن/.test(fa)&&p.reg==="center")return HOODS.find(h=>h[0]==="athens-centre");
 const c=REGC[p.reg]||REGC.other,rg=X.RG[p.reg]||X.RG.other;
 return ["reg-"+p.reg,[],c[0],c[1],rg[0],rg[1]];
}
function build(){
 const by={};
 X.P.forEach(p=>{if(REG!=="all"&&p.reg!==REG)return;if(AV&&!p.nAv)return;
  const h=hoodOf(p);(by[h[0]]=by[h[0]]||{h,reg:p.reg,ps:[]}).ps.push(p)});
 GROUPS=Object.values(by).sort((a,b)=>b.ps.length-a.ps.length);
}
const ZH=12; /* from this zoom on, one pin per neighbourhood; below it, one pin per region (keeps central Athens readable) */
let LVL=null;
function pinHtml(n,c,on){return `<span class="mpin${on?" on":""}" style="--pc:${c}"><b>${X.nf(n)}</b></span>`}
function icon(n,c,on){const s=n>=12?50:n>=8?46:n>=4?40:n>=2?35:31;return [window.L.divIcon({className:"mpw",html:pinHtml(n,c,on),iconSize:[s,s],iconAnchor:[s/2,s/2]}),s]}
function draw(){
 build();if(!M)return;
 LAY.clearLayers();LVL=M.getZoom()>=ZH?"hood":"reg";
 if(LVL==="reg"){
  const R={};GROUPS.forEach(g=>{const r=R[g.reg]=R[g.reg]||{n:0,la:0,lo:0,gs:[]};const k=g.ps.length;r.n+=k;r.la+=g.h[2]*k;r.lo+=g.h[3]*k;r.gs.push(g)});
  Object.entries(R).forEach(([rg,r])=>{const c=RCOL[rg]||RCOL.other,nm=X.RG[rg]||X.RG.other,on=SEL&&r.gs.some(g=>g.h[0]===SEL),[ic,s]=icon(r.n,c,on);
   const mk=window.L.marker([r.la/r.n,r.lo/r.n],{icon:ic,title:F(...nm),keyboard:true,riseOnHover:true,zIndexOffset:r.n*10});
   mk.bindTooltip(`${E(F(...nm))}: ${X.nf(r.n)} ${F("پروژه","projects")}`,{direction:"top",offset:[0,-s/2],className:"mtip"});
   mk.on("click",()=>{if(r.gs.length===1)return pick(r.gs[0].h[0],true);const b=window.L.latLngBounds(r.gs.map(g=>[g.h[2],g.h[3]]));M.flyToBounds(b,{padding:[40,40],maxZoom:14,duration:X.mo()?0:.6});setTimeout(()=>{if(M.getZoom()<ZH)M.setZoom(ZH)},X.mo()?50:700)});
   LAY.addLayer(mk)});
 }else GROUPS.forEach(g=>{const n=g.ps.length,[ic,s]=icon(n,RCOL[g.reg]||RCOL.other,SEL===g.h[0]);
  const mk=window.L.marker([g.h[2],g.h[3]],{icon:ic,title:F(g.h[4],g.h[5]),keyboard:true,riseOnHover:true,zIndexOffset:n*10});
  mk.bindTooltip(`${E(F(g.h[4],g.h[5]))}: ${X.nf(n)} ${F("پروژه","projects")}`,{direction:"top",offset:[0,-s/2],className:"mtip"});
  mk.on("click",()=>pick(g.h[0],true));
  LAY.addLayer(mk)});
 if(SEL&&!GROUPS.some(g=>g.h[0]===SEL))SEL=null;
 side();
}
function pick(id,fromMap){SEL=id;const g=GROUPS.find(x=>x.h[0]===id);draw();
 if(g&&M){const z=Math.max(M.getZoom(),13);M.flyTo([g.h[2],g.h[3]],z,{duration:X.mo()?0:.6})}
 const sd=document.getElementById("mapSide");if(sd&&fromMap&&X.mo())sd.scrollIntoView({behavior:"smooth",block:"start"});
}
function mini(p){return `<button type="button" class="mcard" data-mopen="${E(p.id)}"><img src="${E(p.img)}" alt="${E(X.tx(p.name)+" · "+p.code)}" loading="lazy" width="84" height="64"><span><b>${E(X.tx(p.name))}</b><small><span class="ltr">${E(p.code)}</span>${p.nAv?` · ${X.nf(p.nAv)} ${F("واحد موجود","available")}`:""}</small><em class="ltr">${p.min?F("از ","from ")+X.money(p.min,"EUR"):F("قیمت: استعلام","Price on request")}</em></span></button>`}
function side(){
 const sd=document.getElementById("mapSide");if(!sd)return;
 const tot=GROUPS.reduce((a,g)=>a+g.ps.length,0);
 const g=SEL&&GROUPS.find(x=>x.h[0]===SEL);
 if(g){sd.innerHTML=`<div class="mshd"><button type="button" class="mback" data-mback>${X.lang()==="fa"?"→":"←"} ${F("همهٔ محله‌ها","All areas")}</button><h3>${E(F(g.h[4],g.h[5]))}</h3><small>${X.nf(g.ps.length)} ${F("پروژه در این محله","projects in this area")} · ${E(F(...X.RG[g.reg]||X.RG.other))}</small></div><div class="mlist">${g.ps.map(mini).join("")}</div>`}
 else{sd.innerHTML=`<div class="mshd"><h3>${F("محله‌ها","Areas")}</h3><small>${X.nf(tot)} ${F("پروژه در","projects in")} ${X.nf(GROUPS.length)} ${F("محله","areas")}</small></div><div class="mhoods">${GROUPS.map(g=>`<button type="button" data-mhood="${E(g.h[0])}" style="--pc:${RCOL[g.reg]||RCOL.other}"><i></i><span>${E(F(g.h[4],g.h[5]))}</span><b>${X.nf(g.ps.length)}</b></button>`).join("")||`<p class="mnone">${F("پروژه‌ای با این فیلتر نیست.","No projects match this filter.")}</p>`}</div>`}
 sd.querySelectorAll("[data-mhood]").forEach(b=>b.onclick=()=>pick(b.dataset.mhood));
 sd.querySelectorAll("[data-mopen]").forEach(b=>b.onclick=()=>X.openP(b.dataset.mopen));
 const bk=sd.querySelector("[data-mback]");if(bk)bk.onclick=()=>{SEL=null;draw();fit("athens")};
}
function bar(){
 const b=document.getElementById("mapBar");if(!b)return;
 const regs=Object.keys(X.RG).filter(r=>X.P.some(p=>p.reg===r));
 b.innerHTML=`<div class="mchips">${[["all",F("همه","All")],...regs.map(r=>[r,F(...X.RG[r])])].map(([k,n])=>`<button type="button" data-mreg="${k}" class="${REG===k?"on":""}"${k!=="all"?` style="--pc:${RCOL[k]}"`:""}>${k!=="all"?"<i></i>":""}${E(n)}</button>`).join("")}</div>
 <div class="mtools"><label class="mav"><input type="checkbox" id="mAv"${AV?" checked":""}> ${F("فقط با واحد موجود","Only with available units")}</label><button type="button" data-mview="athens">${F("آتن","Athens")}</button><button type="button" data-mview="all">${F("کل یونان","All Greece")}</button></div>`;
 b.querySelectorAll("[data-mreg]").forEach(x=>x.onclick=()=>{REG=x.dataset.mreg;SEL=null;bar();draw();fit(REG==="all"?"athens":"groups")});
 b.querySelector("#mAv").onchange=e=>{AV=e.target.checked;draw()};
 b.querySelectorAll("[data-mview]").forEach(x=>x.onclick=()=>{SEL=null;draw();fit(x.dataset.mview)});
}
function fit(v){if(!M)return;
 const pts=GROUPS.map(g=>[g.h[2],g.h[3]]);
 const o={padding:[34,34],animate:!X.mo(),maxZoom:13};
 if(v==="athens"){
  /* frame the Athens region pins themselves (tighter than the whole of Attica, so they don't sit on top of each other on phones) */
  const R={};GROUPS.forEach(g=>{if(g.reg==="thess"||g.reg==="other")return;const r=R[g.reg]=R[g.reg]||{n:0,la:0,lo:0};const k=g.ps.length;r.n+=k;r.la+=g.h[2]*k;r.lo+=g.h[3]*k});
  const c=Object.values(R).map(r=>[r.la/r.n,r.lo/r.n]);
  if(c.length>1)M.fitBounds(c,{...o,padding:[40,40],maxZoom:11.5});else M.fitBounds(VIEWS.athens,o);
 }
 else if(pts.length)M.fitBounds(pts,o);
}
function tiles(){
 const dk=document.documentElement.dataset.theme==="dark";
 const u=dk?"https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png":"https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
 if(TL)M.removeLayer(TL);
 TL=window.L.tileLayer(u,{maxZoom:16,minZoom:5,subdomains:"abcd",detectRetina:false,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'}).addTo(M);
 TERR=0;TL.on("tileerror",()=>{if(++TERR===6){const n=document.getElementById("mapNote");if(n)n.hidden=false}});
 TL.on("tileload",()=>{const n=document.getElementById("mapNote");if(n&&!n.hidden&&TERR<6)n.hidden=true});
}
function init(x){X=x;
 const el=document.getElementById("mapBox");if(!el||!window.L)return;
 bar();
 if(!M){
  M=window.L.map(el,{zoomControl:true,scrollWheelZoom:false,tap:true,attributionControl:true,preferCanvas:false,zoomSnap:.5,maxBounds:[[34,19],[42.2,29.8]]});
  M.attributionControl.setPrefix(false);
  el.addEventListener("click",()=>M.scrollWheelZoom.enable(),{once:true});
  tiles();LAY=window.L.layerGroup().addTo(M);
  M.on("zoomend",()=>{if((M.getZoom()>=ZH?"hood":"reg")!==LVL)draw()});
  draw();fit("athens");
 }else{draw();setTimeout(()=>M.invalidateSize(),60)}
}
/* project sheet → "on the map": open the page with that project's area picked */
function focusCode(code){const p=X&&X.P.find(q=>q.code===code);if(!p)return;REG="all";AV=false;bar();build();pick(hoodOf(p)[0])}
window.ETC_MAP={init,redraw:()=>{if(X){bar();draw()}},theme:()=>{if(M)tiles()},focusCode,hoodOf:p=>hoodOf(p)};
})();
