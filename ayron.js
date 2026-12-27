// Série d'Ayron : personnages originaux, style 2D à peau jaune
const histoire0=histoire,video0=video,draw0=draw;
const ayron=()=>S.u=="Ayron";
histoire=()=>ayron()?"Écris l’histoire d’un épisode de dessin animé comique en français, d’environ 80 secondes.\n\nIdée : "+(D().idee||"invente")+"\n\nTon : satire familiale dans une petite ville, gags rapides, un père maladroit, personnages entièrement originaux avec de nouveaux prénoms français. N’utilise aucun personnage, nom, lieu ou réplique d’une série existante. Commence par une situation absurde, ajoute une surprise toutes les 10 secondes et termine par une chute qui rappelle le début.":histoire0();
video=()=>ayron()?["# Vidéo à créer","Crée la vidéo à partir de l’audio joint.","## Format","- Verticale 1080×1920, MP4","## Style","- "+STYLE_AYRON,"- Grands yeux, mains à quatre doigts","- Banlieue colorée, ciel bleu","## Montage","- Mêmes personnages sur tous les plans","- Plans de 2 à 4 secondes","- Sous-titres mot par mot, blancs à contour noir","- Bruitages sur les actions, sans musique","## Règles","- Aucun personnage, lieu ou logo d’une série existante","- L’audio prime : tire l'histoire de l'audio."].join("\n"):video0();
const jaune='<img src="ayron.jpg" alt="" style="position:absolute;right:12px;bottom:12px;width:45%;border-radius:18px">';
draw=function(){draw0();const v=$("#v");
if(ayron()){if(S.p=="studio"){const c=v.querySelector(".card");if(c)c.outerHTML='<div class="hero">'+jaune+'<p>✦ Créer une vidéo IA</p><h2>Les<br>Simpson</h2><button onclick="commencer()">Commencer →</button></div>'}
if(S.p=="sp")v.querySelector("h1").innerHTML="Les <b>Simpson</b>"}
else if(S.p=="studio"){const h=v.querySelector(".hero");if(h)h.insertAdjacentHTML("beforeend",'<img src="south.jpg" alt="" onerror="this.remove()" style="position:absolute;right:12px;bottom:12px;width:45%;border-radius:18px">')}};
draw();

// Titre et hashtags de l'épisode, après « J’ai ma vidéo »
const recu0=recu,apiRecu0=apiRecu,demanderGpt0=demanderGpt,fini0=fini,draw1=draw;
const consigneTitre=()=>"La vidéo de l’épisode est terminée. Écris en français un titre d’épisode court et accrocheur, sans dévoiler la chute, puis une ligne de hashtags : #dansmaville #animation"+(ayron()?"":" #southpark")+" et 3 à 5 hashtags liés au sujet. Réponds uniquement avec le titre puis les hashtags.\n\n"+((D().script||D().idee||"").trim());
function titrer(appli){const d=D();d.tt=1;d.titre="";save();draw();if(!A)return copy(consigneTitre());if(!appli&&A.apis&&JSON.parse(A.apis()).length){say("Écriture du titre…");return A.generer(consigneTitre(),S.u)}A.chatgpt(consigneTitre())}
function poserTitre(d,t){d.titre=t.trim();d.tt=0;save()}
recu=t=>{if(!S.u)S.u="Steven";const d=D();if(d.n!=3||!d.tt||!t.trim())return recu0(t);poserTitre(d,t);go("sp");say("Titre reçu.")};
apiRecu=(t,u)=>{const d=S.d[u];if(!d||d.n!=3||!d.tt)return apiRecu0(t,u);poserTitre(d,t);if(u==S.u)draw();say("Titre prêt.")};
demanderGpt=()=>{D().tt=0;demanderGpt0()};
fini=()=>{const d=D();d.tt=0;d.titre="";fini0()};
draw=function(){draw1();if(S.p!="sp")return;const v=$("#v"),d=D();
if(d.n==2){const b=[...v.querySelectorAll("button")].find(x=>x.textContent=="J’ai ma vidéo");if(b)b.onclick=()=>{D().n=3;go("sp");titrer()}}
if(d.n==3)v.insertAdjacentHTML("beforeend",(d.titre?'<div class="card"><p style="white-space:pre-line">'+esc(d.titre)+'</p></div><button onclick="copy(D().titre)">Copier le titre et les hashtags</button>':"")+'<button class="g" onclick="titrer()">'+(d.titre?"Refaire le titre":"Créer le titre et les hashtags")+'</button><button class="g" onclick="titrer(true)">Passer par l’application ChatGPT</button>')};
draw();
