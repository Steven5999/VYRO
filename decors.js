// Décors enregistrés et épisodes à choix
CHAMPS.push("lieu","choix");
const DECORS=[["L’école","une salle de classe en désordre, un tableau couvert de craie, des pupitres bancals"],
["L’épicerie","une petite boutique aux rayons trop remplis, avec une caisse qui sonne pour rien"],
["La mairie","un bureau pompeux, un grand drapeau délavé, des dossiers empilés jusqu’au plafond"],
["L’arrêt de bus","un abribus au bord d’une route enneigée, un banc et une poubelle qui déborde"],
["Le parc","une aire de jeux rouillée, des arbres, une mare avec un canard méfiant"],
["Le salon","un canapé affaissé, une télé allumée, des restes de repas sur la table basse"]];
const lieux=()=>D().lieux||(D().lieux=[]);
// les décors ajoutés remplacent un décor de base de même nom
const tousDecors=()=>[...lieux().map(l=>[l.nom,l.desc]),...DECORS.filter(([n])=>!lieux().some(l=>l.nom===n))];
const decor=()=>tousDecors().find(([n])=>n===D().lieu);
const lieuTouche=()=>{D().lieuxLe=Date.now();save()};
function ajouterDecor(){const nom=$("#dn").value.trim().slice(0,30),desc=$("#dd").value.trim();if(!nom||!desc)return say("Donne un nom et une description.");
const l=lieux(),x=l.find(x=>x.nom===nom);if(x)x.desc=desc;else l.push({nom,desc});D().lieu=nom;lieuTouche();draw()}
function retirerDecor(){const l=lieux(),i=l.findIndex(x=>x.nom===D().lieu);if(i<0)return;l.splice(i,1);D().lieu="";lieuTouche();draw()}
const texteDecor=()=>{const d=decor();return d?d[0]+" : "+d[1]:""};
const CHOIX="\n\nÉpisode à choix (cette règle remplace la chute) : arrête l’histoire juste avant la résolution, sur deux options claires. Termine par le NARRATEUR qui les annonce (« 1 : … ou 2 : … ») et demande de voter en commentaire avec 1 ou 2. Ne révèle pas la suite.";
const histoireDecor=histoire,videoDecor=video;
histoire=()=>histoireDecor()+(decor()?"\n\nDécor principal de la scène : "+texteDecor():"")+(D().choix?CHOIX:"");
video=()=>videoDecor()+(decor()?"\n\n## Décor\nGarde ce décor cohérent d’un plan à l’autre. "+texteDecor():"");
const viergeDecor=vierge;
vierge=()=>{viergeDecor();D().partie=0;D().lieu="";D().choix=false};
function carteDecor(){const d=D(),perso=lieux().some(l=>l.nom===d.lieu);
return`<div class="card"><select aria-label="Décor" onchange="D().lieu=this.value;save();draw()"><option value="">Décor libre</option>${tousDecors().map(([n])=>`<option${n===d.lieu?" selected":""}>${esc(n)}</option>`).join("")}</select>${decor()?`<p>${esc(decor()[1])}</p>`:""}${perso?`<button onclick="retirerDecor()">Retirer ce décor</button>`:""}
<details><summary>Nouveau décor</summary><input id="dn" aria-label="Nom du décor" placeholder="Nom"><input id="dd" aria-label="Description du décor" placeholder="Description"><button onclick="ajouterDecor()">Enregistrer le décor</button></details>
<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" style="width:22px;height:22px;margin:0;flex:none" ${d.choix?"checked":""} onchange="D().choix=this.checked;save()"> Épisode à choix : les abonnés votent 1 ou 2</label></div>`}
// après le vote : écrire la suite avec l’option gagnante
function suiteVote(i,n){const x=D().hist[i],lieu=(x.etat||{}).lieu;partie2(i);if(!D().partie)return;D().lieu=lieu||"";D().script+="\n\nLes abonnés ont voté pour l’option "+n+" : la suite doit suivre ce choix.";save();draw()}
const carteVote=ttCarte;
ttCarte=(x,i)=>carteVote(x,i).replace(`<button onclick="supprimer(${i})">`,((x.etat||{}).choix?`<button onclick="suiteVote(${i},1)">Vote : 1 gagne</button><button onclick="suiteVote(${i},2)">Vote : 2 gagne</button>`:"")+`<button onclick="supprimer(${i})">`);
const drawDecor=draw;
draw=function(){drawDecor();if(S.p=="sp"&&D().n==0&&!D().ed){const t=$("#t");if(t)t.insertAdjacentHTML("afterend",carteDecor())}};
// les décors suivent sur l’autre téléphone
const paquetDecor=ptPaquet,fusionDecor=ptFusion;
ptPaquet=()=>{const p=paquetDecor();for(const u of CREATEURS){const d=S.d[u]||{};p.d[u].lieux=d.lieux||[];p.d[u].lieuxLe=d.lieuxLe||0}return p};
ptFusion=p=>{let change=fusionDecor(p);for(const u of CREATEURS){const r=(p.d||{})[u];if(r&&r.lieuxLe>(ptDe(u).lieuxLe||0)){ptDe(u).lieux=r.lieux;ptDe(u).lieuxLe=r.lieuxLe;change=true}}return change};
draw();
