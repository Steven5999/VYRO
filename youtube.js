// « Mes vidéos » : stats YouTube Shorts, séparées de TikTok
const ytId=u=>{const m=(u||"").match(/^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:shorts\/|watch\?v=)|youtu\.be\/)([\w-]{11})(?:[?&#\/]|$)/);return m?m[1]:""};
const ytDemande={},ytEchec={};
function ytActualiser(u){const id=ytId(u);if(!id||!A||!A.ytStats||Date.now()-(ytDemande[id]||0)<3e5)return;ytDemande[id]=Date.now();A.ytStats(id)}
function ytRecu(id,s){ytEchec[id]=!s||s.vues===undefined;
if(!ytEchec[id])for(const d of Object.values(S.d))for(const x of d.hist||[])if(ytId(x.yt_url)===id){x.yt_stats=s;x.yt_le=Date.now()}
save();if(!["INPUT","TEXTAREA"].includes(document.activeElement.tagName))ttRedessine()}
function ytLien(i,v){const x=D().hist[i];v=v.trim();if(v&&!ytId(v))return say("Colle un lien YouTube Shorts qui commence par https://");
if(ytId(v)!==ytId(x.yt_url)){delete x.yt_stats;delete x.yt_le}x.yt_url=v;x.maj=Date.now();save();say("");ttRedessine()}
const ytCarte0=ttCarte;
ttCarte=(x,i)=>{const u=x.yt_url||"",id=ytId(u),s=x.yt_stats||{};if(id)ytActualiser(u);
const stats=id?`<p style="font-size:13px"><b>YouTube Shorts : ${ttNombre(s.vues)} vues · ${ttNombre(s.likes)} j’aime</b></p>`+(ytEchec[id]?`<p style="font-size:12px">Stats YouTube indisponibles pour le moment.</p>`:""):"";
const champ=`<input type="url" aria-label="Lien YouTube Shorts" placeholder="Lien YouTube Shorts" value="${esc(u)}" onchange="ytLien(${i},this.value)">${id?`<button onclick="ytVoir(${i})">Voir sur YouTube</button>`:""}`;
return ytCarte0(x,i).replace("<details ",()=>stats+"<details ").replace('<input type="url" aria-label="Lien TikTok"',m=>champ+m)};
function ytVoir(i){const u=D().hist[i].yt_url;if(A)A.app("",u);else window.open(u,"_blank","noopener")}
const ytPage0=pageVideos;
pageVideos=()=>{const h=D().hist||[],t=k=>h.reduce((a,x)=>a+(+(x.yt_stats||{})[k]||0),0);
const carte=`<p style="font-weight:800">YouTube Shorts</p><div class="card" style="padding:12px;border-radius:18px;display:flex;justify-content:space-around;text-align:center">${[["vues","Vues"],["likes","J’aime"]].map(([k,n])=>`<p><b style="display:block;font-size:24px">${ttNombre(t(k))}</b>${n} au total</p>`).join("")}</div>`;
return ytPage0().replace('<div class="card" style="padding:12px;border-radius:18px;display:flex',m=>'<p style="font-weight:800">TikTok</p>'+m).replace('<select aria-label="Trier les vidéos"',m=>carte+m)};
CHAMPS_EP.push("yt_url","yt_stats","yt_le");
if(S.p=="videos")draw();
