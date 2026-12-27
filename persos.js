// Fiches des personnages (une liste par créateur) et invité célèbre en parodie
CHAMPS.push("invite");
const persos=()=>D().persos||(D().persos=[]);
const persoVoix=nom=>{const p=S.u&&persos().find(p=>p.nom.toUpperCase()===nom);return p?p.voix:""};
const consignePersos=()=>{const l=persos().filter(p=>p.nom);return l.length?"\n\nPersonnages réguliers (garde leurs noms et leur caractère, emploie ceux qui servent l’histoire) :\n"+l.map(p=>"- "+p.nom+(p.caractere?" : "+p.caractere:"")).join("\n"):""};
const invite=()=>(D().invite||"").trim();
const PARODIE=n=>"crée un personnage de dessin animé original qui parodie « "+n+" » : nom inventé et transparent, quelques traits de caricature, dessiné dans le même style que les autres. C’est une fiction évidente : aucune vraie citation ou prétendue déclaration, rien d’humiliant, de sexuel ou d’accusateur, aucune publicité ni prise de position politique, et n’imite pas sa vraie voix.";
const histoirePersos=histoire,videoPersos=video;
histoire=()=>histoirePersos()+consignePersos()+(invite()?"\n\nInvité de l’épisode : "+PARODIE(invite()):"");
video=()=>videoPersos()+(invite()?"\n\n## Invité\nPour le personnage invité, "+PARODIE(invite()):"");

function ajouterPerso(){persos().push({nom:"",caractere:"",voix:""});save();draw()}
function changerPerso(i,k,v){persos()[i][k]=k=="nom"?v.trim().replace(/:/g,"").slice(0,24):v;save()}
function supprimerPerso(i){if(!confirm("Supprimer ce personnage ?"))return;persos().splice(i,1);save();draw()}
const pagePersos=()=>`<h1>Mes <b>personnages</b></h1><p>Ajoutés à chaque nouvelle histoire de ${S.u}.</p>`+persos().map((p,i)=>`<div class="card"><input aria-label="Nom" placeholder="Nom" value="${esc(p.nom)}" onchange="changerPerso(${i},'nom',this.value)"><input aria-label="Caractère" placeholder="Caractère (râleur, naïf…)" value="${esc(p.caractere)}" onchange="changerPerso(${i},'caractere',this.value)"><select aria-label="Voix" onchange="changerPerso(${i},'voix',this.value)"><option value="">Voix par défaut</option>${voix().map(v=>`<option value="${v.id}"${p.voix==v.id?" selected":""}>${esc(v.nom)}</option>`).join("")}</select><button onclick="supprimerPerso(${i})">Supprimer</button></div>`).join("")+`<button onclick="ajouterPerso()">+ Ajouter un personnage</button><button class="g" onclick="go('voix')">Mes voix</button><button class="g" onclick="go('studio')">Retour</button>`;

const drawPersos=draw;
draw=function(){drawPersos();const v=$("#v");
if(S.p=="persos"){v.innerHTML=pagePersos();return}
if(S.p=="studio")v.insertAdjacentHTML("beforeend",carte("Mes personnages","Noms, caractères et voix","go('persos')"));
if(S.p=="sp"&&D().n==0&&!D().ed){const t=$("#t");if(t)t.insertAdjacentHTML("afterend",`<input aria-label="Invité célèbre" placeholder="Invité célèbre, en parodie (facultatif)" value="${esc(D().invite)}" oninput="D().invite=this.value;saveTard()">`)}};
// un nouvel épisode repart sans invité
const viergePersos=vierge;
vierge=()=>{viergePersos();D().invite=""};
