// Export de la voix en MP3 (64 kbit/s, environ 6 fois plus léger que le WAV)
function sauverMp3(b64,texte,nom){
 const s=atob(b64),pcm=new Int16Array((s.length-44)>>1);
 for(let i=0;i<pcm.length;i++)pcm[i]=s.charCodeAt(44+2*i)|s.charCodeAt(45+2*i)<<8;
 const enc=new lamejs.Mp3Encoder(1,24000,64),blocs=[];
 for(let i=0;i<pcm.length;i+=1152)blocs.push(enc.encodeBuffer(pcm.subarray(i,i+1152)));
 blocs.push(enc.flush());
 const f=new FileReader();f.onload=()=>A.save(f.result.split(",")[1],texte||"","vyro-voix.mp3");f.readAsDataURL(new Blob(blocs))}
