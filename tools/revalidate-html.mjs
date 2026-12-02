import fs from 'node:fs';
const root=new URL('../',import.meta.url),path=new URL('evidence/verification.json',root);
const report=JSON.parse(fs.readFileSync(path));
for(let i=0;i<report.htmlValidation.length;i++){
 const item=report.htmlValidation[i];if(item.status===200&&!item.errors.length&&!item.warnings.length)continue;
 const html=fs.readFileSync(new URL('evidence/rendered-'+item.route+'.html',root),'utf8');
 for(let attempt=1;attempt<=2;attempt++){
  try{const response=await fetch('https://validator.w3.org/nu/?out=json',{method:'POST',headers:{'Content-Type':'text/html; charset=utf-8','User-Agent':'GradStudio-PA3-Verification/1.0'},body:html,signal:AbortSignal.timeout(25000)});const text=await response.text();if(!response.ok||!response.headers.get('content-type')?.includes('json')){console.log(item.route,'HTTP',response.status,response.headers.get('content-type'),text.slice(0,100));continue;}const result=JSON.parse(text);const next={route:item.route,status:response.status,errors:result.messages?.filter(m=>m.type==='error')||[],warnings:result.messages?.filter(m=>m.type==='info')||[],revalidatedAt:new Date().toISOString()};fs.writeFileSync(new URL('evidence/w3c-'+item.route+'.json',root),JSON.stringify(result,null,2));report.htmlValidation[i]=next;console.log('W3C',item.route,'errors',next.errors.length,'warnings',next.warnings.length);break;}catch(e){console.log(item.route,'attempt',attempt,e.message);}
 }
}
report.w3cVerifiedDocuments=report.htmlValidation.filter(x=>x.status===200&&!x.errors.length&&!x.warnings.length).length;
report.w3cComplete=report.w3cVerifiedDocuments===report.htmlValidation.length;
fs.writeFileSync(path,JSON.stringify(report,null,2));console.log('Verified',report.w3cVerifiedDocuments,'of',report.htmlValidation.length);if(!report.w3cComplete)process.exitCode=1;
