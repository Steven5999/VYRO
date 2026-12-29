// Calage des sous-titres sur le son réel de la vidéo
CHAMPS.push("calesFilm","calesSrt");

// place chaque coupure entre deux répliques sur un vrai silence, au plus près de la durée attendue
function caler(l,zones){const paroles=[],cand=[];let s=0;
zones.forEach(([a,b],i)=>{for(let u=.2;u<b-a-.1;u+=.2)cand.push({s:s+u,fin:a+u,debut:a+u,prix:1});s+=b-a;const z=zones[i+1];if(z)cand.push({s,fin:b,debut:z[0],prix:-1.5*Math.min(.8,z[0]-b)})});
const depart={s:0,debut:zones[0][0]},bout={s,fin:zones[zones.length-1][1],prix:0},poids=l.map(x=>x.t.length+8),total=poids.reduce((a,b)=>a+b,0),n=l.length;
const c=[depart,...cand,bout],m=c.length,der=m-1;let cout=Array(m).fill(Infinity);cout[0]=0;const avant=[];
for(let i=0;i<n;i++){const att=s*poids[i]/total,suite=Array(m).fill(Infinity),p=Array(m).fill(0);
for(let k=i+1;k<m;k++){if((i==n-1)!=(k==der))continue;for(let j=i;j<k;j++){if(cout[j]==Infinity)continue;const e=c[k].s-c[j].s-att,v=cout[j]+3*e*e/(att+.5)+c[k].prix;if(v<suite[k]){suite[k]=v;p[k]=j}}}
cout=suite;avant.push(p)}
if(cout[der]==Infinity)return repartir(l,zones);
const t=[];for(let i=n-1,k=der;i>=0;i--){const j=avant[i][k];t[i]=[c[j].debut,c[k].fin];k=j}return t}

// corrige un SRT en avance ou en retard : décalage global, puis accroche aux reprises de voix
function recaler(l,zones){const d=zones.map(z=>z[0]);if(!d.length||!l.length)return l;
const proche=t=>d.reduce((m,x)=>Math.abs(x-t)<Math.abs(m-t)?x:m,d[0]),note=g=>l.reduce((n,p)=>n+Math.max(0,1-Math.abs(proche(p.a+g)-p.a-g)/.25),0);
let g=0,mieux=note(0);for(let i=-80;i<=80;i++){const v=note(i/20);if(v>mieux){mieux=v;g=i/20}}
if(mieux-note(0)<Math.max(2,l.length*.2))g=0;
return l.map(p=>{let a=p.a+g;const x=proche(a);if(Math.abs(x-a)<=.3)a=x;return{...p,a,b:p.b+g}}).map((p,i,t)=>i+1<t.length&&p.b>t[i+1].a?{...p,b:Math.max(p.a+.1,t[i+1].a)}:p)}

let zonesDe=null,zonesSon=[];
async function zonesFilm(){if(zonesDe!==film){try{zonesSon=paroles(await ctx().decodeAudioData(await film.arrayBuffer()))}catch(e){zonesSon=[]}zonesDe=film}return zonesSon}
preparerTitres=async v=>{const d=D();let c=cales();
if(c&&d.calesFilm&&film&&d.calesFilm!==film.size){d.cales=c=null;save();phrases=[];phrasesDe="";say("Nouvelle vidéo : l’ancien calage est retiré.")}
if(c){const z=d.calesSrt&&film?await zonesFilm():[];phrases=recaler(c,z);phrasesDe="";return}
const l=lignes(),cle=S.u+d.script+filmUrl;if(cle==phrasesDe)return;phrases=[];if(!l.length||!v.duration||!film)return;
let t=d.temps;if(!t||t.length!=l.length||Math.abs(t[t.length-1][1]-v.duration)>.5){const z=await zonesFilm();t=caler(l,z.length?z:[[0,v.duration]])}
phrases=decoupe(l.map((x,i)=>({...x,a:t[i][0],b:t[i][1]})));phrasesDe=cle};

// un calage et un décalage manuel ne valent que pour la vidéo sur laquelle ils ont été faits
const garderCalage=garderCales,srtCalage=prendreSrt,filmCalage=choisirFilm,viergeCalage=vierge;
garderCales=l=>{const d=D();d.calesFilm=film?film.size:0;d.calesSrt=false;garderCalage(l)};
prendreSrt=texte=>{srtCalage(texte);if(lireSrt(texte||"").length){D().calesSrt=true;save();const v=$("#film");if(v)preparerTitres(v)}};
choisirFilm=f=>{if(f){reg().dec=0;save()}filmCalage(f)};
vierge=()=>{viergeCalage();if(S.montage)S.montage.dec=0};

// « Mes vidéos » : titre TikTok s’il y a un lien, sinon titre sans « Narrateur : »
const ttTitre=x=>x.tt_url&&x.tt_titre||(x.t||"").replace(/^[\s*]*narrateur[\s*]*:[\s*]*/i,"");
const recuTitre=ttRecu,lienTitre=ttLien,carteTitre=ttCarte,calendrierTitre=ttCalendrier;
ttRecu=(u,s)=>{recuTitre(u,s);
fetch("https://www.tiktok.com/oembed?url="+encodeURIComponent(s&&s.adresse||u)).then(r=>r.json()).then(j=>{
const t=(j.title||"").replace(/#[^\s#]+/g,"").trim();if(!t)return;
for(const d of Object.values(S.d))for(const x of d.hist||[])if(x.tt_url===u)x.tt_titre=t;
save();if(!["INPUT","TEXTAREA"].includes(document.activeElement.tagName))ttRedessine()}).catch(()=>{})};
ttLien=(i,v)=>{const x=D().hist[i];if(v.trim()!==x.tt_url)delete x.tt_titre;lienTitre(i,v)};
ttCarte=(x,i)=>carteTitre({...x,t:ttTitre(x)},i);
ttCalendrier=h=>calendrierTitre(h.map(x=>({...x,t:ttTitre(x)})));
