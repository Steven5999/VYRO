// Célébrités enregistrées : si leur nom est dans l'idée, elles jouent dans l'épisode (en parodie)
const celebres=()=>D().celebres||(D().celebres=[]);
const citees=()=>{const t=" "+(D().idee||"").toLowerCase()+" ";return celebres().filter(n=>n!==invite()&&new RegExp("[^a-zà-ÿ0-9]"+n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[^a-zà-ÿ0-9]").test(t))};
const repliquesCel=()=>D().repCel||(D().repCel={});
const consigneRepliques=n=>{const r=(repliquesCel()[n]||"").trim(),j=n===invite()||citees().includes(n);return r&&j?"\n\nRépliques du personnage qui parodie « "+n+" » (sous son nom inventé, une par ligne, mot pour mot dans le script). Écarte celles qui sont humiliantes, sexuelles, accusatrices, politiques ou publicitaires :\n"+r:""};
// fiche d'une célébrité : nom dans l'épisode, voix Gemini, image
const fichesCel=()=>D().fichesCel||(D().fichesCel={});
const ficheCel=n=>fichesCel()[n]||(fichesCel()[n]={});
const pseudo=n=>(fichesCel()[n]?.pseudo||"Faux "+n).slice(0,24).trim();
const enScene=()=>celebres().filter(n=>n===invite()||citees().includes(n));
const consigneCelebres=()=>citees().map(n=>"\n\nInvité de l’épisode : "+PARODIE(n)).join("")+enScene().map(n=>"\n\nLe personnage qui parodie « "+n+" » s’appelle exactement « "+pseudo(n)+" » (dans le script : "+pseudo(n).toUpperCase()+" : réplique).").join("")+celebres().map(consigneRepliques).join("");
const histoireCel=histoire,videoCel=video;
histoire=()=>histoireCel()+consigneCelebres();
video=()=>videoCel()+consigneCelebres();
function ajouterCelebre(){const n=$("#cel").value.trim().slice(0,40);if(n&&!celebres().includes(n)){celebres().push(n);save();draw()}}
function retirerCelebre(i){const n=celebres()[i];delete repliquesCel()[n];delete fichesCel()[n];celebres().splice(i,1);save();draw()}
function pseudoCel(i,v){ficheCel(celebres()[i]).pseudo=v.replace(/[:*]/g,"").trim().slice(0,24);save();draw()}
function voixCel(i,v){const n=celebres()[i];ficheCel(n).gv=v;delete(D().gemini||{})[pseudo(n).toUpperCase()];wav=null;save()}
async function imageCel(i,f){if(!f)return;const n=celebres()[i];try{const m=await createImageBitmap(f),k=Math.min(1,768/Math.max(m.width,m.height)),c=document.createElement("canvas");
c.width=Math.round(m.width*k);c.height=Math.round(m.height*k);const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(m,0,0,c.width,c.height);
ficheCel(n).image=c.toDataURL("image/jpeg",.85);save();draw();say("Image enregistrée.")}catch(e){say("Choisis un fichier image.")}}
function oterImageCel(i){delete ficheCel(celebres()[i]).image;save();draw()}

// la voix choisie sur la fiche s'applique au rôle, sans l'ajouter à « Mes personnages »
const celDe=nom=>celebres().find(n=>pseudo(n).toUpperCase()===nom);
function voixDesCelebres(){for(const n of celebres()){const v=fichesCel()[n]?.gv;if(v)(D().gemini||(D().gemini={}))[pseudo(n).toUpperCase()]=v}}
const gLotsCel=gLots,gCarteCel=gCarte,gGarderCel=gGarder,gChoisirCel=gChoisir;
gLots=l=>{voixDesCelebres();return gLotsCel(l)};
gCarte=()=>{voixDesCelebres();return gCarteCel()};
gGarder=(nom,v)=>{if(!celDe(nom))gGarderCel(nom,v)};
gChoisir=(i,v)=>{const n=celDe(Object.keys(repliques().roles)[i]);if(n)ficheCel(n).gv=v;gChoisirCel(i,v)};

// l'image part avec l'épisode, comme les images de référence des personnages
const referencesCel=references;
references=()=>{const roles=repliques().roles,ecrit=repliques().l.length;
return referencesCel().concat(celebres().filter(n=>fichesCel()[n]?.image&&(ecrit?pseudo(n).toUpperCase() in roles:enScene().includes(n))).map(n=>({nom:pseudo(n)+" (parodie : en faire une caricature dessinée, jamais la photo collée ni un rendu réaliste)",image:fichesCel()[n].image})))};

// les 30 voix Gemini
for(const v of ["Callirrhoe","Autonoe","Umbriel","Algieba","Erinome","Rasalgethi","Achernar","Alnilam","Schedar","Pulcherrima","Zubenelgenubi","Vindemiatrix","Sadachbia","Sadaltager"])if(!GVOIX.includes(v))GVOIX.push(v);

const celOuvertes=new Set();
function carteCel(n,i){const f=fichesCel()[n]||{};
return`<div class="card" style="padding:12px 14px"><details ${celOuvertes.has(n)?"open":""} ontoggle="this.open?celOuvertes.add(celebres()[${i}]):celOuvertes.delete(celebres()[${i}])"><summary style="display:flex;align-items:center;gap:12px;cursor:pointer;font-weight:800;font-size:18px">${f.image?`<img src="${f.image}" alt="" style="flex:none;width:52px;height:52px;border-radius:14px;object-fit:cover">`:""}<span style="min-width:0;overflow-wrap:anywhere">${esc(n)}</span></summary>${f.image?`<img src="${f.image}" alt="" style="display:block;width:96px;height:96px;margin:10px auto;border-radius:14px;object-fit:cover">`:""}<button onclick="this.nextElementSibling.click()">${f.image?"Changer":"Joindre"} l’image</button><input type="file" accept="${A?"text/*":"image/*"}" hidden onchange="imageCel(${i},this.files[0])">${f.image?`<button onclick="oterImageCel(${i})">Retirer l’image</button>`:""}
<input aria-label="Nom dans l’épisode" placeholder="Nom dans l’épisode" value="${esc(pseudo(n))}" onchange="pseudoCel(${i},this.value)">
<select aria-label="Voix Gemini" onchange="voixCel(${i},this.value)"><option value="">Voix automatique</option>${gOptions(f.gv)}</select><button class="g" onclick="if(this.previousElementSibling.value)gEcouter(this);else say('Choisis d’abord une voix.')">▶ Écouter la voix</button>
<textarea aria-label="Répliques" placeholder="Ses répliques, une par ligne (facultatif)" rows="3" onchange="repliquesCel()[celebres()[${i}]]=this.value;save()">${esc(repliquesCel()[n]||"")}</textarea><button onclick="retirerCelebre(${i})">Retirer</button></details></div>`}
const drawCel=draw;
draw=function(){drawCel();const v=$("#v");
if(S.p=="persos")v.insertAdjacentHTML("beforeend",`<h1>Personnages <b>célèbres</b></h1><p>Écris leur nom dans l’idée : ils jouent dans l’épisode, en caricature.</p>`+celebres().map(carteCel).join("")+`<input id="cel" aria-label="Nom" placeholder="Ex. Inoxtag"><button onclick="ajouterCelebre()">+ Ajouter</button>`);};

// cartes repliées : un toucher sur le titre les ouvre
const plis=new Set(),A_PLIER=["Relations","Météo de la ville","Partage via Google Drive","Liste noire de gags"];
function plier(){for(const c of $("#v").querySelectorAll(":scope>.card")){if(c.querySelector(":scope>details>summary.pli"))continue;
const b=c.querySelector(":scope>b"),decorC=c.querySelector(':scope>select[aria-label="Décor"]'),nom=decorC?(D().lieu||"Décor libre"):b?.textContent;
if(!decorC&&!A_PLIER.includes(nom))continue;const cle=decorC?"decor":nom,d=document.createElement("details"),s=document.createElement("summary");
s.className="pli";s.textContent=nom;s.style.cssText="font-weight:800;cursor:pointer;min-height:28px";b?.remove();d.append(s,...c.childNodes);
d.open=plis.has(cle);d.ontoggle=()=>d.open?plis.add(cle):plis.delete(cle);c.style.padding="10px 14px";c.append(d)}}
const drawPlis=draw;
draw=function(){drawPlis();plier()};

// nouveau trophée : fenêtre de fête
document.head.insertAdjacentHTML("beforeend","<style>#fete{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;background:rgba(0,0,30,.85);overflow:hidden}#fete .boite{position:relative;z-index:1;width:min(84vw,340px);max-height:80vh;overflow:auto;padding:24px;border-radius:28px;background:#fff;color:#0a1a66;text-align:center;animation:fPop .6s cubic-bezier(.2,1.6,.4,1) both}#fete p,#fete p b{color:#0a1a66}#fete button{background:#0a2be0;color:#fff}#fete .prix{font-size:72px;animation:fSaut 1s ease-in-out infinite}#fete i{position:absolute;top:-20px;width:10px;height:16px;animation:fChute linear infinite}@keyframes fPop{from{transform:scale(0) rotate(-12deg)}}@keyframes fSaut{50%{transform:translateY(-14px) scale(1.15) rotate(8deg)}}@keyframes fChute{to{transform:translateY(110vh) rotate(720deg)}}@media (prefers-reduced-motion:reduce){#fete *{animation:none!important}#fete i{display:none}}</style>");
function feter(l){const couleurs=["#ffd60a","#ff375f","#32d74b","#0a84ff","#bf5af2"];
const confettis=Array.from({length:70},(_,i)=>`<i style="left:${Math.random()*100}%;background:${couleurs[i%5]};animation-duration:${2+Math.random()*2}s;animation-delay:-${Math.random()*4}s"></i>`).join("");
document.body.insertAdjacentHTML("beforeend",`<div id="fete" role="dialog" aria-label="Nouveau trophée">${confettis}<div class="boite"><h2 style="margin:0">Bravo ${esc(S.u)} ! 🎉</h2>${l.map(([,icone,nom])=>`<div class="prix">${icone}</div><p><b>${nom}</b></p>`).join("")}<button onclick="$('#fete').remove()">Trop bien !</button></div></div>`);
try{navigator.vibrate?.([80,60,80,60,200])}catch(e){}}
function verifierTrophees(){if(!S.u||$("#fete"))return;const d=D(),h=d.hist||[],g=d.trophees||(d.trophees={});
// au premier passage, les trophées déjà affichés ne sont pas refêtés
const vus=d.fetes||(d.fetes=Object.keys(g));
const neufs=TROPHEES.filter(([id,,,compte,but])=>!vus.includes(id)&&(g[id]||compte(h)>=but));
if(!neufs.length)return;for(const[id]of neufs){g[id]||=Date.now();vus.push(id)}save();if(S.p=="profil")draw();feter(neufs)}
setInterval(verifierTrophees,2000);
const retourFete=retour;
retour=()=>{const f=$("#fete");if(f){f.remove();return true}return retourFete()};
