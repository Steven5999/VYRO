// « Mes vidéos » : objectif de la semaine, meilleure heure et comparaison des créateurs
const videosDe=u=>((S.d[u]||{}).hist||[]);
const somme=u=>videosDe(u).reduce((a,x)=>a+ttVues(x),0);
// l'identifiant d'une vidéo TikTok contient sa date de publication
const publiee=x=>{const m=(x.tt_url||"").match(/\/video\/(\d{15,})/);return m?Number(BigInt(m[1])>>32n)*1000:0};
function lundi(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()}
function gainSemaine(x){if(!x.tt_stats)return 0;const j=x.tt_jours||{},k=Object.keys(j).sort(),debut=ttJour(lundi());if(publiee(x)>=lundi())return ttVues(x);
const base=k.filter(d=>d<debut).pop()||k[0];return base?Math.max(0,ttVues(x)-j[base]):0}
function changerObjectif(v){S.objectif=Math.max(1,parseInt(v,10)||1000);save();ttRedessine()}
function objectif(){const but=S.objectif||1000,n=videosDe(S.u).reduce((a,x)=>a+gainSemaine(x),0);
return`<p><b>Objectif de la semaine</b></p><progress max="${but}" value="${Math.min(n,but)}" style="width:100%;height:18px;accent-color:#0a2be0"></progress><p>${ttNombre(n)} sur ${ttNombre(but)} vues${n>=but?" · atteint 🎉":""}</p><input inputmode="numeric" aria-label="Objectif de vues" value="${but}" onchange="changerObjectif(this.value)">`}
function meilleureHeure(){const h={};for(const x of videosDe(S.u)){const t=publiee(x);if(!t||!x.tt_stats)continue;const k=new Date(t).getHours();(h[k]||(h[k]=[])).push(ttVues(x))}
const l=Object.entries(h).map(([k,v])=>[k,v.reduce((a,b)=>a+b,0)/v.length,v.length]).sort((a,b)=>b[1]-a[1]).slice(0,3);
return`<p style="margin-top:12px"><b>Meilleure heure</b></p>`+(l.length<2?"<p>Il faut des vidéos publiées à au moins deux heures différentes.</p>":l.map(([k,m,n])=>`<p>${k} h : ${ttNombre(Math.round(m))} vues en moyenne (${n} vidéo${n>1?"s":""})</p>`).join(""))}
function comparaison(){const l=["Steven","Ayron"].map(u=>[u,somme(u)]),max=Math.max(1,...l.map(x=>x[1]));
return`<p style="margin-top:12px"><b>Steven et Ayron</b></p>`+l.map(([u,n])=>`<p>${u} : ${ttNombre(n)} vues</p><progress max="${max}" value="${n}" style="width:100%;accent-color:#0a2be0"></progress>`).join("")}
let bilanOuvert=false;
const pageSuivi=pageVideos;
pageVideos=()=>{for(const u of["Steven","Ayron"])for(const x of videosDe(u))if(x.tt_url)ttActualiser(x.tt_url);
return pageSuivi().replace("</h1>",`</h1><details class="card" style="padding:12px;border-radius:18px" ${bilanOuvert?"open":""} ontoggle="bilanOuvert=this.open"><summary style="font-weight:800;cursor:pointer">Bilan</summary>${objectif()+meilleureHeure()+comparaison()}</details>`)};
draw();
