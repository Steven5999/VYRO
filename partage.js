// Partage automatique entre téléphones : un dossier Google Drive (via drive.gs), un fichier par téléphone (donc aucun conflit).
// Partent : épisodes (titres, scripts, liens, stats, dates), personnages, noms des voix et objectif.
// Restent sur le téléphone : vidéos, sons, fichiers .pth et clés d'API.
const PT=(()=>{try{return JSON.parse(localStorage.vyroPartage)}catch(e){return{}}})();delete PT.autres;
const ptGarder=()=>{try{localStorage.vyroPartage=JSON.stringify(PT)}catch(e){}};
let ptEtat="",ptOccupe=false;
// lien Drive fourni à la construction (secret DRIVE_URL) : rien à coller sur le téléphone
const PT_AUTO=typeof DRIVE=="string"&&DRIVE!=="";
if(PT_AUTO){PT.url=DRIVE;PT.moi=PT.moi||Date.now().toString(36)+Math.random().toString(36).slice(2,8);delete PT.cle;delete PT.gist;ptGarder()}
async function ptApi(contenu){const r=await fetch(PT.url,{method:"POST",cache:"no-store",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({moi:PT.moi,contenu})});
if(!r.ok)throw new Error(r.status);const j=await r.json();if(!j.vyro)throw new Error("lien");return j.fichiers}
const CREATEURS=["Steven","Ayron"],CHAMPS_EP=["id","at","t","s","titre","etat","tt_url","tt_stats","tt_jours","tt_le","tt_img","prevu","maj"];
// les suppressions sont notées pour se propager à l'autre téléphone
const suppr=()=>S.suppr||(S.suppr={});
const ptDe=u=>S.d[u]||(S.d[u]={n:0,idee:"",script:""});
function ptPaquet(){const p={objectif:S.objectif||0,objectifLe:S.objectifLe||0,suppr:suppr(),voix:(S.mesVoix||[]).map(v=>({id:v.id,nom:v.nom,base:v.base,dt:v.dt||0})),d:{}};
for(const u of CREATEURS){const d=S.d[u]||{};p.d[u]={hist:(d.hist||[]).map((x,i)=>{if(!x.id)x.id="e"+x.at.toString(36)+i;const e={};for(const c of CHAMPS_EP)e[c]=x[c];return e}),persos:(d.persos||[]).filter(q=>q.nom)}}return p}
const ptDate=x=>Math.max(x.at||0,x.maj||0);
function ptFusion(p){let change=false;const note=()=>change=true;
for(const[k,t]of Object.entries(p.suppr||{}))if(!(suppr()[k]>=t)){suppr()[k]=t;note()}
for(const u of CREATEURS){const r=(p.d||{})[u];if(!r)continue;const d=ptDe(u),h=d.hist||(d.hist=[]);
for(const e of r.hist||[]){if(!e.id||e.id===d.id||suppr()[e.id]>=ptDate(e))continue;const x=h.find(x=>x.id===e.id);
if(!x){h.push({...e});note();continue}
if(ptDate(e)>ptDate(x)){Object.assign(x,e);note()}
if((e.tt_le||0)>(x.tt_le||0)&&e.tt_url===x.tt_url){x.tt_stats=e.tt_stats;x.tt_le=e.tt_le;x.tt_jours={...x.tt_jours,...e.tt_jours};x.tt_img=e.tt_img||x.tt_img;note()}}
const l=d.persos||(d.persos=[]);
for(const q of r.persos||[]){const n=q.nom.toUpperCase(),x=l.find(x=>x.nom.toUpperCase()===n);if(suppr()["p:"+u+":"+n]>=(q.le||1))continue;
if(!x){l.push({...q});note()}else if((q.le||0)>(x.le||0)){Object.assign(x,q);note()}}
for(let i=h.length-1;i>=0;i--)if(h[i].id!==d.id&&suppr()[h[i].id]>=ptDate(h[i])){media("readwrite",s=>s.delete(u+"/"+h[i].id)).catch(()=>{});h.splice(i,1);note()}
for(let i=l.length-1;i>=0;i--)if(suppr()["p:"+u+":"+l[i].nom.toUpperCase()]>=(l[i].le||1)){l.splice(i,1);note()}
if(change)h.sort((a,b)=>b.at-a.at)}
const v=S.mesVoix||(S.mesVoix=[]);
for(const q of p.voix||[])if(!suppr()["v:"+q.id]&&!v.some(x=>x.id===q.id)){v.push({...q,pth:""});note()}
if(p.objectifLe>(S.objectifLe||0)){S.objectif=p.objectif;S.objectifLe=p.objectifLe;note()}
return change}
async function ptSynchro(){if(!PT.url||ptOccupe||document.hidden)return;ptOccupe=true;
try{const moi=PT.moi+".json",fichiers=await ptApi();let change=false;
for(const[nom,texte]of Object.entries(fichiers)){if(nom==moi||!nom.endsWith(".json"))continue;try{if(ptFusion(JSON.parse(texte)))change=true}catch(e){}}
// on envoie après avoir reçu, pour que ce fichier contienne déjà tout
const envoi=JSON.stringify(ptPaquet());if(fichiers[moi]!==envoi)await ptApi(envoi);
const avant=ptEtat;PT.le=Date.now();ptGarder();ptEtat="";save();
if((change||avant)&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)&&["videos","profil","persos","voix","studio"].includes(S.p)){const y=scrollY;draw();scrollTo(0,y)}}
catch(e){ptEtat="Drive injoignable : vérifie la connexion et le lien (accès « Tout le monde »)."}
ptOccupe=false}

// noter les changements et suppressions faits sur ce téléphone
const ptSupprimer=supprimer;
supprimer=async i=>{const d=D(),x=d.hist[i];if(!x.id)x.id="e"+x.at.toString(36)+i;const id=x.id,p=ptSupprimer(i);if(!d.hist.some(y=>y.id===id)){suppr()[id]=Date.now();save()}await p;ptSynchro()};
const ptLien=ttLien,ptPrevoir=ttPrevoir,ptAnnuler=ttAnnuler,ptPerso=changerPerso,ptSupPerso=supprimerPerso,ptSupVoix=supprimerVoix,ptObjectif=changerObjectif;
ttLien=(i,v)=>{D().hist[i].maj=Date.now();ptLien(i,v)};
ttPrevoir=(i,b)=>{D().hist[i].maj=Date.now();ptPrevoir(i,b)};
ttAnnuler=i=>{D().hist[i].maj=Date.now();ptAnnuler(i)};
changerPerso=(i,k,v)=>{const q=persos()[i],n=q.nom.toUpperCase();ptPerso(i,k,v);q.le=Date.now();if(n&&n!==q.nom.toUpperCase())suppr()["p:"+S.u+":"+n]=Date.now();save()};
supprimerPerso=i=>{const q=persos()[i];ptSupPerso(i);if(q.nom&&!persos().includes(q)){suppr()["p:"+S.u+":"+q.nom.toUpperCase()]=Date.now();save()}};
supprimerVoix=i=>{const x=voix()[i];ptSupVoix(i);if(!voix().includes(x)){suppr()["v:"+x.id]=Date.now();save()}};
changerObjectif=v=>{S.objectifLe=Date.now();ptObjectif(v);ptSynchro()};

async function ptActiver(){let c="";try{c=(A?A.paste():await navigator.clipboard.readText()).trim()}catch(e){}
if(!/^https:\/\/script\.google\.com\/[\w\/.-]+\/exec$/.test(c))return say("Copie d’abord le lien du script (il finit par /exec), puis touche ce bouton.");
PT.url=c;delete PT.cle;delete PT.gist;delete PT.le;PT.moi=PT.moi||Date.now().toString(36)+Math.random().toString(36).slice(2,8);ptGarder();if(A)A.copy(" ");ptEtat="Connexion…";draw();ptSynchro()}
function ptCouper(){if(!confirm("Arrêter le partage sur ce téléphone ?"))return;delete PT.url;delete PT.le;ptEtat="";ptGarder();draw()}
const ptCarte=()=>`<div class="card"><b>Partage via Google Drive</b>`+(PT.url?`<p>${ptEtat||(PT.le?"Activé · dernier échange le "+ttQuand(PT.le):"Activé")}</p><p>Les vidéos, les sons et les fichiers .pth restent sur chaque téléphone.</p><button onclick="ptSynchro()">Actualiser maintenant</button>${PT_AUTO?"":`<button onclick="ptCouper()">Désactiver</button>`}`:`<p>Copie le lien du script Drive (il finit par /exec), puis touche le bouton. Le même lien sur les deux téléphones.</p>${lien("Voir le script à installer","https://github.com/Steven5999/VYRO/blob/main/drive.gs")}<button onclick="ptActiver()">Coller le lien et activer</button>`)+`</div>`;
const ptDraw=draw;
draw=function(){ptDraw();if(S.p=="profil")$("#v").insertAdjacentHTML("beforeend",ptCarte())};

setInterval(ptSynchro,6e4);
document.addEventListener("visibilitychange",ptSynchro);
draw();ptSynchro();
