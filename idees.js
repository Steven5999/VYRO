// Meilleure heure, épisode à succès, bible de la série
const mediane=l=>{const s=[...l].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
// l’identifiant d’une vidéo TikTok contient sa date de publication (secondes, dans les 32 bits de poids fort)
const ttHeure=id=>new Date(Number(BigInt(id)>>32n)*1000).getHours();
const autres=()=>S.autres||(S.autres=[]);
function meilleureHeure(){const vues={};for(const x of[...Object.values(S.d).flatMap(d=>d.hist||[]),...autres()])if(x.tt_id&&x.tt_stats)vues[x.tt_id]=+x.tt_stats.vues||0;
const h={},ids=Object.keys(vues);for(const id of ids)(h[ttHeure(id)]||(h[ttHeure(id)]=[])).push(vues[id]);
const l=Object.entries(h).filter(([,v])=>v.length>1).map(([k,v])=>({h:+k,v:mediane(v),n:v.length})).sort((a,b)=>b.v-a.v);
return{total:ids.length,top:ids.length>=6?l[0]:undefined}}
const ttRecu0=ttRecu;
ttRecu=(u,s)=>{const id=s&&/\/(?:video|photo)\/(\d{15,20})/.exec(s.adresse||u);
if(id)for(const x of[...Object.values(S.d).flatMap(d=>d.hist||[]),...autres()])if(x.tt_url===u)x.tt_id=id[1];
if(s&&s.vues!==undefined)for(const x of autres())if(x.tt_url===u){x.tt_stats={vues:s.vues};x.tt_le=Date.now()}
ttRecu0(u,s)};
function ajouterAutres(z){const t=z.parentNode.querySelector("textarea"),l=(t.value.match(/https:\/\/(?:(?:www|vm|vt|m)\.)?tiktok\.com\/[^\s"'<>\\]+/g)||[]).filter(u=>!autres().some(x=>x.tt_url===u));
if(!l.length)return say("Colle au moins un nouveau lien TikTok.");for(const u of l){autres().push({tt_url:u});ttActualiser(u)}save();ttRedessine();say(l.length+" lien(s) ajouté(s).")}
function carteHeure(){const{total,top}=meilleureHeure();for(const x of autres())if(!x.tt_le||Date.now()-x.tt_le>36e5)ttActualiser(x.tt_url);
return`<div class="card" style="padding:12px;border-radius:18px"><b>Meilleure heure</b><p>${top?`Publie vers <b>${top.h} h</b> : ${ttNombre(Math.round(top.v))} vues en médiane sur ${top.n} vidéos.`:`Pas encore assez de vidéos (${total} comptée${total>1?"s":""}, il en faut 6 dont 2 à la même heure).`}</p>
<details><summary>Ajouter d’autres vidéos (${autres().length})</summary><textarea rows="3" aria-label="Liens TikTok" placeholder="Un ou plusieurs liens TikTok"></textarea><button onclick="ajouterAutres(this)">Ajouter</button></details></div>`}
const prevoir0=ttPrevoir;
ttPrevoir=(i,b)=>{const x=D().hist[i],{top}=meilleureHeure();if(x.prevu||!top||!A||!A.choisirDate)return prevoir0(i,b);
const d=new Date();d.setDate(d.getDate()+1);d.setHours(top.h,0,0,0);A.choisirDate(S.u+"/"+x.at,d.getTime())};
// épisode à succès : au moins 1,5 fois la médiane des vues du créateur
const ttCarte0=ttCarte;
ttCarte=(x,i)=>{const l=(D().hist||[]).filter(y=>y.tt_stats).map(ttVues),c=ttCarte0(x,i);
if(l.length<3||!x.tt_stats||ttVues(x)<=0||ttVues(x)<1.5*mediane(l))return c;
return`<div class="card" style="padding:10px 12px;border-radius:18px"><b>🔥 Cet épisode marche mieux que d’habitude</b><button onclick="suite(${i})">Écrire la suite</button></div>`+c};
const pageVideos0=pageVideos;
pageVideos=()=>carteHeure()+pageVideos0();
// bible de la série : personnages et tics, gags, derniers épisodes
function changerGags(v){D().gags=v;D().gagsLe=Date.now();save()}
function bible(){const tics=persos().filter(p=>p.nom&&p.tics).map(p=>"- "+p.nom+" : "+p.tics),g=(D().gags||"").trim(),
passes=(D().hist||[]).filter(x=>x.id!==D().id&&x.t).slice(0,5).map(x=>"- "+((x.titre||"").split("\n")[0]||x.t));
return(tics.length?"\n\nTics et répliques des personnages :\n"+tics.join("\n"):"")+(g?"\n\nGags déjà faits (tu peux y faire un clin d’œil, sans les refaire à l’identique) :\n"+g:"")+(passes.length?"\n\nDerniers épisodes (ne les répète pas) :\n"+passes.join("\n"):"")}
const histoireBible=histoire;
histoire=()=>histoireBible()+bible();
const drawBible=draw;
draw=function(){drawBible();if(S.p!="persos")return;const v=$("#v");
v.querySelectorAll(".card").forEach((c,i)=>{const p=persos()[i];if(p)c.querySelector("select").insertAdjacentHTML("beforebegin",`<input aria-label="Tics" placeholder="Tics, répliques fétiches" value="${esc(p.tics||"")}" onchange="changerPerso(${i},'tics',this.value)">`)});
v.insertAdjacentHTML("beforeend",`<div class="card"><b>Gags passés</b><textarea rows="4" aria-label="Gags passés" placeholder="Un gag par ligne" onchange="changerGags(this.value)">${esc(D().gags||"")}</textarea></div>`)};
// partage entre téléphones : les gags et les liens ajoutés suivent aussi
const paquet0=ptPaquet,fusion0=ptFusion;
ptPaquet=()=>{const p=paquet0();p.autres=autres();for(const u of CREATEURS){const d=S.d[u]||{};p.d[u].gags=d.gags||"";p.d[u].gagsLe=d.gagsLe||0}return p};
ptFusion=p=>{let change=fusion0(p);for(const u of CREATEURS){const r=(p.d||{})[u];if(r&&r.gagsLe>(ptDe(u).gagsLe||0)){ptDe(u).gags=r.gags;ptDe(u).gagsLe=r.gagsLe;change=true}}
for(const q of p.autres||[])if(!autres().some(x=>x.tt_url===q.tt_url)){autres().push({...q});change=true}return change};
draw();
