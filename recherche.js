// Recherche, répétitions et relations entre personnages
const net=t=>(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");

// recherche dans « Mes vidéos » : personnage, mot ou date, sans redessiner pendant la saisie
let requete="";
function chercher(v){requete=v;const mots=net(v).split(/\s+/).filter(Boolean);let n=0;
document.querySelectorAll("[data-q]").forEach(c=>{const ok=mots.every(m=>c.dataset.q.includes(m));c.hidden=!ok;if(ok)n++});
const r=$("#trouve");if(r)r.textContent=mots.length?(n?n+" vidéo(s)":"Aucune vidéo trouvée."):""}
const carteCherche=ttCarte;
ttCarte=(x,i)=>{const d=new Date(x.at),q=net([x.t,x.titre,(x.etat||{}).script||x.s,d.toLocaleDateString("fr-FR"),d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})].join(" "));
return`<div data-q="${esc(q)}">${carteCherche(x,i)}</div>`};
const pageCherche=pageVideos;
pageVideos=()=>{const h=pageCherche();if(!(D().hist||[]).length)return h;setTimeout(()=>chercher(requete));
return`<input type="search" aria-label="Rechercher une vidéo" placeholder="Personnage, mot ou date" value="${esc(requete)}" oninput="chercher(this.value)"><p id="trouve" style="margin:4px 0"></p>`+h};

// répétitions : part des mots importants communs avec un ancien script
const BANALS=new Set("narrateur partie episode suite alors apres avant aussi avec avoir cette comme dans depuis donc elle elles encore entre etre faire fait juste leur mais meme moins nous pour pourquoi quand quelque sans sont sous tout toute tous tres trop voila vous vraiment toujours jamais".split(" "));
function motsDe(s){const sans=(s||"").replace(/\[[^\]]*\]/g," ").replace(/^[^:\n]{1,24}:/gm," ");return new Set(net(sans).split(/[^a-z]+/).filter(m=>m.length>3&&!BANALS.has(m)))}
function ressemblance(script){const a=motsDe(script),d=D();let mieux;if(a.size<15)return;
for(const x of d.hist||[]){if(x.id===d.id)continue;const b=motsDe((x.etat||{}).script||x.s);if(b.size<15)continue;
let c=0;for(const m of a)if(b.has(m))c++;const p=c/(a.size+b.size-c);if(p>=.3&&(!mieux||p>mieux.p))mieux={p,x}}
return mieux}
function alerte(){const t=$("#repet");if(!t)return;const r=ressemblance(D().script);
t.innerHTML=r?`<div class="card"><b>⚠️ Ça ressemble à un ancien épisode</b><p>${Math.round(r.p*100)} % de mots en commun avec « ${esc((r.x.titre||r.x.t).split("\n")[0])} » du ${date(r.x.at)}.</p></div>`:""}

// relations entre personnages
const LIENS=["ami de","rival de","amoureux de","de la famille de","voisin de"];
const relations=()=>D().relations||(D().relations=[]);
const relTouche=()=>{D().relationsLe=Date.now();save()};
function ajouterRelation(){const a=$("#ra").value,l=$("#rl").value,b=$("#rb").value;if(a===b)return say("Choisis deux personnages différents.");
if(!relations().some(r=>r.a===a&&r.l===l&&r.b===b)){relations().push({a,l,b});relTouche()}draw()}
function retirerRelation(i){relations().splice(i,1);relTouche();draw()}
function carteRelations(){const noms=persos().map(p=>p.nom).filter(Boolean),opt=(l,s)=>l.map(n=>`<option${n===s?" selected":""}>${esc(n)}</option>`).join("");
return`<div class="card"><b>Relations</b>`+relations().map((r,i)=>`<p>${esc(r.a)} est ${r.l} ${esc(r.b)} <button onclick="retirerRelation(${i})">Retirer</button></p>`).join("")+
(noms.length<2?"<p>Ajoute au moins deux personnages nommés.</p>":`<select id="ra" aria-label="Premier personnage">${opt(noms)}</select><select id="rl" aria-label="Relation">${opt(LIENS)}</select><select id="rb" aria-label="Second personnage">${opt(noms,noms[1])}</select><button onclick="ajouterRelation()">Ajouter la relation</button>`)+`</div>`}
const histoireLiens=histoire;
histoire=()=>histoireLiens()+(relations().length?"\n\nRelations entre les personnages (l’histoire doit les respecter) :\n"+relations().map(r=>"- "+r.a+" est "+r.l+" "+r.b).join("\n"):"");
const saisirRep=saisir;
saisir=v=>{saisirRep(v);alerte()};
const drawRecherche=draw;
draw=function(){drawRecherche();const v=$("#v");
if(S.p=="persos")v.insertAdjacentHTML("beforeend",carteRelations());
if(S.p=="sp"&&D().n<2&&!D().ed){v.insertAdjacentHTML("beforeend",'<div id="repet"></div>');alerte()}};
// les relations suivent sur l’autre téléphone
const paquetRel=ptPaquet,fusionRel=ptFusion;
ptPaquet=()=>{const p=paquetRel();for(const u of CREATEURS){const d=S.d[u]||{};p.d[u].relations=d.relations||[];p.d[u].relationsLe=d.relationsLe||0}return p};
ptFusion=p=>{let change=fusionRel(p);for(const u of CREATEURS){const r=(p.d||{})[u];if(r&&r.relationsLe>(ptDe(u).relationsLe||0)){ptDe(u).relations=r.relations;ptDe(u).relationsLe=r.relationsLe;change=true}}return change};
draw();
