package com.vyro.app;
import android.app.*;import android.content.*;
import java.net.*;import org.json.*;

/** Prévient quand une vidéo dépasse un cap de vues ; relit les pages toutes les 3 heures environ. */
public class Cap extends BroadcastReceiver {
 static final int[] CAPS={1000,10000,100000,1000000};
 static synchronized void voir(Context c,String url,String titre,long vues){
  int niveau=0;for(int s:CAPS)if(vues>=s)niveau++;
  SharedPreferences p=c.getSharedPreferences("caps",0);int avant=p.getInt(url,-1);
  if(niveau<=avant)return;
  p.edit().putInt(url,niveau).apply();
  // première lecture : on note le niveau sans notifier
  if(avant<0)return;
  String n=java.text.NumberFormat.getInstance(java.util.Locale.FRANCE).format(CAPS[niveau-1]);
  Rappel.notifier(c,url.hashCode(),"Votre vidéo vient de dépasser "+n+" vues",titre,
   PendingIntent.getActivity(c,url.hashCode(),new Intent().setClassName(c,"com.vyro.app.Studio"),0x04000000));}
 static void programmer(Context c){
  AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
  PendingIntent p=PendingIntent.getBroadcast(c,1,new Intent(c,Cap.class).setAction("vyro.caps"),0x04000000);
  am.setInexactRepeating(AlarmManager.RTC,System.currentTimeMillis()+3600000L,3*3600000L,p);}
 static void suivre(Context c,String liste){
  try{c.getSharedPreferences("suivi",0).edit().putString("liste",liste).apply();
   JSONArray a=new JSONArray(liste);
   for(int k=0;k<a.length();k++){JSONObject o=a.getJSONObject(k);voir(c,o.getString("url"),o.getString("titre"),o.getLong("vues"));}
   programmer(c);}catch(Exception e){}}
 public void onReceive(final Context c,Intent i){
  if(!"vyro.caps".equals(i.getAction())){programmer(c);return;}
  final PendingResult fin=goAsync();
  new Thread(new Runnable(){public void run(){
   long debut=System.currentTimeMillis();
   try{JSONArray a=new JSONArray(c.getSharedPreferences("suivi",0).getString("liste","[]"));
    for(int k=0;k<a.length()&&System.currentTimeMillis()-debut<40000;k++){JSONObject o=a.getJSONObject(k);String url=o.getString("url");
     if(!url.matches("https://((www|vm|vt|m)\\.)?tiktok\\.com/.+"))continue;
     try{HttpURLConnection h=(HttpURLConnection)new URL(url).openConnection();h.setConnectTimeout(6000);h.setReadTimeout(8000);
      h.setRequestProperty("User-Agent","Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36");
      try{if(h.getResponseCode()!=200)continue;String r=Main.ttLire(new String(Main.read(h.getInputStream()),"UTF-8"));
       if(!r.equals("null"))voir(c,url,o.getString("titre"),new JSONObject(r).optLong("vues"));}finally{h.disconnect();}
     }catch(Exception e){}}
   }catch(Exception e){}finally{fin.finish();}}}).start();}
}
