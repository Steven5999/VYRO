// Voix repliées : une ligne par voix, toucher pour ouvrir ses réglages
const ouvertes=new Set();
const draw4=draw;
draw=function(){draw4();
const voixEtape=S.p=="sp"&&D().n==1&&!D().ed;if(!voixEtape&&S.p!="voix")return;
$("#v").querySelectorAll(S.p=="voix"?".card.vx":".card:has(input[type=range])").forEach(c=>{
const champ=c.querySelector("input:not([type=range])"),nom=S.p=="voix"?champ.value:c.querySelector("b").textContent,k=S.p+"/"+nom;
const d=document.createElement("details"),s=document.createElement("summary");s.textContent=nom;s.style.cssText="font-weight:800;min-height:28px;cursor:pointer";
if(S.p!="voix")c.querySelector("b").remove();d.append(s,...c.childNodes);d.open=ouvertes.has(k);d.ontoggle=()=>d.open?ouvertes.add(k):ouvertes.delete(k);
c.style.padding="10px 16px";c.style.marginTop="6px";c.append(d)})};
draw();
