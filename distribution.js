// Distribution : chaque épisode n'emploie qu'une partie de « Mes personnages »
CHAMPS.push("distrib");
const cite=(t,n)=>new RegExp("(^|[^\\p{L}])"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^\\p{L}])","iu").test(t||"");
let ecriture=false;
// à l'écriture : seulement les cochés ; ensuite : les cochés, sinon ceux qui parlent dans le script
function distribution(){const d=D(),l=persos().filter(p=>p.nom),coches=l.filter(p=>(d.distrib||[]).includes(p.nom));if(coches.length||ecriture)return coches;
const roles=repliques().roles;return l.filter(p=>p.nom.toUpperCase() in roles)}
// pendant la rédaction des consignes, seuls les personnages de l'épisode sont visibles
const avecDistribution=f=>function(){const d=D(),tous=d.persos,liens=d.relations,l=distribution(),noms=new Set(l.map(p=>p.nom));
d.persos=l;d.relations=(liens||[]).filter(r=>noms.has(r.a)&&noms.has(r.b));try{return f.apply(this,arguments)}finally{d.persos=tous;d.relations=liens}};
histoire=avecDistribution(histoire);video=avecDistribution(video);references=avecDistribution(references);
const viergeDistribution=vierge;
vierge=()=>{viergeDistribution();D().distrib=[]};
const INVENTES="\n\nDistribution : aucun personnage régulier dans cet épisode. Le seul rôle fixe est le NARRATEUR. Invente de nouveaux personnages pour cette histoire : des personnages secondaires (un prénom, un caractère, un vrai rôle) ou des civils lambda (figurants d’une ou deux répliques, nommés par leur fonction, comme PASSANT ou LA CAISSIÈRE). Cette règle remplace toute consigne contraire.";
const histoireChoix=histoire;
histoire=()=>{ecriture=true;try{return histoireChoix()+(distribution().length?"":INVENTES)}finally{ecriture=false}};
