// 켤 때마다 깃허브에서 새 버전을 확인하고 프로그램을 시작합니다.
import fs from 'node:fs/promises';import path from 'node:path';import{createHash}from'node:crypto';import{fileURLToPath}from'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),BASE=process.env.UPDATE_BASE||'https://raw.githubusercontent.com/owayeolcompany-dotcom/carousel-studio/main/',OK=['index.html','server.mjs','seed.json'],sha=b=>createHash('sha256').update(b).digest('hex');
const get=async f=>{const r=await fetch(BASE+f+'?t='+Date.now(),{signal:AbortSignal.timeout(15000),cache:'no-store'});if(!r.ok)throw Error(f+' '+r.status);return Buffer.from(await r.arrayBuffer())};
try{
  const v=JSON.parse(await get('version.json')),now=JSON.parse(await fs.readFile(path.join(here,'version.json'),'utf8').catch(()=>'{"version":0}'));
  if(v.version>now.version){
    console.log('새 버전을 받는 중입니다...');const got=[];
    // 모두 받아 확인한 뒤에만 한꺼번에 교체
    for(const f of OK){const b=await get(f);if(sha(b)!==v.files[f])throw Error(f+' 파일이 완전하지 않습니다');got.push([f,b])}
    for(const[f,b]of got)await fs.writeFile(path.join(here,f+'.new'),b);
    for(const[f]of got){await fs.copyFile(path.join(here,f),path.join(here,f+'.old')).catch(()=>0);await fs.rename(path.join(here,f+'.new'),path.join(here,f))}
    await fs.writeFile(path.join(here,'version.json'),JSON.stringify(v,null,1));console.log('새 버전 '+v.version+'(으)로 바꿨습니다.');
  }else console.log('최신 버전입니다.');
}catch(e){console.log('업데이트를 확인하지 못해 지금 버전으로 시작합니다. ('+e.message+')')}
await import('./server.mjs');
