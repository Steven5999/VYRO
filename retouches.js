// Retouches : peau jaune poussin, scripts réalistes, boutons retirés, lecteur, miniature de secours
const REALISTE="\n\n## Règle prioritaire : histoire réaliste\nRaconte une histoire crédible, qui pourrait arriver dans la vraie vie : aucun surnaturel, magie, fantôme, monstre, extraterrestre, superpouvoir ni voyage dans le temps. L’histoire doit être cohérente : une situation de départ claire, des événements qui découlent logiquement les uns des autres, des personnages aux réactions plausibles et une fin qui résout la situation. L’humour vient des personnages et des quiproquos. Cette règle remplace toute consigne contraire.";
const histoireAvant=histoire,videoAvant=video;
histoire=()=>histoireAvant().replace("Commence par une situation absurde, ajoute une surprise toutes les 10 secondes","Commence par une situation du quotidien qui dérape, ajoute un rebondissement crédible régulièrement")+REALISTE;
video=()=>ayron()?videoAvant().replace("peau jaune","peau jaune poussin"):videoAvant();

const drawAvant=draw;
draw=function(){if(S.u)reg().outroClaude=false;drawAvant();
if(S.p=="sp"){const v=$("#v");for(const l of v.querySelectorAll("label"))if(l.textContent.includes("Outro animée par Claude"))l.remove()}
if(S.p=="profil")$("#v").insertAdjacentHTML("beforeend",cartePhoto());
// accueil : la photo de chaque créateur remplace la silhouette
if(S.p=="home")for(const b of $("#v").querySelectorAll("button.qui")){const u=["Steven","Ayron"].find(n=>b.getAttribute("onclick")==`entrer('${n}')`),img=u&&S.d[u]?.photo;
if(img)b.querySelector("span").innerHTML=`<img src="${img}" alt="" style="display:block;width:100%;height:100%;border-radius:50%;object-fit:cover">`}};

// photo de profil, propre à chaque créateur (« text/* » ouvre le sélecteur de tous les fichiers dans l’APK)
const rond="border-radius:50%;object-fit:cover";
const cartePhoto=()=>`<div class="card"><b>Photo de profil</b>${D().photo?`<img src="${D().photo}" alt="" style="display:block;width:96px;height:96px;margin:10px auto;${rond}">`:""}<button onclick="$('#pdp').click()">${D().photo?"Changer":"Choisir"} la photo</button><input id="pdp" type="file" accept="${A?"text/*":"image/*"}" hidden onchange="choisirPhoto(this.files[0])"></div>`;
async function choisirPhoto(f){if(!f)return;const d=D();try{const i=await createImageBitmap(f),c=document.createElement("canvas"),m=Math.min(i.width,i.height);c.width=c.height=240;
c.getContext("2d").drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,240,240);d.photo=c.toDataURL("image/jpeg",.85);save();draw();say("Photo enregistrée.")}catch(e){say("Choisis un fichier image.")}}

// Mes vidéos : sans miniature, photo du créateur (ou son initiale)
const carteAvant=ttCarte;
ttCarte=(x,i)=>carteAvant(x,i).replace(/<div style="(flex:none;width:54px[^"]*)"><\/div>/,(_,cadre)=>D().photo?`<img src="${D().photo}" alt="Photo de ${S.u}" style="${cadre}">`:`<div style="${cadre};display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;color:#0a2be0">${S.u[0]}</div>`);

// lecteur vidéo au format 9:16, sans bandes noires (ombre au lieu d’une bordure : les sous-titres restent calés)
document.head.insertAdjacentHTML("beforeend","<style>#film{display:block;width:min(100%,36.5625vh)!important;height:auto;max-height:65vh!important;aspect-ratio:9/16;margin:14px auto!important;border-radius:26px!important;box-shadow:0 0 0 4px #fff,0 16px 36px rgba(0,0,40,.45)}</style>");
draw();

// Voix Gemini (étape Voix). La clé reste à part, dans ce téléphone seulement
const GVOIX=["Charon","Kore","Puck","Leda","Fenrir","Aoede","Orus","Sulafat","Algenib","Zephyr","Achird","Gacrux","Iapetus","Despina","Enceladus","Laomedeia"];
const gCle=()=>localStorage.vyroGemini||"";
const gFiche=nom=>persos().find(p=>p.nom.toUpperCase()===nom);
const gVoix=(nom,r)=>(D().gemini||{})[nom]||gFiche(nom)?.gv||GVOIX[r%GVOIX.length];
// chaque personnage d’un épisode rejoint « Mes personnages » avec sa voix (le narrateur n’en est pas un)
function gGarder(nom,v){if(nom=="NARRATEUR")return;let p=gFiche(nom);if(!p)persos().push(p={nom:nom[0]+nom.slice(1).toLowerCase(),caractere:"",voix:""});p.gv=v}
function gChoisir(i,v){const n=Object.keys(repliques().roles)[i];(D().gemini||(D().gemini={}))[n]=v;gGarder(n,v);save()}
const gBalises={laughs:"<laugh>",sighs:"<sigh>",whispers:"<whispers>",shouts:"<shout>",gasps:"<gasp>",crying:"<cry>","clears throat":"<throat-clearing>"};
const gTexte=t=>t.replace(/\[([^\]]*)\]/g,(_,b)=>gBalises[b.toLowerCase()]||"").trim();
// répliques qui se suivent, deux personnages au plus par demande : moins de demandes sur le quota gratuit
function gLots(l){const lots=[];for(const x of l){const t=gTexte(x.t);if(!t)continue;let c=lots[lots.length-1];
if(!c||(!c.noms.has(x.nom)&&c.noms.size>1)||c.taille+t.length>1500)lots.push(c={noms:new Map(),l:[],taille:0});c.noms.set(x.nom,x.r);c.l.push({nom:x.nom,t});c.taille+=t.length}return lots}
async function gDemande(lot,essaiVoix){const noms=[...lot.noms],duo=noms.length>1,voix=v=>({prebuiltVoiceConfig:{voiceName:v}});
const corps={contents:[{role:"user",parts:lot.l.map(x=>duo?{text:x.t,speech_metadata:{speaker:x.nom}}:{text:x.t})}],generationConfig:{responseModalities:["AUDIO"],responseFormat:{audio:{mimeType:"AUDIO_L16",sampleRate:24000}},
speechConfig:duo?{multiSpeakerVoiceConfig:{speakerVoiceConfigs:noms.map(([n,r])=>({speaker:n,voiceConfig:voix(gVoix(n,r))}))}}:{voiceConfig:voix(essaiVoix||gVoix(...noms[0]))}}};
const cle=JSON.stringify(corps);if(gCache.has(cle))return gCache.get(cle);
for(let essai=0;;essai++){const rep=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":gCle()},body:JSON.stringify(corps)});
if(rep.status==429&&essai<2){say("Limite gratuite atteinte, nouvel essai dans 30 s…");await new Promise(f=>setTimeout(f,30000));continue}
if(!rep.ok)throw new Error(rep.status==429?"Quota Gemini épuisé. Réessaie plus tard.":rep.status==400||rep.status==403?"Gemini refuse la demande : vérifie ta clé.":"Erreur Gemini "+rep.status+".");
const b=(await rep.json()).candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;if(!b)throw new Error("Gemini n’a pas renvoyé de son.");
const o=octets(b);const son=String.fromCharCode(...o.slice(0,4))=="RIFF"?o.slice(44):o;gCache.set(cle,son);return son}}
// morceaux déjà reçus : après un quota atteint, on reprend sans les redemander (tant que l’appli reste ouverte)
const gCache=new Map();
async function gGenerer(){if(occupe)return;const d=D(),{l}=repliques();if(!gCle())return say("Colle d’abord ta clé Gemini.");if(!l.length)return say("Il manque le script.");
occupe=true;try{const lots=gLots(l),sons=[],silence=new Uint8Array(12000);for(const[i,lot]of lots.entries()){say("Voix Gemini : "+(i+1)+" / "+lots.length+"…");sons.push(await gDemande(lot),silence)}
const n=sons.reduce((a,s)=>a+s.length,0);if(d==D()){const{roles}=repliques();for(const x of l)gGarder(x.nom,gVoix(x.nom,roles[x.nom]));save();marques=null;wav=new Blob([entete(n),...sons],{type:"audio/wav"});if(S.p=="sp")draw();say("Voix prêtes. Écoute-les.")}}
catch(e){say(e instanceof TypeError?"Pas de connexion à Gemini.":e.message)}occupe=false}
let gOuvert=false;
function gCarte(){const{roles}=repliques(),r=Object.entries(roles),petit="margin:0;min-height:44px;";
return`<div class="card" style="padding:10px 12px"><button onclick="gGenerer()" style="margin:0">Générer avec Gemini</button><details ${gOuvert||!gCle()?"open":""} ontoggle="gOuvert=this.open"><summary style="padding-top:10px;cursor:pointer;font-weight:800">Voix (${r.length}) et clé</summary>${r.map(([n,x],i)=>`<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(n)}</b><select aria-label="Voix de ${esc(n)}" style="${petit}width:45%" onchange="gChoisir(${i},this.value)">${gOptions(gVoix(n,x))}</select><button class="g" aria-label="Écouter la voix de ${esc(n)}" style="${petit}width:48px;flex:none;padding:0" onclick="gEcouter(this)">▶</button></div>`).join("")}<input type="password" aria-label="Clé Gemini" placeholder="Clé Gemini (AI Studio)" value="${esc(gCle())}" onchange="localStorage.vyroGemini=this.value.trim()" style="margin-top:10px"></details></div>`}
const drawVoix=draw;
draw=function(){drawVoix();if(S.p=="sp"&&D().n==1&&!D().ed&&repliques().l.length){const b=$('#v button[onclick="unParUn()"]');b?.insertAdjacentHTML("beforebegin",gCarte())}};
draw();

// Seules Gemini et ElevenLabs restent : plus de voix du téléphone ni de fichiers .pth
const gOptions=c=>GVOIX.map(v=>`<option${v==c?" selected":""}>${v}</option>`).join("");
const gSons={};let gLecture=null;
async function gEcouter(b){const v=b.previousElementSibling.value;if(!gCle())return say("Colle d’abord ta clé Gemini à l’étape Voix.");gLecture?.pause();
try{if(!gSons[v]){say("Préparation de la voix…");const o=await gDemande({noms:new Map([["ESSAI",0]]),l:[{nom:"ESSAI",t:"Salut ! Voilà à quoi ressemble ma voix dans ton épisode."}]},v);gSons[v]=URL.createObjectURL(new Blob([entete(o.length),o],{type:"audio/wav"}))}
gLecture=new Audio(gSons[v]);await gLecture.play();say("")}catch(e){say(e instanceof TypeError?"Pas de connexion à Gemini.":e.message)}}
function gFicheVoix(i,v){const p=persos()[i];p.gv=v;delete(D().gemini||{})[p.nom.toUpperCase()];wav=null;save()}
reglages=()=>"";
suivant=()=>{D().n=1;go("sp")};
const drawSeules=draw;
draw=function(){drawSeules();const v=$("#v");
v.querySelectorAll('button[onclick="gratuit()"],button[onclick="go(\'voix\')"]').forEach(b=>b.remove());
if(S.p=="persos")v.querySelectorAll(".card").forEach((c,i)=>{const s=c.querySelector("select"),p=persos()[i];if(s&&p)s.outerHTML=`<select aria-label="Voix Gemini" onchange="gFicheVoix(${i},this.value)">${gOptions(p.gv||gVoix(p.nom.toUpperCase(),i+1))}</select><button class="g" onclick="gEcouter(this)">▶ Écouter la voix</button>`})};
draw();
