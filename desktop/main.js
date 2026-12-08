const{app,BrowserWindow,shell,dialog,Menu}=require('electron'),fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),{spawn,execFile,spawnSync}=require('child_process');
const win32=process.platform==='win32',data=path.join(os.homedir(),'CarouselStudio'),code=path.join(data,'app'),bin=path.join(data,'bin'),src=path.join(__dirname,'studio'),PORT=process.env.PORT||'4317',url='http://127.0.0.1:'+PORT+'/';
let w,child,quitting=false;
app.setAppUserModelId('com.owayeol.carouselstudio');
if(!app.requestSingleInstanceLock())app.quit();else{
app.on('second-instance',()=>{if(w){if(w.isMinimized())w.restore();w.focus()}});
const ver=d=>{try{return JSON.parse(fs.readFileSync(path.join(d,'version.json'),'utf8')).version}catch{return 0}};
// 새로 설치한 쪽이 더 새 버전일 때만 복사. 자동 업데이트로 받은 파일은 유지
const prepare=()=>{fs.mkdirSync(bin,{recursive:true});fs.mkdirSync(code,{recursive:true});if(ver(src)>ver(code)||!fs.existsSync(path.join(code,'server.mjs')))for(const f of fs.readdirSync(src))fs.copyFileSync(path.join(src,f),path.join(code,f));
  if(win32){fs.writeFileSync(path.join(bin,'node.cmd'),'@echo off\r\nset ELECTRON_RUN_AS_NODE=1\r\n"%CS_EXE%" %*\r\n');fs.writeFileSync(path.join(bin,'npm.cmd'),'@echo off\r\nset ELECTRON_RUN_AS_NODE=1\r\n"%CS_EXE%" "%CS_NPM%" %*\r\n')}};
const run=()=>{let o='ignore';try{o=fs.openSync(path.join(data,'app.log'),'w')}catch{}child=spawn(process.execPath,[path.join(code,'start.mjs')],{cwd:code,windowsHide:true,stdio:['ignore',o,o],env:{...process.env,ELECTRON_RUN_AS_NODE:'1',NO_OPEN:'1',CS_APP:'1',CS_EXE:process.execPath,CS_BIN:bin,CS_NPM:path.join(__dirname,'node_modules','npm','bin','npm-cli.js')}});child.on('exit',()=>{if(!quitting)setTimeout(run,1500)});child.on('error',()=>0)};
const ping=()=>new Promise(ok=>{const r=http.get(url+'ping',x=>{x.resume();ok(x.statusCode===200)});r.on('error',()=>ok(false));r.setTimeout(1500,()=>{r.destroy();ok(false)})});
const stop=()=>{if(quitting)return;quitting=true;if(child?.pid)try{win32?spawnSync('taskkill',['/pid',String(child.pid),'/T','/F'],{windowsHide:true}):child.kill()}catch{}};
app.on('before-quit',stop);app.on('window-all-closed',()=>app.quit());
app.whenReady().then(async()=>{Menu.setApplicationMenu(null);
  w=new BrowserWindow({width:1320,height:920,minWidth:420,minHeight:600,title:'캐러셀 색지공방',icon:path.join(__dirname,'icon.png'),backgroundColor:'#2430c9',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
  const out=u=>{if(/^https:\/\//.test(u))shell.openExternal(u)};w.webContents.setWindowOpenHandler(({url:u})=>{out(u);return{action:'deny'}});w.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith(url)){e.preventDefault();out(u)}});
  w.webContents.session.setPermissionRequestHandler((_,p,cb)=>cb(p==='clipboard-sanitized-write'));
  w.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&(i.key==='F5'||i.control&&i.key.toLowerCase()==='r'))w.reload()});
  w.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent('<body style="margin:0;height:100vh;display:grid;place-items:center;background:#2430c9;color:#fff;font:700 24px \'Malgun Gothic\',sans-serif">캐러셀 색지공방을 켜는 중이에요</body>'));
  try{prepare()}catch(e){dialog.showErrorBox('시작하지 못했어요',e.message);app.quit();return}
  if(!await ping())run();for(let i=0;i<120;i++){if(await ping()){w.loadURL(url);return}await new Promise(r=>setTimeout(r,500))}
  dialog.showErrorBox('시작하지 못했어요','프로그램을 켜지 못했어요. 기록 파일: '+path.join(data,'log.txt'));app.quit()})}
