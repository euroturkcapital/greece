/* EuroTurk Capital data layer: Supabase when online (outside the Claude preview), otherwise this device only. */
(function(){
const C=window.ETC_CFG||{};
const inClaude=/claude\.ai|claudeusercontent|claude\.site/.test(location.hostname)||!!(window.claude&&window.claude.use);
const cloud=!!(C.url&&C.key&&!inClaude&&location.protocol.startsWith("http"));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
 del(k){try{localStorage.removeItem(k)}catch(e){}}};
const SS={get(k,d){try{const v=sessionStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};
const mail=u=>{u=u.trim().toLowerCase();return u.includes("@")?u:u+"@"+(C.domain||"euroturkcapital.github.io")};
/* sessions: admin in sessionStorage (closes with the tab), users in localStorage */
const SK={adm:"etc_sb_adm",usr:"etc_sb_usr"};
function store(kind){return kind==="adm"?SS:LS}
function sess(kind){return store(kind).get(SK[kind],null)}
function setSess(kind,s){s?store(kind).set(SK[kind],{at:s.access_token,rt:s.refresh_token,exp:Date.now()+(s.expires_in||3600)*1000-60000,uid:s.user&&s.user.id}):store(kind).del(SK[kind])}
const refreshing=new Map();
async function token(kind){
 const s=sess(kind);
 if(!s?.uid||!s.at||(kind==="adm"&&!window.ETCSEC?.adminOn()))return null;
 if(Date.now()<s.exp)return s.at;
 if(!s.rt)return null;
 if(refreshing.has(s.rt))return refreshing.get(s.rt);
 const pending=(async()=>{
  try{
   const r=await fetch(C.url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:s.rt})});
   const j=await r.json();
   if(sess(kind)?.rt!==s.rt)return null;
   if(!r.ok||j.user?.id!==s.uid||!j.access_token){
    if(kind==="adm")adminLogout();else setSess(kind,null);
    return null
   }
   setSess(kind,j);return j.access_token
  }catch(e){return null}
 })();
 refreshing.set(s.rt,pending);
 try{return await pending}finally{refreshing.delete(s.rt)}
}
async function req(path,{method="GET",body,kind,headers={},raw}={}){const h={apikey:C.key,...headers};const tk=kind?await token(kind):null;if(kind&&(!tk||sess(kind)?.at!==tk))throw Object.assign(new Error("Session unavailable"),{status:401});
 if(tk)h.Authorization="Bearer "+tk;
 if(body!==undefined&&!raw)h["Content-Type"]="application/json";
 const r=await fetch(C.url+path,{method,headers:h,cache:"no-store",redirect:"error",body:raw?body:body!==undefined?JSON.stringify(body):undefined});
 const txt=await r.text();let j=null;try{j=txt?JSON.parse(txt):null}catch(e){j=txt}
 if(!r.ok){const m=(j&&(j.msg||j.message||j.error_description||j.error))||("HTTP "+r.status);const e=new Error(m);e.status=r.status;throw e}return j}
const rpc=(fn,p,kind)=>req("/rest/v1/rpc/"+fn,{method:"POST",body:{p},kind});

/* ---------- key/value site content ---------- */
const KVK="etc_kv";
/* before the first answer from the database: the copy made at the last release (data/kv0.js) */
function kvCache(){return LS.get(KVK,null)||JSON.parse(JSON.stringify(window.ETCKV0||{}))}
async function kvRefresh(){if(!cloud)return kvCache();const rows=await req("/rest/v1/site_kv?select=k,v");const o={};(rows||[]).forEach(r=>o[r.k]=r.v);LS.set(KVK,o);return o}
/* same content? (the database may return the rows in another order, which is not a change) */
const kvSee=v=>{if(!v||typeof v!=="object"||Array.isArray(v))return v;const{gdrive,updAt,lastScan,...r}=v;return r};/* parts that never show on the page */
const kvSame=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>JSON.stringify(kvSee(a[k]))===JSON.stringify(kvSee(b[k])));
async function kvSet(k,v){const o=kvCache();o[k]=v;if(cloud){await req("/rest/v1/site_kv?on_conflict=k",{method:"POST",kind:"adm",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:[{k,v,updated_at:new Date().toISOString()}]})}LS.set(KVK,o);return o}

/* ---------- visitor writes ---------- */
const push=(k,row,cap)=>{const a=LS.get(k,[]);a.push(row);LS.set(k,a.slice(-cap))};
let nid=Date.now();
async function logVisit(p){if(cloud){try{await rpc("log_visit",p)}catch(e){}}else push("etc_log",{id:++nid,t:new Date().toISOString(),...p,ip:""},2000)}
async function addLead(p){if(cloud){try{await rpc("add_lead",p,sess("usr")?"usr":undefined)}catch(e){try{await rpc("add_lead",p)}catch(e2){}}}else push("etc_leads",{id:++nid,t:new Date().toISOString(),...p,st:"new",ip:""},1000)}
async function addComment(p){if(cloud){await rpc("add_comment",p,sess("usr")?"usr":"adm")}else push("etc_comments",{id:++nid,t:new Date().toISOString(),...p,approved:false,ip:""},500)}
async function myComments(){if(!cloud)return null;if(!sess("usr"))return {err:"nosess"};try{const r=await rpc("my_comments",{},"usr");return Array.isArray(r)?r:{err:"bad"}}catch(e){console.warn("my_comments",e);return {err:e.status===401||e.status===403?"auth":"rpc",msg:e.message}}}
async function deleteMyComment(id){if(!cloud||!sess("usr"))return false;try{return !!(await rpc("delete_my_comment",{id},"usr"))}catch(e){return false}}
/* stars (1-5, or empty) need reviews-stars.sql in the database. Until it is run, the "stars" column is missing (400):
   reviews are then read without it and the form hides its star picker, so no rating is taken and lost. */
let starsOk=!cloud;const reviewStars=()=>starsOk;
async function approvedComments(){if(cloud){const get=c=>req(`/rest/v1/comments?select=id,t,name,text,project${c}&approved=eq.true&order=t.desc&limit=30`);
 try{const r=await get(",stars");starsOk=true;return r}catch(e){if(e.status!==400)return[];starsOk=false;try{return await get("")}catch(e2){return[]}}}return LS.get("etc_comments",[]).filter(c=>c.approved).reverse()}

/* ---------- admin ---------- */
const LOC={visits:"etc_log",leads:"etc_leads",comments:"etc_comments"};
async function adminLogin(user,pw){
 if(!cloud)return {err:"local"};
 /* server-side IP block (admin-login-ip-block.sql); if that SQL is not run yet these calls just fail quietly */
 const fail=async kind=>{try{const f=await rpc("admin_fail",{kind,who:String(user||"").slice(0,80)});return f||{}}catch(e){return {}}};
 try{const g=await rpc("admin_gate",{});if(g&&g.blocked)return {err:"blocked",until:g.until}}catch(e){}
 try{const r=await fetch(C.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:mail(user),password:pw})});
  const j=await r.json();if(!r.ok){if(r.status===429)return {err:"rate"};const f=await fail("bad");return f.blocked?{err:"blocked",until:f.until}:{err:"bad",left:f.left}}
  adminLogout();
  let permissions;
  try{permissions=await readRole(j.user?.id,j.access_token)}catch(e){return {err:"db",msg:e.message}}
  if(!permissions){void revokeSession({at:j.access_token});const f=await fail("notadmin");return f.blocked?{err:"blocked",until:f.until}:{err:"notadmin",left:f.left}}
  openAdmin(j,user,permissions);
  try{await rpc("admin_ok",{},"adm")}catch(e){}
  return {ok:true}
 }catch(e){return {err:"net",msg:String(e&&e.message||e)}}}
// End only the captured session. Local state must never wait on the network.
async function revokeSession(session){
 if(!cloud||!session?.at)return false;
 try{
  const res=await fetch(C.url+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:C.key,Authorization:"Bearer "+session.at},cache:"no-store",keepalive:true,redirect:"error"});
  return res.ok
 }catch(e){return false}
}
function adminLogout(){
 const old=sess("adm");
 setSess("adm",null);SS.del("etc_admmail");SS.del("etc_admperm");window.ETCSEC?.adminOut();
 return revokeSession(old)
}
async function list(table,{limit=1000,order="t.desc",since}={}){
 if(!cloud){if(table==="profiles"){const a=LS.get("etc_accts",{});return Object.entries(a).map(([u,v])=>({id:u,username:u,name:v.user&&v.user.name||"",phone:v.user&&v.user.phone||"",data:{fav:v.fav||[],cmp:v.cmp||[],user:v.user||null},created_at:v.created||"",last_seen:v.at?new Date(v.at).toISOString():"",last_ip:"",dev:""}))}
  let a=LS.get(LOC[table],[]).slice().reverse();if(since)a=a.filter(r=>r.t>=since);return a.slice(0,limit)}
 let q=`/rest/v1/${table}?select=*&order=${order}&limit=${limit}`;if(since)q+="&t=gte."+encodeURIComponent(since);return req(q,{kind:"adm"})}
async function update(table,id,patch){
 if(!cloud){if(table==="profiles")return;const a=LS.get(LOC[table],[]).map(r=>r.id===id?{...r,...patch}:r);LS.set(LOC[table],a);return}
 return req(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,{method:"PATCH",kind:"adm",headers:{Prefer:"return=minimal"},body:patch})}
async function remove(table,id){
 if(!cloud){if(table==="profiles"){const a=LS.get("etc_accts",{});delete a[id];LS.set("etc_accts",a);return}LS.set(LOC[table],LS.get(LOC[table],[]).filter(r=>r.id!==id));return}
 return req(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,{method:"DELETE",kind:"adm",headers:{Prefer:"return=minimal"}})}
async function clear(table){if(!cloud){LS.del(LOC[table]);return}return req(`/rest/v1/${table}?id=gt.0`,{method:"DELETE",kind:"adm",headers:{Prefer:"return=minimal"}})}
/* photos */
async function upload(file,folder){
 if(!cloud){return await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=rej;fr.readAsDataURL(file)})}
 const ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");const path=(folder||"misc")+"/"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+"."+ext;
 await req("/storage/v1/object/media/"+path,{method:"POST",kind:"adm",raw:true,body:file,headers:{"Content-Type":file.type||"image/jpeg","x-upsert":"true","cache-control":"31536000"}});
 return C.url+"/storage/v1/object/public/media/"+path}
async function delMedia(url){if(!cloud||!url.startsWith(C.url))return;const path=url.split("/object/public/media/")[1];if(path)return req("/storage/v1/object/media/"+path,{method:"DELETE",kind:"adm"})}

/* ---------- site users (username + password) ---------- */
async function userSignup(un,pw,name){const r=await fetch(C.url+"/auth/v1/signup",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:mail(un),password:pw,data:{username:un,name}})});
 const j=await r.json();if(!r.ok){const m=(j.msg||j.message||j.error_description||"")+"";return {err:/already|registered|exists/i.test(m)?"taken":r.status===429?"rate":/password/i.test(m)?"weak":"net"}}
 if(!j.access_token)return {err:"confirm"};setSess("usr",j);
 try{await req("/rest/v1/profiles",{method:"POST",kind:"usr",headers:{Prefer:"return=minimal"},body:{id:j.user.id,username:un,name}})}catch(e){}userTouch(window.ETCDEV||"");return {ok:true}}
async function userLogin(un,pw){const r=await fetch(C.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:mail(un),password:pw})});
 const j=await r.json();if(!r.ok)return {err:r.status===429?"rate":"bad"};
 adminLogout();
 try{
  const permissions=await readRole(j.user?.id,j.access_token);
  if(permissions){openAdmin(j,un,permissions);return {ok:true,admin:true}}
 }catch(e){if(e.status!==403)return {err:"net"}}
 setSess("usr",j);
 let p=null;try{p=(await req("/rest/v1/profiles?select=*&id=eq."+j.user.id,{kind:"usr"}))[0]||null}catch(e){}
 if(!p){try{await req("/rest/v1/profiles",{method:"POST",kind:"usr",headers:{Prefer:"return=minimal"},body:{id:j.user.id,username:un,name:(j.user.user_metadata||{}).name||un}})}catch(e){}}
 userTouch(window.ETCDEV||"");return {ok:true,profile:p}}
let saveT=null,pendingSave=null;
function userSave(data){
 const uid=sess("usr")?.uid;
 if(!cloud||!uid)return;
 clearTimeout(saveT);
 pendingSave={uid,body:JSON.stringify({data,name:data.user?.name||null,phone:data.user?.phone||null})};
 saveT=setTimeout(async()=>{
  const pending=pendingSave;pendingSave=null;
  if(!pending||sess("usr")?.uid!==pending.uid)return;
  try{await req("/rest/v1/profiles?id=eq."+encodeURIComponent(pending.uid),{method:"PATCH",kind:"usr",headers:{Prefer:"return=minimal"},body:JSON.parse(pending.body)})}catch(e){}
 },800)
}
async function userTouch(dev){if(cloud&&sess("usr")){try{await rpc("touch_profile",{dev},"usr")}catch(e){}}}
async function userLogout({erase=false}={}){
 const old=sess("usr"),pending=pendingSave;
 clearTimeout(saveT);pendingSave=null;setSess("usr",null);
 if(!cloud||!old?.uid||!old.at)return false;
 const body=erase?JSON.stringify({data:{},name:null,phone:null}):pending?.uid===old.uid?pending.body:null;
 if(body){
  try{
   await fetch(C.url+"/rest/v1/profiles?id=eq."+encodeURIComponent(old.uid),{
    method:"PATCH",headers:{apikey:C.key,Authorization:"Bearer "+old.at,"Content-Type":"application/json",Prefer:"return=minimal"},
    body,cache:"no-store",redirect:"error",keepalive:body.length<16000,signal:AbortSignal.timeout(5000)
   })
  }catch(e){}
 }
 return revokeSession(old)
}
function userDelete(){return userLogout({erase:true})}
async function ipBlocks(){return rpc("list_ip_blocks",{},"adm")}
async function unblockIp(ip){return rpc("unblock_ip",{ip},"adm")}
async function admins(){return req("/rest/v1/rpc/list_admins",{method:"POST",kind:"adm",body:{}})}
async function addAdmin(email,perms){return req("/rest/v1/rpc/add_admin",{method:"POST",kind:"adm",body:{p_email:email.trim().toLowerCase(),...(perms?{p_perms:perms}:{})}})}
async function setAdminPerms(uid,perms){return req("/rest/v1/rpc/set_admin_perms",{method:"POST",kind:"adm",body:{p_uid:uid,p_perms:perms}})}
// UI state only. Supabase RLS must enforce access independently.
async function readRole(uid,at){
 if(!uid||!at)return null;
 const rows=await req("/rest/v1/admins?select=uid,owner,perms&uid=eq."+encodeURIComponent(uid),{headers:{Authorization:"Bearer "+at}});
 if(!Array.isArray(rows)||rows.length!==1||rows[0]?.uid!==uid)return null;
 const {owner,perms}=rows[0];
 if(typeof owner!=="boolean"||(perms!=null&&!Array.isArray(perms)))return null;
 return {uid,owner,perms:(perms||[]).filter(p=>typeof p==="string")}
}
function openAdmin(j,user,permissions){
 const now=Date.now();
 setSess("adm",j);
 SS.set("etc_adm",{tok:"sb",uid:j.user.id,start:now,last:now});
 SS.set("etc_admmail",mail(user));SS.set("etc_admperm",permissions)
}
async function myPerms(){
 const session=sess("adm");
 if(!cloud||!session)return null;
 try{
  const at=await token("adm");
  const role=await readRole(session.uid,at);
  if(at&&sess("adm")?.at===at&&role&&window.ETCSEC?.adminOn()){
   SS.set("etc_admperm",role);return role
  }
 }catch(e){}
 if(sess("adm")?.uid===session.uid)adminLogout();
 return null
}
async function myTickets(){if(!cloud||!sess("usr"))return null;try{const r=await rpc("my_tickets",{},"usr");return Array.isArray(r)?r:null}catch(e){return null}}
/* admin bell: what is new (only the parts this admin may see) */
async function adminFeed(){if(!cloud||!sess("adm"))return null;const o={},wk=new Date(Date.now()-7*864e5).toISOString(),g=async(k,q)=>{try{o[k]=await req(q,{kind:"adm"})||[]}catch(e){o[k]=[]}};
 await Promise.all([can("leads")&&g("ld","/rest/v1/leads?select=id,t,src,text&st=eq.new&src=neq.aiq&order=t.desc&limit=50"),
  can("rev")&&g("rv","/rest/v1/comments?select=id,t,name,text&approved=eq.false&order=t.desc&limit=50"),
  can("users")&&g("us","/rest/v1/profiles?select=id,username,created_at&created_at=gte."+encodeURIComponent(wk)+"&order=created_at.desc&limit=50")].filter(Boolean));
 const ld=o.ld||[];return {tk:ld.filter(l=>l.src==="ticket"),cb:ld.filter(l=>l.src==="call"),rq:ld.filter(l=>l.src!=="ticket"&&l.src!=="call"),rv:o.rv||[],us:o.us||[]}}
function currentRole(){
 const o=SS.get("etc_admperm",null);
 return o&&o.uid===sess("adm")?.uid&&window.ETCSEC?.adminOn()?o:null
}
function can(p){if(!cloud)return true;const o=currentRole();return !!o&&(o.owner===true||Array.isArray(o.perms)&&o.perms.includes(p))}
function isOwner(){return !cloud||currentRole()?.owner===true}
async function removeAdmin(uid){return req("/rest/v1/rpc/remove_admin",{method:"POST",kind:"adm",body:{p_uid:uid}})}
async function adminPassword(pw){if(!cloud)return {err:"local"};try{await req("/auth/v1/user",{method:"PUT",kind:"adm",body:{password:pw}});return {ok:true}}catch(e){return {err:e.message}}}
window.ETCDB={ipBlocks,unblockIp,myTickets,adminFeed,myPerms,can,isOwner,setAdminPerms,adminEmail:()=>SS.get("etc_admmail",""),cloud,adminPassword,admins,addAdmin,removeAdmin,inClaude,kvCache,kvRefresh,kvSame,kvSet,logVisit,addLead,addComment,approvedComments,reviewStars,myComments,deleteMyComment,adminLogin,adminLogout,list,update,remove,clear,upload,delMedia,
 userSignup,userLogin,userSave,userTouch,userDelete,userLogout,hasUserSess:()=>!!sess("usr")};
})();
