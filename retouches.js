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

// Voix Gemini (étape Voix)
const GVOIX=["Charon","Kore","Puck","Leda","Fenrir","Aoede","Orus","Sulafat","Algenib","Zephyr","Achird","Gacrux","Iapetus","Despina","Enceladus","Laomedeia"];
// bibliothèque étendue de Gemini : chargée avec la clé, puis gardée sur le téléphone ([identifiant, nom affiché])
let gBiblio=[];try{gBiblio=JSON.parse(localStorage.vyroBiblio||"[]")}catch(e){}
const gOption=(v,t,c)=>`<option value="${esc(v)}"${v==c?" selected":""}>${esc(t)}</option>`;
const gOptions=c=>GVOIX.map(v=>gOption(v,v,c)).join("")+(gBiblio.length?`<optgroup label="Bibliothèque">${gBiblio.map(([v,t])=>gOption(v,t,c)).join("")}</optgroup>`:"")+(c&&!GVOIX.includes(c)&&!gBiblio.some(x=>x[0]==c)?gOption(c,c,c):"");
const gBouVoix=()=>`<button class="g" onclick="gCharger(this)">${gBiblio.length?"Actualiser":"Charger"} les voix en plus (${gBiblio.length})</button>`;
async function gCharger(b){const k=gCle();if(!k)return say("Ajoute une clé Gemini dans Profil > Mes API.");b.disabled=true;say("Chargement des voix…");
try{const l=new Map();let page="";do{const q=new URLSearchParams({type:"prebuilt",page_size:"1000"});for(const c of["fr-FR","fr-CA","fr-BE","fr-CH","en-US","en-GB"])q.append("language_code",c);if(page)q.set("page_token",page);
const r=await fetch("https://generativelanguage.googleapis.com/v1beta/voices?"+q,{headers:{"x-goog-api-key":k}});if(!r.ok)throw new Error("Gemini ne donne pas la liste des voix (erreur "+r.status+").");
const j=await r.json();for(const v of j.voices||[])if(v.id&&!GVOIX.includes(v.id))l.set(v.id,[v.display_name||v.displayName||v.id,v.language_code||v.languageCode,v.gender].filter(Boolean));page=j.next_page_token||j.nextPageToken||""}while(page&&l.size<3000);
if(!l.size)throw new Error("Gemini n’a renvoyé aucune voix en plus.");
const fr=x=>/^fr/i.test(x[1][1]||"")?0:1;gBiblio=[...l].sort((a,b)=>fr(a)-fr(b)).map(([id,[n,...d]])=>[id,d.length?n+" ("+d.join(", ")+")":n]);
try{localStorage.vyroBiblio=JSON.stringify(gBiblio)}catch(e){}draw();say(gBiblio.length+" voix en plus, les françaises en premier.")}
catch(e){b.disabled=false;say(e instanceof TypeError?"Pas de connexion à Gemini ("+e.message+").":e.message)}}
// les voix utilisent uniquement les clés Gemini de Mes API
localStorage.removeItem("vyroGemini");
const gCles=()=>{try{return[...new Set(JSON.parse(window.Android.clesGemini()).map(k=>k.replace(/[^\x21-\x7e]/g,"")).filter(Boolean))]}catch(e){return[]}};
const gCle=()=>gCles()[0]||"";
// une clé au quota est mise en pause, une clé refusée est écartée : la suivante prend le relais
const gRefusees=new Set();
function gPauses(){try{return JSON.parse(localStorage.vyroPauses||"{}")}catch(e){return{}}}
function gPause(k,s){const p=gPauses();p[k]=Date.now()+s*1000;localStorage.vyroPauses=JSON.stringify(p)}
const gFiche=nom=>persos().find(p=>p.nom.toUpperCase()===nom);
const gVoix=(nom,r)=>(D().gemini||{})[nom]||gFiche(nom)?.gv||GVOIX[r%GVOIX.length];
// chaque personnage d’un épisode rejoint « Mes personnages » avec sa voix (le narrateur n’en est pas un)
function gGarder(nom,v){if(nom=="NARRATEUR")return;let p=gFiche(nom);if(!p)persos().push(p={nom:nom[0]+nom.slice(1).toLowerCase(),caractere:"",voix:""});p.gv=v}
function gChoisir(i,v){const n=Object.keys(repliques().roles)[i];(D().gemini||(D().gemini={}))[n]=v;gGarder(n,v);save()}
const gBalises={laughs:"<laugh>",sighs:"<sigh>",whispers:"<whispers>",shouts:"<shout>",gasps:"<gasp>",crying:"<cry>","clears throat":"<throat-clearing>"};
const gTexte=t=>t.replace(/\[([^\]]*)\]/g,(_,b)=>gBalises[b.toLowerCase()]||"").trim();
// tout autre [..] change le style de la voix jusqu'au suivant ([normal] revient au style habituel)
function gMorceaux(t){const m=[];let s="",txt="";const finir=()=>{const v=txt.trim();if(v)m.push({t:v,s});txt=""};
t.split(/\[([^\]]*)\]/).forEach((x,i)=>{if(!(i%2))return txt+=x;const b=x.trim(),son=gBalises[b.toLowerCase()];if(son)return txt+=son;finir();s=b.toLowerCase()=="normal"?"":b});finir();return m}
// répliques qui se suivent, deux personnages au plus par demande : moins de demandes sur le quota gratuit
function gLots(l){if(S.gLigne)return l.filter(x=>gMorceaux(x.t).length).map(x=>({noms:new Map([[x.nom,x.r]]),l:gMorceaux(x.t).map(m=>({nom:x.nom,...m}))}));
const lots=[];for(const x of l)for(const{t,s}of gMorceaux(x.t)){let c=lots[lots.length-1];const studio=GVOIX.includes(gVoix(x.nom,x.r));
if(!c||(!c.noms.has(x.nom)&&(c.noms.size>1||!studio||!c.studio))||c.taille+t.length>1500)lots.push(c={noms:new Map(),l:[],taille:0,studio});c.noms.set(x.nom,x.r);c.l.push({nom:x.nom,t,s});c.taille+=t.length}return lots}
async function gDemande(lot,essaiVoix,refaire){const noms=[...lot.noms],duo=noms.length>1,voix=v=>GVOIX.includes(v)?{prebuiltVoiceConfig:{voiceName:v}}:{voice:v};
const corps={contents:[{role:"user",parts:lot.l.map(x=>{const style=[(gFiche(x.nom)?.caractere||"").trim(),x.s].filter(Boolean).join(", "),m={...(duo&&{speaker:x.nom}),...(style&&{style})};return duo||style?{text:x.t,speech_metadata:m}:{text:x.t}})}],generationConfig:{responseModalities:["AUDIO"],responseFormat:{audio:{mimeType:"AUDIO_L16",sampleRate:24000}},
speechConfig:duo?{multiSpeakerVoiceConfig:{speakerVoiceConfigs:noms.map(([n,r])=>({speaker:n,voiceConfig:voix(gVoix(n,r))}))}}:{voiceConfig:voix(essaiVoix||gVoix(...noms[0]))}}};
const cle=JSON.stringify(corps);if(!refaire){const garde=await gLire(cle);if(garde)return garde}
for(let essai=0;;){const p=gPauses(),bonnes=gCles().filter(k=>!gRefusees.has(k)),k=bonnes.find(k=>!(p[k]>Date.now()));
if(!bonnes.length)throw new Error("Gemini refuse toutes les clés : vérifie-les.");
if(!k){const s=Math.ceil((Math.min(...bonnes.map(k=>p[k]))-Date.now())/1000);
if(essai++<2&&s<=120){say("Limite par minute : nouvel essai dans "+s+" s…");await new Promise(f=>setTimeout(f,s*1000));continue}
throw new Error("Quota Gemini atteint : attends "+gDuree(s)+". Détails dans Mes API.")}
const rep=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":k},body:JSON.stringify(corps)});
const q=gNoter();
if(rep.status==429){const infos=(await rep.json().catch(()=>({}))).error?.details||[],v=infos.flatMap(x=>x.violations||[])[0],jour=/PerDay/i.test(v?.quotaId||""),s=Math.ceil(parseFloat(infos.find(x=>x.retryDelay)?.retryDelay)||30);
if(v?.quotaValue){q[jour?"maxJour":"maxMinute"]=+v.quotaValue;localStorage.vyroQuota=JSON.stringify(q)}
gPause(k,jour?gAvantMinuit():s);continue}
if(!rep.ok){const err=rep.status==400?JSON.stringify(await rep.json().catch(()=>({}))):"";
if(rep.status==401||rep.status==403||/API_KEY|API key/i.test(err)){gRefusees.add(k);continue}
throw new Error(rep.status==400?"Gemini refuse la demande.":"Erreur Gemini "+rep.status+".")}
const b=(await rep.json()).candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;if(!b)throw new Error("Gemini n’a pas renvoyé de son.");
const o=octets(b);const son=String.fromCharCode(...o.slice(0,4))=="RIFF"?o.slice(44):o;await gEcrire(cle,son);return son}}
// 3. les sons reçus restent sur le téléphone (150 au plus) : ni quota ni attente après une fermeture
const gCache=new Map();
const gBase=new Promise(ok=>{try{const r=indexedDB.open("vyroSons",1);r.onupgradeneeded=()=>r.result.createObjectStore("sons");r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch(e){ok(null)}});
const gReq=r=>new Promise(ok=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)});
async function gLire(k){if(gCache.has(k))return gCache.get(k);try{const db=await gBase,x=db&&await gReq(db.transaction("sons").objectStore("sons").get(k));return x?.son||null}catch(e){return null}}
async function gEcrire(k,son){gCache.set(k,son);try{const db=await gBase;if(!db)return;const st=()=>db.transaction("sons","readwrite").objectStore("sons");await gReq(st().put({son,t:Date.now()},k));
const cles=await gReq(st().getAllKeys());if(cles.length>150){const l=[];for(const c of cles)l.push([(await gReq(st().get(c))).t,c]);l.sort((a,b)=>a[0]-b[0]);for(const[,c]of l.slice(0,l.length-150))await gReq(st().delete(c))}}catch(e){}}
async function gGenerer(){if(occupe)return;const d=D(),{l}=repliques();if(!gCle())return say("Ajoute une clé Gemini dans Profil > Mes API.");if(!l.length)return say("Il manque le script.");
occupe=true;try{const lots=gLots(l),sons=[],silence=new Uint8Array(12000);for(const[i,lot]of lots.entries()){say("Voix Gemini : "+(i+1)+" / "+lots.length+"…");sons.push(await gDemande(lot),silence)}
const n=sons.reduce((a,s)=>a+s.length,0);if(d==D()){const{roles}=repliques();for(const x of l)gGarder(x.nom,gVoix(x.nom,roles[x.nom]));save();marques=null;wav=new Blob([entete(n),...sons],{type:"audio/wav"});if(S.p=="sp")draw();say("Voix prêtes. Écoute-les.")}}
catch(e){say(e instanceof TypeError?"Pas de connexion à Gemini ("+e.message+").":e.message)}occupe=false}
let gOuvert=false;
function gCarte(){const{roles}=repliques(),r=Object.entries(roles),petit="margin:0;min-height:44px;";
return`<div class="card" style="padding:10px 12px"><button onclick="gGenerer()" style="margin:0">Générer avec Gemini</button><details ${gOuvert||!gCle()?"open":""} ontoggle="gOuvert=this.open"><summary style="padding-top:10px;cursor:pointer;font-weight:800">Voix (${r.length}) et clés (${gCles().length})</summary>${gBouVoix()}${r.map(([n,x],i)=>`<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(n)}</b><select aria-label="Voix de ${esc(n)}" style="${petit}width:45%" onchange="gChoisir(${i},this.value)">${gOptions(gVoix(n,x))}</select><button class="g" aria-label="Écouter la voix de ${esc(n)}" style="${petit}width:48px;flex:none;padding:0" onclick="gEcouter(this)">▶</button></div>`).join("")}<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" style="width:22px;height:22px;margin:0;flex:none" ${S.gLigne?"checked":""} onchange="S.gLigne=this.checked;save();draw()"> Réplique par réplique (plus de quota)</label>${S.gLigne?gListe():""}<button class="g" onclick="go('api')" style="margin-top:10px">Clés Gemini : Mes API</button></details></div>`}
const drawVoix=draw;
draw=function(){drawVoix();if(S.p=="sp"&&D().n==1&&!D().ed&&repliques().l.length){const b=$('#v button[onclick="unParUn()"]');b?.insertAdjacentHTML("beforebegin",gCarte())}};

// Seules Gemini et ElevenLabs restent : plus de voix du téléphone ni de fichiers .pth
// un seul essai de voix à la fois : ▶ charge puis joue, ❚❚ met en pause, un autre ▶ coupe le précédent
document.head.insertAdjacentHTML("beforeend","<style>.charge::after{content:'';display:inline-block;width:18px;height:18px;border:3px solid currentColor;border-right-color:transparent;border-radius:50%;vertical-align:middle;animation:gTourne .8s linear infinite}@keyframes gTourne{to{transform:rotate(360deg)}}</style>");
const gSons={};let gLecture=null,gBouton=null,gVoixEnCours="";
function gIcone(b,etat){b.classList.toggle("charge",etat=="charge");b.setAttribute("aria-busy",etat=="charge");
b.textContent=etat=="charge"?"":etat=="joue"?b.dataset.repos.replace("▶","❚❚"):b.dataset.repos}
function gStop(){gLecture?.pause();gLecture=null;if(gBouton)gIcone(gBouton,"repos");gBouton=null}
function gSon(v){return gSons[v]||(gSons[v]=gDemande({noms:new Map([["ESSAI",0]]),l:[{nom:"ESSAI",t:"Salut ! Voilà à quoi ressemble ma voix dans ton épisode."}]},v).then(o=>URL.createObjectURL(new Blob([entete(o.length),o],{type:"audio/wav"}))).catch(e=>{delete gSons[v];throw e}))}
async function gEcouter(b){const v=b.previousElementSibling.value;if(!gCle())return say("Ajoute une clé Gemini dans Profil > Mes API.");b.dataset.repos||=b.textContent;
if(b==gBouton&&v==gVoixEnCours){if(!gLecture)return gStop();
if(gLecture.paused){couper();gIcone(b,"joue");return gLecture.play()}gLecture.pause();return gIcone(b,"repos")}
gStop();couper();gBouton=b;gVoixEnCours=v;gIcone(b,"charge");const encore=()=>gBouton==b&&gVoixEnCours==v;
try{const url=await gSon(v);if(!encore())return;const a=new Audio(url);a.onended=()=>gIcone(b,"repos");await a.play();if(!encore())return a.pause();gLecture=a;gIcone(b,"joue")}
catch(e){if(!encore())return;gStop();say(e instanceof TypeError?"Pas de connexion à Gemini ("+e.message+").":e.message)}}
// le lecteur de l’épisode coupe l’essai, et un changement de page aussi
document.addEventListener("play",gStop,true);
const drawEcoute=draw;
draw=function(){drawEcoute();if(gBouton&&!gBouton.isConnected)gStop()};
function gFicheVoix(i,v){const p=persos()[i];p.gv=v;delete(D().gemini||{})[p.nom.toUpperCase()];wav=null;save()}
reglages=()=>"";
suivant=()=>{D().n=1;go("sp")};
const drawSeules=draw;
draw=function(){drawSeules();const v=$("#v");
v.querySelectorAll('button[onclick="gratuit()"],button[onclick="go(\'voix\')"]').forEach(b=>b.remove());
if(S.p=="persos")v.querySelector("h1")?.insertAdjacentHTML("afterend",gBouVoix());
if(S.p=="persos")v.querySelectorAll(".card").forEach((c,i)=>{const s=c.querySelector("select"),p=persos()[i];if(s&&p)s.outerHTML=`<select aria-label="Voix Gemini" onchange="gFicheVoix(${i},this.value)">${gOptions(p.gv||gVoix(p.nom.toUpperCase(),i+1))}</select><button class="g" onclick="gEcouter(this)">▶ Écouter la voix</button>`})};

const gListe=()=>gLots(repliques().l).map((x,i)=>`<div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span style="flex:1;min-width:0;font-size:14px"><b>${esc(x.l[0].nom)}</b> : ${esc(x.l.map(m=>(m.s?"["+m.s+"] ":"")+m.t).join(" "))}</span><button class="g" aria-label="Refaire cette réplique" style="margin:0;min-height:44px;width:48px;flex:none;padding:0" onclick="gRefaire(${i})">↻</button></div>`).join("");
async function gRefaire(i){if(occupe)return;if(!gCle())return say("Ajoute une clé Gemini dans Profil > Mes API.");const lot=gLots(repliques().l)[i];if(!lot)return;occupe=true;let ok=false;
try{say("Nouvelle prise…");await gDemande(lot,0,true);ok=true}catch(e){say(e instanceof TypeError?"Pas de connexion à Gemini ("+e.message+").":e.message)}occupe=false;if(ok)await gGenerer()}

// 4. bibliothèque d’idées, à l’étape Script (une par créateur)
const idees=()=>D().biblio||(D().biblio=[]);
function garderIdee(){const c=$("#idee"),t=c.value.trim();if(!t)return say("Écris d’abord ton idée.");idees().unshift(t);save();draw();say("Idée gardée.")}
function prendreIdee(i){const d=D();saisir((d.script||"").trim()?d.script+"\n"+idees()[i]:idees()[i]);save();draw();say("Idée ajoutée au texte.")}
function oterIdee(i){idees().splice(i,1);save();draw()}
let ideesOuvertes=false;
const carteIdees=()=>`<div class="card" style="padding:10px 12px"><details ${ideesOuvertes?"open":""} ontoggle="ideesOuvertes=this.open"><summary style="cursor:pointer;font-weight:800">Mes idées (${idees().length})</summary><input id="idee" aria-label="Nouvelle idée" placeholder="Nouvelle idée"><button onclick="garderIdee()">Garder</button>${idees().map((t,i)=>`<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><span style="flex:1;min-width:0">${esc(t)}</span><button class="g" style="margin:0;min-height:44px;width:auto;flex:none;padding:0 14px" onclick="prendreIdee(${i})">Utiliser</button><button class="g" aria-label="Supprimer l’idée" style="margin:0;min-height:44px;width:44px;flex:none;padding:0" onclick="oterIdee(${i})">✕</button></div>`).join("")}</details></div>`;
const drawIdees=draw;
draw=function(){drawIdees();if(S.p=="sp"&&D().n==0&&!D().ed)$("#v").insertAdjacentHTML("beforeend",carteIdees())};

// liste noire : le champ « Gags passés » existant devient une interdiction (synchronisé comme avant)
const gags=()=>(D().gags||"").split("\n").map(g=>g.trim()).filter(Boolean);
const histoireGags=histoire;
histoire=()=>histoireGags().replace("Gags déjà faits (tu peux y faire un clin d’œil, sans les refaire à l’identique) :","Liste noire : ces gags ont déjà été utilisés. N’en reprends aucun, même reformulé ou en clin d’œil :");
let gagsOuverts=false;
function noterGag(){const t=$("#gag").value.trim();if(!t)return say("Écris d’abord le gag.");changerGags([t,...gags()].join("\n"));draw();say("Gag interdit.")}
function oterGag(i){const l=gags();l.splice(i,1);changerGags(l.join("\n"));draw()}
const carteGags=()=>`<div class="card" style="padding:10px 12px"><details ${gagsOuverts?"open":""} ontoggle="gagsOuverts=this.open"><summary style="cursor:pointer;font-weight:800">Liste noire de gags (${gags().length})</summary><input id="gag" aria-label="Gag déjà utilisé" placeholder="Gag déjà utilisé"><button onclick="noterGag()">Interdire</button>${gags().map((t,i)=>`<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><span style="flex:1;min-width:0">${esc(t)}</span><button class="g" aria-label="Autoriser à nouveau" style="margin:0;min-height:44px;width:44px;flex:none;padding:0" onclick="oterGag(${i})">✕</button></div>`).join("")}</details></div>`;
const drawGags=draw;
draw=function(){drawGags();const v=$("#v");if(S.p=="sp"&&D().n==0&&!D().ed)v.insertAdjacentHTML("beforeend",carteGags());
if(S.p=="persos"){const t=v.querySelector('textarea[aria-label="Gags passés"]'),b=t?.parentNode.querySelector("b");if(b)b.textContent="Liste noire de gags"}};
// suivi du quota : Google ne donne pas le reste, on compte les demandes faites par ce téléphone
const gHeure=()=>Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).map(p=>[p.type,p.value]));
const gJour=()=>{const h=gHeure();return h.year+"-"+h.month+"-"+h.day};
const gAvantMinuit=()=>{const h=gHeure();return 86400-h.hour*3600-h.minute*60-h.second};
const gDuree=s=>s>=3600?Math.floor(s/3600)+" h "+Math.floor(s%3600/60)+" min":s>=60?Math.floor(s/60)+" min "+s%60+" s":s+" s";
function gQuota(){let q={};try{q=JSON.parse(localStorage.vyroQuota||"{}")}catch(e){}if(q.jour!=gJour())q={jour:gJour(),n:0,maxJour:q.maxJour,maxMinute:q.maxMinute};return q}
function gNoter(){const q=gQuota();q.n++;localStorage.vyroQuota=JSON.stringify(q);return q}
function gSuivi(){const q=gQuota(),p=gPauses();
const l=gCles().map((k,i)=>{const s=Math.ceil(((p[k]||0)-Date.now())/1000);return"<p>Clé "+(i+1)+" (…"+esc(k.slice(-4))+") : <b>"+(gRefusees.has(k)?"refusée":s>0?"attends "+gDuree(s):"prête")+"</b></p>"}).join("");
return`<b>Quota Gemini (voix)</b><p>Demandes aujourd’hui depuis ce téléphone : <b>${q.n}</b></p><p>${q.maxJour?"Limite par jour et par projet Google : <b>"+q.maxJour+"</b>":"Limite pas encore connue : elle s’affiche quand Google la signale."}</p>${l||"<p>Aucune clé Gemini.</p>"}<p>Remise à zéro du jour dans ${gDuree(gAvantMinuit())}.</p>`}
const drawQuota=draw;
draw=function(){drawQuota();if(S.p=="api")$("#v").insertAdjacentHTML("beforeend",`<div class="card" id="gq">${gSuivi()}</div>`+lien("Voir le quota dans AI Studio","https://aistudio.google.com/rate-limit"))};
setInterval(()=>{const c=$("#gq");if(c)c.innerHTML=gSuivi()},1000);
// étape Édition : chaque catégorie repliée, et la photo de profil comme miniature de la vidéo
const edOuvertes=new Set();
const drawEdition=draw;
draw=function(){fermerOutro();drawEdition();if(S.p!="sp"||D().n!=2||!D().ed)return;const v=$("#v"),film=$("#film");
if(film&&D().photo)film.poster=D().photo;
v.querySelectorAll(":scope>.card").forEach(c=>{const b=c.querySelector(":scope>b"),nom=b?b.textContent:c.querySelector("input[type=range]")?"Volume et fondus":"";if(!nom)return;
const d=document.createElement("details"),t=document.createElement("summary");b?.remove();t.textContent=nom;t.style.cssText="font-weight:800;cursor:pointer;min-height:28px";
d.append(t,...c.childNodes);d.open=edOuvertes.has(nom);d.ontoggle=()=>d.open?edOuvertes.add(nom):edOuvertes.delete(nom);c.style.padding="10px 14px";c.style.marginTop="8px";c.append(d)})};
// « Voir l’outro » l’affiche en grand par-dessus l’écran ; toucher pour fermer
function fermerOutro(){const o=$("#grand");if(!o)return false;apercu++;o.remove();return true}
voirOutro=async()=>{fermerOutro();await document.fonts.load("40px Luckiest");
document.body.insertAdjacentHTML("beforeend",`<div id="grand" role="dialog" aria-label="Outro" onclick="fermerOutro()" style="position:fixed;inset:0;z-index:99;background:rgba(0,0,30,.92);display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;color:#fff"><canvas width="540" height="960" style="width:min(94vw,48vh);aspect-ratio:9/16;border-radius:18px"></canvas><span>Toucher pour fermer</span></div>`);
const c=$("#grand canvas"),g=c.getContext("2d"),n=++apercu,t0=performance.now();
const image=()=>{if(n!=apercu||!c.isConnected)return;const t=(performance.now()-t0)/1000;dessineOutro(g,c.width,c.height,Math.min(t,DUREE));if(t<DUREE)requestAnimationFrame(image)};image()};
const retourAvant=retour;
retour=()=>fermerOutro()||retourAvant();
// « Mes vidéos » : le téléphone ne calcule que les cartes visibles à l’écran
document.head.insertAdjacentHTML("beforeend","<style>#v.liste>.card{content-visibility:auto;contain-intrinsic-size:auto 170px}</style>");
const drawFluide=draw;
draw=function(){drawFluide();$("#v").classList.toggle("liste",S.p=="videos")};
// un seul affichage, une fois tout déclaré
draw();
