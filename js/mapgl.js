/* Real street map for the projects map page (#map).
   Draws OpenStreetMap / Overture data that lives on our own site (map/greece-1.pmtiles + map/cities-1.pmtiles; how they were made: map/README.md),
   with MapLibre GL (js/vendor/ml, BSD licence). Nothing is loaded from another server, so it opens in Iran without VPN.
   Loaded only on the map page and only where the browser has WebGL; js/map.js keeps its own drawn map if anything fails. */
(()=>{"use strict";
const BASE=location.href.replace(/[#?].*$/,"").replace(/[^/]*$/,"");
const TB="pmtiles://"+BASE+"map/greece-1.pmtiles",TD="pmtiles://"+BASE+"map/cities-1.pmtiles",GLYPHS=BASE+"map/fonts/{fontstack}/{range}.pbf",LIB=BASE+"js/vendor/ml/";
function ok(){try{if(!window.WebGLRenderingContext||!("noModule" in HTMLScriptElement.prototype))return false;
 const c=document.createElement("canvas");return !!(c.getContext("webgl2")||c.getContext("webgl"))}catch(e){return false}}

/* colours: day like a paper street map, night dark blue */
const C={
 day:{sea:"#a7d2ec",land:"#f4f0e8",wood:"#cfe4bd",scrub:"#dfe9c8",grass:"#d6ebc2",sand:"#f4e8c6",rock:"#e5e1da",wet:"#cfe5dd",
  park:"#bfe3a9",sport:"#b9e0c4",edu:"#f2e6d3",med:"#f7dddd",ind:"#ebe6ef",com:"#f4e6e8",cem:"#d3e3cc",plaza:"#ede9e2",res:"#efeae0",air:"#e7e5ec",runway:"#cfccd6",farm:"#eef0d7",mil:"#eee1db",
  water:"#a7d2ec",river:"#94c6e6",pool:"#8fd0f0",
  r1:"#f7c068",c1:"#d99a40",r2:"#fde3a0",c2:"#dcbc72",r3:"#ffffff",c3:"#d5cdbf",r5:"#ffffff",c5:"#e0d9cc",path:"#c8bba8",rail:"#a9a29a",
  bld:"#e4dccf",bldl:"#d2c6b6",blds:"#ecd7bd",bld3:"#e9e1d5",label:"#4a4337",halo:"#fffdf8",wlabel:"#3d6f93"},
 night:{sea:"#08131f",land:"#212b3a",wood:"#1c2b26",scrub:"#1f2a27",grass:"#1d2c25",sand:"#2a2a26",rock:"#24272d",wet:"#1b2a2c",
  park:"#1f3d2d",sport:"#1d3832",edu:"#262833",med:"#2e2630",ind:"#22232d",com:"#2a2530",cem:"#1f2c26",plaza:"#232a36",res:"#1d2532",air:"#20242f",runway:"#353a48",farm:"#1f2a24",mil:"#2a2428",
  water:"#0f2640",river:"#16324f",pool:"#1b4566",
  r1:"#8a6a38",c1:"#3d3122",r2:"#5c5340",c2:"#2c2a26",r3:"#3d4657",c3:"#232a36",r5:"#343c4b",c5:"#1f2530",path:"#4a5160",rail:"#4b5262",
  bld:"#283143",bldl:"#344058",blds:"#3a3a4c",bld3:"#2e384c",label:"#c9d2de",halo:"#0e1522",wlabel:"#7fa9cc"}};
const I=(z0,v0,z1,v1)=>["interpolate",["exponential",1.6],["zoom"],z0,v0,z1,v1];
const R=n=>["==",["get","r"],n];
function style(dark){const c=dark?C.night:C.day,L=[];
 L.push({id:"sea",type:"background",paint:{"background-color":c.sea}});
 const lcC=["match",["get","k"],"wood",c.wood,"scrub",c.scrub,"grass",c.grass,"sand",c.sand,"rock",c.rock,"wet",c.wet,c.land];
 /* b = all of Greece (zoom 4-10, enlarged after), d = Athens and Thessaloniki in full detail (zoom 11+) */
 L.push({id:"land-b",type:"fill",source:"b",["source-layer"]:"land",paint:{"fill-color":c.land,"fill-antialias":false}});
 L.push({id:"lc-b",type:"fill",source:"b",["source-layer"]:"lc",paint:{"fill-color":lcC,"fill-opacity":I(7,.35,11,.6)}});
 L.push({id:"water-b",type:"fill",source:"b",["source-layer"]:"water",paint:{"fill-color":c.water}});
 L.push({id:"land",type:"fill",source:"t",["source-layer"]:"land",paint:{"fill-color":c.land,"fill-antialias":false}});
 L.push({id:"lc",type:"fill",source:"t",["source-layer"]:"lc",paint:{"fill-color":lcC}});
 L.push({id:"lu",type:"fill",source:"t",["source-layer"]:"lu",filter:["!=",["geometry-type"],"LineString"],paint:{"fill-color":["match",["get","k"],"park",c.park,"grass",c.grass,"wood",c.wood,"sport",c.sport,"edu",c.edu,"med",c.med,"ind",c.ind,"com",c.com,"cem",c.cem,"plaza",c.plaza,"res",c.res,"air",c.air,"runway",c.runway,"apron",c.runway,"farm",c.farm,"mil",c.mil,"sand",c.sand,c.land]}});
 L.push({id:"water",type:"fill",source:"t",["source-layer"]:"water",filter:["all",["!=",["geometry-type"],"LineString"],["!=",["get","k"],"pool"]],paint:{"fill-color":c.water}});
 L.push({id:"pool",type:"fill",source:"t",["source-layer"]:"water",minzoom:15,filter:["==",["get","k"],"pool"],paint:{"fill-color":c.pool}});
 L.push({id:"river",type:"line",source:"t",["source-layer"]:"water",minzoom:11,filter:["==",["geometry-type"],"LineString"],paint:{"line-color":c.river,"line-width":["interpolate",["exponential",1.6],["zoom"],11,["match",["get","k"],"river",1,.3],17,["match",["get","k"],"river",6,2]]}});
 L.push({id:"rail",type:"line",source:"t",["source-layer"]:"road",minzoom:11,filter:["all",["==",["get","k"],"rail"],["!=",["get","c"],"sub"]],paint:{"line-color":c.rail,"line-width":I(11,.7,18,2.4),"line-dasharray":[3,2]}});
 /* roads: casing under, fill on top, small to big */
 const W={1:[I(5,.6,18,26),I(5,.4,18,22)],2:[I(7,.5,18,20),I(7,.3,18,17)],3:[I(9,.5,18,17),I(9,.3,18,14)],4:[I(10,.4,18,15),I(10,.25,18,12)],5:[I(12,.4,18,12),I(12,.2,18,9.5)],6:[I(13,.3,18,7),I(13,.2,18,5)]};
 const FC={1:[c.r1,c.c1],2:[c.r2,c.c2],3:[c.r3,c.c3],4:[c.r3,c.c3],5:[c.r5,c.c5],6:[c.r5,c.c5]};
 L.push({id:"ped",type:"line",source:"t",["source-layer"]:"road",minzoom:15,filter:R(7),layout:{"line-cap":"round"},paint:{"line-color":c.r5,"line-width":I(15,2,18,8)}});
 L.push({id:"path",type:"line",source:"t",["source-layer"]:"road",minzoom:15,filter:R(8),paint:{"line-color":c.path,"line-width":I(15,.8,18,1.8),"line-dasharray":[2,1.5]}});
 [3,2,1].forEach(n=>L.push({id:"bc"+n,type:"line",source:"b",["source-layer"]:"road",minzoom:n>=3?8:5,maxzoom:13,filter:R(n),layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":FC[n][1],"line-width":W[n][0]}}));
 [3,2,1].forEach(n=>L.push({id:"bf"+n,type:"line",source:"b",["source-layer"]:"road",minzoom:n>=3?8:5,maxzoom:13,filter:R(n),layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":FC[n][0],"line-width":W[n][1]}}));
 [6,5,4,3,2,1].forEach(n=>L.push({id:"rc"+n,type:"line",source:"t",["source-layer"]:"road",minzoom:n>=5?12:n>=3?9:5,filter:R(n),layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":FC[n][1],"line-width":W[n][0]}}));
 [6,5,4,3,2,1].forEach(n=>L.push({id:"rf"+n,type:"line",source:"t",["source-layer"]:"road",minzoom:n>=5?12:n>=3?9:5,filter:R(n),layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":FC[n][0],"line-width":W[n][1]}}));
 L.push({id:"tram",type:"line",source:"t",["source-layer"]:"road",minzoom:13,filter:["==",["get","c"],"tram"],paint:{"line-color":c.rail,"line-width":I(13,.6,18,2)}});
 /* buildings: flat, or raised in 3D */
 L.push({id:"bld",type:"fill",source:"t",["source-layer"]:"bld",minzoom:14,paint:{"fill-color":["case",["has","s"],c.blds,c.bld],"fill-outline-color":c.bldl,"fill-opacity":I(14,0,14.4,1)}});
 L.push({id:"bld3",type:"fill-extrusion",source:"t",["source-layer"]:"bld",minzoom:14,layout:{visibility:"none"},paint:{"fill-extrusion-color":["case",["has","s"],c.blds,c.bld3],"fill-extrusion-height":["coalesce",["get","h"],9],"fill-extrusion-opacity":.92,"fill-extrusion-vertical-gradient":true}});
 /* street names (English where OpenStreetMap has it, else Greek) */
 L.push({id:"rname",type:"symbol",source:"t",["source-layer"]:"road",minzoom:13,filter:["all",["has","n"],["<=",["get","r"],5]],
  layout:{"symbol-placement":"line","text-field":["coalesce",["get","ne"],["get","n"]],"text-font":["noto"],"text-size":I(13,10,18,14),"text-max-angle":30,"symbol-spacing":260,"text-padding":4},
  paint:{"text-color":c.label,"text-halo-color":c.halo,"text-halo-width":1.4}});
 return {version:8,glyphs:GLYPHS,sources:{b:{type:"vector",url:TB},t:{type:"vector",url:TD,
  attribution:'<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://overturemaps.org/" target="_blank" rel="noopener">Overture Maps</a>'}},layers:L}}

let ML=null;
async function lib(){if(ML)return ML;
 if(!document.querySelector("link[data-mlcss]")){const l=document.createElement("link");l.rel="stylesheet";l.href=LIB+"maplibre-gl.css";l.dataset.mlcss="";document.head.appendChild(l)}
 if(!window.pmtiles)await new Promise((ok,no)=>{const sc=document.createElement("script");sc.src=LIB+"pmtiles.js";sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
 const M=await import(LIB+"maplibre-gl.mjs");M.addProtocol("pmtiles",new pmtiles.Protocol().tile);ML=M;return ML}

/* el: the box to draw in. o: {lite, dark(), texts{...}, onMove(), onMoveEnd(), onReady(), onFail()} */
async function create(el,o){const M=await lib();
 const lite=!!o.lite,dark=()=>!!o.dark();
 const map=new M.Map({container:el,style:style(dark()),bounds:o.bounds,fitBoundsOptions:{padding:20},minZoom:5,maxZoom:18.5,maxBounds:[[13.5,32],[36.5,46]],
  dragRotate:false,pitchWithRotate:false,touchPitch:false,keyboard:true,attributionControl:false,cooperativeGestures:true,
  pixelRatio:Math.min(devicePixelRatio||1,lite?1.5:2),fadeDuration:lite?0:200,antialias:false,maxTileCacheSize:lite?80:200,
  locale:o.texts||{}});
 map.touchZoomRotate.disableRotation();window.ETC_MAPGL.last=map;
 let is3=false,dead=false;
 const fail=()=>{if(!dead){dead=true;try{map.remove()}catch(e){}o.onFail&&o.onFail()}};
 const tm=setTimeout(()=>{if(!map.loaded()&&!map.isStyleLoaded())fail()},15000);
 map.on("load",()=>{clearTimeout(tm);o.onReady&&o.onReady()});
map.on("error",e=>{console.warn("street map:",e&&e.error&&e.error.message);if(e&&e.error&&/webgl|context/i.test(String(e.error.message||"")))fail()});
 el.addEventListener("webglcontextlost",fail,{once:true});
 map.on("move",()=>o.onMove&&o.onMove());
 map.on("moveend",()=>o.onMoveEnd&&o.onMoveEnd());
 const mo=new MutationObserver(()=>{map.setStyle(style(dark()),{diff:false});if(is3)map.once("styledata",()=>set3(true,true))});
 mo.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
 function set3(on,quiet){is3=on;try{map.setLayoutProperty("bld3","visibility",on?"visible":"none");map.setLayoutProperty("bld","visibility",on?"none":"visible")}catch(e){}
  if(quiet)return;const z=map.getZoom();map.easeTo({pitch:on?55:0,bearing:on?-18:0,zoom:on&&z<15.2?15.6:z,duration:lite?0:700})}
 return {
  map,
  project:(la,lo)=>{const p=map.project([lo,la]);return[p.x,p.y]},
  bounds:()=>{const b=map.getBounds();return[b.getNorth(),b.getWest(),b.getSouth(),b.getEast()]},
  zoom:()=>map.getZoom(),
  fit:(n,w,s,e,anim)=>map.fitBounds([[w,s],[e,n]],{padding:0,duration:anim&&!lite?650:0,maxZoom:17}),
  zoomBy:(d,px,py)=>map.easeTo({zoom:map.getZoom()+d,around:px==null?undefined:map.unproject([px,py]),duration:lite?0:300}),
  bearing:()=>map.getBearing(),
  is3:()=>is3,set3,
  resize:()=>map.resize(),
  remove:()=>{mo.disconnect();try{map.remove()}catch(e){}}
 }}
window.ETC_MAPGL={ok,create};
})();
