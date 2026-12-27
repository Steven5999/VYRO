// « Mes vidéos » : lien TikTok, miniature et stats lues sur TikTok, affichage compact
const ttValide=u=>/^https:\/\/((www|vm|vt|m)\.)?tiktok\.com\/[^\s"'<>\\]+$/.test(u);
const TT_STATS=[["vues","vues"],["likes","j’aime"],["com","com."],["part","part."]];
function ttRedessine(){if(S.p=="videos"){const y=scrollY;draw();scrollTo(0,y)}}
function ttLien(i,v){const x=D().hist[i];v=v.trim();if(v&&!ttValide(v))return say("Colle un lien TikTok qui commence par https://");if(v!==x.tt_url){delete x.tt_stats;delete x.tt_img;delete x.tt_le}x.tt_url=v;save();say("");ttRedessine()}
// stats : relues au plus toutes les 5 minutes, les dernières connues restent affichées
const ttDemande={},ttEchec={};
function ttActualiser(u){if(!A||!A.ttStats||Date.now()-(ttDemande[u]||0)<3e5)return;ttDemande[u]=Date.now();A.ttStats(u)}
function ttRecu(u,s){ttEchec[u]=!s||s.vues===undefined;
if(s)for(const d of Object.values(S.d))for(const x of d.hist||[])if(x.tt_url===u){if(s.img)x.tt_img=s.img;if(s.vues!==undefined){x.tt_stats=s;x.tt_le=Date.now();ttNoter(x,+s.vues)}}
save();if(!["INPUT","TEXTAREA"].includes(document.activeElement.tagName))ttRedessine()}
const ttNombre=n=>n===undefined||n===""?"–":isNaN(n)?esc(n):new Intl.NumberFormat("fr-FR",{notation:"compact",maximumFractionDigits:1}).format(+n);
function ttVoir(i){const u=D().hist[i].tt_url;if(A)A.app("",u);else window.open(u,"_blank","noopener")}
// suivi : une mesure de vues par jour (les 30 dernières), pour afficher la progression
const ttJour=t=>new Date(t).toLocaleDateString("sv");
function ttNoter(x,vues){const j=x.tt_jours||(x.tt_jours={});j[ttJour(Date.now())]=vues;for(const k of Object.keys(j).sort().slice(0,-30))delete j[k]}
function ttGain(x){const j=x.tt_jours||{},auj=ttJour(Date.now()),avant=Object.keys(j).filter(k=>k<auj).sort().pop();if(!avant||!x.tt_stats)return"";
const n=x.tt_stats.vues-j[avant],depuis=avant==ttJour(Date.now()-864e5)?"hier":"le "+date(avant+"T12:00");
return`<p style="font-size:12px">${n>=0?"+":""}${ttNombre(n)} vues depuis ${depuis}</p>`}
const ttVues=x=>+(x.tt_stats||{}).vues||0;
function ttTrier(v){S.tri=v;save();ttRedessine()}
function ttTotaux(h){const t=k=>h.reduce((a,x)=>a+(+(x.tt_stats||{})[k]||0),0);
return`<div class="card" style="padding:12px;border-radius:18px;display:flex;justify-content:space-around;text-align:center">${[["vues","Vues"],["likes","J’aime"]].map(([k,n])=>`<p><b style="display:block;font-size:24px">${ttNombre(t(k))}</b>${n} au total</p>`).join("")}</div>`}
// calendrier : la date est gardée dans VYRO et le rappel est confié à l'agenda du téléphone
const ttQuand=t=>new Date(t).toLocaleString("fr-FR",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
function ttChoix(){const jours=[...Array(30).keys()].map(k=>{const d=new Date();d.setDate(d.getDate()+k);return`<option value="${ttJour(d)}"${k==1?" selected":""}>${d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</option>`}).join("");
const heures=[...Array(24).keys()].map(h=>`<option value="${h}"${h==18?" selected":""}>${h} h</option>`).join("");
return`<select class="jour" aria-label="Jour de publication">${jours}</select><select class="heure" aria-label="Heure de publication">${heures}</select>`}
function ttPrevoir(i,b){const z=b.parentNode,x=D().hist[i],t=new Date(z.querySelector(".jour").value+"T"+z.querySelector(".heure").value.padStart(2,"0")+":00").getTime();
if(t<Date.now())return say("Choisis une heure à venir.");x.prevu=t;save();const ok=A&&A.rappel&&A.rappel("Publier : "+x.t,t);ttRedessine();say(ok?"Enregistre l’événement dans ton agenda pour recevoir le rappel.":"Date notée. Le rappel marche dans l’APK à jour avec un agenda.")}
function ttAnnuler(i){delete D().hist[i].prevu;save();ttRedessine();say("Date retirée. Supprime aussi l’événement dans ton agenda.")}
function ttCalendrier(h){const l=h.filter(x=>x.prevu).sort((a,b)=>a.prevu-b.prevu);if(!l.length)return"";
return`<div class="card" style="padding:12px;border-radius:18px"><b>Calendrier</b>${l.map(x=>`<p><b>${ttQuand(x.prevu)}</b>${x.prevu<Date.now()?" · à publier":""}<br>${esc(x.t)}</p>`).join("")}</div>`}
// une ligne par vidéo : miniature, titre, stats ; les actions sont repliées dans « Options »
const ttOuvertes=new Set();
function ttCarte(x,i){const e=x.etat||{},u=x.tt_url||"",s=x.tt_stats||{},cle=S.u+"/"+x.at;if(u)ttActualiser(u);
const cadre="flex:none;width:54px;height:96px;border-radius:10px;background:#dbe3ff;object-fit:cover";
const image=x.tt_img?`<img src="${esc(x.tt_img)}" alt="Miniature TikTok" loading="lazy" decoding="async" referrerpolicy="no-referrer" onclick="ttVoir(${i})" style="${cadre}">`:`<div style="${cadre}"></div>`;
const stats=u?`<p style="font-size:13px"><b>`+TT_STATS.map(([k,n])=>ttNombre(s[k])+" "+n).join(" · ")+`</b></p>`+ttGain(x)+(ttEchec[u]?`<p style="font-size:12px">Stats indisponibles pour le moment.</p>`:""):"";
const bouton=(n,f)=>`<button onclick="${f}">${n}</button>`;
return`<div class="card" style="padding:10px 12px;border-radius:18px"><div style="display:flex;gap:12px;align-items:center">${image}<div style="flex:1;min-width:0"><b style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.3">${esc(x.t)}</b><p style="font-size:12px">${date(x.at)} · étape ${e.ed?"Édition":NOMS[e.n||0]}</p>${stats}</div></div>
<details ${ttOuvertes.has(cle)?"open":""} ontoggle="this.open?ttOuvertes.add('${cle}'):ttOuvertes.delete('${cle}')"><summary style="padding-top:8px;cursor:pointer;font-weight:800">Options</summary>${x.titre?`<p style="white-space:pre-line">${esc(x.titre)}</p>`:""}<input type="url" aria-label="Lien TikTok" placeholder="Lien TikTok" value="${esc(u)}" onchange="ttLien(${i},this.value)">${u?bouton("Voir sur TikTok",`ttVoir(${i})`):""}<div>${ttChoix()}<button onclick="ttPrevoir(${i},this)">Prévoir la publication</button>${x.prevu?bouton("Retirer la date",`ttAnnuler(${i})`):""}</div>${bouton("Ouvrir",`ouvrir(${i})`)}${bouton("Écrire la suite",`suite(${i})`)}${bouton("Supprimer",`supprimer(${i})`)}</details></div>`}
pageVideos=()=>{const h=D().hist||[],titre=`<h1 style="font-size:30px">Mes <b>vidéos</b></h1>`;if(!h.length)return titre+`<p>Tes épisodes apparaîtront ici automatiquement.</p>`;
const l=h.map((x,i)=>[x,i]);if(S.tri=="vues")l.sort((a,b)=>ttVues(b[0])-ttVues(a[0]));
return titre+ttTotaux(h)+ttCalendrier(h)+`<select aria-label="Trier les vidéos" onchange="ttTrier(this.value)"><option value="">Plus récentes</option><option value="vues"${S.tri=="vues"?" selected":""}>Plus vues</option></select>`+l.map(([x,i])=>ttCarte(x,i)).join("")};
draw();
