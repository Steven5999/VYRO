// Série d'Ayron : personnages originaux, style 2D à peau jaune
const histoire0=histoire,video0=video,draw0=draw;
const ayron=()=>S.u=="Ayron";
histoire=()=>ayron()?"Écris l’histoire d’un épisode de dessin animé comique en français, d’environ 80 secondes.\n\nIdée : "+(D().idee||"invente")+"\n\nTon : satire familiale dans une petite ville, gags rapides, un père maladroit, personnages entièrement originaux avec de nouveaux prénoms français. N’utilise aucun personnage, nom, lieu ou réplique d’une série existante. Commence par une situation absurde, ajoute une surprise toutes les 10 secondes et termine par une chute qui rappelle le début.":histoire0();
video=()=>ayron()?["# Vidéo à créer","Crée la vidéo à partir de l’audio joint.","## Format","- Verticale 1080×1920, MP4","## Style","- "+STYLE_AYRON,"- Grands yeux, mains à quatre doigts","- Banlieue colorée, ciel bleu","## Montage","- Mêmes personnages sur tous les plans","- Plans de 2 à 4 secondes","- Aucun sous-titre ni texte sur l’image : l’application les ajoute ensuite","- Bruitages sur les actions, sans musique","## Règles","- Aucun personnage, lieu ou logo d’une série existante","- L’audio prime : tire l'histoire de l'audio."].join("\n"):video0();
const jaune='<img src="ayron.jpg" alt="" style="position:absolute;right:12px;bottom:12px;width:45%;border-radius:18px">';
draw=function(){draw0();const v=$("#v");
if(ayron()){if(S.p=="studio"){const c=v.querySelector(".card");if(c)c.outerHTML='<div class="hero">'+jaune+'<p>✦ Créer une vidéo IA</p><h2>Les<br>Simpson</h2><button onclick="commencer()">Commencer →</button></div>'}
if(S.p=="sp")v.querySelector("h1").innerHTML="Les <b>Simpson</b>"}
else if(S.p=="studio"){const h=v.querySelector(".hero");if(h)h.insertAdjacentHTML("beforeend",'<img src="south.jpg" alt="" onerror="this.remove()" style="position:absolute;right:12px;bottom:12px;width:45%;border-radius:18px">')}};
draw();

// Titre et hashtags de l'épisode, via l'application ChatGPT
const recu0=recu,fini0=fini,draw1=draw;
const consigneTitre=s=>"La vidéo de l’épisode est terminée. Écris en français un titre d’épisode court et accrocheur, sans dévoiler la chute, puis une ligne avec exactement ces hashtags, sans en ajouter aucun autre : #danscetteville #animation #southpark #IA #roblox. Réponds uniquement avec le titre puis les hashtags.\n\nScript de l’épisode :\n"+(s||"").trim();
const cible=(d,k)=>k=="ep"?d:(d.hist||[]).find(x=>x.at===k);
function titrer(k){const d=D(),c=cible(d,k);if(!c)return;d.tt=k;save();const t=consigneTitre(k=="ep"?d.script||d.idee:c.s);if(!A)return copy(t);if(A.chatgptTexte)A.chatgptTexte(t);else A.chatgpt(t)}
function poserTitre(k,t){const d=D(),c=cible(d,k);if(!c||!t.trim())return say("Rien à coller. Copie d’abord le titre.");c.titre=t.trim();d.tt=0;save();go(k=="ep"?"sp":"videos");say("Titre enregistré.")}
async function collerTitre(k){let t="";try{t=A?A.paste():await navigator.clipboard.readText()}catch(e){}$("#u").innerHTML="";poserTitre(k,t||"")}
recu=t=>{if(!S.u)S.u="Steven";const d=D();if(d.tt&&cible(d,d.tt)&&/#dansmaville/i.test(t))return poserTitre(d.tt,t);recu0(t)};
fini=()=>{const d=D(),titre=d.titre,script=d.script;d.titre="";d.tt=0;fini0();if(titre&&script){d.hist[0].titre=titre;save()}};
function menuVideo(i){const x=D().hist[i],bouton=(n,f,g)=>`<button${g?' class="g"':""} onclick="${f}">${n}</button>`,fermer="$('#u').innerHTML=''";
$("#u").innerHTML=`<div class="card" role="dialog" aria-modal="true" style="margin:0 0 18px"><b>${esc(x.t)}</b>${x.titre?`<p style="white-space:pre-line">${esc(x.titre)}</p>`:""}`+bouton("Copier le script",`copy(D().hist[${i}].s);${fermer}`)+(x.titre?bouton("Copier le titre et les hashtags",`copy(D().hist[${i}].titre);${fermer}`):"")+bouton("Demander le titre à ChatGPT",`${fermer};titrer(${x.at})`)+bouton("Coller le titre",`collerTitre(${x.at})`,1)+bouton("Fermer",fermer,1)+`</div>`;scrollTo(0,0)}
draw=function(){draw1();const v=$("#v"),d=S.u?D():{};
if(S.p=="videos")v.querySelectorAll("button.card").forEach((b,i)=>{b.onclick=()=>menuVideo(i);const p=b.querySelector("p");p.textContent=p.textContent.replace("toucher pour copier le script","toucher pour les options")});
if(S.p!="sp")return;
if(d.n==2){const b=[...v.querySelectorAll("button")].find(x=>x.textContent=="J’ai ma vidéo");if(b)b.onclick=()=>{D().n=3;go("sp");titrer("ep")}}
if(d.n==3)v.insertAdjacentHTML("beforeend",(d.titre?'<div class="card"><p style="white-space:pre-line">'+esc(d.titre)+'</p></div><button onclick="copy(D().titre)">Copier le titre et les hashtags</button>':"")+'<button class="g" onclick="titrer(\'ep\')">Demander le titre à ChatGPT</button><button class="g" onclick="collerTitre(\'ep\')">Coller le titre</button>')};
draw();
