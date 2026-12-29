// Étape Édition : musique de fond, volume, fondus, export MP4
const HZ=44100,REG={voix:100,vol:20,fi:2,fo:3,id:"calme"};
const reg=()=>S.montage||(S.montage={...REG});
let film=null,filmUrl="",bib=[],lit=null,jeu=null,exporte=false;let cacheSon={},essai=null;
const ctx=()=>lit||(lit=new AudioContext({sampleRate:HZ}));

// Ambiances originales, fabriquées par l'appli (boucles de 16 s)
const NOTE=n=>440*Math.pow(2,(n-69)/12);
function ambiance(id){const c=ctx(),len=16*HZ,b=c.createBuffer(1,len,HZ),x=b.getChannelData(0);
const note=(n,t,d,a,att,dec)=>{const f=NOTE(n),s=Math.round(t*HZ),m=Math.round(d*HZ);for(let i=0;i<m;i++){const u=i/HZ,e=Math.min(1,u/att,(d-u)/.05)*Math.exp(-u*dec);x[(s+i)%len]+=a*e*(Math.sin(6.2832*f*u)+.3*Math.sin(12.5664*f*u))}};
if(id=="calme")[[60,64,67],[57,60,64],[53,57,60],[55,59,62]].forEach((l,k)=>l.forEach(n=>note(n,k*4,4.6,.13,1.2,.15)));
if(id=="mystere"){[38,38,36,37].forEach((n,k)=>note(n,k*4,4.5,.28,1.5,.1));[74,77,73,80,74,69,73,68].forEach((n,k)=>note(n,k*2+.5,2,.09,.02,2))}
if(id=="joyeux")for(let k=0;k<64;k++){const l=[[60,64,67,72],[65,69,72,77],[67,71,74,79],[60,64,67,72]][k>>4];note(l[[0,1,2,3,2,1,2,1][k%8]],k/4,.35,.2,.005,8);if(!(k%4))note(l[0]-24,k/4,.8,.22,.01,3)}
// autres ambiances : accords (notes MIDI), basse, mélodie et batterie, toujours sur 16 s
const bruit=(t,d,a)=>{const s=Math.round(t*HZ),m=Math.round(d*HZ);let g=1234;for(let i=0;i<m;i++){g=(g*16807)%2147483647;x[(s+i)%len]+=a*(g/1073741824-1)*Math.exp(-5*i/m)}};
const coup=(t,a)=>{const s=Math.round(t*HZ);let p=0;for(let i=0;i<HZ/5;i++){const u=i/HZ;p+=6.2832*(50+90*Math.exp(-u*30))/HZ;x[(s+i)%len]+=a*Math.sin(p)*Math.exp(-u*18)}};
const M=[60,64,67],F=[53,57,60],G=[55,59,62],Am=[57,60,64],Dm=[50,53,57],E=[52,56,59];
// un temps dure p secondes ; motif : ordre des notes de l'accord jouées en mélodie (-1 = silence)
const style=(acc,p,motif,o)=>{const n=Math.round(16/p);for(let k=0;k<n;k++){const t=k*p,l=acc[Math.floor(t/4)%4],j=motif[k%motif.length];
if(j>=0)note((j<3?l[j]:l[j-3]+12)+(o.oct||12),t,o.tenu||p*1.4,o.mel||.14,.005,o.dec||6);
if(o.basse&&!(k%o.basse))note(l[0]-12,t,p*o.basse*.9,.2,.01,2);
if(o.coup&&!(k%o.coup))coup(t,.35);
if(o.caisse&&k%o.caisse==o.caisse/2)bruit(t,.15,.12);
if(o.charley)bruit(t+p/2,.04,.05)}
if(o.nappe)acc.forEach((l,k)=>l.forEach(v=>note(v,k*4,4.5,o.nappe,.8,.2)))};
if(id=="aventure")style([M,G,Am,F],.25,[0,1,2,3,2,1],{basse:2,coup:4,caisse:4});
if(id=="action")style([Am,Am,F,E],.2,[0,0,2,0,3,0,2,1],{basse:1,coup:2,caisse:4,charley:1,oct:1,dec:10});
if(id=="epique")style([Am,F,M,G],.5,[0,-1,2,3],{basse:2,coup:1,caisse:4,nappe:.09,tenu:1.2,dec:1});
if(id=="triste")style([Am,F,Dm,E],.8,[0,1,2,1,0],{nappe:.06,tenu:2.2,dec:1.2,mel:.16});
if(id=="detente")style([Dm,G,M,Am],.4,[0,-1,2,1,-1,3,-1,2],{basse:4,coup:4,caisse:4,charley:1,nappe:.05,dec:4});
if(id=="comique")style([M,F,G,M],.25,[0,-1,2,-1,1,1,-1,3],{basse:4,oct:24,dec:14,mel:.2});
if(id=="fete")style([M,Am,F,G],.5,[3,2,1,2],{basse:1,coup:1,caisse:2,charley:1,nappe:.04});
if(id=="suspense")style([Dm,Dm,[49,52,56],Dm],.5,[0,-1,-1,0,-1,-1,1,-1],{basse:1,coup:4,oct:1,nappe:.05,dec:3,mel:.2});
let haut=0;for(let i=0;i<len;i++)haut=Math.max(haut,Math.abs(x[i]));if(haut>.9)for(let i=0;i<len;i++)x[i]*=.9/haut;
return b}
const AMB=[["calme","Calme"],["mystere","Mystère"],["joyeux","Joyeux"],["aventure","Aventure"],["action","Course-poursuite"],["epique","Épique"],["triste","Triste"],["detente","Détente"],["comique","Comique"],["fete","Fête"],["suspense","Suspense"]];

// Musiques importées, gardées sur le téléphone
const base=()=>new Promise((ok,ko)=>{const r=indexedDB.open("vyro",1);r.onupgradeneeded=()=>r.result.createObjectStore("m",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
async function bdd(mode,f){const db=await base();return new Promise((ok,ko)=>{const t=db.transaction("m",mode),r=f(t.objectStore("m"));t.oncomplete=()=>{db.close();ok(r.result)};t.onerror=t.onabort=()=>{db.close();ko(t.error)}})}
const redessine=()=>{if(S.p=="sp"&&D().ed){const y=scrollY;draw();scrollTo(0,y)}};
bdd("readonly",s=>s.getAll()).then(l=>{bib=l;redessine()}).catch(()=>{});
async function ajouterMusiques(fs){let garde=true;for(const f of fs){const m={id:"m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),nom:f.name.replace(/\.[^.]+$/,"").replace(/_+/g," "),blob:f};bib.push(m);reg().id=m.id;try{await bdd("readwrite",s=>s.put(m))}catch(e){garde=false}}
save();redessine();say(garde?"Musique ajoutée.":"Musique ajoutée pour cette fois seulement.")}
async function retirerMusique(){const i=bib.findIndex(m=>m.id==reg().id);if(i<0||!confirm("Retirer « "+bib[i].nom+" » ?"))return;const id=bib[i].id;bib.splice(i,1);cacheSon={};reg().id="calme";save();try{await bdd("readwrite",s=>s.delete(id))}catch(e){}redessine()}
async function son_(id){if(id=="aucune")return null;if(cacheSon.id!=id){const m=bib.find(x=>x.id==id),b=m?await ctx().decodeAudioData(await m.blob.arrayBuffer()):ambiance(AMB.some(a=>a[0]==id)?id:"calme");cacheSon={id,b}}return cacheSon.b}

// Volume de la musique à l'instant t : fondu d'entrée, palier, fondu de sortie
function fondus(T){const r=reg();let a=+r.fi,b=+r.fo;if(a+b>T){const k=T/(a+b);a*=k;b*=k}return{a,b,v:r.vol/100}}
function volumeA(t,T){const{a,b,v}=fondus(T);return v*Math.max(0,Math.min(1,a?t/a:1,b?(T-t)/b:1))}
function programme(g,t0,T,quand){const{a,b}=fondus(T);g.setValueAtTime(volumeA(t0,T),quand);for(const t of[a,T-b,T])if(t>t0)g.linearRampToValueAtTime(volumeA(t,T),quand+t-t0)}

// Aperçu
let gain=null;
function stopMusique(){if(jeu){try{jeu.stop()}catch(e){}jeu=null}if(essai){try{essai.stop()}catch(e){}essai=null}}
async function lanceMusique(){stopMusique();const v=$("#film");if(!v||v.paused)return;const id=reg().id;
try{const b=await son_(id);if(!b||!v.isConnected||v.paused||id!=reg().id)return;stopMusique();const c=ctx();await c.resume();
const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;s.connect(g);g.connect(c.destination);gain=g.gain;programme(gain,v.currentTime,v.duration,c.currentTime);s.start(0,v.currentTime%b.duration);jeu=s}
catch(e){say("Cette musique ne peut pas être lue.")}}
async function ecouterMusique(){if(essai){stopMusique();return}const f=$("#film");if(f)f.pause();stopMusique();
try{const b=await son_(reg().id);if(!b)return say("Choisis une musique.");stopMusique();const c=ctx();await c.resume();const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.connect(g);g.connect(c.destination);gain=g.gain;gain.value=reg().vol/100;s.onended=()=>{if(essai==s)essai=null};s.start();essai=s}
catch(e){say("Cette musique ne peut pas être lue.")}}
function brancherFilm(){const v=$("#film");if(!v)return;v.volume=reg().voix/100;v.onplaying=v.onseeked=lanceMusique;v.onpause=v.onwaiting=v.onended=stopMusique}

function choisirFilm(f){if(!f)return;stopMusique();if(filmUrl)URL.revokeObjectURL(filmUrl);film=f;filmUrl=URL.createObjectURL(f);redessine();say("Vidéo ajoutée. Lance-la pour écouter le mélange.")}
function regleMontage(k,v,el){reg()[k]=+v;saveTard();el.previousElementSibling.querySelector("b").textContent=v+(k[0]=="f"?" s":" %");const f=$("#film");if(f){f.volume=reg().voix/100;if(k!="voix"&&!f.paused&&jeu){gain.cancelScheduledValues(0);programme(gain,f.currentTime,f.duration,ctx().currentTime)}}else if(k=="vol"&&essai)gain.value=v/100}
function choisirMusique(v){reg().id=v;save();redessine();const f=$("#film");if(f){f.play()}}
const curseur=(k,nom,min,max,pas)=>`<p>${nom} : <b>${reg()[k]}${k[0]=="f"?" s":" %"}</b></p><input type="range" aria-label="${nom}" min="${min}" max="${max}" step="${pas}" value="${reg()[k]}" oninput="regleMontage('${k}',this.value,this)">`;
function pageMontage(){const r=reg();if(!["aucune",...AMB.map(a=>a[0]),...bib.map(m=>m.id)].includes(r.id))r.id="calme";
const opt=(id,n)=>`<option value="${id}"${r.id==id?" selected":""}>${esc(n)}</option>`;
return`<button class="g" onclick="$('#fv').click()">${film?"Changer de vidéo":"Ajouter ma vidéo"}</button><input id="fv" type="file" accept="video/*" hidden onchange="choisirFilm(this.files[0])">`
+(film?`<video id="film" src="${filmUrl}" controls playsinline style="width:100%;max-height:55vh;margin-top:12px;border-radius:18px;background:#000"></video>`:"")
+`<div class="card"><b>Musique de fond</b><select aria-label="Musique" onchange="choisirMusique(this.value)">${opt("aucune","Aucune")+AMB.map(a=>opt(a[0],a[1])).join("")+bib.map(m=>opt(m.id,m.nom)).join("")}</select><button onclick="ecouterMusique()">▶ Écouter / arrêter</button><button onclick="$('#fm').click()">Ajouter mes musiques</button><input id="fm" type="file" accept="audio/*" multiple hidden onchange="ajouterMusiques([...this.files])">${bib.some(m=>m.id==r.id)?`<button onclick="retirerMusique()">Retirer cette musique</button>`:""}</div>`
+`<div class="card">${curseur("vol","Volume musique",0,100,1)+curseur("voix","Volume des voix",0,100,5)+curseur("fi","Fondu d’entrée",0,10,.5)+curseur("fo","Fondu de sortie",0,10,.5)}</div>`
+`<button id="ex" onclick="exporter()">Enregistrer la vidéo finale</button><button class="g" onclick="versTikTok()">Continuer vers TikTok</button>`}

// Export : le mélange est fait ici, l'APK remplace la piste son sans toucher à l'image
function montageFini(ok,m){exporte=false;say(ok?"Vidéo enregistrée. Tu peux la publier.":m||"Enregistrement impossible.")}
async function exporter(){const M=window.Montage;if(!M)return say("L’enregistrement marche dans l’APK.");if(!film)return say("Ajoute d’abord ta vidéo.");if(exporte)return say("Enregistrement déjà en cours.");
const v=$("#film"),T=v&&v.duration;if(!T||!isFinite(T))return say("Attends le chargement de la vidéo.");v.pause();exporte=true;say("Mélange du son…");
try{const o=new OfflineAudioContext(2,Math.ceil((T+rallonge())*HZ),HZ);let voix=null;
try{voix=await ctx().decodeAudioData(await film.arrayBuffer())}catch(e){if(!confirm("Le son de la vidéo est illisible ou absent. Enregistrer avec la musique seule ?")){exporte=false;return say("")}}
const pose=(b,boucle)=>{const s=o.createBufferSource(),g=o.createGain();s.buffer=b;s.loop=boucle;s.connect(g);g.connect(o.destination);s.start(0);return g.gain};
if(voix)pose(voix,false).value=reg().voix/100;const mus=await son_(reg().id);if(mus)programme(pose(mus,true),0,T+rallonge(),0);
if(typeof poserBruitages=="function")await poserBruitages(o);
if(rallonge()){const s=o.createBufferSource();s.buffer=jingle(o);s.connect(o.destination);s.start(T)}
const m=await o.startRendering(),g=m.getChannelData(0),d=m.getChannelData(1),p=new Int16Array(m.length*2);
for(let i=0;i<m.length;i++){p[2*i]=Math.max(-1,Math.min(1,g[i]))*32767;p[2*i+1]=Math.max(-1,Math.min(1,d[i]))*32767}
const u=new Uint8Array(p.buffer);M.debut();
for(let i=0;i<u.length;i+=196608){let t="";for(let j=i;j<Math.min(u.length,i+196608);j+=32768)t+=String.fromCharCode.apply(null,u.subarray(j,Math.min(j+32768,i+196608)));M.bloc(btoa(t));say("Préparation : "+Math.round(i*100/u.length)+" %");await new Promise(r=>setTimeout(r))}
say("Choisis où enregistrer la vidéo.");M.exporter()}
catch(e){montageFini(false,"Le mélange a échoué.")}}

function versTikTok(){stopMusique();D().ed=0;D().n=3;go("sp");if(!D().titre&&(D().script||D().idee))titrer("ep")}
function aller(i){const d=D();d.ed=i==3?1:0;d.n=i==3?2:i>3?3:i;go("sp")}
const draw2=draw,fini1=fini;
fini=()=>{D().ed=0;fini1()};
draw=function(){stopMusique();draw2();if(S.p!="sp")return;const d=D(),v=$("#v"),ol=v.querySelector("ol"),ed=d.n==2&&d.ed;
ol.innerHTML=["Script","Voix","Vidéo","Édition","TikTok"].map((n,i)=>`<li class="${i==(ed?3:d.n==3?4:d.n)?"on":""}"><button onclick="aller(${i})">${n}</button></li>`).join("");
if(ed){while(ol.nextSibling)ol.nextSibling.remove();ol.insertAdjacentHTML("afterend",pageMontage());brancherFilm()}
else if(d.n==2){const b=[...v.querySelectorAll("button")].find(x=>x.textContent=="J’ai ma vidéo");if(b)b.onclick=()=>aller(3)}};
