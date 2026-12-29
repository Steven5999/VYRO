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

// les 30 voix Gemini, avec leur style
const STYLES_VOIX={Zephyr:"claire",Puck:"enjouée",Charon:"posée",Kore:"ferme",Fenrir:"excitée",Leda:"jeune",Orus:"ferme",Aoede:"légère",Callirrhoe:"tranquille",Autonoe:"claire",Enceladus:"soufflée",Iapetus:"nette",Umbriel:"tranquille",Algieba:"douce",Despina:"douce",Erinome:"nette",Algenib:"rocailleuse",Rasalgethi:"informative",Laomedeia:"enjouée",Achernar:"tendre",Alnilam:"ferme",Schedar:"égale",Gacrux:"mûre",Pulcherrima:"directe",Achird:"amicale",Zubenelgenubi:"décontractée",Vindemiatrix:"délicate",Sadachbia:"vive",Sadaltager:"savante",Sulafat:"chaleureuse"};
for(const v in STYLES_VOIX)if(!GVOIX.includes(v))GVOIX.push(v);

function carteCel(n,i){const f=fichesCel()[n]||{};
return`<div class="card"><b>${esc(n)}</b>${f.image?`<img src="${f.image}" alt="" style="display:block;width:96px;height:96px;margin:10px auto;border-radius:14px;object-fit:cover">`:""}<button onclick="this.nextElementSibling.click()">${f.image?"Changer":"Joindre"} l’image</button><input type="file" accept="${A?"text/*":"image/*"}" hidden onchange="imageCel(${i},this.files[0])">${f.image?`<button onclick="oterImageCel(${i})">Retirer l’image</button>`:""}
<input aria-label="Nom dans l’épisode" placeholder="Nom dans l’épisode" value="${esc(pseudo(n))}" onchange="pseudoCel(${i},this.value)">
<select aria-label="Voix Gemini" onchange="voixCel(${i},this.value)"><option value="">Voix automatique</option>${gOptions(f.gv)}</select><button class="g" onclick="if(this.previousElementSibling.value)gEcouter(this);else say('Choisis d’abord une voix.')">▶ Écouter la voix</button>
<textarea aria-label="Répliques" placeholder="Ses répliques, une par ligne (facultatif)" rows="3" onchange="repliquesCel()[celebres()[${i}]]=this.value;save()">${esc(repliquesCel()[n]||"")}</textarea><button onclick="retirerCelebre(${i})">Retirer</button></div>`}
const drawCel=draw;
draw=function(){drawCel();const v=$("#v");
if(S.p=="persos")v.insertAdjacentHTML("beforeend",`<h1>Personnages <b>célèbres</b></h1><p>Écris leur nom dans l’idée : ils jouent dans l’épisode, en caricature.</p>`+celebres().map(carteCel).join("")+`<input id="cel" aria-label="Nom" placeholder="Ex. Inoxtag"><button onclick="ajouterCelebre()">+ Ajouter</button>`);
for(const o of v.querySelectorAll("option"))if(STYLES_VOIX[o.textContent]){o.value=o.textContent;o.textContent+=" · "+STYLES_VOIX[o.value]}};
