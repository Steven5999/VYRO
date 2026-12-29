// Sous-titres ajoutés par l'appli à l'étape Édition
const POLICES=document.createElement("style");
POLICES.textContent="@font-face{font-family:Luckiest;src:url('luckiest-guy-latin-400-normal.woff2')}@font-face{font-family:Bangers;src:url('bangers-latin-400-normal.woff2')}";
document.head.appendChild(POLICES);
const STYLES={aucun:{nom:"Aucun"},
classique:{nom:"Classique",font:"800 SIZEpx system-ui,sans-serif",coul:"#fff",trait:"#000",ep:.18},
southpark:{nom:"South Park",font:"SIZEpx Luckiest,system-ui",coul:"#fff",trait:"#000",ep:.22,fond:["#e23b2e","#2e7d32","#1565c0","#f9a825"],penche:.025},
simpson:{nom:"Les Simpson",font:"SIZEpx Luckiest,system-ui",coul:"#ffd90f",trait:"#111",ep:.24},
mot:{nom:"Mot par mot",font:"800 SIZEpx system-ui,sans-serif",coul:"#fff",trait:"#000",ep:.2,seul:true,grand:1.6},
karaoke:{nom:"Karaoké",font:"800 SIZEpx system-ui,sans-serif",coul:"#fff",trait:"#000",ep:.2,actif:"#ffe23d"},
bulle:{nom:"Bulle BD",font:"SIZEpx Bangers,system-ui",coul:"#111",ep:0,bulle:true},
pastille:{nom:"Pastille TikTok",font:"800 SIZEpx system-ui,sans-serif",coul:"#fff",trait:"#000",ep:.18,actif:"#fff",pastille:"#9b2cff"},
rebond:{nom:"Rebond",font:"SIZEpx Luckiest,system-ui",coul:"#fff",trait:"#16103a",ep:.24,actif:"#7CFF4F",rebond:true,grand:1.15},
relief:{nom:"Titre 3D",font:"SIZEpx Luckiest,system-ui",coul:["#fff36b","#ff8a00"],trait:"#3a0d00",ep:.2,relief:"#8a2500",grand:1.2},
neon:{nom:"Néon",font:"SIZEpx Bangers,system-ui",coul:"#fff",trait:"#8a0f78",ep:.12,lueur:"#ff2bd6",actif:"#6ff6ff",grand:1.15},
perso:{nom:"Personnages",font:"800 SIZEpx system-ui,sans-serif",coul:"perso",trait:"#000",ep:.2,badge:true},
choc:{nom:"Choc",font:"SIZEpx Bangers,system-ui",coul:"#fff",trait:"#000",ep:.22,choc:true,grand:1.3},
cinema:{nom:"Cinéma",font:"600 SIZEpx system-ui,sans-serif",coul:"#fff",ep:0,bande:true,grand:.8}};
const COULEURS=["#ffffff","#ffe23d","#6ff6ff","#7CFF4F","#ff8ad8","#ffa24a"];
const teinte=nom=>nom=="NARRATEUR"?COULEURS[0]:COULEURS[1+[...nom].reduce((a,c)=>a+c.charCodeAt(0),0)%5];
const opts=()=>{const r=reg();if(!(r.st in STYLES))r.st=S.u=="Ayron"?"simpson":"southpark";if(r.pos==null)r.pos=78;if(r.taille==null)r.taille=100;if(r.dec==null)r.dec=0;return r};

// Moments de parole : ceux des voix de l'appli, sinon repérés dans le son de la vidéo
let phrases=[],phrasesDe="";
const lignes=()=>repliques().l.map(x=>({nom:x.nom,t:sansBalises(x.t)})).filter(x=>x.t);
function paroles(a){const x=a.getChannelData(0),n=Math.floor(a.sampleRate/20),e=[];for(let i=0;i<x.length;i+=n){let s=0;for(let j=i;j<Math.min(x.length,i+n);j++)s+=x[j]*x[j];e.push(Math.sqrt(s/n))}
const seuil=Math.max(...e.slice(0,100000),0)*.08,z=[];e.forEach((v,i)=>{if(v<=seuil)return;const t=i/20,p=z[z.length-1];if(p&&t-p[1]<.3)p[1]=t+.05;else z.push([t,t+.05])});return z}
function repartir(l,zones){const total=zones.reduce((s,z)=>s+z[1]-z[0],0),car=l.reduce((s,x)=>s+x.t.length,0);
const reel=(u,fin)=>{for(const[a,b]of zones){const d=b-a;if(u<d||(fin&&u<=d+1e-6))return a+u;u-=d}return zones[zones.length-1][1]};
let c=0;return l.map(x=>{const a=reel(c/car*total);c+=x.t.length;return[a,reel(c/car*total,true)]})}
async function preparerTitres(v){const d=D(),l=lignes(),cle=S.u+d.script+filmUrl;if(cle==phrasesDe)return;phrases=[];
if(!l.length||!v.duration)return;let t=d.temps;
if(!t||t.length!=l.length||Math.abs(t[t.length-1][1]-v.duration)>3){let z=[[0,v.duration]];try{const p=paroles(await ctx().decodeAudioData(await film.arrayBuffer()));if(p.length)z=p}catch(e){}t=repartir(l,z)}
l.forEach((x,i)=>{const mots=x.t.split(/\s+/),car=mots.join("").length,[a,b]=t[i];let u=a,g=[],n=0;
mots.forEach((m,k)=>{g.push(m);n+=m.length;if(g.length==5||k==mots.length-1||/[.!?…]$/.test(m)){const f=u+(b-a)*n/car;phrases.push({a:u,b:f,mots:g,nom:x.nom});u=f;g=[];n=0}})});phrasesDe=cle}

// Dessin d'un sous-titre
function dessine(g,W,H,p,part,id,pos){const s=STYLES[id];if(!s||!s.font||!p)return;
let mots=p.mots,i=0,n=0;const car=mots.join("").length;for(;i<mots.length-1;i++){n+=mots[i].length;if(n/car>part)break}
if(s.seul){mots=[mots[i]];i=0}
const age=part*((p.b-p.a)||1),cri=s.choc&&/!/.test(p.mots.join(" "));
const T=Math.round(W*.068*(s.grand||1)*(reg().taille||100)/100);g.font=s.font.replace("SIZE",T);g.textBaseline="middle";g.lineJoin="round";
const esp=g.measureText(" ").width,l=[[]];let w=0;
mots.forEach((m,k)=>{const lm=g.measureText(m).width;if(w&&w+esp+lm>W*.82){l.push([]);w=0}l[l.length-1].push([m,k,lm]);w+=(w?esp:0)+lm});
const larg=x=>x.reduce((a,m)=>a+m[2],0)+esp*(x.length-1),max=Math.max(...l.map(larg)),h=T*1.2,y0=Math.min(H*pos/100,H-l.length*h);
g.save();g.translate(W/2,y0);if(s.penche)g.rotate(-s.penche);
const k0=Math.min(1,age/.16),zoom=1+(1-k0)*(cri?.6:-.25);g.scale(zoom,zoom);g.globalAlpha=Math.min(1,.3+k0);
if(cri){g.translate(Math.sin(age*70)*T*.07,Math.cos(age*53)*T*.05)}
if(s.bande){g.fillStyle="#000a";g.fillRect(-W/2,-h/2-T*.3,W,l.length*h+T*.6)}
if(s.fond||s.bulle){g.fillStyle=s.bulle?"#fff":s.fond[[...p.nom].reduce((a,c)=>a+c.charCodeAt(0),0)%s.fond.length];const bw=max+T,bh=l.length*h+T*.4;
g.beginPath();g.roundRect(-bw/2,-h/2-T*.2,bw,bh,s.bulle?T*.8:T*.15);g.fill();g.lineWidth=T*.1;g.strokeStyle="#111";g.stroke();
if(s.bulle){g.beginPath();g.moveTo(-T*.6,bh-h/2-T*.25);g.lineTo(-T*.9,bh-h/2+T*.6);g.lineTo(T*.3,bh-h/2-T*.25);g.fill();g.stroke()}}
if(s.badge&&p.nom!="NARRATEUR"){g.save();g.font="800 "+Math.round(T*.6)+"px system-ui,sans-serif";const n=g.measureText(p.nom).width+T*.6;g.fillStyle=teinte(p.nom);g.beginPath();g.roundRect(-n/2,-h*1.35,n,T*.85,T*.4);g.fill();g.fillStyle="#111";g.fillText(p.nom,-n/2+T*.3,-h*1.35+T*.45);g.restore()}
l.forEach((x,k)=>{let px=-larg(x)/2;for(const[m,j,lm]of x){const actif=j==i;g.save();g.translate(px+lm/2,k*h);
if(s.rebond&&actif){g.translate(0,-T*.12);g.scale(1.14,1.14)}
if(s.pastille&&actif){g.fillStyle=s.pastille;g.beginPath();g.roundRect(-lm/2-T*.16,-T*.62,lm+T*.32,T*1.24,T*.25);g.fill()}
const X=-lm/2;
if(s.relief){g.lineWidth=T*s.ep;g.strokeStyle=s.trait;g.fillStyle=s.relief;for(let z=5;z;z--){const d=T*z*.025;g.strokeText(m,X+d,d);g.fillText(m,X+d,d)}}
if(s.lueur){g.shadowColor=actif?s.actif:s.lueur;g.shadowBlur=T*.6}
if(s.ep){g.lineWidth=T*s.ep;g.strokeStyle=s.trait;g.strokeText(m,X,0)}
let c=s.coul;if(c=="perso")c=teinte(p.nom);else if(Array.isArray(c)){c=g.createLinearGradient(0,-T/2,0,T/2);c.addColorStop(0,s.coul[0]);c.addColorStop(1,s.coul[1])}
g.fillStyle=cri?"#ff3b30":actif&&s.actif?s.actif:c;g.fillText(m,X,0);g.restore();px+=lm+esp}});
g.restore()}
function titre(g,W,H,t){const r=opts(),u=t-r.dec,p=phrases.find(p=>u>=p.a&&u<p.b);if(p)dessine(g,W,H,p,(u-p.a)/(p.b-p.a),r.st,r.pos)}

// Zones couvertes par les boutons et la légende de TikTok (approximatives)
function masque(g,W,H){g.save();g.fillStyle="#ff2d5566";g.fillRect(W*.84,H*.42,W*.16,H*.38);g.fillRect(0,H*.8,W,H*.2);g.fillRect(0,0,W,H*.08);
g.fillStyle="#fff";g.textAlign="center";g.textBaseline="middle";g.font="700 "+Math.round(W*.04)+"px system-ui";g.fillText("Légende TikTok",W/2,H*.9);g.fillText("Boutons",W*.92,H*.61);g.restore()}

// Aperçu posé sur la vidéo
let boucle=0,dessine_="",phrasesVues=null;
function calque(){const v=$("#film"),c=$("#calque");if(!v||!c)return;boucle=requestAnimationFrame(calque);const W=v.videoWidth,H=v.videoHeight;
if(W){if(c.width!=W){c.width=W;c.height=H}const e=Math.min(v.clientWidth/W,v.clientHeight/H);c.style.width=W*e+"px";c.style.height=H*e+"px";c.style.left=(v.offsetLeft+(v.clientWidth-W*e)/2)+"px";c.style.top=(v.offsetTop+(v.clientHeight-H*e)/2)+"px";const r=opts(),etat=[v.currentTime,r.st,r.pos,r.taille,r.dec,r.tt,W,H,document.fonts.status].join();if(etat==dessine_&&phrases==phrasesVues&&c.dataset.fait)return;dessine_=etat;phrasesVues=phrases;c.dataset.fait=1;const g=c.getContext("2d");g.clearRect(0,0,W,H);titre(g,W,H,v.currentTime);if(r.tt)masque(g,W,H)}}
const brancher1=brancherFilm,page1=pageMontage;
brancherFilm=()=>{brancher1();const v=$("#film");if(!v)return;const c=document.createElement("canvas");c.id="calque";c.style.cssText="position:absolute;pointer-events:none";v.parentNode.insertBefore(c,v.nextSibling);
const pret=()=>preparerTitres(v);v.readyState?pret():v.onloadedmetadata=pret;cancelAnimationFrame(boucle);boucle=requestAnimationFrame(calque)};
const glisse=(k,nom,min,max,pas,u)=>`<p>${nom} : <b>${opts()[k]} ${u}</b></p><input type="range" aria-label="${nom}" min="${min}" max="${max}" step="${pas}" value="${opts()[k]}" oninput="opts().${k}=+this.value;saveTard();this.previousElementSibling.querySelector('b').textContent=this.value+' ${u}'">`;
pageMontage=()=>{const r=opts();return page1().replace('<button id="ex"',`<div class="card"><b>Sous-titres</b><select aria-label="Style des sous-titres" onchange="opts().st=this.value;save()">${Object.entries(STYLES).map(([k,s])=>`<option value="${k}"${r.st==k?" selected":""}>${s.nom}</option>`).join("")}</select>${lignes().length?"":"<p>Il faut le script de l’épisode pour les sous-titres.</p>"}${glisse("taille","Taille",60,160,5,"%")+glisse("pos","Hauteur",10,90,1,"%")+glisse("dec","Décalage",-3,3,.1,"s")}<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" style="width:22px;height:22px;margin:0;flex:none" ${r.tt?"checked":""} onchange="opts().tt=this.checked;save()"> Aperçu TikTok : garder les sous-titres hors des zones rouges</label></div><button id="ex"`)};

// Enregistrement : l'image est refaite avec les sous-titres pendant que la vidéo se lit
async function filmer(v){const M=window.Montage,e=Math.min(1,1080/Math.min(v.videoWidth,v.videoHeight),1920/Math.max(v.videoWidth,v.videoHeight)),W=Math.round(v.videoWidth*e/2)*2,H=Math.round(v.videoHeight*e/2)*2;
let conf=null;for(const codec of["avc1.640028","avc1.4d0028","avc1.42002a"]){const c={codec,width:W,height:H,bitrate:6e6,framerate:30,latencyMode:"realtime",avc:{format:"annexb"}};if((await VideoEncoder.isConfigSupported(c)).supported){conf=c;break}}
if(!conf)throw new Error("encodeur");
let panne=null,n=0,cles=-1e9,dernier=-1;const enc=new VideoEncoder({output:k=>{const u=new Uint8Array(k.byteLength);k.copyTo(u);let t="";for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode.apply(null,u.subarray(i,i+32768));M.image(btoa(t),k.timestamp,k.type=="key")},error:x=>panne=x});
enc.configure(conf);M.debutImages(W,H);const c=new OffscreenCanvas(W,H),g=c.getContext("2d");await document.fonts.load("40px Luckiest");await document.fonts.load("40px Bangers");
v.pause();v.currentTime=0;v.muted=true;v.playbackRate=.75;
try{await new Promise((ok,ko)=>{const fin=x=>{clearInterval(veille);v.onended=null;x?ko(x):ok()};let vu=Date.now();
const veille=setInterval(()=>{if(panne)fin(panne);else if(document.hidden||!v.isConnected||Date.now()-vu>10000)fin(new Error("arret"))},500);
const image=(a,m)=>{vu=Date.now();const t=Math.round(m.mediaTime*1e6);if(t>dernier&&!panne){dernier=t;g.drawImage(v,0,0,W,H);titre(g,W,H,m.mediaTime);const f=new VideoFrame(c,{timestamp:t});const cle=t-cles>=2e6;if(cle)cles=t;enc.encode(f,{keyFrame:cle});f.close();if(!(++n%15))say("Ajout des sous-titres : "+Math.round(m.mediaTime*100/v.duration)+" %")}if(!v.ended)v.requestVideoFrameCallback(image)};
v.requestVideoFrameCallback(image);v.onended=()=>fin();v.play().catch(fin)});
if(avecOutro()){const base=Math.max(dernier+33333,Math.round(v.duration*1e6));for(let i=0;i<DUREE*30;i++){dessineOutro(g,W,H,i/30);const f=new VideoFrame(c,{timestamp:base+Math.round(i*1e6/30)});enc.encode(f,{keyFrame:i%60==0});f.close();while(enc.encodeQueueSize>6&&!panne)await new Promise(r=>setTimeout(r,10))}}
await enc.flush();if(panne)throw panne}finally{v.muted=false;v.playbackRate=1;v.pause();if(enc.state!="closed")enc.close()}}
const exporter1=exporter;let tourne=false;
exporter=async()=>{const M=window.Montage,v=$("#film");if(tourne||exporte)return say("Enregistrement déjà en cours.");
if(!M||!v||!v.duration)return exporter1();M.sansImages();
const textes=opts().st!="aucun"&&lignes().length;
const zooms=zoomActif();
if(textes||zooms||avecOutro()||D().vote){if(!window.VideoEncoder)return say("Ce téléphone ne peut pas incruster les sous-titres. Choisis « Aucun », décoche l’outro ou mets à jour Android System WebView.");
tourne=true;try{if(textes||zooms)await preparerTitres(v);else phrases=[];say("Reste sur cet écran pendant la création de la vidéo.");await filmer(v)}catch(e){M.sansImages();tourne=false;return say("Sous-titres interrompus. Réessaie en restant sur cet écran.")}tourne=false}
return exporter1()};

// Temps des voix créées dans l'appli
const voix1=voixPretes,import1=importer;
voixPretes=(b,m)=>{const v=new DataView(octets(b.slice(0,64)).buffer),oct=v.getUint32(24,true)*v.getUint16(22,true)*2;D().temps=m.map(x=>[x[1]/oct,x[2]/oct]);voix1(b,m);save()};
importer=f=>{if(f)D().temps=null;return import1(f)};

