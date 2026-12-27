// « Mes vidéos » : lien TikTok, miniature et stats lues sur TikTok, affichage compact
const ttValide=u=>/^https:\/\/((www|vm|vt|m)\.)?tiktok\.com\/[^\s"'<>\\]+$/.test(u);
const ttId=u=>(u.match(/\/video\/(\d+)/)||[])[1];
const TT_STATS=[["vues","vues"],["likes","j’aime"],["com","com."],["part","part."]];
function ttRedessine(){if(S.p=="videos"){const y=scrollY;draw();scrollTo(0,y)}}
function ttLien(i,v){const x=D().hist[i];v=v.trim();if(v&&!ttValide(v))return say("Colle un lien TikTok qui commence par https://");if(v!==x.tt_url){delete x.tt_stats;delete x.tt_img;delete x.tt_le}x.tt_url=v;save();say("");ttRedessine()}
// stats : relues au plus toutes les 5 minutes, les dernières connues restent affichées
const ttDemande={},ttEchec={};
function ttActualiser(u){if(!A||!A.ttStats||Date.now()-(ttDemande[u]||0)<3e5)return;ttDemande[u]=Date.now();A.ttStats(u)}
function ttRecu(u,s){ttEchec[u]=!s||s.vues===undefined;
if(s)for(const d of Object.values(S.d))for(const x of d.hist||[])if(x.tt_url===u){if(s.img)x.tt_img=s.img;if(s.vues!==undefined){x.tt_stats=s;x.tt_le=Date.now()}}
save();if(!["INPUT","TEXTAREA"].includes(document.activeElement.tagName))ttRedessine()}
const ttNombre=n=>n===undefined||n===""?"–":isNaN(n)?esc(n):new Intl.NumberFormat("fr-FR",{notation:"compact",maximumFractionDigits:1}).format(+n);
function ttVoir(i){const u=D().hist[i].tt_url;if(A)A.app("",u);else window.open(u,"_blank","noopener")}
// une ligne par vidéo : miniature, titre, stats ; les actions sont repliées dans « Options »
const ttOuvertes=new Set();
function ttCarte(x,i){const e=x.etat||{},u=x.tt_url||"",s=x.tt_stats||{},cle=S.u+"/"+x.at;if(u)ttActualiser(u);
const cadre="flex:none;width:54px;height:96px;border-radius:10px;background:#dbe3ff;object-fit:cover";
const image=x.tt_img?`<img src="${esc(x.tt_img)}" alt="Miniature TikTok" referrerpolicy="no-referrer" onclick="ttVoir(${i})" style="${cadre}">`:`<div style="${cadre}"></div>`;
const stats=u?`<p style="font-size:13px"><b>`+TT_STATS.map(([k,n])=>ttNombre(s[k])+" "+n).join(" · ")+`</b></p>`+(ttEchec[u]?`<p style="font-size:12px">Stats indisponibles pour le moment.</p>`:""):"";
const bouton=(n,f)=>`<button onclick="${f}">${n}</button>`;
return`<div class="card" style="padding:10px 12px;border-radius:18px"><div style="display:flex;gap:12px;align-items:center">${image}<div style="flex:1;min-width:0"><b style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.3">${esc(x.t)}</b><p style="font-size:12px">${date(x.at)} · étape ${e.ed?"Édition":NOMS[e.n||0]}</p>${stats}</div></div>
<details ${ttOuvertes.has(cle)?"open":""} ontoggle="this.open?ttOuvertes.add('${cle}'):ttOuvertes.delete('${cle}')"><summary style="padding-top:8px;cursor:pointer;font-weight:800">Options</summary>${x.titre?`<p style="white-space:pre-line">${esc(x.titre)}</p>`:""}<input type="url" aria-label="Lien TikTok" placeholder="Lien TikTok" value="${esc(u)}" onchange="ttLien(${i},this.value)">${u?bouton("Voir sur TikTok",`ttVoir(${i})`):""}${bouton("Ouvrir",`ouvrir(${i})`)}${bouton("Écrire la suite",`suite(${i})`)}${bouton("Supprimer",`supprimer(${i})`)}</details></div>`}
pageVideos=()=>`<h1 style="font-size:30px">Mes <b>vidéos</b></h1>`+((D().hist||[]).map(ttCarte).join("")||`<p>Tes épisodes apparaîtront ici automatiquement.</p>`);
if(S.p=="videos")draw();
