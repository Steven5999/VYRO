// « Mes vidéos » : lien TikTok, miniature et stats lues sur TikTok, affichage compact
const ttValide=u=>/^https:\/\/((www|vm|vt|m)\.)?tiktok\.com\/[^\s"'<>\\]+$/.test(u);
const ttId=u=>(u.match(/\/video\/(\d+)/)||[])[1];
const ttMini={};
const TT_STATS=[["vues","Vues"],["likes","J’aime"],["com","Commentaires"],["part","Partages"]];
function ttRedessine(){if(S.p=="videos"){const y=scrollY;draw();scrollTo(0,y)}}
async function ttCharger(u){if(u in ttMini)return;ttMini[u]=null;
try{const r=await fetch("https://www.tiktok.com/oembed?url="+encodeURIComponent(u));const j=await r.json();ttMini[u]=j.thumbnail_url?{img:j.thumbnail_url,titre:j.title||""}:false}
catch(e){ttMini[u]=false}
// pas de redessin pendant une saisie
if(!["INPUT","TEXTAREA"].includes(document.activeElement.tagName))ttRedessine()}
function ttLien(i,v){const x=D().hist[i];v=v.trim();if(v&&!ttValide(v))return say("Colle un lien TikTok qui commence par https://");x.tt_url=v;save();say("");ttRedessine()}
// stats : relues au plus toutes les 5 minutes, les dernières connues restent affichées
const ttDemande={},ttEchec={};
function ttActualiser(u){if(!A||!A.ttStats||Date.now()-(ttDemande[u]||0)<3e5)return;ttDemande[u]=Date.now();A.ttStats(u)}
function ttRecu(u,s){ttEchec[u]=!s;
if(s)for(const d of Object.values(S.d))for(const x of d.hist||[])if(x.tt_url===u){x.tt_stats=s;x.tt_le=Date.now()}
save();if(!["INPUT","TEXTAREA"].includes(document.activeElement.tagName))ttRedessine()}
const ttNombre=n=>n===undefined||n===""?"–":isNaN(n)?esc(n):new Intl.NumberFormat("fr-FR",{notation:"compact",maximumFractionDigits:1}).format(+n);
function ttVoir(i){const u=D().hist[i].tt_url;if(A)A.app("",u);else window.open(u,"_blank","noopener")}
function ttBloc(i){const x=D().hist[i],u=x.tt_url||"";
const lien=`<input type="url" aria-label="Lien TikTok" placeholder="Lien TikTok" value="${esc(u)}" onchange="ttLien(${i},this.value)">`;
if(!u)return lien;ttCharger(u);ttActualiser(u);const m=ttMini[u],s=x.tt_stats||{};
let h=`<div style="display:flex;gap:12px;align-items:center;margin-top:10px">`;
if(m)h+=`<img src="${esc(m.img)}" alt="Miniature TikTok" onclick="ttVoir(${i})" style="flex:none;width:72px;aspect-ratio:9/16;border-radius:10px;object-fit:cover">`;
h+=`<div class="q" style="flex:1;gap:4px">`+TT_STATS.map(([k,n])=>`<p><b style="display:block;font-size:18px">${ttNombre(s[k])}</b>${n}</p>`).join("")+`</div></div>`;
if(ttEchec[u])h+=`<p>Stats indisponibles pour le moment.${x.tt_le?" Dernières du "+date(x.tt_le)+".":""}</p>`;
else if(!A||!A.ttStats)h+=`<p>Les stats s’affichent dans l’APK à jour.</p>`;
return h+`<details><summary style="min-height:28px;cursor:pointer">Changer le lien</summary>${lien}</details><button onclick="ttVoir(${i})">Voir sur TikTok</button>`}
const ttPage=pageVideos;
pageVideos=()=>ttPage().replace(/<button onclick="ouvrir\((\d+)\)">/g,(b,i)=>ttBloc(+i)+b);
