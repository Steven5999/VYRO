const {app,BrowserWindow,dialog,shell}=require("electron"),fs=require("fs"),path=require("path");
const URL_PC="https://github.com/Steven5999/VYRO/releases/download/pc-main/";

async function maj(fenetre){try{
 const ici=+fs.readFileSync(path.join(__dirname,"version.txt"),"utf8");
 const r=await fetch(URL_PC+"version.txt",{cache:"no-store"});if(!r.ok)return;
 if(!(+await r.text()>ici))return;
 const {response}=await dialog.showMessageBox(fenetre,{message:"Une mise à jour de VYRO est disponible.",detail:"Télécharge-la, ferme VYRO, puis lance le nouveau fichier.",buttons:["Télécharger","Plus tard"],cancelId:1});
 if(response===0)shell.openExternal(URL_PC+"VYRO-PC.exe");
}catch(e){}}

if(!app.requestSingleInstanceLock())app.quit();else app.whenReady().then(()=>{
 const f=new BrowserWindow({width:430,height:900,autoHideMenuBar:true,title:"VYRO",backgroundColor:"#0b2bdc"});
 f.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith("https://"))shell.openExternal(url);return{action:"deny"}});
 f.webContents.on("will-navigate",(e,url)=>{if(!url.startsWith("file:")){e.preventDefault();if(url.startsWith("https://"))shell.openExternal(url)}});
 f.loadFile(path.join(__dirname,"index.html"));
 maj(f);
 app.on("second-instance",()=>{f.restore();f.focus()});
});
app.on("window-all-closed",()=>app.quit());
