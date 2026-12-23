/* Day / night switch: a short Greek scene covers the page while the colours change underneath.
   Night: a sheet with a wave edge comes DOWN, the sun sets into the sea beside a temple, the moon rises, the windows light up.
   Day: the sheet comes UP from the sea and the same scene plays the other way round.
   Used by the main site (js/main.js) and the static pages (/p/, /faq/ …, built by share-build.js).
   window.ETCFX(apply, toDay): apply() switches the theme; it runs once, when the page is fully covered.
   Only transform and opacity move. html.lite: one sheet, no small loops. Reduced motion: the finished scene just fades in and out. */
(function(){
"use strict";
if(window.ETCFX)return;
var D=document.documentElement,busy=null,styled=false;
var HI={fa:["روز بخیر","شب بخیر"],en:["Good day","Good night"],tr:["İyi günler","İyi geceler"],zh:["日安","晚安"],ar:["نهارك سعيد","ليلة سعيدة"]};
var COVER=780,END=2450;   // ms: page covered / all gone (follow the delays in the CSS)

var CSS=
"#dnfx{position:fixed;inset:0;z-index:2147483000;overflow:hidden;direction:ltr;contain:strict;--in:-112%;--out:112%;--r:min(43vh,39vw);--hz:66%}"+
"#dnfx.day{--in:112%;--out:-112%}"+
"#dnfx .dn-sh{position:absolute;inset:-1px;transform:translateY(var(--in));will-change:transform;animation:dnIn .6s var(--a) cubic-bezier(.22,.8,.3,1) forwards,dnOut .6s var(--b) cubic-bezier(.6,0,.75,.3) forwards}"+
"@keyframes dnIn{to{transform:translateY(0)}}@keyframes dnOut{from{transform:translateY(0)}to{transform:translateY(var(--out))}}"+
"#dnfx .dn-g{--a:0s;--b:1.8s;background:#e6b450;color:#e6b450}#dnfx .dn-b{--a:.08s;--b:1.71s;background:#2b7fd6;color:#2b7fd6}#dnfx .dn-m{--a:.16s;--b:1.62s}"+
/* wave edges: one on each side, so the sheet has a wave both when it arrives and when it leaves */
"#dnfx .dn-e{position:absolute;left:0;width:100%;height:8vh;z-index:1;fill:currentColor}#dnfx .dn-e.dn-t{bottom:calc(100% - 3px)}#dnfx .dn-e.dn-u{top:calc(100% - 3px);transform:scaleY(-1)}"+
"#dnfx .dn-m .dn-e.dn-t{color:#040d24}#dnfx .dn-m .dn-e.dn-u{color:#0d4f9e}"+
"#dnfx .dn-in,#dnfx .dn-in>*,#dnfx .dn-sky i,#dnfx .dn-sea i{position:absolute}#dnfx .dn-in{inset:0;overflow:hidden}#dnfx .dn-sky,#dnfx .dn-sky i,#dnfx .dn-sea i{inset:0}"+
"#dnfx .dn-k{background:linear-gradient(#27316f,#a5487f 38%,#f0785c 56%,#ffc56b 68%)}"+
"#dnfx .dn-d{background:linear-gradient(#3f97e6,#a9d8fb 48%,#eef8ff 67%)}#dnfx .dn-n{background:linear-gradient(#040d24,#0c2450 45%,#24508f 68%)}"+
"#dnfx .dn-sea{left:0;right:0;top:var(--hz);bottom:0}"+
"#dnfx .dn-sea .dn-k{background:linear-gradient(#f39a63,#a4497c 30%,#2a2b68)}#dnfx .dn-sea .dn-d{background:linear-gradient(#56b4ec,#1d78c9 40%,#0d4f9e)}#dnfx .dn-sea .dn-n{background:linear-gradient(#1c437c,#0a2149 45%,#040d24)}"+
/* .dn-a = what is there at the start and goes away, .dn-z = what arrives */
"#dnfx .dn-a{animation:dnGo .5s .5s ease-in both}#dnfx .dn-z{animation:dnGo .55s .95s ease-out reverse both}@keyframes dnGo{to{opacity:0}}"+
/* the wheel: sun on one end, moon on the other, turning around a point on the horizon */
"#dnfx .dn-wh{left:50%;top:var(--hz);width:0;height:0;will-change:transform;animation:dnTurn 1.25s .36s cubic-bezier(.5,.05,.25,1) both}@keyframes dnTurn{from{transform:rotate(0)}to{transform:rotate(180deg)}}"+
"#dnfx .dn-wh svg{position:absolute;width:250px;height:250px;left:-125px;top:calc(var(--r)*-1 - 125px);overflow:visible}#dnfx .dn-wh .dn-lo{transform:rotate(180deg);transform-origin:125px calc(var(--r) + 125px)}"+
"#dnfx .dn-ray{transform-origin:125px 125px;animation:dnSpin 2.4s linear both}@keyframes dnSpin{to{transform:rotate(60deg)}}"+
"#dnfx .dn-st i{width:3px;height:3px;border-radius:50%;background:#fff}#dnfx .dn-st,#dnfx .dn-st i{position:absolute}#dnfx .dn-st{inset:0}#dnfx .dn-st i:nth-child(4n){background:#ffe3a0;width:5px;height:5px}"+
"#dnfx .dn-st i{animation:dnTw .7s var(--d) ease-in-out infinite alternate}@keyframes dnTw{from{opacity:.25}to{opacity:1}}"+
"#dnfx .dn-art{left:50%;bottom:calc(100% - var(--hz) - 1px);width:max(100vw,760px);aspect-ratio:4;transform:translateX(-50%)}#dnfx .dn-art svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}"+
"#dnfx .dn-gl{left:50%;top:calc(var(--hz) + 5px);width:220px;height:13vh;margin-left:-110px;opacity:.85}#dnfx .dn-gl i{position:absolute;left:0;right:0;margin:auto;height:4px;border-radius:4px;background:#fff6d8;animation:dnGl .5s var(--d) ease-in-out infinite alternate}#dnfx.night .dn-gl i{background:#cfe2ff}@keyframes dnGl{from{transform:scaleX(.45)}to{transform:scaleX(1)}}"+
"#dnfx .dn-bt{left:calc(50% + min(27vw,330px));top:calc(var(--hz) - 34px);width:70px;height:62px;animation:dnBt 2.4s linear both}@keyframes dnBt{from{transform:translateX(26px)}to{transform:translateX(-34px)}}"+
"#dnfx .dn-hi{left:0;right:0;top:calc(var(--hz) + 15vh);text-align:center;color:#fff;animation:dnHi .5s .72s cubic-bezier(.2,.8,.2,1) both}@keyframes dnHi{from{opacity:0;transform:translateY(26px)}}"+
"#dnfx .dn-hi b{display:block;font:400 clamp(30px,5vw,54px)/1.1 Georgia,'Times New Roman',serif;letter-spacing:.04em}#dnfx .dn-hi svg{display:block;margin:10px auto 8px;width:176px;height:12px}#dnfx .dn-hi span{font-weight:700;font-size:clamp(16px,1.6vw,20px);line-height:1.5;opacity:.92}"+
"#dnfx.cut{opacity:0;transition:opacity .22s}"+
/* phones: a smaller sun on a wider turn, so it stands clear of the temple */
"@media(max-width:700px) and (orientation:portrait){#dnfx{--r:min(43vh,50vw)}#dnfx .dn-wh svg{width:176px;height:176px;left:-88px;top:calc(var(--r)*-1 - 88px)}#dnfx .dn-wh .dn-lo{transform-origin:88px calc(var(--r) + 88px)}#dnfx .dn-bt{width:52px;height:46px;top:calc(var(--hz) - 24px)}}"+
/* weak devices */
".lite #dnfx .dn-g,.lite #dnfx .dn-st i,.lite #dnfx .dn-gl i,.lite #dnfx .dn-ray,.lite #dnfx .dn-bt{animation:none}.lite #dnfx .dn-g{display:none}"+
/* reduced motion: the last picture of the scene, faded in and out */
"#dnfx.still *{animation:none!important}#dnfx.still .dn-g,#dnfx.still .dn-b,#dnfx.still .dn-a{display:none}#dnfx.still .dn-sh{transform:none}#dnfx.still .dn-wh{transform:rotate(180deg)}#dnfx.still{animation:dnSt 2.2s ease both}@keyframes dnSt{0%,100%{opacity:0}22%,72%{opacity:1}}";

function edge(c){return '<svg class="dn-e dn-'+c+'" viewBox="0 0 1200 80" preserveAspectRatio="none"><path d="M0 81V46C100 4 200 4 300 40S500 78 600 42 800 2 900 36 1100 82 1200 46V81Z"/></svg>'}
function rays(){var s="";for(var i=0;i<16;i++)s+='<path transform="rotate('+i*22.5+' 125 125)" d="M121 58L125 '+(i%2?36:22)+'L129 58Z"/>';return s}
var SUN='<defs><radialGradient id="dnS" cx=".4" cy=".36" r=".75"><stop stop-color="#fff3c4"/><stop offset=".55" stop-color="#ffcf5c"/><stop offset="1" stop-color="#f39a2e"/></radialGradient><radialGradient id="dnH"><stop offset=".3" stop-color="#ffe49a" stop-opacity=".75"/><stop offset="1" stop-color="#ffe49a" stop-opacity="0"/></radialGradient></defs>'+
 '<circle cx="125" cy="125" r="124" fill="url(#dnH)"/><g class="dn-ray" fill="#ffd778">'+rays()+'</g><circle cx="125" cy="125" r="55" fill="url(#dnS)"/>';
var MOON='<defs><radialGradient id="dnM" cx=".36" cy=".36" r=".8"><stop stop-color="#fff"/><stop offset="1" stop-color="#b9cdea"/></radialGradient><radialGradient id="dnO"><stop offset=".3" stop-color="#a9c9ff" stop-opacity=".5"/><stop offset="1" stop-color="#a9c9ff" stop-opacity="0"/></radialGradient></defs>'+
 '<circle cx="125" cy="125" r="124" fill="url(#dnO)"/><circle cx="125" cy="125" r="50" fill="url(#dnM)"/><g fill="#9fb6d8" opacity=".55"><circle cx="108" cy="112" r="10"/><circle cx="143" cy="104" r="6"/><circle cx="138" cy="142" r="13"/><circle cx="104" cy="146" r="5"/></g>';

/* temple, white houses with blue domes, windmill. w wall, s shaded wall, m marble, n marble shade, r rock, h hills, d dome, l window, t trees */
var DAY={w:"#fff",s:"#d9e6f3",m:"#fff4dc",n:"#d9bd86",r:"#c9a877",q:"#b18f60",h:"#9cc3e2",d:"#2273cf",l:"#3f7fb8",t:"#3f7d58"},
 NIGHT={w:"#3c5687",s:"#2b4272",m:"#ffdf9b",n:"#8a6431",r:"#1c2f57",q:"#14244a",h:"#122a55",d:"#1b4c94",l:"#ffd36b",t:"#0f2a3f"};
function art(c){
 var o="",f=function(k,p){o+='<path fill="'+c[k]+'" d="'+p+'"/>'};
 var house=function(x,y,w,dome){f("w","M"+x+" 300V"+y+"H"+(x+w)+"V300Z");f("s","M"+(x+w*.72)+" 300V"+y+"H"+(x+w)+"V300Z");
  if(dome){var r=w*.36,m=x+w/2;f("d","M"+(m-r)+" "+(y+1)+"A"+r+" "+r+" 0 0 1 "+(m+r)+" "+(y+1)+"Z");f("w","M"+(m-1.5)+" "+(y-r-13)+"h3v4h4v3h-4v7h-3v-7h-4v-3h4Z")}
  for(var j=y+16;j<276;j+=30)f("l","M"+(x+w*.16)+" "+(j+13)+"v-8a5 5 0 0 1 10 0v8ZM"+(x+w*.48)+" "+(j+13)+"v-8a5 5 0 0 1 10 0v8Z")};
 var tree=function(x,h){f("t","M"+x+" 300C"+(x-13)+" "+(300-h*.35)+" "+(x-6)+" "+(300-h*.8)+" "+x+" "+(300-h)+"C"+(x+6)+" "+(300-h*.8)+" "+(x+13)+" "+(300-h*.35)+" "+x+" 300Z")};
 f("h","M0 300V232L90 196 190 236 300 188 420 240H780L900 184 1010 232 1110 190 1200 226V300Z");
 f("r","M372 300L402 252 446 240 462 206H738L758 238 800 250 832 300Z");f("q","M560 300L590 246 640 236 660 206H738L758 238 800 250 832 300Z");
 f("n","M470 206V199H730V206ZM484 199V127H716V199Z");f("m","M476 199V192H724V199Z");
 for(var i=0;i<8;i++){var x=488+i*29.6;f("m","M"+x+" 192L"+(x+2)+" 134H"+(x+15)+"L"+(x+17)+" 192ZM"+(x-1)+" 134V129H"+(x+18)+"V134Z")}
 f("m","M478 129V114H722V129ZM472 114L600 66 728 114Z");f("n","M508 109L600 75 692 109ZM478 116H722V119H478Z");
 house(-6,236,60);house(48,204,72,1);house(116,246,54);house(164,214,58);house(216,238,66,1);house(276,258,46);house(316,232,52,1);
 house(842,246,52,1);house(966,242,56);house(1016,210,70,1);house(1080,240,54);house(1128,218,78,1);
 f("w","M900 300L908 208H946L954 300Z");f("s","M934 300L931 208H946L954 300Z");f("d","M903 209L927 180 951 209Z");f("l","M920 246v-9a6 6 0 0 1 12 0v9Z");
 o+='<g stroke="'+c.w+'" stroke-width="2.5" fill="'+c.s+'" fill-opacity=".85">';for(i=0;i<8;i++)o+='<path transform="rotate('+(i*45+12)+' 927 204)" d="M927 204V160H938L930 194"/>';o+="</g>";
 tree(388,60);tree(404,44);tree(812,56);tree(828,40);tree(960,46);
 return '<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">'+o+"</svg>"}
var KEY='<svg viewBox="0 0 176 12" fill="none" stroke="#f3c96b" stroke-width="1.6"><path d="M0 11'+(function(){for(var s="",i=0;i<11;i++)s+="v-10h12v7h-7v-3h3v0h-3v3h7v3h4";return s})()+'"/></svg>';

function scene(day,still){
 var e=document.createElement("div"),A=day?"n":"d",Z=day?"d":"n",i,s="",g="",l=HI[(D.lang||"fa").slice(0,2)]||HI.fa;
 e.id="dnfx";e.className=(day?"day":"night")+(still?" still":"");e.setAttribute("aria-hidden","true");
 for(i=0;i<34;i++)s+='<i style="left:'+(i*61.8%100).toFixed(1)+"%;top:"+(2+i*i*7.3%53).toFixed(1)+"%;--d:-"+(i*.17%1.4).toFixed(2)+'s"></i>';
 for(i=0;i<7;i++)g+='<i style="top:'+i*15+"%;width:"+[190,120,160,84,116,56,74][i]+"px;--d:-"+(i*.19).toFixed(2)+'s"></i>';
 var lay='<i class="dn-k"></i><i class="dn-'+A+' dn-a"></i><i class="dn-'+Z+' dn-z"></i>',up=day?MOON:SUN,lo=day?SUN:MOON;
 e.innerHTML='<div class="dn-sh dn-g">'+edge("t")+edge("u")+'</div><div class="dn-sh dn-b">'+edge("t")+edge("u")+'</div><div class="dn-sh dn-m">'+edge("t")+edge("u")+
  '<div class="dn-in"><div class="dn-sky">'+lay+'</div><div class="dn-st dn-'+(day?"a":"z")+'">'+s+'</div>'+
  '<div class="dn-wh"><svg viewBox="0 0 250 250">'+up+'</svg><svg class="dn-lo" viewBox="0 0 250 250">'+lo+'</svg></div>'+
  '<div class="dn-sea">'+lay+'</div><div class="dn-art">'+art(day?NIGHT:DAY)+'<div class="dn-z">'+art(day?DAY:NIGHT)+'</div></div>'+
  '<div class="dn-gl dn-z">'+g+'</div><svg class="dn-bt" viewBox="0 0 70 62"><path fill="#fff" d="M34 44V2C54 14 60 30 59 44ZM30 44V12C16 22 11 34 11 44Z"/><path fill="#c8492f" d="M4 47H66L56 60H15Z"/></svg>'+
  '<div class="dn-hi"><b lang="el">'+(day?"Καλημέρα":"Καληνύχτα")+'</b>'+KEY+'<span dir="auto">'+l[day?0:1]+"</span></div></div></div>";
 return e}

window.ETCFX=function(apply,toDay){
 /* pressed again while the scene is on: finish the first change at once and make the second without a scene */
 if(busy){busy.stop();apply();return}
 var still=false,done=false,t1,t2,o;
 try{still=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
 if(!styled){styled=true;var c=document.createElement("style");c.textContent=CSS;document.head.appendChild(c)}
 function sw(){if(!done){done=true;clearTimeout(t1);apply()}}
 function end(){clearTimeout(t2);if(o.parentNode)o.parentNode.removeChild(o);if(busy===me)busy=null}
 var me=busy={stop:function(){sw();end()}};
 o=scene(toDay,still);
 /* a tap skips the rest */
 function skip(){sw();clearTimeout(t2);o.classList.add("cut");t2=setTimeout(end,230)}
 o.addEventListener("click",skip);
 function start(){t1=setTimeout(sw,still?500:COVER);t2=setTimeout(end,still?2200:END)}
 document.body.appendChild(o);
 /* count from the first painted frame, so a slow phone never shows the change before the page is covered */
 if(document.hidden)me.stop();else{var on=false,go=function(){if(!on&&!done){on=true;start()}};requestAnimationFrame(function(){requestAnimationFrame(go)});setTimeout(go,600)}
};
})();
