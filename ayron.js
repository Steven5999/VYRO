// Série d'Ayron : personnages originaux, style 2D à peau jaune
const histoire0=histoire,video0=video,draw0=draw;
const ayron=()=>S.u=="Ayron";
// Même système que South Park : seul le thème change
const theme=style=>["# Thème (prioritaire)","Garde le même système, la même structure et les mêmes règles que les consignes ci-dessous, mais change l’univers :","- Satire familiale dans une petite ville, un père maladroit, gags rapides","- Personnages entièrement originaux avec des prénoms français"].concat(style?["- Style visuel : "+STYLE_AYRON]:[],["- Ignore tout nom, personnage, lieu, réplique ou style visuel propre à South Park ou à une autre série existante"]).join("\n")+"\n\n";
histoire=()=>ayron()?theme()+histoire0():histoire0();
video=()=>ayron()?theme(true)+video0():video0();
const jaune='<img src="ayron.jpg" alt="" style="position:absolute;right:12px;bottom:12px;width:45%;border-radius:18px">';
draw=function(){draw0();const v=$("#v");
if(ayron()){if(S.p=="studio"){const c=v.querySelector(".card");if(c)c.outerHTML='<div class="hero">'+jaune+'<p>✦ Créer une vidéo IA</p><h2>Les<br>Simpson</h2><button onclick="commencer()">Commencer →</button></div>'}
if(S.p=="sp")v.querySelector("h1").innerHTML="Les <b>Simpson</b>"
if(S.p=="studio"){const q=v.querySelector(".q");if(q)q.previousElementSibling.insertAdjacentHTML("beforebegin",'<h2>Mes projets</h2>'+carte("Les Simpson","Dernière modification : "+date(D().at),"go('sp')"))}}
else if(S.p=="studio"){const h=v.querySelector(".hero");if(h)h.insertAdjacentHTML("beforeend",'<img src="south.jpg" alt="" onerror="this.remove()" style="position:absolute;right:12px;bottom:12px;width:45%;border-radius:18px">')}};
draw();
