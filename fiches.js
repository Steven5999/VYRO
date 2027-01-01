// Fiches repliées (image et nom) et images de référence envoyées à Claude avec l’épisode
const fichesOuvertes=new Set();
const drawFiches=draw;
draw=function(){drawFiches();if(S.p!="persos")return;
[...$("#v").querySelectorAll(".card")].slice(0,persos().length).forEach((c,i)=>{const p=persos()[i],d=document.createElement("details"),s=document.createElement("summary");
s.style.cssText="display:flex;align-items:center;gap:12px;cursor:pointer;font-weight:800;font-size:18px";
const cadre="flex:none;width:52px;height:52px;border-radius:14px;object-fit:cover";
s.innerHTML=(p.image?`<img src="${p.image}" alt="" style="${cadre}">`:`<span style="${cadre};display:grid;place-items:center;background:#dbe3ff">${esc((p.nom||"?")[0].toUpperCase())}</span>`)+`<span style="min-width:0;overflow-wrap:anywhere">${esc(p.nom||"Nouveau personnage")}</span>`;
d.append(s,...c.childNodes);
d.insertAdjacentHTML("beforeend",`<button onclick="this.nextElementSibling.click()">${p.image?"Changer":"Joindre"} l’image</button><input type="file" accept="${A?"text/*":"image/*"}" hidden onchange="choisirImage(${i},this.files[0])">`+(p.image?`<button onclick="telechargerImage(${i})">Télécharger l’image</button><button onclick="changerPerso(${i},'image','');draw()">Retirer l’image</button>`:""));
d.open=!p.nom||fichesOuvertes.has(p);d.ontoggle=()=>d.open?fichesOuvertes.add(p):fichesOuvertes.delete(p);
c.style.padding="12px 14px";c.append(d)})};
async function choisirImage(i,f){if(!f)return;const p=persos()[i];try{const m=await createImageBitmap(f),k=Math.min(1,768/Math.max(m.width,m.height)),c=document.createElement("canvas");
c.width=Math.round(m.width*k);c.height=Math.round(m.height*k);const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(m,0,0,c.width,c.height);
fichesOuvertes.add(p);changerPerso(persos().indexOf(p),"image",c.toDataURL("image/jpeg",.85));draw();say("Image enregistrée.")}catch(e){say("Choisis un fichier image.")}}

// nom de fichier = nom du personnage (sans la mention de parodie ni les signes interdits)
const nomImage=n=>n.split(" (")[0].normalize("NFC").replace(/[^\p{L}\p{N} _-]/gu,"").trim()||"personnage";
const nomsImages=l=>{const vus=new Set();return l.map(p=>{const b=nomImage(p.nom);let n=b,k=2;while(vus.has(n.toLowerCase()))n=b+" "+k++;vus.add(n.toLowerCase());return n})};
// Android : l'APK ouvre « Enregistrer sous » ; PC et navigateur : lien de téléchargement
function telechargerImage(i){const p=persos()[i],nom=nomImage(p.nom)+".jpg";
if(window.Montage&&Montage.telechargerImage)return Montage.telechargerImage(nom,p.image.split(",")[1]);
if(A&&!/Electron/.test(navigator.userAgent))return say("Mets l’application à jour pour télécharger.");
const a=document.createElement("a");a.href=p.image;a.download=nom;a.click()}

// toutes les images des personnages de l’épisode, même ceux qui ne parlent pas (distribution.js fait le tri)
function references(){return persos().filter(p=>p.nom&&p.image)}
const videoFiches=video;
video=()=>{const l=references();return videoFiches()+(l.length?"\n\n## Images de référence des personnages\nRedessine chaque personnage d’après son image jointe, dans le style de l’épisode : même visage, même coiffure, mêmes couleurs, mêmes vêtements et accessoires, identiques sur tous les plans.\n"+nomsImages(l).map((n,i)=>"- "+n+".jpg : "+l[i].nom).join("\n"):"")};
const claudeFiches=claude;
claude=function(){if(window.Montage&&Montage.references){const l=references(),n=nomsImages(l);Montage.references(JSON.stringify(l.map((p,i)=>({nom:n[i],image:p.image.split(",")[1]}))))}claudeFiches()};
if(S.p=="persos")draw();

// South Park et Les Simpson : qui est plus loin passe derrière
const PROFONDEUR="\n\n## Profondeur des personnages\nDessine les personnages du plus éloigné au plus proche, d’après la position de leurs pieds : plus les pieds sont hauts dans l’image, plus le personnage est loin. Un personnage éloigné ne recouvre jamais un personnage plus proche, ni son corps ni ses accessoires (parapluie, téléphone, chapeau). Avant de livrer, vérifie une image de chaque plan de groupe.";
const videoProfondeur=video;
video=()=>videoProfondeur()+PROFONDEUR;

// South Park : les cheveux coiffent le haut du crâne, ils ne descendent pas sur le visage
const CHEVEUX="\n\n## Cheveux\nPose les cheveux tout en haut de la tête : ils suivent le contour du crâne et le recouvrent, sans bande de peau au-dessus. Le front reste visible sous les cheveux, qui ne touchent jamais les yeux ni les paupières. Les cheveux restent à la même place quand la tête bouge. Avant de livrer, vérifie un gros plan de chaque personnage.";
const videoCheveux=video;
video=()=>videoCheveux()+(ayron()?"":CHEVEUX);

// une image téléchargeable par personnage de l'épisode, pour les reproduire ensuite
const PLANCHES="\n\n## Images des personnages à télécharger\nEn plus de la vidéo, donne UNE image PNG séparée pour CHAQUE personnage visible dans l’épisode, y compris les personnages inventés, les invités et les figurants (le narrateur seulement s’il apparaît à l’écran). Nom du fichier : NOM.png, avec le nom du personnage. Chaque image montre un seul personnage, en pied, de face, sur fond blanc, sans texte, exactement comme dans la vidéo. Avant de livrer, fais la liste des personnages et vérifie qu’aucune image ne manque.";
const videoPlanches=video;
// tous les personnages de l'épisode sont nommés, avec ou sans image
const listePersos=()=>{const l=new Map();persos().filter(p=>p.nom).forEach(p=>l.set(p.nom.toUpperCase(),p.caractere||""));
Object.keys(repliques().roles).forEach(n=>{if(n!="NARRATEUR"&&!l.has(n))l.set(n,"")});
return l.size?"\n\n## Personnages de l’épisode (tous à dessiner)\n"+[...l].map(([n,c])=>"- "+n+(c?" : "+c:"")).join("\n"):""};
video=()=>videoPlanches()+listePersos()+PLANCHES;
