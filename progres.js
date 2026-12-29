// Pop-up « qui joue ? » avant l'écriture de l'histoire
const ecrireHistoire=demanderGpt;
demanderGpt=()=>{const d=D(),l=persos().filter(p=>p.nom),texte=d.script+" "+d.idee,pre=(d.distrib||[]).length?d.distrib:l.filter(p=>cite(texte,p.nom)).map(p=>p.nom);
$("#u").innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-label="Personnages" style="width:100%;max-height:82vh;overflow:auto;text-align:left"><b style="font-size:20px">Qui joue dans cet épisode ?</b><p>Le narrateur est toujours là. Si tu ne coches personne, l’IA invente des personnages secondaires ou des civils lambda.</p>${l.map(p=>`<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" data-nom="${esc(p.nom)}" style="width:22px;height:22px;margin:0;flex:none"${pre.includes(p.nom)?" checked":""}>${esc(p.nom)}</label>`).join("")}<button onclick="validerPersos()">Écrire dans VYRO</button><button onclick="validerPersos(true)">Écrire avec l’application ChatGPT</button><button class="g" onclick="$('#u').innerHTML=''">Annuler</button></div>`};
function validerPersos(app){D().distrib=[...$("#u").querySelectorAll("input:checked")].map(i=>i.dataset.nom);$("#u").innerHTML="";save();if(!app)return ecrireHistoire();
const t=(D().script||"").trim();if(!/^\**\s*NARRATEUR\s*\**\s*:/im.test(t))D().idee=t;save();if(!A)return copy(consigne());appGpt();say("Copie la réponse de ChatGPT puis reviens dans VYRO.")}
// les personnages inventés ne sont plus ajoutés à « Mes personnages »
gGarder=(nom,v)=>{const p=nom!="NARRATEUR"&&gFiche(nom);if(p)p.gv=v};

// Pop-up d'avancement : impossible à fermer tant que le travail n'est pas fini
let voile=null,voileFini=false,voileObs=null;
function majVoile(){const t=$("#m").textContent,n=t.match(/(\d+)\s*\/\s*(\d+)/),pc=t.match(/(\d+)\s*%/),p=$("#vp");
if(n)p.value=(n[1]-1)*100/n[2];else if(pc)p.value=+pc[1];else p.removeAttribute("value");$("#vm").textContent=t||"Préparation…"}
function ouvrirVoile(titre){say("");voileFini=false;
document.body.insertAdjacentHTML("beforeend",`<div id="voile" role="alertdialog" aria-modal="true" aria-label="${titre}" style="position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:24px;background:#000c"><div style="width:100%;max-width:360px;padding:24px;border-radius:28px;background:#fff;color:#10175c;text-align:center"><b style="font-size:20px">${titre}</b><progress id="vp" max="100" style="width:100%;height:16px;margin:18px 0;accent-color:#0a2be0"></progress><p id="vm" role="status" style="color:#10175c"></p><p id="vn" style="color:#4a5290">Garde VYRO ouvert et l’écran allumé.</p></div></div>`);
voile=$("#voile");$("main").inert=$("#b").inert=true;voileObs=new MutationObserver(majVoile);voileObs.observe($("#m"),{childList:true,characterData:true,subtree:true});majVoile()}
function fermerVoile(){clearInterval(chrono);chrono=0;voileObs.disconnect();voile.remove();voile=null;$("main").inert=$("#b").inert=false}
function finirVoile(){if(!voile||voileFini)return;voileFini=true;voileObs.disconnect();const m=$("#m").textContent;if(!m)return fermerVoile();
$("#vp").remove();$("#vm").textContent=m;$("#vn").outerHTML='<button style="background:#0a2be0;color:#fff" onclick="fermerVoile()">Fermer</button>'}
const retourVoile=retour;
retour=()=>{if(!voile)return retourVoile();if(chrono){fermerVoile();return true}if(voileFini)fermerVoile();return true};

// Chargement pendant l'écriture du script par une API : on peut le masquer, l'écriture continue
let chrono=0;
let debut=0;
function ouvrirEcriture(){if(voile)return;ouvrirVoile("Écriture du script");debut=debut||Date.now();
$("#vn").insertAdjacentHTML("beforebegin",'<p id="vc" style="color:#4a5290">Temps écoulé : 0 s</p>');
$("#vn").insertAdjacentHTML("afterend",'<button style="background:#0a2be0;color:#fff" onclick="fermerVoile()">Masquer</button>');
chrono=setInterval(()=>{$("#vc").textContent="Temps écoulé : "+Math.round((Date.now()-debut)/1000)+" s"},1000)}
const fermerEcriture=()=>{debut=0;$("#pastille")?.remove();if(voile&&chrono)fermerVoile()};
// chargement en arrière-plan : une pastille reste affichée tant que l’écriture continue
setInterval(()=>{let b=$("#pastille");if(!debut||voile)return b?.remove();if(!b){document.body.insertAdjacentHTML("beforeend",'<button id="pastille" onclick="ouvrirEcriture()" style="position:fixed;z-index:15;right:14px;bottom:calc(90px + env(safe-area-inset-bottom,0px));width:auto;padding:10px 18px"></button>');b=$("#pastille")}b.textContent="✍️ Écriture… "+Math.round((Date.now()-debut)/1000)+" s"},1000);
const gptDirect=gpt,apiRecuDirect=apiRecu,apiEchecDirect=apiEchec;
gpt=()=>{if(A&&A.apis&&JSON.parse(A.apis()).length)ouvrirEcriture();return gptDirect()};
apiRecu=(t,u)=>{fermerEcriture();apiRecuDirect(t,u)};
apiEchec=m=>{fermerEcriture();apiEchecDirect(m)};

const avecVoix=f=>async function(...a){if(voile)return f(...a);const avant=wav;ouvrirVoile("Création des voix");try{await f(...a)}finally{if(wav&&wav!==avant)fermerVoile();else finirVoile()}};
gGenerer=avecVoix(gGenerer);gRefaire=avecVoix(gRefaire);

const exporterVoile=exporter;
exporter=async()=>{if(voile)return;ouvrirVoile("Création de ta vidéo");try{await exporterVoile()}catch(e){exporte=false;say("Enregistrement impossible.")}if(!exporte)finirVoile()};
const montageVoile=montageFini;
montageFini=(ok,m)=>{montageVoile(ok,m);if(ok&&avecOutro())say("Vidéo enregistrée avec l’outro.");finirVoile()};

// l'outro se voit aussi dans l'aperçu, à la fin de la vidéo
const brancherOutro=brancherFilm;
brancherFilm=()=>{brancherOutro();$("#film")?.addEventListener("ended",()=>{if(avecOutro()&&!tourne&&!exporte)voirOutro()})};

// Outro envoyée à l'encodeur au rythme de la vidéo (un téléphone peut sauter des images envoyées d'un coup), puis vérifiée
filmer=async function(v){const M=window.Montage,e=Math.min(1,1080/Math.min(v.videoWidth,v.videoHeight),1920/Math.max(v.videoWidth,v.videoHeight)),W=Math.round(v.videoWidth*e/2)*2,H=Math.round(v.videoHeight*e/2)*2;
let conf=null;for(const codec of["avc1.640028","avc1.4d0028","avc1.42002a"]){const c={codec,width:W,height:H,bitrate:6e6,framerate:30,latencyMode:"realtime",avc:{format:"annexb"}};if((await VideoEncoder.isConfigSupported(c)).supported){conf=c;break}}
if(!conf)throw new Error("encodeur");
let panne=null,n=0,cles=-1e9,dernier=-1,sorties=0;const enc=new VideoEncoder({output:k=>{sorties++;const u=new Uint8Array(k.byteLength);k.copyTo(u);let t="";for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode.apply(null,u.subarray(i,i+32768));M.image(btoa(t),k.timestamp,k.type=="key")},error:x=>panne=x});
enc.configure(conf);M.debutImages(W,H);const c=new OffscreenCanvas(W,H),g=c.getContext("2d");await document.fonts.load("40px Luckiest");await document.fonts.load("40px Bangers");
// vitesse de lecture adaptée au téléphone : elle monte jusqu’à 2× et redescend si une image est sautée ou si l’encodeur prend du retard
let max=2,calme=0,vues=0;v.pause();v.currentTime=0;v.muted=true;v.playbackRate=1;
try{await new Promise((ok,ko)=>{const fin=x=>{clearInterval(veille);v.onended=null;x?ko(x):ok()};let vu=Date.now();
const veille=setInterval(()=>{if(panne)fin(panne);else if(document.hidden||!v.isConnected||Date.now()-vu>10000)fin(new Error("arret"))},500);
const image=(a,m)=>{vu=Date.now();const saut=vues&&m.presentedFrames-vues>1;vues=m.presentedFrames;
if(saut||enc.encodeQueueSize>6){if(calme>=0){max=Math.max(.75,v.playbackRate-.25);v.playbackRate=max;calme=-15}else calme++}else if(++calme>=20&&v.playbackRate<max){v.playbackRate=Math.min(max,v.playbackRate+.25);calme=0}const t=Math.round(m.mediaTime*1e6);if(t>dernier&&!panne){dernier=t;const z=zoomA(m.mediaTime);g.drawImage(v,W*(1-z)/2,H*(1-z)/2,W*z,H*z);titre(g,W,H,m.mediaTime);const f=new VideoFrame(c,{timestamp:t});const cle=t-cles>=2e6;if(cle)cles=t;enc.encode(f,{keyFrame:cle});f.close();if(!(++n%15))say("Ajout des sous-titres : "+Math.round(m.mediaTime*100/v.duration)+" %")}if(!v.ended)v.requestVideoFrameCallback(image)};
v.requestVideoFrameCallback(image);v.onended=()=>fin();v.play().catch(fin)});
if(avecOutro()){await enc.flush();const avant=sorties;const base=Math.max(dernier+33333,Math.round(v.duration*1e6));for(let i=0;i<DUREE*30;i++){dessineOutro(g,W,H,i/30);const f=new VideoFrame(c,{timestamp:base+Math.round(i*1e6/30)});enc.encode(f,{keyFrame:i%60==0});f.close();if(!(i%6))say("Ajout de l’outro : "+Math.round(i*100/(DUREE*30))+" %");do await new Promise(r=>setTimeout(r,33));while(enc.encodeQueueSize>2&&!panne)}
await enc.flush();if(sorties-avant<DUREE*27)throw new Error("outro")}
await enc.flush();if(panne)throw panne}finally{v.muted=false;v.playbackRate=1;v.pause();if(enc.state!="closed")enc.close()}};
// Orientation réaliste des personnages dans les vidéos
const ORIENTATION="\n\n## Orientation des personnages\nLes personnages ne sont pas toujours face caméra : montre-les de dos, de profil ou de trois quarts selon ce qu’ils font. Le corps et le regard sont tournés vers l’action ou l’interlocuteur. Par exemple, quelqu’un qui grimpe à une gouttière ou à une échelle est vu de dos ou de profil, face au mur. Cette règle remplace toute consigne contraire.";
const videoOrientation=video;
video=()=>videoOrientation()+ORIENTATION;
if(S.p=="sp")draw();

// Retouche du script en un bouton
const RETOUCHES={drole:["Plus drôle","Rends cet épisode plus drôle."],court:["Plus court","Raccourcis cet épisode d’environ un quart sans perdre la chute."],chute:["Meilleure chute","Garde l’épisode et écris une meilleure chute."]};
function retoucher(k){const d=D(),t=RETOUCHES[k][1]+" Pour ce script seulement : réponds uniquement avec le script complet, une réplique par ligne au format PRÉNOM: texte, narration sous NARRATEUR, en gardant les balises d’émotion entre crochets.\n\n"+d.script;d.avant=d.script;save();if(!A)return copy(t);
if(A.apis&&JSON.parse(A.apis()).length){ouvrirEcriture();say("Retouche du script…");return A.generer(t,S.u)}d.gpt=1;save();A.chatgpt(t)}
function annulerRetouche(){const d=D();d.script=d.avant;d.avant="";wav=null;save();draw()}
const drawRetouche=draw;
draw=function(){drawRetouche();const d=S.u?D():{},ok=$("#ok");if(S.p!="sp"||d.n||d.ed||!ok||!/NARRATEUR\s*\**\s*:/i.test(d.script||""))return;
ok.insertAdjacentHTML("afterend",'<div class="card"><b>Retoucher le script</b>'+Object.entries(RETOUCHES).map(([k,r])=>`<button onclick="retoucher('${k}')">${r[0]}</button>`).join("")+(d.avant&&d.avant!=d.script?'<button onclick="annulerRetouche()">Annuler la retouche</button>':"")+'</div>')};

// Musique conseillée d’après les mots du script, modifiable
const HUMEURS={action:/poursui|cour[st]|fui|vite|police|voleur/gi,triste:/triste|pleur|adieu|mort|seul|crying/gi,suspense:/myst[èe]re|secret|disparu|peur|bizarre|nuit|whispers/gi,fete:/f[êe]te|anniversaire|danse|concert|mariage/gi,epique:/bataille|h[ée]ros|guerre|dragon|royaume/gi,aventure:/aventure|voyage|tr[ée]sor|for[êe]t|explor/gi,detente:/vacances|plage|sieste|calme/gi,comique:/laughs|sarcastic|gaffe|idiot|oups/gi};
const humeur=t=>Object.entries(HUMEURS).map(([k,r])=>[k,((t||"").match(r)||[]).length]).reduce((a,b)=>b[1]>a[1]?b:a,["joyeux",0])[0];
CHAMPS.push("musique","effets","effetsDe");
const choisir0=choisirMusique;choisirMusique=v=>{D().musique=v;choisir0(v)};

// Bruitages par réplique, mélangés à la vidéo finale
const EFFETS={porte:"Porte",chute:"Chute",rire:"Rire",klaxon:"Klaxon"};
function effet(c,id){const n=Math.round(HZ*(id=="rire"?1:id=="chute"?.9:.6)),b=c.createBuffer(1,n,HZ),x=b.getChannelData(0);let p=0;
for(let i=0;i<n;i++){const t=i/HZ,r=Math.random()*2-1;
if(id=="porte")x[i]=(Math.sin(6.28*90*t)+r*.5)*Math.exp(-t*14)*.7;
if(id=="klaxon")x[i]=(Math.sign(Math.sin(6.28*392*t))+Math.sign(Math.sin(6.28*494*t)))*.18*Math.min(1,(.6-t)*20,t*50);
if(id=="chute"){p+=6.28*(1400-1500*t)/HZ;x[i]=t<.65?Math.sin(p)*.35:(Math.sin(6.28*60*t)+r*.6)*Math.exp(-(t-.65)*16)*.8}
if(id=="rire"){const u=t%.18;p+=6.28*(330-90*t)/HZ;x[i]=(Math.sin(p)+.6*Math.sin(2*p)+.4*Math.sin(3*p)+r*.3)*.22*Math.sin(Math.PI*Math.min(1,u/.12))*(1-t*.7)}}
return b}
const effets=()=>{const d=D();if(d.effetsDe!=d.script){d.effets={};d.effetsDe=d.script}return d.effets||(d.effets={})};
function jouer(c,dest,id,t){const s=c.createBufferSource();s.buffer=effet(c,id);s.connect(dest);s.start(t)}
function choisirEffet(i,v){effets()[i]=v;save();if(v){const c=ctx();c.resume();jouer(c,c.destination,v,0)}}
// début de chaque réplique, retrouvé dans les sous-titres par le nombre de mots
async function poserBruitages(o){const e=effets();if(!Object.values(e).some(Boolean))return;await preparerTitres($("#film"));
let mot=0;lignes().forEach((l,i)=>{if(e[i]){let n=0;const q=phrases.find(q=>(n+=q.mots.length)>mot);if(q)jouer(o,o.destination,e[i],Math.max(0,q.a+(reg().dec||0)))}mot+=l.t.split(/\s+/).length})}
const pageSons=pageMontage;
pageMontage=()=>{const d=D(),r=reg(),perso=bib.some(m=>m.id==r.id),conseil=humeur(d.script);if(d.musique)r.id=d.musique;else if(d.script&&!perso)r.id=conseil;
const l=lignes(),e=effets(),nom=(AMB.find(a=>a[0]==conseil)||[])[1];
return pageSons().replace('<b>Musique de fond</b>','<b>Musique de fond</b>'+(d.script?`<p>Conseillée d’après le script : ${nom}</p>`:"")).replace('<button id="ex"',(l.length?`<div class="card"><details><summary><b>Bruitages par réplique</b></summary>${l.map((x,i)=>`<p>${esc(x.nom)} : ${esc(x.t.slice(0,45))}</p><select aria-label="Bruitage ${i+1}" onchange="choisirEffet(${i},this.value)"><option value="">Aucun</option>${Object.entries(EFFETS).map(([k,n])=>`<option value="${k}"${e[i]==k?" selected":""}>${n}</option>`).join("")}</select>`).join("")}</details></div>`:"")+'<button id="ex"')};
if(S.p=="sp")draw();

// Zoom sur les répliques criées : « ! » ou balise [shouts]
const criees=()=>repliques().l.filter(x=>sansBalises(x.t)).map(x=>/!|\[shouts\]/i.test(x.t));
const zoomActif=()=>opts().zoom!==false&&criees().some(Boolean);
function zoomA(t){if(!zoomActif())return 1;const c=criees(),u=t-(reg().dec||0);let mot=0,k=0;const l=lignes();
for(let i=0;i<l.length;i++){const fin=mot+l[i].t.split(/\s+/).length;let a=null,b=0,n=0;
for(const p of phrases){if(n<fin&&n+p.mots.length>mot){if(a==null)a=p.a;b=p.b}n+=p.mots.length}
if(c[i]&&a!=null&&u>=a&&u<b)k=Math.max(k,Math.min(1,(u-a)/.2,(b-u)/.2));mot=fin}
return 1+.12*k}
const pageZoom=pageMontage;
pageMontage=()=>pageZoom().replace('<button id="ex"',`<div class="card"><label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" style="width:22px;height:22px;margin:0;flex:none"${opts().zoom!==false?" checked":""} onchange="opts().zoom=this.checked;save()"> Zoom sur les répliques criées</label></div><button id="ex"`);
if(S.p=="sp")draw();
