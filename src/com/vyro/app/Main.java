package com.vyro.app;
import android.app.Activity;import android.os.Bundle;import android.webkit.*;
import android.content.*;import android.net.Uri;import java.io.*;import java.net.*;import java.nio.ShortBuffer;
public class Main extends Activity {
 WebView w;
 public void onCreate(Bundle b){super.onCreate(b);
  menage();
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
 void menage(){new Thread(new Runnable(){public void run(){
  File[] l=getFilesDir().listFiles();if(l!=null)for(File f:l)if(f.getName().endsWith(".onnx")||f.getName().endsWith(".pth")||f.getName().endsWith(".tmp"))f.delete();
  File[] c=new File(getCacheDir(),"voix").listFiles();if(c!=null)for(File f:c)f.delete();}}).start();}
 void js(final String s){runOnUiThread(new Runnable(){public void run(){w.evaluateJavascript(s,null);}});}
 String base()throws IOException{return "https://github.com/Steven5999/VYRO/releases/download/apk-"+new String(read(getAssets().open("branch.txt")),"UTF-8").trim()+"/";}
 @JavascriptInterface public void chercher(){new Thread(new Runnable(){public void run(){try{
  int neuf=Integer.parseInt(new String(read(new URL(base()+"version.txt").openStream()),"UTF-8").trim());
  if(neuf>getPackageManager().getPackageInfo(getPackageName(),0).versionCode)js("dispo("+neuf+")");
 }catch(Exception e){}}}).start();}
 /** La mise à jour passe par le navigateur : l'appli n'installe rien elle-même. */
 @JavascriptInterface public void maj(){runOnUiThread(new Runnable(){public void run(){try{
  startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(base()+"VYRO.apk")));
  js("etatMaj('Ouvre VYRO.apk dans tes téléchargements.')");
 }catch(Exception e){js("etatMaj('Ouverture impossible. Réessaie.')");}}});}
 protected void onNewIntent(Intent i){super.onNewIntent(i);
  if(publier(i))return;
  if(Intent.ACTION_SEND.equals(i.getAction())){String t=i.getStringExtra(Intent.EXTRA_TEXT);if(t!=null)js("recu("+org.json.JSONObject.quote(t)+")");return;}}
 static byte[] read(InputStream in)throws IOException{ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] b=new byte[4096];int n;while((n=in.read(b))>0)o.write(b,0,n);in.close();return o.toByteArray();}
 @JavascriptInterface public void copy(String t){((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("vyro",t));}
 @JavascriptInterface public void app(String pkg,String url){
  Intent i=getPackageManager().getLaunchIntentForPackage(pkg);
  if(i==null&&url.startsWith("https://"))i=new Intent(Intent.ACTION_VIEW,Uri.parse(url));
  try{startActivity(i);}catch(Exception e){}}
 /** Vues et j'aime d'un Short, lus sur sa page publique. */
 @JavascriptInterface public void ytStats(final String id){
  if(!id.matches("[\\w-]{11}"))return;
  new Thread(new Runnable(){public void run(){String r="null";
   try{HttpURLConnection c=(HttpURLConnection)new URL("https://www.youtube.com/watch?v="+id).openConnection();c.setConnectTimeout(15000);c.setReadTimeout(20000);
    c.setRequestProperty("User-Agent","Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36");
    c.setRequestProperty("Cookie","SOCS=CAI");
    try{if(c.getResponseCode()==200){String page=new String(read(c.getInputStream()),"UTF-8");org.json.JSONObject o=new org.json.JSONObject();
     String[][] champs={{"vues","viewCount"},{"likes","likeCount"}};
     for(String[] k:champs){java.util.regex.Matcher m=java.util.regex.Pattern.compile("\""+k[1]+"\":\"?(\\d+)").matcher(page);if(m.find())o.put(k[0],Long.parseLong(m.group(1)));}
     if(o.length()>0)r=o.toString();}}finally{c.disconnect();}
   }catch(Exception e){}
   js("ytRecu("+org.json.JSONObject.quote(id)+","+r+")");}}).start();}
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
 void ecran(final boolean allume){runOnUiThread(new Runnable(){public void run(){
  if(allume)getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);}});}
 byte[] son;String texte;ValueCallback<Uri[]> choix;
 @JavascriptInterface public String paste(){ClipData d=((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).getPrimaryClip();
  if(d==null||d.getItemCount()==0||d.getItemAt(0).getText()==null)return "";return d.getItemAt(0).getText().toString().trim();}
 @JavascriptInterface public void save(String b,String prompt,String nom){son=android.util.Base64.decode(b,0);texte=prompt;
  startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/wav").putExtra(Intent.EXTRA_TITLE,nom),1);}
 protected void onActivityResult(int q,int r,Intent i){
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
 @JavascriptInterface public String clesGemini(){return Api.clesGemini(this);}
 @JavascriptInterface public boolean ajouterApi(String nom,String url,String modele,String cle){return Api.ajouter(this,nom,url,modele,cle);}
 @JavascriptInterface public void changerApi(int i,boolean monter){Api.changer(this,i,monter);}
 static String temps(long s){return s>=3600?s/3600+" h "+s%3600/60+" min":s>=60?s/60+" min "+s%60+" s":s+" s";}
 boolean generation,visible;
 protected void onStart(){super.onStart();visible=true;}
 protected void onStop(){visible=false;super.onStop();}
 void prevenir(String titre,String texte){if(visible)return;
  Rappel.notifier(this,7001,titre,texte,android.app.PendingIntent.getActivity(this,7001,getPackageManager().getLaunchIntentForPackage(getPackageName()),android.app.PendingIntent.FLAG_UPDATE_CURRENT|0x04000000));}
 @JavascriptInterface public synchronized void generer(final String consigne,final String qui){
  if(generation)return;generation=true;
  runOnUiThread(new Runnable(){public void run(){if(android.os.Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},20);}});
  new Thread(new Runnable(){public void run(){
   org.json.JSONArray a=Api.lire(Main.this);StringBuilder erreurs=new StringBuilder();
   try{for(int i=0;i<a.length();i++){
    org.json.JSONObject api=a.optJSONObject(i);String nom=api.optString("nom");
    long reste=Api.attente(api);
    if(reste>0){erreurs.append(nom).append(" : encore ").append(temps(reste)).append(". ");continue;}
    js("say("+org.json.JSONObject.quote("Écriture avec "+nom+"…")+")");
    try{String t=Api.demander(api,consigne);prevenir("Script prêt","Touche pour le relire.");js("apiRecu("+org.json.JSONObject.quote(t)+","+org.json.JSONObject.quote(qui)+")");return;}
    catch(Api.Limite e){if(e.ms>0)Api.bloquer(Main.this,api,e.ms);erreurs.append(nom).append(" : ").append(e.getMessage()).append(e.ms>0?", encore "+temps(Api.attente(Api.lire(Main.this).optJSONObject(i))):"").append(". ");}
    catch(Exception e){String m=e instanceof java.net.UnknownHostException?"pas de connexion":e instanceof java.net.SocketTimeoutException?"trop long":e.getMessage();erreurs.append(nom).append(" : ").append(m).append(". ");}}
    prevenir("Écriture impossible","Ouvre VYRO pour voir pourquoi.");
    js("apiEchec("+org.json.JSONObject.quote("Aucune API n’a répondu. "+erreurs)+")");
   }finally{generation=false;}}}).start();}
 public void onBackPressed(){w.evaluateJavascript("retour()",new ValueCallback<String>(){public void onReceiveValue(String r){if(!"true".equals(r))Main.super.onBackPressed();}});}
}
