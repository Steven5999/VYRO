package com.vyro.app;
import android.app.Activity;import android.os.Bundle;import android.webkit.*;
import android.content.*;import android.net.Uri;import java.io.*;import java.net.*;import java.nio.ShortBuffer;
public class Main extends Activity {
 WebView w;
 public void onCreate(Bundle b){super.onCreate(b);
  w=new WebView(this);w.getSettings().setJavaScriptEnabled(true);w.getSettings().setDomStorageEnabled(true);w.getSettings().setMediaPlaybackRequiresUserGesture(false);
  w.addJavascriptInterface(this,"Android");
  w.setWebChromeClient(new WebChromeClient(){public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){
   if(choix!=null)choix.onReceiveValue(null);choix=cb;
   startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true),2);return true;}});
  try{w.loadDataWithBaseURL("file:///android_asset/",new String(read(getAssets().open("index.html")),"UTF-8"),"text/html","UTF-8",null);}catch(IOException e){}
  setContentView(w);
  if((getIntent().getFlags()&Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY)==0)publier(getIntent());}
 /** Notification touchée : copie la légende et les hashtags puis ouvre TikTok. */
 boolean publier(Intent i){
  if(!"publier".equals(i.getAction()))return false;
  String l=i.getStringExtra("legende");if(l!=null&&l.length()>0){copy(l);android.widget.Toast.makeText(this,"Légende copiée",1).show();}
  Intent t=getPackageManager().getLaunchIntentForPackage("com.zhiliaoapp.musically");
  if(t==null)t=getPackageManager().getLaunchIntentForPackage("com.ss.android.ugc.trill");
  if(t!=null)startActivity(t);
  i.setAction(null);return true;}
 void js(final String s){runOnUiThread(new Runnable(){public void run(){w.evaluateJavascript(s,null);}});}
 String base()throws IOException{return "https://github.com/Steven5999/VYRO/releases/download/apk-"+new String(read(getAssets().open("branch.txt")),"UTF-8").trim()+"/";}
 @JavascriptInterface public void chercher(){new Thread(new Runnable(){public void run(){try{
  int neuf=Integer.parseInt(new String(read(new URL(base()+"version.txt").openStream()),"UTF-8").trim());
  if(neuf>getPackageManager().getPackageInfo(getPackageName(),0).versionCode)js("dispo("+neuf+")");
 }catch(Exception e){}}}).start();}
 @JavascriptInterface public void maj(){new Thread(new Runnable(){public void run(){installer();}}).start();}
 void installer(){try{
  String base=base();
  android.content.pm.PackageInstaller p=getPackageManager().getPackageInstaller();
  int id=p.createSession(new android.content.pm.PackageInstaller.SessionParams(android.content.pm.PackageInstaller.SessionParams.MODE_FULL_INSTALL));
  android.content.pm.PackageInstaller.Session s=p.openSession(id);
  InputStream in=new URL(base+"VYRO.apk").openStream();OutputStream o=s.openWrite("apk",0,-1);
  byte[] b=new byte[65536];int n;while((n=in.read(b))>0)o.write(b,0,n);s.fsync(o);o.close();in.close();
  int flags=android.os.Build.VERSION.SDK_INT>=31?0x02000000:0;
  s.commit(android.app.PendingIntent.getActivity(this,id,new Intent(this,Main.class).setAction("maj"),flags).getIntentSender());
 }catch(Exception e){js("etatMaj('Téléchargement impossible. Réessaie.')");}}
 protected void onNewIntent(Intent i){super.onNewIntent(i);
  if(publier(i))return;
  if(Intent.ACTION_SEND.equals(i.getAction())){String t=i.getStringExtra(Intent.EXTRA_TEXT);if(t!=null)js("recu("+org.json.JSONObject.quote(t)+")");return;}
  if(!"maj".equals(i.getAction()))return;
  int s=i.getIntExtra("android.content.pm.extra.STATUS",0);
  if(s==-1){js("etatMaj('Confirme l\\'installation.')");startActivity((Intent)i.getParcelableExtra(Intent.EXTRA_INTENT));}
  else if(s!=0)js("etatMaj('Installation annulée ou refusée. Réessaie.')");}
 static byte[] read(InputStream in)throws IOException{ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] b=new byte[4096];int n;while((n=in.read(b))>0)o.write(b,0,n);in.close();return o.toByteArray();}
 @JavascriptInterface public void copy(String t){((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("vyro",t));}
 @JavascriptInterface public void app(String pkg,String url){
  Intent i=getPackageManager().getLaunchIntentForPackage(pkg);
  if(i==null&&url.startsWith("https://"))i=new Intent(Intent.ACTION_VIEW,Uri.parse(url));
  try{startActivity(i);}catch(Exception e){}}
 /** Vues, j'aime, commentaires et partages lus sur la page publique de la vidéo. */
 @JavascriptInterface public void ttStats(final String url){
  if(!url.matches("https://((www|vm|vt|m)\\.)?tiktok\\.com/[^\\s\"'<>\\\\]+"))return;
  new Thread(new Runnable(){public void run(){String r="null",adresse=url,secours="";
   try{HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();c.setConnectTimeout(15000);c.setReadTimeout(20000);
    c.setRequestProperty("User-Agent","Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36");
    c.setRequestProperty("Accept-Language","fr-FR,fr;q=0.9");
    try{if(c.getResponseCode()==200){String page=new String(read(c.getInputStream()),"UTF-8");r=ttLire(page);secours=ttCouverture(page);
     String fin=c.getURL().toString().split("\\?")[0];if(fin.contains("/video/")||fin.contains("/photo/"))adresse=fin;}}finally{c.disconnect();}
   }catch(Exception e){}
   // miniature : adresse publique d'intégration de TikTok
   try{HttpURLConnection c=(HttpURLConnection)new URL("https://www.tiktok.com/oembed?url="+URLEncoder.encode(adresse,"UTF-8")).openConnection();c.setConnectTimeout(15000);c.setReadTimeout(20000);
    try{if(c.getResponseCode()==200){String img=new org.json.JSONObject(new String(read(c.getInputStream()),"UTF-8")).optString("thumbnail_url");
     if(img.startsWith("https://"))r=(r.equals("null")?new org.json.JSONObject():new org.json.JSONObject(r)).put("img",img).toString();}}finally{c.disconnect();}
   }catch(Exception e){}
   try{if(adresse.contains("/video/")||adresse.contains("/photo/"))r=(r.equals("null")?new org.json.JSONObject():new org.json.JSONObject(r)).put("adresse",adresse).toString();}catch(Exception e){}
   try{if(secours.length()>0&&(r.equals("null")||!new org.json.JSONObject(r).has("img")))r=(r.equals("null")?new org.json.JSONObject():new org.json.JSONObject(r)).put("img",secours).toString();}catch(Exception e){}
   js("ttRecu("+org.json.JSONObject.quote(url)+","+r+")");}}).start();}
 static String ttCouverture(String page){
  java.util.regex.Matcher m=java.util.regex.Pattern.compile("\"(?:originCover|cover)\":\"(https:[^\"]+)\"").matcher(page);
  if(!m.find())return "";
  try{return new org.json.JSONObject("{\"u\":\""+m.group(1)+"\"}").getString("u");}catch(Exception e){return "";}}
 static String ttLire(String page){
  java.util.regex.Matcher bloc=java.util.regex.Pattern.compile("\"stats\":\\{([^{}]*\"playCount\"[^{}]*)\\}").matcher(page);
  if(!bloc.find())return "null";
  String[][] champs={{"vues","playCount"},{"likes","diggCount"},{"com","commentCount"},{"part","shareCount"}};
  StringBuilder r=new StringBuilder("{");
  for(String[] k:champs){java.util.regex.Matcher m=java.util.regex.Pattern.compile("\""+k[1]+"\":\"?(\\d+)").matcher(bloc.group(1));
   if(m.find())r.append(r.length()>1?",":"").append("\""+k[0]+"\":"+m.group(1));}
  return r.append("}").toString();}
 /** Choix de la date puis de l'heure avec les sélecteurs du téléphone. */
 @JavascriptInterface public void choisirDate(final String cle,final double actuel){runOnUiThread(new Runnable(){public void run(){
  if(android.os.Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},20);
  final java.util.Calendar c=java.util.Calendar.getInstance();
  if(actuel>0)c.setTimeInMillis((long)actuel);else{c.add(java.util.Calendar.DATE,1);c.set(java.util.Calendar.HOUR_OF_DAY,18);c.set(java.util.Calendar.MINUTE,0);}
  new android.app.DatePickerDialog(Main.this,new android.app.DatePickerDialog.OnDateSetListener(){public void onDateSet(android.widget.DatePicker v,int an,int mois,int jour){
   c.set(an,mois,jour);
   new android.app.TimePickerDialog(Main.this,new android.app.TimePickerDialog.OnTimeSetListener(){public void onTimeSet(android.widget.TimePicker v,int h,int min){
    c.set(java.util.Calendar.HOUR_OF_DAY,h);c.set(java.util.Calendar.MINUTE,min);c.set(java.util.Calendar.SECOND,0);c.set(java.util.Calendar.MILLISECOND,0);
    js("ttDate("+org.json.JSONObject.quote(cle)+","+c.getTimeInMillis()+")");
   }},c.get(java.util.Calendar.HOUR_OF_DAY),c.get(java.util.Calendar.MINUTE),true).show();
  }},c.get(java.util.Calendar.YEAR),c.get(java.util.Calendar.MONTH),c.get(java.util.Calendar.DAY_OF_MONTH)).show();}});}
 boolean notifDemandee;
 @JavascriptInterface public void caps(String liste){
  if(!notifDemandee&&!"[]".equals(liste)&&android.os.Build.VERSION.SDK_INT>=33){notifDemandee=true;runOnUiThread(new Runnable(){public void run(){
   if(checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},20);}});}
  Cap.suivre(getApplicationContext(),liste);}
 @JavascriptInterface public void rappels(String liste){Rappel.programmer(getApplicationContext(),liste);}
 static final String PAROLE="https://huggingface.co/TigreGotico/voiceclonnx-rvc/resolve/main/contentvec_768l12.onnx";
 synchronized File preparer(String id)throws IOException{
  File m=new File(getFilesDir(),id+".onnx"),p=new File(getFilesDir(),id+".pth");
  if(!m.exists()){if(!p.exists())throw new Pth.Refus("Choisis de nouveau le fichier .pth de cette voix.");
   Pth.convertir(p,getAssets().open("moule.bin"),getAssets().open("moule.txt"),m);}
  return m;}
 synchronized File modeleParole()throws IOException{
  File f=new File(getFilesDir(),"parole32.onnx");if(f.exists())return f;
  File tmp=new File(getFilesDir(),"parole.tmp");
  HttpURLConnection c=(HttpURLConnection)new URL(PAROLE).openConnection();c.setConnectTimeout(30000);c.setReadTimeout(60000);
  if(c.getResponseCode()!=200)throw new Pth.Refus("Téléchargement du modèle de parole impossible.");
  long total=c.getContentLength(),recu=0;int dernier=-1;
  try(InputStream in=c.getInputStream();OutputStream o=new FileOutputStream(tmp)){byte[] b=new byte[65536];int n;
   while((n=in.read(b))>0){o.write(b,0,n);recu+=n;int pc=total>0?(int)(recu*100/total):0;if(pc!=dernier){dernier=pc;js("avance('Téléchargement unique',"+pc+")");}}}
  if((total>0&&recu!=total)||!tmp.renameTo(f)){tmp.delete();throw new Pth.Refus("Téléchargement incomplet. Réessaie.");}
  return f;}
 void ecran(final boolean allume){runOnUiThread(new Runnable(){public void run(){
  if(allume)getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);}});}
 byte[] son;String texte;ValueCallback<Uri[]> choix;
 String idPth;
 @JavascriptInterface public void choisirPth(String id){if(!id.matches("[a-z0-9]+"))return;idPth=id;
  startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),3);}
 @JavascriptInterface public void supprimerPth(String id){if(id.matches("[a-z0-9]+")){new File(getFilesDir(),id+".pth").delete();new File(getFilesDir(),id+".onnx").delete();}}
 void copierPth(final Uri u,final String id){new Thread(new Runnable(){public void run(){
  File tmp=new File(getFilesDir(),id+".tmp");
  try{String nom=null;android.database.Cursor c=getContentResolver().query(u,new String[]{"_display_name"},null,null,null);
   if(c!=null){if(c.moveToFirst())nom=c.getString(0);c.close();}
   if(nom==null)nom=u.getLastPathSegment();
   if(!nom.toLowerCase(java.util.Locale.ROOT).endsWith(".pth")){js("say('Choisis un fichier .pth.')");return;}
   js("say('Copie du fichier…')");
   InputStream in=getContentResolver().openInputStream(u);OutputStream o=new FileOutputStream(tmp);
   byte[] b=new byte[65536];int n;while((n=in.read(b))>0)o.write(b,0,n);o.close();in.close();
   if(!tmp.renameTo(new File(getFilesDir(),id+".pth")))throw new IOException();
   js("say('Conversion de la voix…')");new File(getFilesDir(),id+".onnx").delete();
   try{preparer(id);}catch(Pth.Refus e){new File(getFilesDir(),id+".pth").delete();js("pthPret('"+id+"','')");js("say("+org.json.JSONObject.quote(e.getMessage())+")");return;}
   js("pthPret('"+id+"',"+org.json.JSONObject.quote(nom)+")");
  }catch(Exception e){tmp.delete();js("say('Fichier illisible.')");}}}).start();}
 @JavascriptInterface public String paste(){ClipData d=((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).getPrimaryClip();
  if(d==null||d.getItemCount()==0||d.getItemAt(0).getText()==null)return "";return d.getItemAt(0).getText().toString().trim();}
 @JavascriptInterface public void save(String b,String prompt,String nom){son=android.util.Base64.decode(b,0);texte=prompt;
  startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/wav").putExtra(Intent.EXTRA_TITLE,nom),1);}
 protected void onActivityResult(int q,int r,Intent i){
  if(q==3){if(r==RESULT_OK&&i!=null&&i.getData()!=null&&idPth!=null)copierPth(i.getData(),idPth);return;}
  if(q==2){Uri[] u=null;if(r==RESULT_OK&&i!=null){ClipData d=i.getClipData();
    if(d!=null){u=new Uri[d.getItemCount()];for(int k=0;k<u.length;k++)u[k]=d.getItemAt(k).getUri();}else if(i.getData()!=null)u=new Uri[]{i.getData()};}
   if(choix!=null)choix.onReceiveValue(u);choix=null;return;}if(r!=RESULT_OK||i==null||son==null)return;
  try{OutputStream o=getContentResolver().openOutputStream(i.getData());o.write(son);o.close();}
  catch(IOException e){android.widget.Toast.makeText(this,"Enregistrement impossible",1).show();return;}
  if(texte.length()==0){android.widget.Toast.makeText(this,"Piste enregistrée",0).show();return;}
 envoyerClaude(i.getData());}
 /** Audio + consignes en .md ; si Claude ne prend pas les deux fichiers, audio + texte comme avant. */
 void envoyerClaude(Uri audio){
  try{Uri md=Fichier.ecrire(this,"vyro-video.md",texte);
   java.util.ArrayList<Uri> f=new java.util.ArrayList<Uri>();f.add(audio);f.add(md);
   Intent s=new Intent(Intent.ACTION_SEND_MULTIPLE).setType("*/*").putParcelableArrayListExtra(Intent.EXTRA_STREAM,f).putExtra(Intent.EXTRA_TEXT,"Suis les instructions du fichier .md joint.").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION).setPackage("com.anthropic.claude");
   ClipData c=ClipData.newRawUri("vyro",audio);c.addItem(new ClipData.Item(md));s.setClipData(c);
   startActivity(s);return;}catch(Exception e){}
  Intent s=new Intent(Intent.ACTION_SEND).setType("audio/wav").putExtra(Intent.EXTRA_STREAM,audio).putExtra(Intent.EXTRA_TEXT,texte).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
  s.setClipData(ClipData.newRawUri("audio",audio));
  try{startActivity(new Intent(s).setPackage("com.anthropic.claude"));}catch(Exception e){startActivity(Intent.createChooser(s,"Envoyer à Claude"));}}
 @JavascriptInterface public void chatgpt(String t){copy(t);
  try{Uri md=Fichier.ecrire(this,"vyro-histoire.md",t);
   Intent s=new Intent(Intent.ACTION_SEND).setType("text/markdown").putExtra(Intent.EXTRA_STREAM,md).putExtra(Intent.EXTRA_TEXT,"Suis les instructions du fichier .md joint.").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION).setPackage("com.openai.chatgpt");
   s.setClipData(ClipData.newRawUri("vyro",md));startActivity(s);return;}catch(Exception e){}
  try{startActivity(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,t).setPackage("com.openai.chatgpt"));}
  catch(Exception e){app("","https://chatgpt.com");}}
 @JavascriptInterface public void chatgptTexte(String t){copy(t);
  try{startActivity(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,t).setPackage("com.openai.chatgpt"));}
  catch(Exception e){app("","https://chatgpt.com");}}
 @JavascriptInterface public String apis(){return Api.publique(this);}
 @JavascriptInterface public boolean ajouterApi(String nom,String url,String modele,String cle){return Api.ajouter(this,nom,url,modele,cle);}
 @JavascriptInterface public void changerApi(int i,boolean monter){Api.changer(this,i,monter);}
 static String temps(long s){return s>=3600?s/3600+" h "+s%3600/60+" min":s>=60?s/60+" min "+s%60+" s":s+" s";}
 boolean generation;
 @JavascriptInterface public synchronized void generer(final String consigne,final String qui){
  if(generation)return;generation=true;
  new Thread(new Runnable(){public void run(){
   org.json.JSONArray a=Api.lire(Main.this);StringBuilder erreurs=new StringBuilder();
   try{for(int i=0;i<a.length();i++){
    org.json.JSONObject api=a.optJSONObject(i);String nom=api.optString("nom");
    long reste=Api.attente(api);
    if(reste>0){erreurs.append(nom).append(" : encore ").append(temps(reste)).append(". ");continue;}
    js("say("+org.json.JSONObject.quote("Écriture avec "+nom+"…")+")");
    try{String t=Api.demander(api,consigne);js("apiRecu("+org.json.JSONObject.quote(t)+","+org.json.JSONObject.quote(qui)+")");return;}
    catch(Api.Limite e){if(e.ms>0)Api.bloquer(Main.this,api,e.ms);erreurs.append(nom).append(" : ").append(e.getMessage()).append(e.ms>0?", encore "+temps(Api.attente(Api.lire(Main.this).optJSONObject(i))):"").append(". ");}
    catch(Exception e){String m=e instanceof java.net.UnknownHostException?"pas de connexion":e instanceof java.net.SocketTimeoutException?"trop long":e.getMessage();erreurs.append(nom).append(" : ").append(m).append(". ");}}
    js("apiEchec("+org.json.JSONObject.quote("Aucune API n’a répondu. "+erreurs)+")");
   }finally{generation=false;}}}).start();}
 android.speech.tts.TextToSpeech tts;
 @JavascriptInterface public void voixTel(final String lignes){synthese(lignes,"voixPretes");}
 @JavascriptInterface public void essaiVoix(final String lignes){synthese(lignes,"essaiPretVoix");}
 boolean enCours;
 void synthese(final String lignes,final String retour){
  if(enCours)return;enCours=true;ecran(true);
  tts=new android.speech.tts.TextToSpeech(this,new android.speech.tts.TextToSpeech.OnInitListener(){public void onInit(final int etat){
   new Thread(new Runnable(){public void run(){
    try{if(etat!=0)throw new IOException();String son64=android.util.Base64.encodeToString(dire(lignes),2);js(retour+"('"+son64+"',["+marques+"])");}
    catch(Pth.Refus e){js("voixRatees("+org.json.JSONObject.quote(e.getMessage())+")");}
    catch(OutOfMemoryError e){liberer();js("voixRatees('Mémoire du téléphone insuffisante.')");}
    catch(Throwable e){js("voixRatees("+(converti?"'La transformation de voix a échoué.'":"")+")");}
    finally{enCours=false;ecran(false);tts.shutdown();}}}).start();}});}
 android.speech.tts.TextToSpeech essai;boolean essaiPret,coupe;
 @JavascriptInterface public void arreter(){runOnUiThread(new Runnable(){public void run(){coupe=true;if(essai!=null)essai.stop();}});}
 @JavascriptInterface public void ecouter(final int r,final float h,final String t){runOnUiThread(new Runnable(){public void run(){
  coupe=false;if(essaiPret){jouer(r,h,t);return;}if(essai!=null)essai.shutdown();
  essai=new android.speech.tts.TextToSpeech(Main.this,new android.speech.tts.TextToSpeech.OnInitListener(){public void onInit(int etat){
   if(etat!=0){js("voixRatees()");return;}essaiPret=true;new android.os.Handler().post(new Runnable(){public void run(){jouer(r,h,t);}});}});}});}
 void jouer(int r,float h,String t){
  if(coupe)return;
  essai.setLanguage(java.util.Locale.FRANCE);java.util.List<android.speech.tts.Voice> fr=voixFr(essai);
  if(!fr.isEmpty())essai.setVoice(fr.get(r%fr.size()));essai.setPitch(h);essai.speak(t,android.speech.tts.TextToSpeech.QUEUE_FLUSH,null,"essai");}
 static java.util.List<android.speech.tts.Voice> voixFr(android.speech.tts.TextToSpeech moteur){
  java.util.List<android.speech.tts.Voice> fr=new java.util.ArrayList<android.speech.tts.Voice>();
  try{for(android.speech.tts.Voice v:moteur.getVoices())if("fr".equals(v.getLocale().getLanguage())&&!v.isNetworkConnectionRequired()&&!v.getFeatures().contains("notInstalled"))fr.add(v);}catch(Exception e){}
  return fr;}
 StringBuilder marques;Moteur moteur;boolean converti;
 byte[] transformer(byte[] pcm,int hz,int canaux,String id,int demiTons,final int ligne,final int total)throws Exception{
  File m=preparer(id);
  java.security.MessageDigest h=java.security.MessageDigest.getInstance("SHA-1");h.update((id+" "+demiTons+" "+hz+" "+canaux+" "+m.lastModified()+" ").getBytes("UTF-8"));h.update(pcm);
  File dossier=new File(getCacheDir(),"voix");dossier.mkdirs();
  File garde=new File(dossier,new java.math.BigInteger(1,h.digest()).toString(16));
  if(garde.exists()){js("avance('Transformation des voix',"+((ligne+1)*100/total)+")");return read(new FileInputStream(garde));}
  if(moteur==null)moteur=new Moteur(modeleParole());
  ShortBuffer s=java.nio.ByteBuffer.wrap(pcm).order(java.nio.ByteOrder.LITTLE_ENDIAN).asShortBuffer();
  float[] x=new float[s.remaining()/canaux];for(int k=0;k<x.length;k++)x[k]=s.get(k*canaux)/32768f;
  float[] y=moteur.transformer(m,Moteur.reechantillonner(x,hz,16000),demiTons,new Moteur.Suivi(){public void avance(double part){
   js("avance('Transformation des voix',"+(int)((ligne+part)*100/total)+")");}});
  y=Moteur.reechantillonner(y,40000,hz);
  java.nio.ByteBuffer r=java.nio.ByteBuffer.allocate(y.length*2*canaux).order(java.nio.ByteOrder.LITTLE_ENDIAN);
  for(float v:y){short q=(short)Math.max(-32768,Math.min(32767,Math.round(v*32767)));for(int k=0;k<canaux;k++)r.putShort(q);}
  garder(dossier,garde,r.array());
  return r.array();}
 /** Cache limité à 100 Mo ; un échec d’écriture n’empêche pas la transformation. */
 void garder(File dossier,File f,byte[] son){
  File[] anciens=dossier.listFiles();long total=son.length;if(anciens!=null)for(File a:anciens)total+=a.length();
  if(total>100000000L&&anciens!=null)for(File a:anciens)a.delete();
  File tmp=new File(f.getPath()+".tmp");
  try{try(OutputStream o=new FileOutputStream(tmp)){o.write(son);}tmp.renameTo(f);}catch(IOException e){}finally{tmp.delete();}}
 void liberer(){if(moteur!=null){moteur.close();moteur=null;}}
 public void onTrimMemory(int niveau){super.onTrimMemory(niveau);if(!enCours&&niveau>=android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW)liberer();}
 protected void onDestroy(){if(!enCours)liberer();super.onDestroy();}
 public void onBackPressed(){w.evaluateJavascript("retour()",new ValueCallback<String>(){public void onReceiveValue(String r){if(!"true".equals(r))Main.super.onBackPressed();}});}
 byte[] dire(String lignes)throws Exception{
  marques=new StringBuilder();converti=false;
  tts.setLanguage(java.util.Locale.FRANCE);
  java.util.List<android.speech.tts.Voice> fr=voixFr(tts);
  final java.util.concurrent.Semaphore fini=new java.util.concurrent.Semaphore(0);final boolean[] rate={false};
  tts.setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener(){
   public void onStart(String id){} public void onDone(String id){fini.release();} public void onError(String id){rate[0]=true;fini.release();}});
  org.json.JSONArray a=new org.json.JSONArray(lignes);ByteArrayOutputStream pcm=new ByteArrayOutputStream();int hz=0,canaux=1;
  float[] tons={1f,1.35f,0.75f,1.6f,0.9f,1.2f};File f=new File(getCacheDir(),"ligne.wav");
  for(int i=0;i<a.length();i++){
   int r=a.getJSONObject(i).getInt("r");
   if(!fr.isEmpty())tts.setVoice(fr.get(r%fr.size()));
   tts.setPitch((float)a.getJSONObject(i).optDouble("h",tons[r%tons.length]));
   if(tts.synthesizeToFile(a.getJSONObject(i).getString("t"),null,f,"l"+i)!=0)throw new IOException();
   if(!fini.tryAcquire(60,java.util.concurrent.TimeUnit.SECONDS)||rate[0])throw new IOException();
   byte[] w=read(new FileInputStream(f));java.nio.ByteBuffer b=java.nio.ByteBuffer.wrap(w).order(java.nio.ByteOrder.LITTLE_ENDIAN);
   int c=b.getShort(22),h=b.getInt(24),o=12;
   while(!new String(w,o,4,"US-ASCII").equals("data"))o+=8+b.getInt(o+4);
   int n=Math.min(b.getInt(o+4),w.length-o-8);o+=8;
   if(b.getShort(34)!=16)throw new IOException();
   if(hz==0){hz=h;canaux=c;}
   int entree=n/(2*c),sortie=(int)((long)entree*hz/h);
   int debut=pcm.size();
   ByteArrayOutputStream ligne=new ByteArrayOutputStream();
   for(int k=0;k<sortie;k++){int src=(int)((long)k*h/hz);for(int x=0;x<canaux;x++){int q=o+(src*c+Math.min(x,c-1))*2;ligne.write(w,q,2);}}
   String id=a.getJSONObject(i).optString("id","");
   if(id.matches("[a-z0-9]+")){converti=true;pcm.write(transformer(ligne.toByteArray(),hz,canaux,id,a.getJSONObject(i).optInt("dt",0),i,a.length()));}
   else ligne.writeTo(pcm);
   marques.append(i>0?",":"").append("["+r+","+debut+","+pcm.size()+"]");
   pcm.write(new byte[hz/5*2*canaux]);}
  java.nio.ByteBuffer e=java.nio.ByteBuffer.allocate(44).order(java.nio.ByteOrder.LITTLE_ENDIAN);
  e.put("RIFF".getBytes()).putInt(36+pcm.size()).put("WAVEfmt ".getBytes()).putInt(16).putShort((short)1).putShort((short)canaux).putInt(hz).putInt(hz*2*canaux).putShort((short)(2*canaux)).putShort((short)16).put("data".getBytes()).putInt(pcm.size());
  ByteArrayOutputStream tout=new ByteArrayOutputStream();tout.write(e.array());pcm.writeTo(tout);return tout.toByteArray();}
}
