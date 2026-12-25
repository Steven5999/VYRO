// Série d'Ayron : personnages originaux, style cartoon 3D à peau jaune
const histoire0=histoire,video0=video,draw0=draw;
const ayron=()=>S.u=="Ayron";
histoire=()=>ayron()?"Écris l’histoire d’un épisode de dessin animé comique en français, d’environ 80 secondes.\n\nIdée : "+(D().idee||"invente")+"\n\nTon : satire familiale dans une petite ville, gags rapides, un père maladroit, personnages entièrement originaux avec de nouveaux prénoms français. N’utilise aucun personnage, nom, lieu ou réplique d’une série existante. Commence par une situation absurde, ajoute une surprise toutes les 10 secondes et termine par une chute qui rappelle le début.":histoire0();
video=()=>ayron()?"Crée la vidéo à partir de l’audio joint : verticale 1080×1920, MP4. Style : cartoon 3D, personnages originaux à la peau jaune, grands yeux ronds, mains à quatre doigts, banlieue colorée, ciel bleu. Aucun personnage, lieu ou logo d’une série existante. Garde les mêmes personnages sur tous les plans, plans de 2 à 4 secondes, sous-titres mot par mot blancs à contour noir, bruitages sur les actions, sans musique. L’audio prime : tire l'histoire de l'audio.":video0();
const jaune='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r="36" fill="#ffd83d"/><path d="M18 36Q30 6 52 18Q74 6 82 36Q62 26 50 30Q36 26 18 36Z" fill="#5b3a1e"/><circle cx="38" cy="48" r="11" fill="#fff"/><circle cx="62" cy="48" r="11" fill="#fff"/><circle cx="40" cy="49" r="3"/><circle cx="60" cy="49" r="3"/><path d="M34 68Q50 82 66 68Z" fill="#3a1420"/></svg>';
draw=function(){draw0();const v=$("#v");
if(ayron()){if(S.p=="studio"){const c=v.querySelector(".card");if(c)c.outerHTML='<div class="hero">'+jaune+'<p>✦ Créer une vidéo IA</p><h2>Les<br>Simpson</h2><button onclick="commencer()">Commencer →</button></div>'}
if(S.p=="sp")v.querySelector("h1").innerHTML="Les <b>Simpson</b>"}
else if(S.p=="studio"){const h=v.querySelector(".hero");if(h)h.insertAdjacentHTML("beforeend",'<img src="south.jpg" alt="" onerror="this.remove()" style="position:absolute;right:12px;bottom:12px;width:45%;border-radius:18px">')}};
draw();
