import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
const handlers={},removed=[],scope='https://example.invalid/greece/';
const cache={match:async()=>null,put:async()=>{}};
const caches={open:async()=>cache,keys:async()=>['other-site','etc-v12'],delete:async k=>removed.push(k)};
const self={registration:{scope},clients:{claim(){}},addEventListener:(name,f)=>handlers[name]=f};
runInNewContext(readFileSync('sw.js','utf8'),{self,location:new URL(scope),URL,Request,Response,caches,fetch:async()=>new Response('ok')});
let done;
handlers.activate({waitUntil(p){done=p}});
await done;
function test(name,ok){console.log(ok?'PASS':'FAIL',name);if(!ok)process.exitCode=1}
test('only remove legacy app caches',removed.join()==='etc-v12');
for(const [name,path,headers,expected] of [
 ['admin bypass','admin.html',{},false],['private query bypass','?code=fixture',{},false],
 ['authorized request bypass','index.html',{Authorization:'fixture'},false],
 ['other site bypass','../site/',{},false],['versioned script','js/db.js?v=session3',{},true],
 ['public homepage','',{},true],['public image','img/logo.jpg',{},true]
]){
 let response;
 handlers.fetch({request:new Request(new URL(path,scope),{headers}),respondWith(p){response=p},waitUntil(){}});
 test(name,!!response===expected);
 if(response)await response;
}
