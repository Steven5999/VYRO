// Célébrités enregistrées : si leur nom est dans l'idée, elles jouent dans l'épisode (en parodie)
const celebres=()=>D().celebres||(D().celebres=[]);
const citees=()=>{const t=" "+(D().idee||"").toLowerCase()+" ";return celebres().filter(n=>n!==invite()&&new RegExp("[^a-zà-ÿ0-9]"+n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[^a-zà-ÿ0-9]").test(t))};
const repliquesCel=()=>D().repCel||(D().repCel={});
const consigneRepliques=n=>{const r=(repliquesCel()[n]||"").trim(),j=n===invite()||citees().includes(n);return r&&j?"\n\nRépliques du personnage qui parodie « "+n+" » (sous son nom inventé, une par ligne, mot pour mot dans le script). Écarte celles qui sont humiliantes, sexuelles, accusatrices, politiques ou publicitaires :\n"+r:""};
const consigneCelebres=()=>citees().map(n=>"\n\nInvité de l’épisode : "+PARODIE(n)).join("")+celebres().map(consigneRepliques).join("");
const histoireCel=histoire,videoCel=video;
histoire=()=>histoireCel()+consigneCelebres();
video=()=>videoCel()+consigneCelebres();
function ajouterCelebre(){const n=$("#cel").value.trim().slice(0,40);if(n&&!celebres().includes(n)){celebres().push(n);save();draw()}}
function retirerCelebre(i){delete repliquesCel()[celebres()[i]];celebres().splice(i,1);save();draw()}
const drawCel=draw;
draw=function(){drawCel();if(S.p=="persos")$("#v").insertAdjacentHTML("beforeend",`<h1>Personnages <b>célèbres</b></h1><p>Écris leur nom dans l’idée : ils jouent dans l’épisode, en caricature.</p>`+celebres().map((n,i)=>`<div class="card">${esc(n)}<textarea aria-label="Répliques" placeholder="Ses répliques, une par ligne (facultatif)" rows="3" onchange="repliquesCel()[celebres()[${i}]]=this.value;save()">${esc(repliquesCel()[n]||"")}</textarea><button onclick="retirerCelebre(${i})">Retirer</button></div>`).join("")+`<input id="cel" aria-label="Nom" placeholder="Ex. Inoxtag"><button onclick="ajouterCelebre()">+ Ajouter</button>`)};
