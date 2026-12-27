// Demande libre pour l'épisode et gazette des habitants
CHAMPS.push("envie");
const viergeGazette=vierge;
vierge=()=>{viergeGazette();D().envie=""};
const histoireEnvie=histoire,videoEnvie=video;
const envie=()=>(D().envie||"").trim();
histoire=()=>histoireEnvie()+gazettePrompt()+(envie()?"\n\nDemande pour cet épisode (à respecter en priorité) : "+envie()+"\nSi elle évoque une œuvre connue, fais-en une parodie originale avec des noms inventés, sans reprendre ses personnages ni ses répliques. Si elle parle de politique, reste dans la ville, avec des candidats inventés.":"");
video=()=>videoEnvie()+(envie()?"\n\n## Demande de l’épisode\n"+envie()+"\nDécors et accessoires originaux : aucun personnage ni logo d’une œuvre existante, aucune personne réelle.":"");

// la gazette est relue dans les scripts validés, du plus récent au plus ancien
function gazette(){const g=new Map(),d=D();
for(const x of[...(d.hist||[])].sort((a,b)=>b.at-a.at)){const e=x.etat||{},script=e.script||x.s;if(x.id===d.id||!script||!(e.n>0))continue;
const lignes=sansBalises(script).split("\n").map(l=>/^\s*\**\s*([^:*]{1,24}?)\s*\**\s*:\s*\**\s*(.+)$/.exec(l)).filter(Boolean),
recit=lignes.filter(l=>l[1].toUpperCase()=="NARRATEUR").flatMap(l=>l[2].match(/[^.!?…]+[.!?…]*/g)||[]),
titre=((x.titre||x.t)||"").split("\n")[0];
for(const nom of new Set(lignes.map(l=>l[1].toUpperCase()).filter(n=>n!="NARRATEUR"))){
const cite=new RegExp("(^|[^\\p{L}])"+nom.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^\\p{L}])","iu"),
faits=recit.filter(p=>cite.test(p)).map(p=>p.trim()).slice(0,2),
dit=lignes.filter(l=>l[1].toUpperCase()==nom).pop()[2].trim();
if(!g.has(nom))g.set(nom,[]);g.get(nom).push({titre,at:x.at,faits,dit})}}
return g}
// pour la continuité : le dernier vécu des personnages réguliers
function gazettePrompt(){const g=gazette(),l=persos().filter(p=>p.nom&&g.has(p.nom.toUpperCase())).map(p=>{const v=g.get(p.nom.toUpperCase())[0];return"- "+p.nom+" (« "+v.titre+" ») : "+(v.faits.join(" ")||"a dit « "+v.dit+" »")});
return l.length?"\n\nDernières nouvelles des habitants (reste cohérent, sans les raconter à nouveau) :\n"+l.join("\n"):""}
const pageGazette=()=>{const g=[...gazette()];return`<h1>Gazette des <b>habitants</b></h1>`+(g.length?g.map(([nom,l])=>`<div class="card"><details><summary style="font-weight:800;cursor:pointer">${esc(nom)} · ${l.length} épisode(s)</summary>${l.slice(0,10).map(v=>`<p><b>${esc(v.titre)}</b> · ${date(v.at)}<br>${esc(v.faits.join(" ")||"A dit « "+v.dit+" »")}</p>`).join("")}</details></div>`).join(""):"<p>La gazette se remplit dès qu’un script est validé.</p>")+`<button class="g" onclick="go('studio')">Retour</button>`};
const drawGazette=draw;
draw=function(){drawGazette();const v=$("#v");
if(S.p=="gazette"){v.innerHTML=pageGazette();return}
if(S.p=="studio")v.insertAdjacentHTML("beforeend",carte("Gazette des habitants","Ce que chacun a vécu","go('gazette')"));
if(S.p=="sp"&&D().n==0&&!D().ed){const t=$("#t");if(t)t.insertAdjacentHTML("beforebegin",`<input aria-label="Ce que tu veux dans l’épisode" placeholder="Ce que tu veux : spécial Harry Potter, tempête de sable, élection…" value="${esc(D().envie||"")}" oninput="D().envie=this.value;saveTard()">`)}};
draw();
