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

// l’ancien aperçu de l’outro (elle s’ouvre désormais en grand) laissait un grand vide
document.head.insertAdjacentHTML("beforeend","<style>#outro{display:none!important}</style>");

// mini animations au toucher : rebond des boutons et cases, catégorie qui glisse en s’ouvrant
addEventListener("click",e=>{if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
const rebond=(el,creux)=>el?.animate([{scale:1},{scale:creux},{scale:1.04},{scale:1}],{duration:320,easing:"ease-out"});
const b=e.target.closest("button,a.b,summary,input[type=checkbox]");if(!b)return;
if(b.closest("#b"))return requestAnimationFrame(()=>rebond(document.querySelector("#b button.on"),.88));
rebond(b,b.type=="checkbox"?.75:.94);
if(b.tagName=="SUMMARY")requestAnimationFrame(()=>{const d=b.parentNode;if(d.open)[...d.children].slice(1).forEach((x,i)=>x.animate([{opacity:0,translate:"0 -10px"},{opacity:1,translate:"0 0"}],{duration:240,delay:i*40,easing:"ease-out",fill:"backwards"}))})},true);
