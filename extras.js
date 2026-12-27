// Résultat du vote, météo de la ville, durée en direct, caps de vues
CHAMPS.push("vote","meteo");
const viergeExtras=vierge;
vierge=()=>{viergeExtras();D().vote=0;D().meteo=""};
// « Vous avez choisi le 2 » en grand pendant les 3 premières secondes de la suite
const voteSuite=suiteVote;
suiteVote=(i,n)=>{voteSuite(i,n);if(D().partie){D().vote=n;save()}};
const titreVote=titre;
titre=(g,W,H,t)=>{titreVote(g,W,H,t);const n=D().vote;if(!n||t>=3)return;
g.save();g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.strokeStyle="#000";g.fillStyle="#ffe100";
for(const[texte,y,taille]of[["Vous avez choisi",.2,.09],["le "+n,.31,.2]]){g.font=Math.round(W*taille)+"px Luckiest, sans-serif";g.lineWidth=W*taille*.18;g.strokeText(texte,W/2,H*y);g.fillText(texte,W/2,H*y)}g.restore()};

const METEOS=["tempête","canicule","neige","brouillard épais","pluie sans fin","vent violent","orage","soleil écrasant"];
function tirerMeteo(){const l=METEOS.filter(m=>m!==D().meteo);D().meteo=l[Math.floor(Math.random()*l.length)];save();draw()}
function retirerMeteo(){D().meteo="";save();draw()}
const histoireMeteo=histoire,videoMeteo=video;
histoire=()=>histoireMeteo()+(D().meteo?"\n\nMétéo de la ville : "+D().meteo+". Elle doit influencer l’histoire.":"");
video=()=>videoMeteo()+(D().meteo?"\n\n## Météo\nMontre cette météo dans les décors : "+D().meteo+".":"");

// estimation : environ 2,4 mots par seconde à l’oral, plus une courte pause par réplique
function duree(s){const l=(s||"").replace(/\[[^\]]*\]/g," ").split("\n").map(x=>x.replace(/^[^:]{1,24}:/,"").trim()).filter(Boolean);
return Math.round(l.join(" ").split(/\s+/).filter(m=>/[\p{L}\p{N}]/u.test(m)).length/2.4+l.length*.2)}
function majDuree(){const p=$("#duree");if(!p)return;const s=duree(D().script);p.textContent=s?"Durée estimée : environ "+s+" s"+(s>90?" · un peu long":""):""}
const saisirDuree=saisir;
saisir=v=>{saisirDuree(v);majDuree()};
const drawExtras=draw;
draw=function(){drawExtras();if(S.p!="sp"||D().ed||D().n>1)return;const t=$("#t");
if(t){t.insertAdjacentHTML("afterend",'<p id="duree" style="margin:4px 0"></p>');majDuree()}
if(D().n==0&&t)$("#duree").insertAdjacentHTML("afterend",`<div class="card"><b>Météo de la ville</b><p>${D().meteo?esc(D().meteo):"Pas de météo particulière."}</p><button onclick="tirerMeteo()">Tirer au sort</button>${D().meteo?'<button onclick="retirerMeteo()">Retirer</button>':""}</div>`)};

// caps de vues : les 6 dernières vidéos sont confiées au téléphone, qui les relit de temps en temps
let capsListe="";
function suivreCaps(){if(!A||!A.caps)return;const l=Object.values(S.d).flatMap(d=>d.hist||[]).filter(x=>x.tt_url).sort((a,b)=>b.at-a.at).slice(0,6)
.map(x=>({url:x.tt_url,titre:(x.titre||x.t||"").split("\n")[0],vues:+(x.tt_stats||{}).vues||0}));const s=JSON.stringify(l);if(s!==capsListe){capsListe=s;A.caps(s)}}
setInterval(suivreCaps,1e4);suivreCaps();
draw();
