// Outro de 4 s (dessins originaux) et suite d'épisode
const DUREE=4;
const avecOutro=()=>!!reg().outro,rallonge=()=>avecOutro()?DUREE:0;
function ecrit(g,t,x,y,T,coul){g.font=T+"px Luckiest,system-ui";g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=T*.24;g.strokeStyle="#111";g.strokeText(t,x,y);g.fillStyle=coul;g.fillText(t,x,y)}
function dessineOutro(g,W,H,t){const simpson=S.u=="Ayron",U=Math.min(W,H*.62),borne=x=>Math.max(0,Math.min(1,x)),elan=x=>{x=borne(x);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)};
const degrade=(y0,y1,a,b)=>{const d=g.createLinearGradient(0,y0,0,y1);d.addColorStop(0,a);d.addColorStop(1,b);return d};
const trace=(c,f,ep)=>{g.beginPath();f();g.fillStyle=c;g.fill();if(ep!==0){g.lineWidth=U*.007;g.strokeStyle="#161225";g.stroke()}};
const poly=(c,p,ep)=>trace(c,()=>{p.forEach((q,i)=>g[i?"lineTo":"moveTo"](q[0]*W,q[1]*H));g.closePath()},ep);
const rond=(c,x,y,r,ep)=>trace(c,()=>g.arc(x,y,r,0,7),ep);
const rect=(c,x,y,w,h,r,ep)=>trace(c,()=>g.roundRect(x,y,w,h,r),ep);
const nuage=(x,y,r)=>[[-1.1,.15,.7],[0,-.2,1],[1.1,.1,.75],[.2,.35,.8],[-.5,.35,.7]].forEach(([a,b,k])=>rond("#fff",x+a*r,y+b*r,k*r,0));
g.save();g.fillStyle=degrade(0,H*.8,simpson?"#2f9df4":"#4a7fd6",simpson?"#c9f0ff":"#d6efff");g.fillRect(0,0,W,H);
// soleil et rayons
g.save();g.translate(W*.82,H*.11);g.rotate(t*.15);g.fillStyle="#ffffff30";for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.beginPath();g.moveTo(0,0);g.lineTo(U*.5,-U*.05);g.lineTo(U*.5,U*.05);g.fill()}g.restore();
const lueur=g.createRadialGradient(W*.82,H*.11,0,W*.82,H*.11,U*.2);lueur.addColorStop(0,"#fff6b0");lueur.addColorStop(.45,"#ffd84a");lueur.addColorStop(1,"#ffd84a00");rond(lueur,W*.82,H*.11,U*.2,0);
[[.15,.09,.055],[.6,.2,.04],[.3,.4,.03]].forEach(([x,y,r],i)=>nuage(((x+t*.025*(i+1))%1.3-.1)*W,y*H,r*U));
if(simpson){
// banlieue peinte : collines, maisons, arbres, rue
trace(degrade(H*.6,H,"#8fd66a","#3f9b45"),()=>{g.moveTo(0,H*.72);g.bezierCurveTo(W*.3,H*.62,W*.55,H*.76,W,H*.66);g.lineTo(W,H);g.lineTo(0,H)});
[["#f4a6b8","#b4475f",.04,.71,.24],["#ffe08a","#c8603a",.37,.69,.27],["#a9d8f5","#3d6fae",.72,.715,.23]].forEach(([mur,toit,x,y,w])=>{const X=x*W,Y=y*H,l=w*W,h=U*.2;rect(mur,X,Y,l,h,U*.008);poly(toit,[[x-.025,y],[x+w/2,y-U*.13/H],[x+w+.025,y]]);
rect("#7a4a2e",X+l*.4,Y+h*.45,l*.2,h*.55,U*.02);[.08,.68].forEach(k=>{rect(degrade(Y,Y+h,"#e8fbff","#7cc3e8"),X+l*k,Y+h*.18,l*.24,h*.28,U*.006);g.beginPath();g.moveTo(X+l*(k+.12),Y+h*.18);g.lineTo(X+l*(k+.12),Y+h*.46);g.stroke()})});
[[.32,.755],[.68,.76],[.97,.75]].forEach(([x,y],i)=>{const X=x*W,Y=y*H,o=Math.sin(t*2+i)*U*.006;rect("#8a5a34",X-U*.012,Y,U*.024,U*.1,U*.008);[[-.04,.0,.045],[.04,.0,.045],[0,-.045,.058]].forEach(([a,b,r])=>rond(degrade(Y-U*.1,Y+U*.04,"#6fd36a","#2e8b45"),X+a*U+o,Y+b*U,r*U))});
poly("#6c6f7d",[[0,.86],[1,.84],[1,.95],[0,.97]]);for(let i=0;i<6;i++){const x=((i*.2-t*.08)%1.2+1.2)%1.2-.1;poly("#ffe36b",[[x,.905],[x+.08,.903],[x+.08,.915],[x,.917]],0)}
}else{
// petite ville de montagne en papier découpé
poly("#8d83c4",[[-.15,.78],[.22,.46],[.6,.78]]);poly("#6c62a8",[[.28,.8],[.7,.43],[1.2,.8]]);poly("#fff",[[.12,.546],[.22,.46],[.325,.55],[.27,.535],[.22,.565],[.18,.537]]);poly("#fff",[[.585,.53],[.7,.43],[.825,.525],[.76,.51],[.7,.545],[.64,.515]]);
poly("#eef6ff",[[-.05,.74],[.3,.7],[.62,.745],[1.05,.69],[1.05,1.05],[-.05,1.05]]);
[[.08,.73,1],[.19,.75,.7],[.86,.73,1.1],[.96,.76,.75]].forEach(([x,y,k])=>{const X=x*W,Y=y*H,u=U*k;rect("#7a4a2e",X-u*.012,Y,u*.024,u*.045,0);[0,1,2].forEach(i=>{const b=Y-i*u*.055,l=u*(.085-i*.018);trace("#2e7d4f",()=>{g.moveTo(X-l,b);g.lineTo(X,b-u*.1);g.lineTo(X+l,b);g.closePath()})})});
[["#e2574c",.31,.735,.17],["#f2c14e",.52,.75,.19]].forEach(([mur,x,y,w])=>{const X=x*W,Y=y*H,l=w*W,h=U*.14;rect(mur,X,Y,l,h,0);poly("#fff",[[x-.025,y],[x+w/2,y-U*.09/H],[x+w+.025,y]]);rect("#5a3a2a",X+l*.4,Y+h*.45,l*.22,h*.55,0);rect("#ffe9a0",X+l*.08,Y+h*.2,l*.22,h*.3,0);rect("#ffe9a0",X+l*.72,Y+h*.2,l*.2,h*.3,0)});
poly("#fff",[[-.05,.87],[.4,.84],[1.05,.89],[1.05,1.05],[-.05,1.05]]);
for(let i=0;i<60;i++){const x=(i*.618%1+Math.sin(t*1.5+i)*.012)*W,y=((i*.377+t*(.08+i%4*.025))%1)*H;rond("#ffffffdd",x,y,U*(.004+i%3*.002),0)}}
// confettis
if(t>.5)for(let i=0;i<34;i++){const x=(i*.618%1)*W+Math.sin(t*3+i)*U*.03,y=((t-.5)*(.22+i%5*.04)+i*.137%.3-.3)*H;if(y<0)continue;g.save();g.translate(x,y);g.rotate(t*4+i);g.fillStyle=["#ff4d6d","#ffd90f","#3ddc84","#8a5cff","#ff8a00"][i%5];g.fillRect(-U*.012,-U*.006,U*.024,U*.012);g.restore()}
// titre
const mots=simpson?["À LA","PROCHAINE !"]:["À","BIENTÔT !"];mots.forEach((m,i)=>{const k=elan((t-.15-i*.18)/.45);if(!k)return;g.save();g.translate(W/2,H*(.17+i*.085)+Math.sin(t*3+i)*U*.008);g.scale(k,k);g.rotate(-.05);ecrit(g,m,U*.008,U*.012,U*.13,"#161225");ecrit(g,m,0,0,U*.13,simpson?"#ffd90f":i?"#ff5a4d":"#fff");g.restore()});
// bouton « abonne-toi », puis le doigt qui le touche
const touche=t>2.2,b=elan((t-.8)/.5),appui=t>2.2&&t<2.45?.9:1;if(b){g.save();g.translate(W/2,H*.39);g.scale(b*appui,b*appui);rect("#0006",-U*.39,-U*.075,U*.8,U*.18,U*.09,0);rect(touche?"#2fbf71":"#ff3b5c",-U*.4,-U*.09,U*.8,U*.18,U*.09);ecrit(g,touche?"ABONNÉ ✓":"ABONNE-TOI",0,U*.006,U*.095,"#fff");g.restore()}
if(t>1.5&&t<3){const k=borne((t-1.5)/.7),x=W*(.95-.33*k),y=H*(.56-.15*k);g.save();g.translate(x,y);g.rotate(-.5);rect("#fff",-U*.025,-U*.01,U*.05,U*.11,U*.025);rect("#fff",-U*.055,U*.07,U*.11,U*.09,U*.035);g.restore();if(touche)for(let i=0;i<8;i++){const a=i*Math.PI/4,r=U*(.05+(t-2.2)*.2);rond("#fff",W*.62+Math.cos(a)*r,H*.41+Math.sin(a)*r,U*.008,0)}}
// bas : la suite
const s=borne((t-2.6)/.4);if(s){g.globalAlpha=s;rect("#161225cc",W*.5-U*.4,H*.5-U*.055,U*.8,U*.11,U*.055,0);ecrit(g,"La suite bientôt…",W/2,H*.5+U*.004,U*.058,"#fff");g.globalAlpha=1}
// ouverture en cercle
const o=borne(t/.45);if(o<1){g.fillStyle="#161225";g.beginPath();g.rect(0,0,W,H);g.arc(W/2,H/2,o*Math.hypot(W,H)/2+1,0,7,true);g.fill()}
g.restore()}
// Petit jingle ajouté à la fin du son
function jingle(c){const hz=c.sampleRate,b=c.createBuffer(1,DUREE*hz,hz),x=b.getChannelData(0);(S.u=="Ayron"?[72,76,79,81,84]:[67,71,74,71,79]).forEach((n,k)=>{const f=440*Math.pow(2,(n-69)/12),s=Math.round((.1+k*.18)*hz),long=k==4?1.2:.3;for(let i=0;i<long*hz;i++){const u=i/hz;x[s+i]+=.22*Math.min(1,u/.01,(long-u)/.05)*Math.exp(-u*3)*(Math.sin(6.2832*f*u)+.3*Math.sin(12.5664*f*u))}});return b}

let apercu=0;
async function voirOutro(){const c=$("#outro");if(!c)return;await document.fonts.load("40px Luckiest");c.hidden=false;const g=c.getContext("2d"),n=++apercu,t0=performance.now();
const image=()=>{if(n!=apercu||!c.isConnected)return;const t=(performance.now()-t0)/1000;dessineOutro(g,c.width,c.height,Math.min(t,DUREE));if(t<DUREE)requestAnimationFrame(image)};image()}
const page3=pageMontage;
pageMontage=()=>page3().replace('<button id="ex"',`<div class="card"><b>Outro ${S.u=="Ayron"?"Les Simpson":"South Park"}</b><label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" style="width:22px;height:22px;margin:0" ${avecOutro()?"checked":""} onchange="reg().outro=this.checked;save()"> Ajouter à la fin (4 s)</label><button onclick="voirOutro()">Voir l’outro</button><canvas id="outro" width="540" height="960" hidden style="display:block;width:60%;margin:12px auto 0;border-radius:14px"></canvas></div><button id="ex"`);

// Variante : Claude anime l'outro dans le style de l'épisode, avec ses personnages
const consigneOutro=()=>!reg().outroClaude?"":"\n\n## Outro\nAprès la fin de l’histoire, ajoute une outro de 4 secondes dans exactement le même style visuel que l’épisode (mêmes règles de dessin, de couleurs et de décor). Les personnages originaux de l’épisode saluent et font un dernier petit gag muet. Seule exception à la règle sans texte : affiche « Abonne-toi » en grand, dans une typographie assortie au style. Ajoute un court jingle.";
const draw5=draw;
draw=function(){draw5();if(S.p!="sp"||D().n!=2||D().ed)return;const b=[...$("#v").querySelectorAll("button")].find(x=>x.textContent=="J’ai ma vidéo");if(!b)return;
b.insertAdjacentHTML("beforebegin",`<label class="card" style="display:flex;gap:10px;align-items:center"><input type="checkbox" style="width:22px;height:22px;margin:0;flex:none" ${reg().outroClaude?"checked":""} onchange="reg().outroClaude=this.checked;if(this.checked)reg().outro=false;save()"> Outro animée par Claude, avec les personnages</label>`)};

// Suite d'épisode
function suite(i){const x=D().hist[i],e=x.etat||{},script=e.script||x.s;if(!script)return say("Cet épisode n’a pas de script.");
synchro();vierge();const d=D();d.tons=copie(e.tons);d.voix=copie(e.voix);
d.script="Suite de « "+(x.titre||x.t).split("\n")[0]+" » : mêmes personnages, nouvelle situation qui découle de la fin, sans répéter les gags.\n\nÉpisode précédent :\n"+sansBalises(script.replace(/\n/g," / "));
save();go("sp");say("Touche « Écrire l’histoire ».")}
const videos1=pageVideos;
pageVideos=()=>{let i=0;return videos1().replace(/<button onclick="supprimer\((\d+)\)">/g,(m,n)=>`<button onclick="suite(${n})">Écrire la suite</button>`+m)};
draw();
