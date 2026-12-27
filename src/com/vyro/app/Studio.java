package com.vyro.app;
import android.content.Intent;import android.net.Uri;import android.os.Bundle;import android.webkit.*;
import java.io.*;import java.util.ArrayList;

/** Main, plus le choix d'une vidéo et l'enregistrement du montage. */
public class Studio extends Main {
 Uri video;OutputStream pcm;
 OutputStream img;int largeur,hauteur;ArrayList<long[]> images=new ArrayList<long[]>();
 File h264(){return new File(getCacheDir(),"images.h264");}
 File pcm(){return new File(getCacheDir(),"mix.pcm");}
 public void onCreate(Bundle b){
  super.onCreate(b);
  w.addJavascriptInterface(new Pont(),"Montage");
  w.setWebChromeClient(new WebChromeClient(){public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){
   if(choix!=null)choix.onReceiveValue(null);choix=cb;
   String[] t=p.getAcceptTypes();boolean film=t.length>0&&t[0].startsWith("video"),texte=t.length>0&&t[0].startsWith("text");
   Intent i=new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(film?"video/*":texte?"*/*":"audio/*");
   if(!film&&!texte)i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);
   startActivityForResult(i,film?10:2);return true;}});
  // recharger pour que la page voie l'objet Montage
  try{w.loadDataWithBaseURL("file:///android_asset/",new String(read(getAssets().open("index.html")),"UTF-8"),"text/html","UTF-8",null);}catch(IOException e){}
 }
 class Pont {
  OutputStream recue;File copie(){return new File(getCacheDir(),"reprise.mp4");}
  @JavascriptInterface public void videoDebut(){video=null;try{recue=new FileOutputStream(copie());}catch(IOException e){recue=null;}}
  @JavascriptInterface public void videoBloc(String b){try{if(recue!=null)recue.write(android.util.Base64.decode(b,0));}catch(IOException e){recue=null;}}
  @JavascriptInterface public void videoFin(){try{if(recue!=null){recue.close();video=Uri.fromFile(copie());}}catch(IOException e){}recue=null;}
  @JavascriptInterface public void sansImages(){try{if(img!=null)img.close();}catch(IOException e){}img=null;images.clear();h264().delete();}
  @JavascriptInterface public void debutImages(int l,int h){sansImages();largeur=l;hauteur=h;try{img=new FileOutputStream(h264());}catch(IOException e){}}
  @JavascriptInterface public void image(String b,double t,boolean cle){try{if(img==null)return;byte[] d=android.util.Base64.decode(b,0);img.write(d);images.add(new long[]{d.length,(long)t,cle?1:0});}catch(IOException e){img=null;images.clear();}}
  @JavascriptInterface public void debut(){try{if(pcm!=null)pcm.close();pcm=new FileOutputStream(pcm());}catch(IOException e){pcm=null;}}
  @JavascriptInterface public void bloc(String b){try{if(pcm!=null)pcm.write(android.util.Base64.decode(b,0));}catch(IOException e){pcm=null;}}
  @JavascriptInterface public void exporter(){
   try{if(pcm==null||video==null)throw new IOException();pcm.close();
    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("video/mp4").putExtra(Intent.EXTRA_TITLE,"vyro-episode.mp4"),11);
   }catch(Exception e){js("montageFini(false,'Choisis de nouveau la vidéo.')");}}
  @JavascriptInterface public void ttStats(final String u){new Thread(new Runnable(){public void run(){String q=org.json.JSONObject.quote(u);try{
   java.net.URL a=new java.net.URL(u);if(!a.getProtocol().equals("https")||!(a.getHost().equals("tiktok.com")||a.getHost().endsWith(".tiktok.com")))throw new IOException();
   java.net.HttpURLConnection c=(java.net.HttpURLConnection)a.openConnection();c.setConnectTimeout(15000);c.setReadTimeout(20000);
   c.setRequestProperty("User-Agent","Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36");
   String h=new String(read(c.getInputStream()),"UTF-8");
   int i=h.indexOf("__UNIVERSAL_DATA_FOR_REHYDRATION__");i=h.indexOf('>',i)+1;
   org.json.JSONObject s=new org.json.JSONObject(h.substring(i,h.indexOf("</script>",i))).getJSONObject("__DEFAULT_SCOPE__").getJSONObject("webapp.video-detail").getJSONObject("itemInfo").getJSONObject("itemStruct").getJSONObject("stats");
   js("ttRecu("+q+","+s.getLong("playCount")+","+s.getLong("diggCount")+")");
  }catch(Exception e){js("ttRecu("+q+",-1,-1)");}}}).start();}
 }
 protected void onActivityResult(int q,int r,Intent i){
  Uri u=r==RESULT_OK&&i!=null?i.getData():null;
  if(q==10){if(u!=null)video=u;if(choix!=null)choix.onReceiveValue(u==null?null:new Uri[]{u});choix=null;return;}
  if(q==11){if(u==null)js("montageFini(false,'Enregistrement annulé.')");else monter(u);return;}
  super.onActivityResult(q,r,i);
 }
 void monter(final Uri sortie){
  try{if(img!=null)img.close();}catch(IOException e){}
  ecran(true);js("say('Enregistrement de la vidéo…')");
  new Thread(new Runnable(){public void run(){
   File tmp=new File(getCacheDir(),"montage.mp4");
   try{
    Montage.creer(Studio.this,video,pcm(),tmp,images.isEmpty()?null:h264(),images,largeur,hauteur);
    try(InputStream in=new FileInputStream(tmp);OutputStream o=getContentResolver().openOutputStream(sortie,"w")){
     byte[] b=new byte[65536];int n;while((n=in.read(b))>0)o.write(b,0,n);}
    js("montageFini(true,'')");
   }catch(Throwable e){js("montageFini(false,'Cette vidéo ne peut pas être montée. Essaie un fichier MP4.')");}
   finally{tmp.delete();pcm().delete();h264().delete();ecran(false);}
  }}).start();
 }
}
