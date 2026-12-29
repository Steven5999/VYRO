package com.vyro.app;
import android.content.Context;import android.content.SharedPreferences;
import java.io.*;import java.net.*;
import org.json.*;
/** Plusieurs API compatibles OpenAI, essayées dans l'ordre. Les clés restent sur le téléphone. */
class Api {
 /** Limite atteinte : ms à attendre avant de réessayer (0 = délai inconnu). */
 static class Limite extends IOException{final long ms;Limite(String m,long ms){super(m);this.ms=ms;}}
 /** "20ms", "1s", "6m0s", "1h2m" ou un nombre de secondes, en ms ; 0 si illisible. */
 static long duree(String s){
  if(s==null)return 0;s=s.trim();
  if(s.matches("\\d+(\\.\\d+)?"))return (long)(Double.parseDouble(s)*1000);
  java.util.regex.Matcher m=java.util.regex.Pattern.compile("(\\d+(?:\\.\\d+)?)(ms|h|m|s)").matcher(s);double t=0;
  while(m.find()){String u=m.group(2);t+=Double.parseDouble(m.group(1))*(u.equals("h")?3600000:u.equals("m")?60000:u.equals("s")?1000:1);}
  return (long)t;}
 static Limite limite(HttpURLConnection h){
  String corps="";try{InputStream e=h.getErrorStream();if(e!=null)corps=new String(Main.read(e),"UTF-8");}catch(IOException x){}
  if(corps.contains("insufficient_quota")||corps.contains("credit_balance")||corps.contains("credit balance")||corps.contains("spend_limit")||corps.contains("usage_limit"))return new Limite("plus de crédit ou plafond atteint",0);
  long ms=duree(h.getHeaderField("retry-after"));
  if(ms==0)ms=Math.max(duree(h.getHeaderField("x-ratelimit-reset-requests")),duree(h.getHeaderField("x-ratelimit-reset-tokens")));
  return new Limite("limite atteinte",ms);}
 /** Secondes restantes avant de pouvoir réutiliser cette clé. */
 static long attente(JSONObject api){return Math.max(0,(api.optLong("jusqua")-System.currentTimeMillis()+999)/1000);}
 static synchronized void bloquer(Context c,JSONObject api,long ms){
  JSONArray a=lire(c);
  for(int i=0;i<a.length();i++){JSONObject o=a.optJSONObject(i);
   if(o.optString("cle").equals(api.optString("cle"))&&o.optString("modele").equals(api.optString("modele")))try{o.put("jusqua",System.currentTimeMillis()+ms);}catch(JSONException e){}}
  ecrire(c,a);}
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
   try{r.put(new JSONObject().put("nom",o.optString("nom")).put("modele",o.optString("modele")).put("fin",k.length()>8?k.substring(k.length()-4):"").put("attente",attente(o)));}catch(JSONException e){}}
  return r.toString();}
 /** Les clés Gemini de Mes API, pour les voix. */
 static String clesGemini(Context c){
  JSONArray a=lire(c),r=new JSONArray();
  for(int i=0;i<a.length();i++){JSONObject o=a.optJSONObject(i);
   if(o.optString("url").startsWith("https://generativelanguage.googleapis.com/"))r.put(o.optString("cle"));}
  return r.toString();}
 static class Indisponible extends IOException{Indisponible(){super("erreur 503");}}
 /** Un second essai, 5 s plus tard, si le service répond 503. */
 static String demander(JSONObject api,String consigne)throws Exception{
  try{return envoyer(api,consigne);}catch(Indisponible e){Thread.sleep(5000);return envoyer(api,consigne);}}
 static String envoyer(JSONObject api,String consigne)throws Exception{
  HttpURLConnection h=(HttpURLConnection)new URL(api.getString("url")).openConnection();
  try{
   h.setInstanceFollowRedirects(false);h.setConnectTimeout(20000);h.setReadTimeout(300000);h.setDoOutput(true);
   h.setRequestProperty("Authorization","Bearer "+api.getString("cle"));h.setRequestProperty("Content-Type","application/json");
   JSONObject demande=new JSONObject().put("model",api.getString("modele")).put("messages",new JSONArray().put(new JSONObject().put("role","user").put("content",consigne)));
   if(api.getString("url").startsWith("https://generativelanguage.googleapis.com/"))demande.put("reasoning_effort","low");
   byte[] corps=demande.toString().getBytes("UTF-8");
   try(OutputStream o=h.getOutputStream()){o.write(corps);}
   int code=h.getResponseCode();
   if(code==429)throw limite(h);
   if(code==503)throw new Indisponible();
   if(code!=200)throw new IOException(code==401||code==403?"clé refusée":code==404?"modèle ou adresse introuvable":"erreur "+code);
   String t=new JSONObject(new String(Main.read(h.getInputStream()),"UTF-8")).getJSONArray("choices").getJSONObject(0).getJSONObject("message").optString("content","").trim();
   if(t.length()==0||t.equals("null"))throw new IOException("réponse vide");
   return t;
  }finally{h.disconnect();}}
}
