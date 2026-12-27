// Sous-titres calés : fichier SRT de Claude, ou une touche à chaque réplique
CHAMPS.push("cales","calesDe");
const cales=()=>D().cales&&D().calesDe==D().script?D().cales:null;
const prep1=preparerTitres;
preparerTitres=async v=>{const c=cales();if(c){phrases=c;phrasesDe="";return}return prep1(v)};

function decoupe(l){const out=[];for(const{a,b,t,nom}of l){const mots=t.split(/\s+/).filter(Boolean),car=mots.join("").length;let u=a,g=[],n=0;
mots.forEach((m,k)=>{g.push(m);n+=m.length;if(g.length==5||k==mots.length-1||/[.!?…]$/.test(m)){const f=u+(b-a)*n/car;out.push({a:u,b:f,mots:g,nom});u=f;g=[];n=0}})}return out}
function garderCales(l){const d=D();d.cales=decoupe(l);d.calesDe=d.script;reg().dec=0;phrases=d.cales;phrasesDe="";save();redessine2()}

const SEC="(\\d+):(\\d\\d):(\\d\\d)[,.](\\d{1,3})";
function lireSrt(texte){const re=new RegExp(SEC+"\\s*-->\\s*"+SEC),sec=m=>m[0]*3600+ +m[1]*60+ +m[2]+ +m[3].padEnd(3,"0")/1000;
const l=[];for(const bloc of texte.replace(/\r/g,"").split(/\n\s*\n/)){const x=bloc.split("\n"),i=x.findIndex(y=>re.test(y));if(i<0)continue;const m=x[i].match(re).slice(1);
let t=sansBalises(x.slice(i+1).join(" ").replace(/<[^>]*>|\*|```/g,"")),nom="NARRATEUR";const q=t.match(/^([A-ZÀ-Ü0-9 '’.-]{2,25})\s*:\s*(.+)$/);if(q){nom=q[1].trim();t=q[2]}
const a=sec(m.slice(0,4)),b=sec(m.slice(4));if(t&&b>a)l.push({a,b,t,nom})}return l.sort((p,q)=>p.a-q.a)}
function prendreSrt(texte){const l=lireSrt(texte||"");if(!l.length)return say("Aucun time code trouvé. Copie le contenu du fichier .srt.");garderCales(l);say(l.length+" répliques calées.")}
async function importerSrt(f){if(f)prendreSrt(await f.text())}
async function collerSrt(){let t="";try{t=window.Android?Android.paste():await navigator.clipboard.readText()}catch(e){}prendreSrt(t)}
function oublierCales(){D().cales=null;save();phrases=[];phrasesDe="";redessine2()}

// Calage manuel
let tape=null;
function calerMain(){const v=$("#film"),l=lignes();if(!v||!l.length)return say("Ajoute la vidéo et le script d’abord.");tape={l,t:[]};v.currentTime=0;v.play();montreTape()}
function montreTape(){const z=$("#tape"),x=tape.l[tape.t.length];z.innerHTML=`<p>Touche le bouton au moment où cette réplique commence (${tape.t.length+1}/${tape.l.length})</p><p style="font-size:19px"><b>${esc(x.nom)}</b> : ${esc(x.t)}</p><button style="min-height:90px" onclick="taper()">Elle commence</button><button onclick="annulerTape()">Arrêter</button>`;z.scrollIntoView({block:"nearest"})}
function taper(){const v=$("#film");tape.t.push(v.currentTime);if(tape.t.length<tape.l.length&&!v.ended)return montreTape();
const{l,t}=tape;tape=null;const fin=v.duration;v.pause();garderCales(t.map((a,i)=>({...l[i],a,b:Math.min(i+1<t.length?t[i+1]:fin,a+l[i].t.length/9+1.2)})));say("Sous-titres calés.")}
function annulerTape(){tape=null;$("#tape").innerHTML="";$("#film")?.pause()}

const page2=pageMontage;
pageMontage=()=>page2().replace('<button id="ex"',`<div class="card"><b>Synchronisation</b><p>${cales()?"Calée avec des time codes.":"Estimée : pour un résultat précis, importe le .srt de Claude ou cale à la main."}</p><button onclick="$('#fs').click()">Importer le .srt de Claude</button><input id="fs" type="file" accept="text/plain,.srt" hidden onchange="importerSrt(this.files[0])"><button onclick="collerSrt()">Coller les time codes</button><button onclick="calerMain()">Caler à la main</button>${cales()?'<button onclick="oublierCales()">Revenir à l’estimation</button>':""}<div id="tape"></div></div><button id="ex"`);
draw();
