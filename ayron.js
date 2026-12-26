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
