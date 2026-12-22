/* Builds js/ai-fa-data.js (the Persian assistant's knowledge) from the text files in tools/ai/.
   Run:  node tools/build-ai.js            See tools/ai/README.md for how to add or change an answer. */
const fs=require("fs"),path=require("path"),D=path.join(__dirname,"ai");
const CHECKED="آذر ۱۴۰۵ (دسامبر ۲۰۲۶)";
const lines=f=>fs.readFileSync(path.join(D,f),"utf8").split("\n").filter(l=>l.trim()&&l[0]!=="#").map(l=>l.split("|"));
const die=m=>{console.error("build-ai: "+m);process.exit(1)};
const FA=/[\u0600-\u06FF]/;
/* titles of the 500 topics, as the question file words them */
const titles=Object.fromEntries(lines("titles.txt").map(([i,t])=>[i,t]));
const T=[],seen=new Set();
const push=t=>{if(seen.has(t.i))die("the id "+t.i+" is used twice");seen.add(t.i);if(!t.t||!t.a||!FA.test(t.a))die("the topic "+t.i+" has no title or no answer");T.push(t)};
for(const f of ["topics-1-residence.txt","topics-2-steps.txt","topics-3-property.txt","topics-4-company.txt","topics-5-general.txt"])
 for(const r of lines(f)){if(r.length<4)die(f+": "+r[0]+" needs 4 parts");push({i:r[0],t:r[4]||titles[r[0]],d:r[1],k:r[2],a:r[3]})}
/* areas: one topic each, plus the facts the area questions need */
const AR=lines("areas.txt").map(r=>{if(r.length!==9)die("areas.txt: "+r[0]+" needs 9 parts");
 const [i,n,k,en,gv,ch,tr,ho,sc]=r;push({i,t:n,d:"area",k,a:ch});return{i,n,k:k.split("،").map(x=>x.trim()),en:en.split("،").map(x=>x.trim()),gv:+gv,tr,ho,sc}});
/* facets */
const F={},parent={};
for(const l of fs.readFileSync(path.join(D,"facets.txt"),"utf8").split("\n")){if(l[0]==="@"){const [g,ds]=l.slice(1).split("|");ds.trim().split(/\s+/).forEach(d=>parent[d]=g);continue}
 if(!l.trim()||l[0]==="#")continue;const [g,k,a]=l.split("|");if(!a)die("facets.txt: "+l.slice(0,60));(F[g]=F[g]||{})[k]=a}
parent.area="AREA";parent.co="CO";
for(const t of T)if(t.d!=="gen"&&!parent[t.d])die(t.i+": unknown domain "+t.d);
for(const g of Object.keys(F))if(!Object.values(parent).includes(g)&&!parent[g]&&g!=="LIVE")die("facets.txt: unknown group "+g);
/* question patterns: [group, facet, "text § text"] */
const Q=lines("questions.txt").map(([g,k,q])=>{if(!q||!q.includes("§"))die("questions.txt: "+k);return[g,k,q]});
const src={};lines("sources.txt").forEach(([ds,n,u])=>ds.split(" ").forEach(d=>src[d]=[n,u]));
const out="/* built by tools/build-ai.js from tools/ai/*.txt. Do not edit by hand. */\nwindow.ETCFA_DATA="+JSON.stringify({checked:CHECKED,T,Q,F,parent,src,AR})+";\n";
fs.writeFileSync(path.join(__dirname,"..","js","ai-fa-data.js"),out);
console.log(`js/ai-fa-data.js: ${T.length} topics, ${Object.values(F).reduce((a,x)=>a+Object.keys(x).length,0)} facet answers, ${Q.length} question patterns, ${(out.length/1024).toFixed(0)}k characters`);
