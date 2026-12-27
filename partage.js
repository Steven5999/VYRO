// Partage automatique entre téléphones : un gist GitHub secret, un fichier par téléphone (donc aucun conflit).
// Partent : épisodes (titres, scripts, liens, stats, dates), personnages, noms des voix et objectif.
// Restent sur le téléphone : vidéos, sons, fichiers .pth et clés d'API.
const PT=(()=>{try{return JSON.parse(localStorage.vyroPartage)}catch(e){return{}}})();delete PT.autres;
const ptGarder=()=>{try{localStorage.vyroPartage=JSON.stringify(PT)}catch(e){}};
let ptEtat="",ptOccupe=false;
async function ptApi(chemin,corps,methode){const r=await fetch("https://api.github.com"+chemin,{method:methode||"GET",cache:"no-store",headers:{Authorization:"Bearer "+PT.cle,Accept:"application/vnd.github+json"},body:corps&&JSON.stringify(corps)});
if(!r.ok)throw new Error(r.status);return r.json()}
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
async function ptGist(){if(PT.gist)return PT.gist;const l=(await ptApi("/gists?per_page=100")).filter(g=>g.description=="VYRO partage").sort((a,b)=>a.created_at<b.created_at?-1:1);
PT.gist=l.length?l[0].id:(await ptApi("/gists",{description:"VYRO partage",public:false,files:{"LISEZMOI.txt":{content:"Partage VYRO entre téléphones."}}},"POST")).id;ptGarder();return PT.gist}
async function ptSynchro(){if(!PT.cle||ptOccupe||document.hidden)return;ptOccupe=true;
try{const id=await ptGist(),moi=PT.moi+".json",g=await ptApi("/gists/"+id);let change=false;
for(const[nom,f]of Object.entries(g.files)){if(nom==moi||!nom.endsWith(".json"))continue;const texte=f.truncated?await(await fetch(f.raw_url,{cache:"no-store"})).text():f.content;try{if(ptFusion(JSON.parse(texte)))change=true}catch(e){}}
// on envoie après avoir reçu, pour que ce fichier contienne déjà tout
const envoi=JSON.stringify(ptPaquet()),ancien=g.files[moi];if(!ancien||ancien.truncated||ancien.content!==envoi)await ptApi("/gists/"+id,{files:{[moi]:{content:envoi}}},"PATCH");
const avant=ptEtat;PT.le=Date.now();ptGarder();ptEtat="";save();
if((change||avant)&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)&&["videos","profil","persos","voix","studio"].includes(S.p)){const y=scrollY;draw();scrollTo(0,y)}}
catch(e){ptEtat=e.message=="401"?"Clé refusée ou expirée : ajoute une nouvelle clé.":e.message=="403"||e.message=="404"?"La clé n’a pas la case « gist ».":"Pas de connexion, nouvel essai plus tard.";if(e.message=="404"){delete PT.gist;ptGarder()}}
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
if(!/^(ghp_|github_pat_)\w+$/.test(c))return say("Copie d’abord ta clé GitHub, puis touche ce bouton.");
PT.cle=c;delete PT.gist;PT.moi=PT.moi||Date.now().toString(36)+Math.random().toString(36).slice(2,8);ptGarder();if(A)A.copy(" ");ptEtat="Connexion…";draw();ptSynchro()}
function ptCouper(){if(!confirm("Arrêter le partage sur ce téléphone ?"))return;delete PT.cle;delete PT.gist;delete PT.le;ptEtat="";ptGarder();draw()}
const ptCarte=()=>`<div class="card"><b>Partage entre téléphones</b>`+(PT.cle?`<p>${ptEtat||(PT.le?"Activé · dernier échange le "+ttQuand(PT.le):"Activé")}</p><p>Les vidéos, les sons et les fichiers .pth restent sur chaque téléphone.</p><button onclick="ptSynchro()">Actualiser maintenant</button><button onclick="ptCouper()">Désactiver</button>`:`<p>Copie la clé GitHub (case « gist » seulement), puis touche le bouton. À faire une fois par téléphone.</p>${lien("Créer la clé","https://github.com/settings/tokens/new?scopes=gist&description=VYRO")}<button onclick="ptActiver()">Coller la clé et activer</button>`)+`</div>`;
const ptDraw=draw;
draw=function(){ptDraw();if(S.p=="profil")$("#v").insertAdjacentHTML("beforeend",ptCarte())};

setInterval(ptSynchro,6e4);
document.addEventListener("visibilitychange",ptSynchro);
draw();ptSynchro();
