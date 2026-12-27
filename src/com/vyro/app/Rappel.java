package com.vyro.app;
import android.app.*;import android.content.*;import android.os.Build;
import org.json.*;

/** Notifications à l'heure de publication prévue ; reprogrammées après un redémarrage ou une mise à jour. */
public class Rappel extends BroadcastReceiver {
 static final String CANAL="publication";
 static SharedPreferences garde(Context c){return c.getSharedPreferences("rappels",0);}
 static PendingIntent alarme(Context c,int id,String titre,String legende){
  Intent i=new Intent(c,Rappel.class).setAction("vyro.publier").setData(android.net.Uri.parse("vyro://rappel/"+id)).putExtra("titre",titre).putExtra("legende",legende);
  return PendingIntent.getBroadcast(c,id,i,PendingIntent.FLAG_UPDATE_CURRENT|0x04000000);}
 /** Remplace toutes les alarmes par la liste [{cle,titre,t}]. */
 static synchronized void programmer(Context c,String liste){
  try{AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
   JSONArray avant=new JSONArray(garde(c).getString("liste","[]")),apres=new JSONArray(liste);
   for(int k=0;k<avant.length();k++)am.cancel(alarme(c,avant.getJSONObject(k).getString("cle").hashCode(),"",""));
   garde(c).edit().putString("liste",liste).apply();
   for(int k=0;k<apres.length();k++){JSONObject o=apres.getJSONObject(k);long t=o.getLong("t");
    if(t<=System.currentTimeMillis())continue;
    PendingIntent p=alarme(c,o.getString("cle").hashCode(),o.getString("titre"),o.optString("legende"));
    try{am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t,p);}
    catch(SecurityException e){am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t,p);}}
  }catch(Exception e){}
  Widget.rafraichir(c);}
 public void onReceive(Context c,Intent i){
  if(!"vyro.publier".equals(i.getAction())){programmer(c,garde(c).getString("liste","[]"));return;}
  Intent ouvrir=new Intent("publier",i.getData()).setClassName(c,"com.vyro.app.Studio").putExtra("legende",i.getStringExtra("legende"));
  notifier(c,i.getData().hashCode(),"C’est l’heure de publier",i.getStringExtra("titre"),
   PendingIntent.getActivity(c,i.getData().hashCode(),ouvrir,PendingIntent.FLAG_UPDATE_CURRENT|0x04000000));
  Widget.rafraichir(c);}
 static void notifier(Context c,int id,String entete,String texte,PendingIntent ouvrir){
  try{NotificationManager n=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
   Notification.Builder b=new Notification.Builder(c);
   // canal obligatoire depuis Android 8 (absent du SDK de compilation, d'où la réflexion)
   if(Build.VERSION.SDK_INT>=26){
    Class<?> k=Class.forName("android.app.NotificationChannel");
    Object canal=k.getConstructor(String.class,CharSequence.class,int.class).newInstance(CANAL,"Publications",4);
    NotificationManager.class.getMethod("createNotificationChannel",k).invoke(n,canal);
    Notification.Builder.class.getMethod("setChannelId",String.class).invoke(b,CANAL);}
   b.setSmallIcon(c.getApplicationInfo().icon).setContentTitle(entete).setContentText(texte)
    .setAutoCancel(true).setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL).setContentIntent(ouvrir);
   n.notify(id,b.build());
  }catch(Exception e){}}
}
