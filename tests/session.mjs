// node tests/session.mjs (Node 22+). No network or real accounts.
import {readFileSync} from 'node:fs';
import {runInThisContext} from 'node:vm';
globalThis.window=globalThis;
globalThis.location=new URL('http://localhost/');
function storage(){return {getItem(k){return this[k]??null},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}}}
globalThis.sessionStorage=storage();
globalThis.localStorage=storage();

      window.ETC_CFG={url:'https://example.invalid',key:'test'};
      window.rows=[{uid:'a',owner:false,perms:['stats']}];
      window.statusCode=200;
      window.calls=[];
      window.fetch=async (url,opt={})=>{
        calls.push([url,opt.method]);
        if(url.includes('/admins?'))return Response.json(rows,{status:statusCode});
        if(url.includes('/token?'))return Response.json({user:{id:'a'},access_token:'test',refresh_token:'refresh'});
        return Response.json([]);
      };

for(const file of ['js/db.js','js/sec.js']) runInThisContext(readFileSync(file,'utf8'));
const d=ETCDB,s=ETCSEC;
async function check(name,run){
  const ok=await run();
  console.log(ok?'PASS':'FAIL',name);
  if(!ok)process.exitCode=1;
}
await check('no default grants',async()=>{return !d.can("stats")&&!d.isOwner()});
await check('no anonymous admin request',async()=>{try{await d.admins()}catch{}return calls.length===0});
await check('limited admin',async()=>{return (await d.adminLogin("test","fixture")).ok&&d.can("stats")&&!d.isOwner()&&!d.can("users")});
await check('permission error',async()=>{statusCode=400;await d.myPerms();return !d.isOwner()&&!d.can("stats")});
await check('unrelated membership',async()=>{d.adminLogout();statusCode=200;rows=[{uid:"b",owner:true,perms:[]}];return !(await d.adminLogin("test","fixture")).ok});
await check('ordinary login',async()=>{d.adminLogout();return !(await d.userLogin("test","fixture")).admin&&d.hasUserSess()});
await check('owner',async()=>{rows=[{uid:"a",owner:true,perms:[]}];return (await d.adminLogin("test","fixture")).ok&&d.isOwner()});
await check('idle timeout',async()=>{let now=Date.now();Date.now=()=>now;
      for(let i=0;i<31;i++){now+=60000;s.adminOn()}
      return !s.adminOn()&&!sessionStorage.etc_sb_adm&&!d.isOwner()});
await check('invalid session',async()=>{sessionStorage.etc_adm="{}";return !s.adminOn()});
await check('account switch',async()=>{localStorage.etc_sb_usr=JSON.stringify({uid:"a",exp:Date.now()+360000,at:"one"});
      d.userSave({user:{name:"fixture"}});localStorage.etc_sb_usr=JSON.stringify({uid:"b",exp:Date.now()+360000,at:"two"});
      await new Promise(resolve=>setTimeout(resolve,950));return !calls.some(c=>c[1]==="PATCH")});
await check('ordinary login with admin table denied',async()=>{
  statusCode=403;
  const result=await d.userLogin("test","fixture");
  statusCode=200;
  return result.ok&&!result.admin&&!s.adminOn();
});
await check('role revoked on reload',async()=>{
  await d.adminLogin("test","fixture");
  rows=[];
  await d.myPerms();
  return !s.adminOn()&&!d.can('stats');
});
await check('logout during refresh',async()=>{
  rows=[{uid:'a',owner:true,perms:[]}];
  await d.adminLogin("test","fixture");
  sessionStorage.etc_sb_adm=JSON.stringify({...JSON.parse(sessionStorage.etc_sb_adm),exp:0});
  const previous=fetch;
  let finish;
  window.fetch=url=>url.includes("refresh_token")?new Promise(resolve=>{finish=resolve}):Promise.resolve(Response.json([]));
  const pending=d.admins().catch(()=>null);
  d.adminLogout();
  finish(Response.json({user:{id:'a'},access_token:'new',refresh_token:'fresh'}));
  await pending;
  window.fetch=previous;
  return !sessionStorage.etc_sb_adm&&!s.adminOn();
});
await check('remote logout for current session',async()=>{
  await d.adminLogin("test","fixture");
  calls.length=0;
  await d.adminLogout();
  return !s.adminOn()&&calls.some(([url,method])=>url.endsWith('/logout?scope=local')&&method==='POST');
});
await check('flush final profile and clear tokens immediately',async()=>{
  rows=[];
  await d.userLogin("test","fixture");
  calls.length=0;
  d.userSave({user:{name:'fixture'}});
  const done=d.userLogout();
  const cleared=!d.hasUserSess();
  await done;
  return cleared&&calls.some(c=>c[1]==='PATCH')&&calls.at(-1)[0].endsWith('/logout?scope=local');
});
await check('offline signout clears local state',async()=>{
  await d.userLogin("test","fixture");
  const previous=fetch;
  window.fetch=async()=>{throw new Error('offline')};
  try{await d.userLogout();return !d.hasUserSess()}finally{window.fetch=previous}
});
await check('new login survives old logout',async()=>{
  rows=[];
  await d.userLogin("test","fixture");
  d.userSave({user:{name:'fixture'}});
  let release;
  const prev=fetch;
  window.fetch=(url,opt)=>opt?.method==='PATCH'?new Promise(resolve=>{release=resolve}):prev(url,opt);
  const oldLogout=d.userLogout();
  localStorage.etc_sb_usr=JSON.stringify({uid:'b',at:'new-account'});
  release(new Response(null,{status:204}));
  await oldLogout;
  window.fetch=prev;
  return JSON.parse(localStorage.etc_sb_usr).uid==='b';
});
await check('admin exit clears cached role, identity, clock and tokens',async()=>{
  rows=[{uid:'a',owner:true,perms:[]}];
  await d.adminLogin('test','fixture');
  await d.adminLogout();
  return ['etc_sb_adm','etc_adm','etc_admperm','etc_admmail'].every(k=>sessionStorage.getItem(k)===null);
});
