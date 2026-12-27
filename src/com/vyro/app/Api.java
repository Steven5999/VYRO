package com.vyro.app;
import android.content.Context;import android.content.SharedPreferences;
import java.io.*;import java.net.*;
import org.json.*;
/** Plusieurs API compatibles OpenAI, essayées dans l'ordre. Les clés restent sur le téléphone. */
class Api {
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("api",Context.MODE_PRIVATE);}
 static synchronized JSONArray lire(Context c){try{return new JSONArray(prefs(c).getString("liste","[]"));}catch(JSONException e){return new JSONArray();}}
 static void ecrire(Context c,JSONArray a){prefs(c).edit().putString("liste",a.toString()).apply();}
 static synchronized boolean ajouter(Context c,String nom,String url,String modele,String cle){
  url=url.trim();modele=modele.trim();cle=cle.trim();
  if(!url.startsWith("https://")||modele.length()==0||cle.length()==0)return false;
  try{ecrire(c,lire(c).put(new JSONObject().put("nom",nom.trim().length()>0?nom.trim():modele).put("url",url).put("modele",modele).put("cle",cle)));return true;}
  catch(JSONException e){return false;}}
 /** Supprime l'entrée i, ou la remonte d'un rang. */
 static synchronized void changer(Context c,int i,boolean monter){
  JSONArray a=lire(c),r=new JSONArray();if(i<0||i>=a.length())return;
  for(int k=0;k<a.length();k++){
   int j=k;if(monter&&i>0){if(k==i-1)j=i;else if(k==i)j=i-1;}
   if(monter||k!=i)r.put(a.opt(j));}
  ecrire(c,r);}
 /** La liste pour l'écran : jamais la clé entière. */
 static String publique(Context c){
  JSONArray a=lire(c),r=new JSONArray();
  for(int i=0;i<a.length();i++){JSONObject o=a.optJSONObject(i);String k=o.optString("cle");
   try{r.put(new JSONObject().put("nom",o.optString("nom")).put("modele",o.optString("modele")).put("fin",k.length()>8?k.substring(k.length()-4):""));}catch(JSONException e){}}
  return r.toString();}
 static String demander(JSONObject api,String consigne)throws Exception{
  HttpURLConnection h=(HttpURLConnection)new URL(api.getString("url")).openConnection();
  try{
   h.setInstanceFollowRedirects(false);h.setConnectTimeout(20000);h.setReadTimeout(120000);h.setDoOutput(true);
   h.setRequestProperty("Authorization","Bearer "+api.getString("cle"));h.setRequestProperty("Content-Type","application/json");
   byte[] corps=new JSONObject().put("model",api.getString("modele")).put("messages",new JSONArray().put(new JSONObject().put("role","user").put("content",consigne))).toString().getBytes("UTF-8");
   try(OutputStream o=h.getOutputStream()){o.write(corps);}
   int code=h.getResponseCode();
   if(code!=200)throw new IOException(code==401||code==403?"clé refusée":code==429?"quota atteint":code==404?"modèle ou adresse introuvable":"erreur "+code);
   String t=new JSONObject(new String(Main.read(h.getInputStream()),"UTF-8")).getJSONArray("choices").getJSONObject(0).getJSONObject("message").optString("content","").trim();
   if(t.length()==0||t.equals("null"))throw new IOException("réponse vide");
   return t;
  }finally{h.disconnect();}}
}
