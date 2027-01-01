const {contextBridge:b,ipcRenderer:r}=require("electron");
const envoi=n=>(...a)=>r.send("vyro",n,a),sync=n=>(...a)=>r.sendSync("vyro-sync",n,a);
const pont=(s,e)=>Object.fromEntries([...s.map(n=>[n,sync(n)]),...e.map(n=>[n,envoi(n)])]);
b.exposeInMainWorld("Android",pont(["paste","apis","clesGemini","ajouterApi"],["copy","app","chatgpt","chatgptTexte","changerApi","generer","ttStats","ytStats","choisirDate","rappels","caps","save","chercher","maj"]));
b.exposeInMainWorld("Montage",pont([],["videoDebut","videoBloc","videoFin","sansImages","debutImages","image","debut","bloc","exporter"]));
