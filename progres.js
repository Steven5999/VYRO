// Pop-up « qui joue ? » avant l'écriture de l'histoire
const ecrireHistoire=demanderGpt;
demanderGpt=()=>{const d=D(),l=persos().filter(p=>p.nom),texte=d.script+" "+d.idee,pre=(d.distrib||[]).length?d.distrib:l.filter(p=>cite(texte,p.nom)).map(p=>p.nom);
$("#u").innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-label="Personnages" style="width:100%;max-height:82vh;overflow:auto;text-align:left"><b style="font-size:20px">Qui joue dans cet épisode ?</b><p>Le narrateur est toujours là. Si tu ne coches personne, l’IA invente des personnages secondaires ou des civils lambda.</p>${l.map(p=>`<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" data-nom="${esc(p.nom)}" style="width:22px;height:22px;margin:0;flex:none"${pre.includes(p.nom)?" checked":""}>${esc(p.nom)}</label>`).join("")}<button onclick="validerPersos()">Écrire l’histoire</button><button class="g" onclick="$('#u').innerHTML=''">Annuler</button></div>`};
function validerPersos(){D().distrib=[...$("#u").querySelectorAll("input:checked")].map(i=>i.dataset.nom);$("#u").innerHTML="";save();ecrireHistoire()}
// les personnages inventés ne sont plus ajoutés à « Mes personnages »
gGarder=(nom,v)=>{const p=nom!="NARRATEUR"&&gFiche(nom);if(p)p.gv=v};

// Pop-up d'avancement : impossible à fermer tant que le travail n'est pas fini
let voile=null,voileFini=false,voileObs=null;
function majVoile(){const t=$("#m").textContent,n=t.match(/(\d+)\s*\/\s*(\d+)/),pc=t.match(/(\d+)\s*%/),p=$("#vp");
if(n)p.value=(n[1]-1)*100/n[2];else if(pc)p.value=+pc[1];else p.removeAttribute("value");$("#vm").textContent=t||"Préparation…"}
function ouvrirVoile(titre){say("");voileFini=false;
document.body.insertAdjacentHTML("beforeend",`<div id="voile" role="alertdialog" aria-modal="true" aria-label="${titre}" style="position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:24px;background:#000c"><div style="width:100%;max-width:360px;padding:24px;border-radius:28px;background:#fff;color:#10175c;text-align:center"><b style="font-size:20px">${titre}</b><progress id="vp" max="100" style="width:100%;height:16px;margin:18px 0;accent-color:#0a2be0"></progress><p id="vm" role="status" style="color:#10175c"></p><p id="vn" style="color:#4a5290">Garde VYRO ouvert et l’écran allumé.</p></div></div>`);
voile=$("#voile");$("main").inert=$("#b").inert=true;voileObs=new MutationObserver(majVoile);voileObs.observe($("#m"),{childList:true,characterData:true,subtree:true});majVoile()}
function fermerVoile(){voileObs.disconnect();voile.remove();voile=null;$("main").inert=$("#b").inert=false}
function finirVoile(){if(!voile||voileFini)return;voileFini=true;voileObs.disconnect();const m=$("#m").textContent;if(!m)return fermerVoile();
$("#vp").remove();$("#vm").textContent=m;$("#vn").outerHTML='<button style="background:#0a2be0;color:#fff" onclick="fermerVoile()">Fermer</button>'}
const retourVoile=retour;
retour=()=>{if(!voile)return retourVoile();if(voileFini)fermerVoile();return true};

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
v.pause();v.currentTime=0;v.muted=true;v.playbackRate=.75;
try{await new Promise((ok,ko)=>{const fin=x=>{clearInterval(veille);v.onended=null;x?ko(x):ok()};let vu=Date.now();
const veille=setInterval(()=>{if(panne)fin(panne);else if(document.hidden||!v.isConnected||Date.now()-vu>10000)fin(new Error("arret"))},500);
const image=(a,m)=>{vu=Date.now();const t=Math.round(m.mediaTime*1e6);if(t>dernier&&!panne){dernier=t;g.drawImage(v,0,0,W,H);titre(g,W,H,m.mediaTime);const f=new VideoFrame(c,{timestamp:t});const cle=t-cles>=2e6;if(cle)cles=t;enc.encode(f,{keyFrame:cle});f.close();if(!(++n%15))say("Ajout des sous-titres : "+Math.round(m.mediaTime*100/v.duration)+" %")}if(!v.ended)v.requestVideoFrameCallback(image)};
v.requestVideoFrameCallback(image);v.onended=()=>fin();v.play().catch(fin)});
if(avecOutro()){await enc.flush();const avant=sorties;const base=Math.max(dernier+33333,Math.round(v.duration*1e6));for(let i=0;i<DUREE*30;i++){dessineOutro(g,W,H,i/30);const f=new VideoFrame(c,{timestamp:base+Math.round(i*1e6/30)});enc.encode(f,{keyFrame:i%60==0});f.close();if(!(i%6))say("Ajout de l’outro : "+Math.round(i*100/(DUREE*30))+" %");do await new Promise(r=>setTimeout(r,33));while(enc.encodeQueueSize>2&&!panne)}
await enc.flush();if(sorties-avant<DUREE*27)throw new Error("outro")}
await enc.flush();if(panne)throw panne}finally{v.muted=false;v.playbackRate=1;v.pause();if(enc.state!="closed")enc.close()}};
// Orientation réaliste des personnages dans les vidéos
const ORIENTATION="\n\n## Orientation des personnages\nLes personnages ne sont pas toujours face caméra : montre-les de dos, de profil ou de trois quarts selon ce qu’ils font. Le corps et le regard sont tournés vers l’action ou l’interlocuteur. Par exemple, quelqu’un qui grimpe à une gouttière ou à une échelle est vu de dos ou de profil, face au mur. Cette règle remplace toute consigne contraire.";
const videoOrientation=video;
video=()=>videoOrientation()+ORIENTATION;
if(S.p=="sp")draw();
