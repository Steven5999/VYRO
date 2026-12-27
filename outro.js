// Outro de 3 s (dessins originaux) et suite d'épisode
const DUREE=3;
const avecOutro=()=>!!reg().outro,rallonge=()=>avecOutro()?DUREE:0;
function ecrit(g,t,x,y,T,coul){g.font=T+"px Luckiest,system-ui";g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=T*.24;g.strokeStyle="#111";g.strokeText(t,x,y);g.fillStyle=coul;g.fillText(t,x,y)}
function dessineOutro(g,W,H,t){const simpson=S.u=="Ayron",k=Math.min(1,t/.45),rebond=1+Math.sin(k*Math.PI)*.25-(1-k),bat=1+Math.sin(t*7)*.04,U=Math.min(W,H*.62);
const poly=(c,p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>g[i?"lineTo":"moveTo"](q[0]*W,q[1]*H));g.closePath();g.fill();g.lineWidth=U*.008;g.strokeStyle="#111";g.stroke()};
g.save();g.globalAlpha=1;g.fillStyle=simpson?"#6ec6ff":"#8fd3f4";g.fillRect(0,0,W,H);
if(simpson){g.fillStyle="#fff";[[.2,.13],[.75,.22],[.35,.83],[.85,.72]].forEach(([x,y],i)=>{const X=((x+t*.03*(i%2?1:-1))%1)*W;[[-.09,0,.07],[0,-.035,.1],[.1,0,.075]].forEach(([a,b,r])=>{g.beginPath();g.arc(X+a*U,y*H+b*U,r*U,0,7);g.fill()})})}
else{poly("#7c6fb0",[[-.1,.8],[.28,.52],[.65,.8]]);poly("#5d538f",[[.3,.82],[.72,.48],[1.15,.82]]);poly("#fff",[[.19,.585],[.28,.52],[.37,.585],[.31,.57],[.27,.6]]);poly("#fff",[[.62,.56],[.72,.48],[.82,.555],[.75,.54],[.7,.575]]);poly("#fff",[[-.05,.79],[.4,.76],[1.05,.8],[1.05,1.05],[-.05,1.05]])}
g.translate(W/2,H*.3);g.scale(rebond,rebond);g.rotate(-.04);ecrit(g,simpson?"À LA PROCHAINE !":"À BIENTÔT !",0,0,U*.11,simpson?"#ffd90f":"#fff");g.restore();
g.save();g.translate(W/2,H*.46);g.scale(bat*k,bat*k);g.fillStyle=simpson?"#ffd90f":"#e23b2e";g.beginPath();g.roundRect(-U*.38,-U*.09,U*.76,U*.18,simpson?U*.09:U*.02);g.fill();g.lineWidth=U*.012;g.strokeStyle="#111";g.stroke();ecrit(g,"ABONNE-TOI",0,U*.005,U*.1,"#fff");g.restore();
g.save();g.globalAlpha=Math.max(0,Math.min(1,(t-.8)*2));ecrit(g,"La suite bientôt…",W/2,H*.62,U*.062,"#fff");g.restore()}
// Petit jingle ajouté à la fin du son
function jingle(c){const hz=c.sampleRate,b=c.createBuffer(1,DUREE*hz,hz),x=b.getChannelData(0);(S.u=="Ayron"?[72,76,79,81,84]:[67,71,74,71,79]).forEach((n,k)=>{const f=440*Math.pow(2,(n-69)/12),s=Math.round((.1+k*.18)*hz),long=k==4?1.2:.3;for(let i=0;i<long*hz;i++){const u=i/hz;x[s+i]+=.22*Math.min(1,u/.01,(long-u)/.05)*Math.exp(-u*3)*(Math.sin(6.2832*f*u)+.3*Math.sin(12.5664*f*u))}});return b}

let apercu=0;
async function voirOutro(){const c=$("#outro");if(!c)return;await document.fonts.load("40px Luckiest");c.hidden=false;const g=c.getContext("2d"),n=++apercu,t0=performance.now();
const image=()=>{if(n!=apercu||!c.isConnected)return;const t=(performance.now()-t0)/1000;dessineOutro(g,c.width,c.height,Math.min(t,DUREE));if(t<DUREE)requestAnimationFrame(image)};image()}
const page3=pageMontage;
pageMontage=()=>page3().replace('<button id="ex"',`<div class="card"><b>Outro ${S.u=="Ayron"?"Les Simpson":"South Park"}</b><label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" style="width:22px;height:22px;margin:0" ${avecOutro()?"checked":""} onchange="reg().outro=this.checked;save()"> Ajouter à la fin (3 s)</label><button onclick="voirOutro()">Voir l’outro</button><canvas id="outro" width="540" height="960" hidden style="display:block;width:60%;margin:12px auto 0;border-radius:14px"></canvas></div><button id="ex"`);

// Suite d'épisode
function suite(i){const x=D().hist[i],e=x.etat||{},script=e.script||x.s;if(!script)return say("Cet épisode n’a pas de script.");
synchro();vierge();const d=D();d.tons=copie(e.tons);d.voix=copie(e.voix);
d.script="Suite de « "+(x.titre||x.t).split("\n")[0]+" » : mêmes personnages, nouvelle situation qui découle de la fin, sans répéter les gags.\n\nÉpisode précédent :\n"+sansBalises(script.replace(/\n/g," / "));
save();go("sp");say("Touche « Écrire l’histoire ».")}
const videos1=pageVideos;
pageVideos=()=>{let i=0;return videos1().replace(/<button onclick="supprimer\((\d+)\)">/g,(m,n)=>`<button onclick="suite(${n})">Écrire la suite</button>`+m)};
draw();
