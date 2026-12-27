// Partage automatique entre téléphones : un gist GitHub secret, un fichier par téléphone (donc aucun conflit).
// Seuls les titres, liens TikTok, stats, dates prévues et l'objectif partent. Ni vidéos, ni scripts, ni clés d'API.
const PT=(()=>{try{return JSON.parse(localStorage.vyroPartage)}catch(e){return{}}})();
const ptGarder=()=>{try{localStorage.vyroPartage=JSON.stringify(PT)}catch(e){}};
let ptEtat="",ptOccupe=false;
async function ptApi(chemin,corps,methode){const r=await fetch("https://api.github.com"+chemin,{method:methode||"GET",cache:"no-store",headers:{Authorization:"Bearer "+PT.cle,Accept:"application/vnd.github+json"},body:corps&&JSON.stringify(corps)});
if(!r.ok)throw new Error(r.status);return r.json()}
const ptPaquet=()=>({objectif:S.objectif||0,objectifLe:S.objectifLe||0,videos:["Steven","Ayron"].flatMap(u=>((S.d[u]||{}).hist||[]).filter(x=>x.tt_url||x.prevu).map(x=>({u,t:String(x.t||"").slice(0,60),tt_url:x.tt_url||"",tt_stats:x.tt_stats,tt_jours:x.tt_jours,tt_le:x.tt_le||0,prevu:x.prevu||0})))});
async function ptGist(){if(PT.gist)return PT.gist;const l=(await ptApi("/gists?per_page=100")).filter(g=>g.description=="VYRO partage").sort((a,b)=>a.created_at<b.created_at?-1:1);
PT.gist=l.length?l[0].id:(await ptApi("/gists",{description:"VYRO partage",public:false,files:{"LISEZMOI.txt":{content:"Partage VYRO entre téléphones."}}},"POST")).id;ptGarder();return PT.gist}
async function ptSynchro(){if(!PT.cle||ptOccupe||document.hidden)return;ptOccupe=true;
try{const id=await ptGist(),moi=PT.moi+".json",g=await ptApi("/gists/"+id),envoi=JSON.stringify(ptPaquet());
if(!g.files[moi]||g.files[moi].content!==envoi)await ptApi("/gists/"+id,{files:{[moi]:{content:envoi}}},"PATCH");
const autres=[];let obj=S.objectifLe||0,change=false;
for(const[nom,f]of Object.entries(g.files)){if(nom==moi||!nom.endsWith(".json"))continue;try{const p=JSON.parse(f.content);autres.push(...p.videos);if(p.objectifLe>obj){obj=S.objectifLe=p.objectifLe;S.objectif=p.objectif;change=true}}catch(e){}}
if(JSON.stringify(autres)!=JSON.stringify(PT.autres||[])){PT.autres=autres;change=true}
const avant=ptEtat;PT.le=Date.now();ptGarder();ptEtat="";if(change)save();
if(change||avant){if(!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)&&(S.p=="videos"||S.p=="profil")){const y=scrollY;draw();scrollTo(0,y)}}}
catch(e){ptEtat=e.message=="401"?"Clé refusée ou expirée : ajoute une nouvelle clé.":e.message=="403"||e.message=="404"?"La clé n’a pas la case « gist ».":"Pas de connexion, nouvel essai plus tard.";if(e.message=="404"){delete PT.gist;ptGarder()}}
ptOccupe=false}

// les vidéos de l'autre téléphone comptent dans les totaux, le calendrier et le bilan
videosDe=u=>{const l=((S.d[u]||{}).hist||[]),vus=new Set(l.map(x=>x.tt_url).filter(Boolean)),r=[];
for(const x of PT.autres||[]){if(x.u!=u||(x.tt_url&&vus.has(x.tt_url)))continue;if(x.tt_url)vus.add(x.tt_url);r.push(x)}return l.concat(r)};
const ptTotaux=ttTotaux,ptCalendrier=ttCalendrier;
ttTotaux=()=>ptTotaux(videosDe(S.u));
ttCalendrier=()=>ptCalendrier(videosDe(S.u));
const ptRecu=ttRecu;
ttRecu=(u,s)=>{if(s&&s.vues!==undefined)for(const x of PT.autres||[])if(x.tt_url===u){x.tt_stats=s;x.tt_le=Date.now();ttNoter(x,+s.vues)}ptRecu(u,s)};
const ptObjectif=changerObjectif;
changerObjectif=v=>{S.objectifLe=Date.now();ptObjectif(v);ptSynchro()};

function ptActiver(){const c=$("#ptc").value.trim();if(!/^(ghp_|github_pat_)\w+$/.test(c))return say("Colle la clé GitHub (elle commence par ghp_).");
PT.cle=c;delete PT.gist;PT.moi=PT.moi||Date.now().toString(36)+Math.random().toString(36).slice(2,8);ptGarder();ptEtat="Connexion…";draw();ptSynchro()}
function ptCouper(){if(!confirm("Arrêter le partage sur ce téléphone ?"))return;delete PT.cle;delete PT.autres;delete PT.gist;delete PT.le;ptEtat="";ptGarder();draw()}
const ptCarte=()=>`<div class="card"><b>Partage entre téléphones</b>`+(PT.cle?`<p>${ptEtat||(PT.le?"Activé · dernier échange le "+ttQuand(PT.le):"Activé")}</p><button onclick="ptSynchro()">Actualiser maintenant</button><button onclick="ptCouper()">Désactiver</button>`:`<p>Crée une clé GitHub avec seulement la case « gist », puis colle la même clé sur les deux téléphones.</p>${lien("Créer la clé","https://github.com/settings/tokens/new?scopes=gist&description=VYRO")}<input id="ptc" type="password" autocomplete="off" aria-label="Clé GitHub" placeholder="Colle la clé ici"><button onclick="ptActiver()">Activer le partage</button>`)+`</div>`;
const ptDraw=draw;
draw=function(){ptDraw();if(S.p=="profil")$("#v").insertAdjacentHTML("beforeend",ptCarte())};

setInterval(ptSynchro,6e4);
document.addEventListener("visibilitychange",ptSynchro);
draw();ptSynchro();
