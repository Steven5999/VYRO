// Partie 2, épisodes spéciaux et trophées
CHAMPS.push("partie");
const premiere=t=>(t||"").split("\n")[0].replace(/\s*[–-]\s*Partie \d+/i,"").replace(/#\S+/g,"").trim();
const avecPartie=(t,n)=>{const l=t.trim().split("\n");if(!/partie \d+/i.test(l[0]))l[0]+=" – Partie "+n;return l.join("\n")};
function partie2(i){const x=D().hist[i],e=x.etat||{},script=e.script||x.s;if(!script)return say("Cet épisode n’a pas de script.");
const n=(e.partie||1)+1,nom=premiere(x.titre||x.t),lignes=sansBalises(script).split("\n").filter(l=>l.trim());
const noms=[...new Set(lignes.map(l=>(/^\s*\**\s*([^:*]{1,24}?)\s*\**\s*:/.exec(l)||[])[1]).filter(q=>q&&q.toUpperCase()!="NARRATEUR"))];
synchro();vierge();const d=D();d.tons=copie(e.tons);d.voix=copie(e.voix);d.partie=n;d.titre=nom+" – Partie "+n;
d.script="Partie "+n+" de « "+nom+" ». Reprends les mêmes personnages"+(noms.length?" ("+noms.join(", ")+")":"")+" et démarre exactement là où la chute s’est arrêtée.\n\nFin de la partie précédente :\n"+lignes.slice(-6).join("\n");
save();go("sp");say("Touche « Écrire l’histoire ».")}
const poser0=poserTitre;
poserTitre=(k,t)=>{const c=cible(D(),k),n=c&&(k=="ep"?c.partie:(c.etat||{}).partie);return poser0(k,n&&t.trim()?avecPartie(t,n):t)};
const carte0=ttCarte;
ttCarte=(x,i)=>carte0(x,i).replace(`<button onclick="supprimer(${i})">`,`<button onclick="partie2(${i})">Partie ${((x.etat||{}).partie||1)+1}</button><button onclick="supprimer(${i})">`);

// épisodes spéciaux : les fêtes des 60 prochains jours
function paques(a){const g=a%19,c=Math.floor(a/100),h=(c-Math.floor(c/4)-Math.floor((8*c+13)/25)+19*g+15)%30,i=h-Math.floor(h/28)*(1-Math.floor(29/(h+1))*Math.floor((21-g)/11)),j=(a+Math.floor(a/4)+i+2-c+Math.floor(c/4))%7,l=i-j,m=3+Math.floor((l+40)/44);return new Date(a,m-1,l+28-31*Math.floor(m/4))}
const FETES=[["Nouvel An",1,1,"Les bonnes résolutions de toute la ville tournent mal dès le premier matin."],
["Épiphanie",1,6,"Celui qui trouve la fève devient vraiment roi de la ville et abuse de son pouvoir."],
["Chandeleur",2,2,"Une crêpe lancée trop fort ne redescend jamais."],
["Saint-Valentin",2,14,"Une lettre d’amour sans nom arrive à la mauvaise personne."],
["Poisson d’avril",4,1,"Plus personne ne croit à rien, même quand le danger est réel."],
["Pâques",0,0,"La chasse aux œufs dégénère en guerre entre voisins."],
["Fête de la musique",6,21,"Tout le monde joue en même temps et personne ne veut s’arrêter."],
["Vacances d’été",7,4,"Le départ en vacances échoue avant la sortie du parking."],
["Rentrée",9,1,"Le nouvel élève a l’air d’en savoir beaucoup trop sur la ville."],
["Halloween",10,31,"Un costume trop réussi sème la panique dans le quartier."],
["Noël",12,25,"Le Père Noël tombe en panne et demande de l’aide aux pires habitants."]];
function prochaines(maintenant){const auj=new Date(maintenant);auj.setHours(0,0,0,0);
return FETES.map(([nom,m,j,idee])=>{const date=a=>m?new Date(a,m-1,j):paques(a);let d=date(auj.getFullYear());if(d<auj)d=date(auj.getFullYear()+1);return{nom,idee,jours:Math.round((d-auj)/864e5)}}).filter(f=>f.jours<=60).sort((a,b)=>a.jours-b.jours).slice(0,3)}
function special(nom){const f=prochaines(Date.now()).find(f=>f.nom===nom);if(!f)return;synchro();vierge();D().script="Épisode spécial "+f.nom+" : "+f.idee;save();go("sp");say("Touche « Écrire l’histoire ».")}
let fetesOuvertes=false;
const carteFetes=()=>{const l=prochaines(Date.now());return l.length?`<div class="card" style="padding:10px 12px"><details ${fetesOuvertes?"open":""} ontoggle="fetesOuvertes=this.open"><summary style="cursor:pointer;font-weight:800">Épisodes spéciaux (${l.length})</summary>${l.map(f=>`<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><span style="flex:1;min-width:0"><b>${f.nom}</b> · ${f.jours?"dans "+f.jours+" j":"aujourd’hui"}</span><button style="margin:0;min-height:44px;width:auto;flex:none;padding:0 14px" onclick="special('${f.nom}')">Écrire</button></div>`).join("")}</details></div>`:""};

// trophées : gagnés une fois, ils restent
const sommeStats=(h,k)=>h.reduce((a,x)=>a+(+(x.tt_stats||{})[k]||0),0);
const TROPHEES=[["ep1","🎬","Premier épisode",h=>h.length,1],["ep10","📺","10 épisodes",h=>h.length,10],["ep50","🏆","50 épisodes",h=>h.length,50],
["v1k","👀","1 000 vues",h=>sommeStats(h,"vues"),1e3],["v10k","🚀","10 000 vues",h=>sommeStats(h,"vues"),1e4],["v100k","🌟","100 000 vues",h=>sommeStats(h,"vues"),1e5],
["l100","❤️","100 j’aime",h=>sommeStats(h,"likes"),100],["p2","🔁","Première partie 2",h=>h.filter(x=>(x.etat||{}).partie).length,1]];
function carteTrophees(){const d=D(),g=d.trophees||(d.trophees={}),h=d.hist||[];let neuf=false;
const l=TROPHEES.map(([id,icone,nom,compte,but])=>{const n=compte(h);if(n>=but&&!g[id]){g[id]=Date.now();neuf=true}
return`<p style="opacity:${g[id]?1:.45}">${g[id]?icone:"🔒"} <b>${nom}</b>${g[id]?"":" · "+Math.min(n,but).toLocaleString("fr-FR")+" / "+but.toLocaleString("fr-FR")}</p>`}).join("");
if(neuf)save();return`<div class="card"><b>Trophées</b>${l}</div>`}
const drawSaisons=draw;
draw=function(){drawSaisons();if(S.p=="studio")$("#v").insertAdjacentHTML("beforeend",carteFetes());if(S.p=="profil")$("#v").insertAdjacentHTML("beforeend",carteTrophees())};
draw();
