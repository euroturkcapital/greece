/* Prints tools/guide/guide.html to guide/golden-visa-guide-fa.pdf (needs Playwright). */
const{chromium}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.goto("file://"+path.join(__dirname,"guide.html"));await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:path.join(__dirname,"../../guide/golden-visa-guide-fa.pdf"),preferCSSPageSize:true,printBackground:true});await b.close()})();
