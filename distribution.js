// Distribution : chaque épisode n'emploie qu'une partie de « Mes personnages »
CHAMPS.push("distrib");
const CASTING=3;
function distribution(){const d=D(),l=persos().filter(p=>p.nom),coches=l.filter(p=>(d.distrib||[]).includes(p.nom));if(coches.length)return coches;
const cite=(t,n)=>new RegExp("(^|[^\\p{L}])"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^\\p{L}])","iu").test(t||"");
const demande=[d.idee,d.envie,d.script].join(" "),cites=l.filter(p=>cite(demande,p.nom));if(cites.length)return cites;
// rotation : ceux vus il y a le plus longtemps, en priorité ceux qui ont une vraie fiche
const fiches=l.filter(p=>p.caractere||p.image||p.tics),vu=p=>Math.max(0,...(d.hist||[]).filter(x=>x.id!==d.id&&cite((x.etat||{}).script||x.s,p.nom)).map(x=>x.at));
return(fiches.length?fiches:l).map((p,i)=>[vu(p),i,p]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,CASTING).map(x=>x[2])}
// pendant la rédaction des consignes, seuls les personnages de l'épisode sont visibles
const avecDistribution=f=>function(){const d=D(),tous=d.persos,liens=d.relations,l=distribution(),noms=new Set(l.map(p=>p.nom));
d.persos=l;d.relations=(liens||[]).filter(r=>noms.has(r.a)&&noms.has(r.b));try{return f.apply(this,arguments)}finally{d.persos=tous;d.relations=liens}};
histoire=avecDistribution(histoire);video=avecDistribution(video);references=avecDistribution(references);
const viergeDistribution=vierge;
vierge=()=>{viergeDistribution();D().distrib=[]};
let distribOuverte=false;
function cocher(i,oui){const d=D(),n=persos()[i].nom;d.distrib=(d.distrib||[]).filter(x=>x!==n);if(oui)d.distrib.push(n);save();draw()}
const drawDistribution=draw;
draw=function(){drawDistribution();if(S.p!="sp"||D().n!=0||D().ed||!persos().some(p=>p.nom))return;const c=D().distrib||[];
$("#v").insertAdjacentHTML("beforeend",`<div class="card" style="padding:10px 12px"><details ${distribOuverte?"open":""} ontoggle="distribOuverte=this.open"><summary style="cursor:pointer;font-weight:800">Personnages de l’épisode (${c.length||"auto"})</summary><p>Rien de coché : ceux cités dans ton idée, sinon ${CASTING} à tour de rôle.</p>${persos().map((p,i)=>p.nom?`<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" style="width:22px;height:22px;margin:0;flex:none" ${c.includes(p.nom)?"checked":""} onchange="cocher(${i},this.checked)">${esc(p.nom)}</label>`:"").join("")}</details></div>`)};
if(S.p=="sp")draw();
