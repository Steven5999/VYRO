// « Mes vidéos » : chaque épisode est enregistré automatiquement, avec ses voix, sa vidéo et ses réglages
const CHAMPS=["idee","script","n","ed","tons","voix","temps","titre","rep","blocDe","gpt"];
let cle=null,charge=false,vuSon=null,vuFilm=null;
const copie=o=>o===undefined?o:JSON.parse(JSON.stringify(o));
const ouvreBase=()=>new Promise((ok,ko)=>{const r=indexedDB.open("vyro-episodes",1);r.onupgradeneeded=()=>r.result.createObjectStore("e");r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
async function media(mode,f){const db=await ouvreBase();return new Promise((ok,ko)=>{const t=db.transaction("e",mode),r=f(t.objectStore("e"));t.oncomplete=()=>{db.close();ok(r.result)};t.onerror=t.onabort=()=>{db.close();ko(t.error)}})}
function vider(){wav=null;marques=null;film=null;if(filmUrl)URL.revokeObjectURL(filmUrl);filmUrl="";phrasesDe="";phrases=[];vuSon=vuFilm=null}
async function charger(k){cle=k;charge=true;vider();let m=null;if(k)try{m=await media("readonly",s=>s.get(k))}catch(e){}
if(cle!=k)return;if(m){if(!wav)wav=vuSon=m.wav||null;if(!film&&m.film){film=vuFilm=m.film;film.restaure=true;filmUrl=URL.createObjectURL(film)}}
charge=false;if(S.p=="sp")redessine2()}
const redessine2=()=>{const y=scrollY;draw();scrollTo(0,y)};

function synchro(){if(!S.u)return;const d=D();
if(!d.id&&(d.script||d.idee||wav||film)){d.id="e"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);cle=S.u+"/"+d.id;charge=false}
const k=d.id?S.u+"/"+d.id:null;if(k!=cle){charger(k);return}
if(!k)return;
const etat={};for(const c of CHAMPS)etat[c]=copie(d[c]);etat.montage=copie(S.montage);
const h=d.hist||(d.hist=[]);let x=h.find(x=>x.id==d.id);const neuf=JSON.stringify(etat);
if(!x){x={id:d.id};h.unshift(x)}
if(JSON.stringify(x.etat)!=neuf){x.etat=etat;x.at=Date.now();x.s=d.script;x.titre=d.titre||"";x.t=(d.idee||d.script||"Sans titre").slice(0,60);save()}
if(!charge&&(wav!=vuSon||film!=vuFilm)){vuSon=wav;vuFilm=film;media("readwrite",s=>s.put({wav,film},k)).catch(()=>say("Mémoire pleine : supprime d’anciens épisodes pour garder les vidéos."))}}
setInterval(synchro,1500);
window.addEventListener("pagehide",synchro);document.addEventListener("visibilitychange",synchro);

function vierge(){const d=D();Object.assign(d,{id:"",idee:"",script:"",titre:"",n:0,ed:0,rep:0,blocDe:"",gpt:0,temps:null,tt:0});cle=null;charge=false;vider()}
commencer=()=>{synchro();vierge();go("sp")};
fini=()=>{synchro();vierge();save();go("videos")};
function ouvrir(i){synchro();const d=D(),x=d.hist[i];if(!x.id)x.id="e"+x.at.toString(36)+i;
const e=x.etat||{idee:"",script:x.s,titre:x.titre,n:0};for(const c of CHAMPS)d[c]=copie(e[c]);d.id=x.id;d.n=d.n||0;if(e.montage)S.montage=copie(e.montage);
if(S.u+"/"+d.id!=cle)charger(S.u+"/"+d.id);go("sp")}
async function supprimer(i){const d=D(),x=d.hist[i];if(!confirm("Supprimer « "+x.t+" » ? C’est définitif."))return;const id=x.id;
d.hist.splice(i,1);if(id&&d.id==id)vierge();save();draw();say("Épisode supprimé.");if(id)try{await media("readwrite",s=>s.delete(S.u+"/"+id))}catch(e){}}
const NOMS=["Script","Voix","Vidéo","TikTok"];
const pageVideos=()=>`<h1>Mes <b>vidéos</b></h1>`+((D().hist||[]).map((x,i)=>{const e=x.etat||{};return`<div class="card"><b>${esc(x.t)}</b><p>${date(x.at)} · étape ${e.ed?"Édition":NOMS[e.n||0]}</p>${x.titre?`<p style="white-space:pre-line">${esc(x.titre)}</p>`:""}<button onclick="ouvrir(${i})">Ouvrir</button><button onclick="supprimer(${i})">Supprimer</button></div>`}).join("")||`<p>Tes épisodes apparaîtront ici automatiquement.</p>`);

const draw3=draw;
draw=function(){synchro();draw3();if(S.p=="videos")$("#v").innerHTML=pageVideos()};

// Vidéo rouverte : l'APK doit la recevoir de nouveau avant l'enregistrement
const exporter2=exporter;let envoi=false;
exporter=async()=>{const M=window.Montage;if(envoi)return;
if(M&&film&&film.restaure){envoi=true;const f=film;say("Préparation de la vidéo…");try{M.videoDebut();for(let i=0;i<f.size;i+=196608){const u=new Uint8Array(await f.slice(i,i+196608).arrayBuffer());let t="";for(let j=0;j<u.length;j+=32768)t+=String.fromCharCode.apply(null,u.subarray(j,j+32768));M.videoBloc(btoa(t))}M.videoFin();f.restaure=false}catch(e){envoi=false;return say("Choisis de nouveau la vidéo.")}envoi=false}
return exporter2()};
draw();
