// « Mes vidéos » : lien TikTok, miniature et stats lues sur la page publique, ou saisies à la main
const ttValide=u=>/^https:\/\/((www|vm|vt|m)\.)?tiktok\.com\/[^\s"'<>\\]+$/.test(u);
const ttId=u=>(u.match(/\/video\/(\d+)/)||[])[1];
const ttMini={};
const TT_STATS=[["vues","Vues"],["likes","J’aime"]];
function ttRedessine(){if(S.p=="videos"){const y=scrollY;draw();scrollTo(0,y)}}
async function ttCharger(u){if(u in ttMini)return;ttMini[u]=null;
try{const r=await fetch("https://www.tiktok.com/oembed?url="+encodeURIComponent(u));const j=await r.json();ttMini[u]=j.thumbnail_url?{img:j.thumbnail_url,titre:j.title||""}:false}
catch(e){ttMini[u]=false}
// pas de redessin pendant une saisie
if(!["INPUT","TEXTAREA"].includes(document.activeElement.tagName))ttRedessine()}
function ttLien(i,v){const x=D().hist[i];v=v.trim();if(v&&!ttValide(v))return say("Colle un lien TikTok qui commence par https://");x.tt_url=v;save();say("");ttRedessine()}
function ttStat(i,k,v){const x=D().hist[i];(x.tt_stats||(x.tt_stats={}))[k]=v;x.tt_le=Date.now();save()}
function ttVoir(i){const u=D().hist[i].tt_url;if(A)A.app("",u);else window.open(u,"_blank","noopener")}
function ttBloc(i){const x=D().hist[i],u=x.tt_url||"";
let h=`<input type="url" aria-label="Lien TikTok" placeholder="Lien TikTok" value="${esc(u)}" onchange="ttLien(${i},this.value)">`;
if(!u)return h;ttCharger(u);const m=ttMini[u],id=ttId(u),cadre="display:block;width:160px;aspect-ratio:9/16;margin:12px auto 0;border:0;border-radius:14px;object-fit:cover";
if(m)h+=`<img src="${esc(m.img)}" alt="Miniature TikTok" style="${cadre}"><p>${esc(m.titre)}</p>`;
else if(m===false)h+=id?`<iframe src="https://www.tiktok.com/player/v1/${id}" title="Vidéo TikTok" style="${cadre}"></iframe>`:`<p>Miniature indisponible. Essaie avec le lien complet (avec /video/).</p>`;
const s=x.tt_stats||{};
h+=`<div class="q">`+TT_STATS.map(([k,n])=>`<label><p>${n}</p><input inputmode="numeric" value="${esc(s[k]||"")}" onchange="ttStat(${i},'${k}',this.value)"></label>`).join("")+`</div>`;
if(x.tt_le)h+=`<p>Stats du ${date(x.tt_le)}</p>`;
if(window.Montage&&window.Montage.ttStats)h+=`<button onclick="ttActu(${i})">Actualiser</button>`;
return h+`<button onclick="ttVoir(${i})">Voir sur TikTok</button>`}
function ttActu(i){say("Lecture des stats…");window.Montage.ttStats(D().hist[i].tt_url)}
function ttRecu(u,vues,likes){if(vues<0)return say("Stats illisibles. Tu peux les saisir à la main.");
for(const x of D().hist||[])if(x.tt_url==u){x.tt_stats={vues:String(vues),likes:String(likes)};x.tt_le=Date.now()}save();say("Stats à jour.");ttRedessine()}
const ttPage=pageVideos;
pageVideos=()=>ttPage().replace(/<button onclick="ouvrir\((\d+)\)">/g,(b,i)=>ttBloc(+i)+b);

// Fiches repliables : repliée, une fiche ne garde que son titre et sa date
function ttPlier(i){const x=D().hist[i];x.plie=!x.plie;save();ttRedessine()}
function ttToutPlier(v){for(const x of D().hist||[])x.plie=v;save();ttRedessine()}
const ttEntiere=pageVideos;
pageVideos=()=>{const z=document.createElement("template");z.innerHTML=ttEntiere();const h=D().hist||[];
z.content.querySelectorAll(".card").forEach((c,i)=>{const plie=h[i].plie;if(plie)[...c.children].slice(2).forEach(e=>e.remove());
c.insertAdjacentHTML("beforeend",`<button onclick="ttPlier(${i})">${plie?"▼ Agrandir":"▲ Réduire"}</button>`)});
const tous=h.length&&h.every(x=>x.plie);
if(h.length>1)z.content.querySelector("h1").insertAdjacentHTML("afterend",`<button class="g" onclick="ttToutPlier(${!tous})">${tous?"Tout agrandir":"Tout réduire"}</button>`);
return z.innerHTML};
