package com.vyro.app;
import android.content.ClipData;import android.content.Intent;import android.net.Uri;import android.os.Bundle;import android.webkit.*;
import java.io.*;import java.util.ArrayList;

/** Main, plus le choix d'une vidéo et l'enregistrement du montage. */
public class Studio extends Main {
 Uri video;OutputStream pcm;
 String images_ref="[]";byte[] image_perso;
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
 /** Audio, consignes et images des personnages ; sans image, l'envoi habituel. */
 void envoyerClaude(Uri audio){
  try{org.json.JSONArray l=new org.json.JSONArray(images_ref);
   if(l.length()>0){ArrayList<Uri> f=new ArrayList<Uri>();f.add(audio);f.add(Fichier.ecrire(this,"vyro-video.md",texte));
    for(int k=0;k<l.length();k++){org.json.JSONObject p=l.getJSONObject(k);String nom=p.getString("nom")+".jpg";
     try(OutputStream o=new FileOutputStream(new File(getCacheDir(),nom))){o.write(android.util.Base64.decode(p.getString("image"),0));}
     f.add(Uri.parse("content://com.vyro.app.md/"+Uri.encode(nom)));}
    Intent s=new Intent(Intent.ACTION_SEND_MULTIPLE).setType("*/*").putParcelableArrayListExtra(Intent.EXTRA_STREAM,f).putExtra(Intent.EXTRA_TEXT,"Suis les instructions du fichier .md joint.").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION).setPackage("com.anthropic.claude");
    ClipData c=ClipData.newRawUri("vyro",audio);for(int k=1;k<f.size();k++)c.addItem(new ClipData.Item(f.get(k)));s.setClipData(c);
    startActivity(s);return;}
  }catch(Exception e){js("say('Images non jointes : ajoute-les à la main dans Claude.')");}
  super.envoyerClaude(audio);}
 class Pont {
  @JavascriptInterface public void references(String liste){images_ref=liste;}
  @JavascriptInterface public void telechargerImage(String nom,String b){
   try{image_perso=android.util.Base64.decode(b,0);
    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/jpeg").putExtra(Intent.EXTRA_TITLE,nom),12);
   }catch(Exception e){js("say('Téléchargement impossible.')");}}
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
 }
 protected void onActivityResult(int q,int r,Intent i){
  Uri u=r==RESULT_OK&&i!=null?i.getData():null;
  if(q==10){if(u!=null)video=u;if(choix!=null)choix.onReceiveValue(u==null?null:new Uri[]{u});choix=null;return;}
  if(q==11){if(u==null)js("montageFini(false,'Enregistrement annulé.')");else monter(u);return;}
  if(q==12){if(u!=null&&image_perso!=null)try(OutputStream o=getContentResolver().openOutputStream(u)){o.write(image_perso);js("say('Image téléchargée.')");}catch(Exception e){js("say('Téléchargement impossible.')");}
   return;}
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
