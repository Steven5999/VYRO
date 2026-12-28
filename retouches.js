// Retouches : peau jaune poussin, scripts réalistes, boutons retirés, lecteur, miniature de secours
const REALISTE="\n\n## Règle prioritaire : histoire réaliste\nRaconte une histoire crédible, qui pourrait arriver dans la vraie vie : aucun surnaturel, magie, fantôme, monstre, extraterrestre, superpouvoir ni voyage dans le temps. L’histoire doit être cohérente : une situation de départ claire, des événements qui découlent logiquement les uns des autres, des personnages aux réactions plausibles et une fin qui résout la situation. L’humour vient des personnages et des quiproquos. Cette règle remplace toute consigne contraire.";
const histoireAvant=histoire,videoAvant=video;
histoire=()=>histoireAvant().replace("Commence par une situation absurde, ajoute une surprise toutes les 10 secondes","Commence par une situation du quotidien qui dérape, ajoute un rebondissement crédible régulièrement")+REALISTE;
video=()=>ayron()?videoAvant().replace("peau jaune","peau jaune poussin"):videoAvant();

const drawAvant=draw;
draw=function(){if(S.u)reg().outroClaude=false;drawAvant();
if(S.p=="sp"){const v=$("#v");v.querySelector('button[onclick="eleven()"]')?.remove();
for(const l of v.querySelectorAll("label"))if(l.textContent.includes("Outro animée par Claude"))l.remove()}
if(S.p=="profil")$("#v").insertAdjacentHTML("beforeend",cartePhoto());
// accueil : la photo de chaque créateur remplace la silhouette
if(S.p=="home")for(const b of $("#v").querySelectorAll("button.qui")){const u=["Steven","Ayron"].find(n=>b.getAttribute("onclick")==`entrer('${n}')`),img=u&&S.d[u]?.photo;
if(img)b.querySelector("span").innerHTML=`<img src="${img}" alt="" style="display:block;width:100%;height:100%;border-radius:50%;object-fit:cover">`}};

// photo de profil, propre à chaque créateur (« text/* » ouvre le sélecteur de tous les fichiers dans l’APK)
const rond="border-radius:50%;object-fit:cover";
const cartePhoto=()=>`<div class="card"><b>Photo de profil</b>${D().photo?`<img src="${D().photo}" alt="" style="display:block;width:96px;height:96px;margin:10px auto;${rond}">`:""}<button onclick="$('#pdp').click()">${D().photo?"Changer":"Choisir"} la photo</button><input id="pdp" type="file" accept="${A?"text/*":"image/*"}" hidden onchange="choisirPhoto(this.files[0])"></div>`;
async function choisirPhoto(f){if(!f)return;const d=D();try{const i=await createImageBitmap(f),c=document.createElement("canvas"),m=Math.min(i.width,i.height);c.width=c.height=240;
c.getContext("2d").drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,240,240);d.photo=c.toDataURL("image/jpeg",.85);save();draw();say("Photo enregistrée.")}catch(e){say("Choisis un fichier image.")}}

// Mes vidéos : sans miniature, photo du créateur (ou son initiale)
const carteAvant=ttCarte;
ttCarte=(x,i)=>carteAvant(x,i).replace(/<div style="(flex:none;width:54px[^"]*)"><\/div>/,(_,cadre)=>D().photo?`<img src="${D().photo}" alt="Photo de ${S.u}" style="${cadre}">`:`<div style="${cadre};display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;color:#0a2be0">${S.u[0]}</div>`);

// lecteur vidéo au format 9:16, sans bandes noires (ombre au lieu d’une bordure : les sous-titres restent calés)
document.head.insertAdjacentHTML("beforeend","<style>#film{display:block;width:min(100%,36.5625vh)!important;height:auto;max-height:65vh!important;aspect-ratio:9/16;margin:14px auto!important;border-radius:26px!important;box-shadow:0 0 0 4px #fff,0 16px 36px rgba(0,0,40,.45)}</style>");
draw();
