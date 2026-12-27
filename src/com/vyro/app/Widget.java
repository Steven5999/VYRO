package com.vyro.app;
import android.appwidget.*;import android.content.*;import android.app.PendingIntent;
import android.widget.RemoteViews;
import org.json.*;

/** Widget d'accueil : date et titre de la prochaine publication prévue. */
public class Widget extends AppWidgetProvider {
 public void onUpdate(Context c,AppWidgetManager m,int[] ids){rafraichir(c);}
 static int id(Context c,String nom,String type){return c.getResources().getIdentifier(nom,type,c.getPackageName());}
 static void rafraichir(Context c){
  try{String quand="Rien de prévu",quoi="Touche pour ouvrir VYRO";long mieux=Long.MAX_VALUE,maintenant=System.currentTimeMillis();
   JSONArray l=new JSONArray(Rappel.garde(c).getString("liste","[]"));
   for(int k=0;k<l.length();k++){JSONObject o=l.getJSONObject(k);long t=o.getLong("t");
    if(t>maintenant&&t<mieux){mieux=t;quoi=o.getString("titre");
     quand=new java.text.SimpleDateFormat("EEE d MMM · HH:mm",java.util.Locale.FRANCE).format(new java.util.Date(t));}}
   RemoteViews v=new RemoteViews(c.getPackageName(),id(c,"prochaine","layout"));
   v.setTextViewText(id(c,"quand","id"),quand);v.setTextViewText(id(c,"quoi","id"),quoi);
   v.setOnClickPendingIntent(id(c,"fond","id"),PendingIntent.getActivity(c,0,new Intent().setClassName(c,"com.vyro.app.Studio"),0x04000000));
   AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c,Widget.class),v);
  }catch(Exception e){}}
}
