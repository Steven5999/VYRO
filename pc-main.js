const {app,BrowserWindow,dialog,shell,ipcMain,clipboard,Notification}=require("electron"),fs=require("fs"),path=require("path"),{execFile}=require("child_process");
const URL_PC="https://github.com/Steven5999/VYRO/releases/download/pc-main/";
const UA={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36","Accept-Language":"fr-FR,fr;q=0.9"};
let f,generation=false,video=null,images=[],taille=false,minuteries=[],suivi=[];
const q=JSON.stringify,js=s=>f&&!f.isDestroyed()&&f.webContents.executeJavaScript(s).catch(()=>{});
const data=n=>path.join(app.getPath("userData"),n),tmp=n=>path.join(app.getPath("temp"),"vyro-"+n);
const lire=(n,d)=>{try{return JSON.parse(fs.readFileSync(data(n),"utf8"))}catch{return d}},ecrire=(n,v)=>fs.writeFileSync(data(n),q(v));
const attente=a=>Math.max(0,Math.ceil(((a.jusqua||0)-Date.now())/1000));
const temps=s=>s>=3600?`${s/3600|0} h ${(s%3600)/60|0} min`:s>=60?`${s/60|0} min ${s%60} s`:`${s} s`;
const ouvrir=u=>{if(String(u).startsWith("https://"))shell.openExternal(u)};
const notifier=(title,body,clic)=>{const n=new Notification({title,body});if(clic)n.on("click",clic);n.show()};

function duree(s){if(!s)return 0;if(/^\d+(\.\d+)?$/.test(s))return s*1000;let t=0;
 for(const [,v,u] of s.matchAll(/(\d+(?:\.\d+)?)(ms|h|m|s)/g))t+=v*{h:3600000,m:60000,s:1000,ms:1}[u];return t}

async function generer(consigne,qui){
 if(generation)return;generation=true;let erreurs="";
 try{const liste=lire("api.json",[]);
  for(const a of liste){
   if(attente(a)){erreurs+=`${a.nom} : encore ${temps(attente(a))}. `;continue}
   js(`say(${q("Écriture avec "+a.nom+"…")})`);
   try{const r=await fetch(a.url,{method:"POST",redirect:"manual",signal:AbortSignal.timeout(140000),headers:{Authorization:"Bearer "+a.cle,"Content-Type":"application/json"},body:q({model:a.modele,messages:[{role:"user",content:consigne}]})});
    if(r.status===429){const h=n=>duree(r.headers.get(n)),c=await r.text();
     const ms=/insufficient_quota|credit.balance|spend_limit|usage_limit/.test(c)?0:h("retry-after")||Math.max(h("x-ratelimit-reset-requests"),h("x-ratelimit-reset-tokens"));
     if(ms){a.jusqua=Date.now()+ms;ecrire("api.json",liste)}throw Error("limite atteinte")}
    if(r.status!==200)throw Error([401,403].includes(r.status)?"clé refusée":r.status===404?"modèle ou adresse introuvable":"erreur "+r.status);
    const t=((await r.json()).choices[0].message.content||"").trim();if(!t)throw Error("réponse vide");
    return js(`apiRecu(${q(t)},${q(qui)})`);
   }catch(e){erreurs+=`${a.nom} : ${e.message}. `}}
  js(`apiEchec(${q("Aucune API n’a répondu. "+erreurs)})`);
 }finally{generation=false}}

const tiktok=u=>/^https:\/\/((www|vm|vt|m)\.)?tiktok\.com\/[^\s"'<>\\]+$/.test(u);
async function stats(url){
 let r={},adresse=url,secours="";const opt=()=>({headers:UA,signal:AbortSignal.timeout(20000)});
 try{const p=await fetch(url,opt());if(p.ok){const page=await p.text(),bloc=page.match(/"stats":\{([^{}]*"playCount"[^{}]*)\}/);
  if(bloc)for(const [k,c] of [["vues","playCount"],["likes","diggCount"],["com","commentCount"],["part","shareCount"]]){const m=bloc[1].match(new RegExp(`"${c}":"?(\\d+)`));if(m)r[k]=+m[1]}
  const c=page.match(/"(?:originCover|cover)":"(https:[^"]+)"/);if(c)try{secours=JSON.parse(`"${c[1]}"`)}catch{}
  const fin=p.url.split("?")[0];if(/\/(video|photo)\//.test(fin))adresse=fin}}catch{}
 try{const p=await fetch("https://www.tiktok.com/oembed?url="+encodeURIComponent(adresse),opt());if(p.ok){const i=(await p.json()).thumbnail_url;if(i?.startsWith("https://"))r.img=i}}catch{}
 if(/\/(video|photo)\//.test(adresse))r.adresse=adresse;if(!r.img&&secours)r.img=secours;
 return Object.keys(r).length?r:null}

function rappels(liste){
 minuteries.forEach(clearTimeout);minuteries=[];ecrire("rappels.json",liste);
 for(const o of liste){const d=o.t-Date.now();if(d>0&&d<2**31)minuteries.push(setTimeout(()=>notifier("C’est l’heure de publier",o.titre,()=>{
  if(o.legende)clipboard.writeText(o.legende);ouvrir("https://www.tiktok.com/upload")}),d))}}
function voir(o,vues){const p=lire("caps.json",{}),caps=[1000,10000,100000,1000000],n=caps.filter(s=>vues>=s).length,avant=p[o.url]??-1;
 if(n<=avant)return;p[o.url]=n;ecrire("caps.json",p);if(avant>=0)notifier(`Votre vidéo vient de dépasser ${caps[n-1].toLocaleString("fr-FR")} vues`,o.titre)}
async function relire(){for(const o of suivi)if(tiktok(o.url)){const r=await stats(o.url);if(r?.vues!=null)voir(o,r.vues)}}

const choisirDate=(cle,actuel)=>js(`(()=>{const d=document.createElement("dialog"),i=document.createElement("input"),z=n=>String(n).padStart(2,"0");
 let c=new Date(${+actuel||0});if(!${+actuel||0}){c=new Date();c.setDate(c.getDate()+1);c.setHours(18,0)}
 i.type="datetime-local";i.value=c.getFullYear()+"-"+z(c.getMonth()+1)+"-"+z(c.getDate())+"T"+z(c.getHours())+":"+z(c.getMinutes());d.append(i);
 for(const [t,ok] of [["OK",1],["Annuler",0]]){const b=document.createElement("button");b.textContent=t;b.onclick=()=>{if(ok&&i.value)ttDate(${q(cle)},new Date(i.value).getTime());d.remove()};d.append(b)}
 document.body.append(d);d.showModal()})()`);

async function sauver(b64,texte,nom){
 const {filePath:p}=await dialog.showSaveDialog(f,{defaultPath:path.join(app.getPath("downloads"),path.basename(nom))});if(!p)return;
 try{fs.writeFileSync(p,Buffer.from(b64,"base64"));
  if(texte){fs.writeFileSync(path.join(path.dirname(p),"vyro-video.md"),texte);clipboard.writeText(texte);ouvrir("https://claude.ai/new");shell.showItemInFolder(p)}
 }catch{dialog.showErrorBox("VYRO","Enregistrement impossible")}}

async function exporter(){
 const fini=(ok,m)=>js(`montageFini(${ok},${q(m)})`);
 if(!video||!fs.existsSync(tmp("mix.pcm")))return fini(false,"Choisis de nouveau la vidéo.");
 const {filePath:s}=await dialog.showSaveDialog(f,{defaultPath:path.join(app.getPath("videos"),"vyro-episode.mp4"),filters:[{name:"Vidéo MP4",extensions:["mp4"]}]});
 if(!s)return fini(false,"Enregistrement annulé.");
 let entree=["-i",video];
 if(images.length>1){const ips=(images.length-1)*1e6/(images.at(-1)-images[0]);entree=["-r",ips.toFixed(3),"-f","h264","-i",tmp("images.h264")]}
 const ffmpeg=require("ffmpeg-static").replace("app.asar","app.asar.unpacked");
 js(`say("Enregistrement de la vidéo…")`);
 execFile(ffmpeg,["-y","-loglevel","error",...entree,"-f","s16le","-ar","44100","-ac","2","-i",tmp("mix.pcm"),"-map","0:v:0","-map","1:a:0","-c:v","copy","-c:a","aac","-b:a","192k",s],
  e=>fini(!e,e?"Cette vidéo ne peut pas être montée. Essaie un fichier MP4.":""))}

async function chercher(){try{const ici=+fs.readFileSync(path.join(__dirname,"version.txt"),"utf8");
 const r=await fetch(URL_PC+"version.txt",{cache:"no-store"});const neuf=r.ok?+await r.text():0;if(neuf>ici)js(`dispo(${neuf})`)}catch{}}

const actions={
 copy:t=>clipboard.writeText(String(t)),app:(_,u)=>ouvrir(u),
 chatgpt:t=>{clipboard.writeText(t);ouvrir("https://chatgpt.com")},
 changerApi:(i,monter)=>{const a=lire("api.json",[]);if(i<0||i>=a.length)return;if(!monter)a.splice(i,1);else if(i>0)[a[i-1],a[i]]=[a[i],a[i-1]];ecrire("api.json",a)},
 generer,choisirDate,rappels:l=>rappels(JSON.parse(l)),
 caps:l=>{suivi=JSON.parse(l);ecrire("suivi.json",suivi);for(const o of suivi)voir(o,o.vues)},
 ytStats:async id=>{if(!/^[\w-]{11}$/.test(id))return;const r={};
  try{const p=await fetch("https://www.youtube.com/watch?v="+id,{headers:{...UA,Cookie:"SOCS=CAI"},signal:AbortSignal.timeout(20000)});if(p.ok){const page=await p.text();for(const [k,c] of [["vues","viewCount"],["likes","likeCount"]]){const m=page.match(new RegExp(`"${c}":"?(\\d+)`));if(m)r[k]=+m[1]}}}catch{}
  js(`ytRecu(${q(id)},${q(Object.keys(r).length?r:null)})`)},
 ttStats:async u=>{if(tiktok(u))js(`ttRecu(${q(u)},${q(await stats(u))})`)},
 save:sauver,chercher,maj:()=>ouvrir(URL_PC+"VYRO-PC.exe"),
 videoDebut:()=>{video=null;fs.writeFileSync(tmp("reprise.mp4"),"")},
 videoBloc:b=>fs.appendFileSync(tmp("reprise.mp4"),Buffer.from(b,"base64")),
 videoFin:()=>{video=tmp("reprise.mp4")},
 sansImages:()=>{images=[];fs.rmSync(tmp("images.h264"),{force:true})},
 debutImages:()=>{actions.sansImages()},
 image:(b,t)=>{fs.appendFileSync(tmp("images.h264"),Buffer.from(b,"base64"));images.push(t)},
 debut:()=>fs.writeFileSync(tmp("mix.pcm"),""),
 bloc:b=>fs.appendFileSync(tmp("mix.pcm"),Buffer.from(b,"base64")),
 exporter};
actions.chatgptTexte=actions.chatgpt;
const sync={
 paste:()=>clipboard.readText().trim(),
 clesGemini:()=>q(lire("api.json",[]).filter(a=>a.url.startsWith("https://generativelanguage.googleapis.com/")).map(a=>a.cle)),
 apis:()=>q(lire("api.json",[]).map(a=>({nom:a.nom,modele:a.modele,fin:a.cle.length>8?a.cle.slice(-4):"",attente:attente(a)}))),
 ajouterApi:(nom,url,modele,cle)=>{[url,modele,cle]=[url,modele,cle].map(s=>s.trim());if(!url.startsWith("https://")||!modele||!cle)return false;
  ecrire("api.json",[...lire("api.json",[]),{nom:nom.trim()||modele,url,modele,cle}]);return true}};
ipcMain.on("vyro",async(e,n,a)=>{try{await actions[n](...a)}catch(x){console.error(n,x)}});
ipcMain.on("vyro-sync",(e,n,a)=>{try{e.returnValue=sync[n](...a)}catch{e.returnValue=n==="ajouterApi"?false:""}});

if(!app.requestSingleInstanceLock())app.quit();else app.whenReady().then(()=>{
 app.setAppUserModelId("com.vyro.pc");
 f=new BrowserWindow({width:430,height:900,autoHideMenuBar:true,title:"VYRO",backgroundColor:"#0b2bdc",webPreferences:{preload:path.join(__dirname,"preload.js")}});
 f.webContents.setWindowOpenHandler(({url})=>{ouvrir(url);return{action:"deny"}});
 f.webContents.on("will-navigate",(e,url)=>{if(!url.startsWith("file:")){e.preventDefault();ouvrir(url)}});
 f.loadFile(path.join(__dirname,"index.html"));
 rappels(lire("rappels.json",[]));suivi=lire("suivi.json",[]);relire();setInterval(relire,3*3600000);
 app.on("second-instance",()=>{f.restore();f.focus()});
});
app.on("window-all-closed",()=>app.quit());
