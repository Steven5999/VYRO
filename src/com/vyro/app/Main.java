package com.vyro.app;
import android.app.Activity;import android.os.Bundle;import android.webkit.*;
import android.content.*;import android.net.Uri;import java.io.*;import java.net.*;
public class Main extends Activity {
 WebView w;
 public void onCreate(Bundle b){super.onCreate(b);
  w=new WebView(this);w.getSettings().setJavaScriptEnabled(true);w.getSettings().setDomStorageEnabled(true);
  w.addJavascriptInterface(this,"Android");
  try{w.loadDataWithBaseURL("file:///android_asset/",new String(read(getAssets().open("index.html")),"UTF-8"),"text/html","UTF-8",null);}catch(IOException e){}
  setContentView(w);}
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
 byte[] son;String texte;
 @JavascriptInterface public String paste(){ClipData d=((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).getPrimaryClip();
  if(d==null||d.getItemCount()==0||d.getItemAt(0).getText()==null)return "";return d.getItemAt(0).getText().toString().trim();}
 @JavascriptInterface public void save(String b,String prompt){son=android.util.Base64.decode(b,0);texte=prompt;
  startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/wav").putExtra(Intent.EXTRA_TITLE,"vyro-voix.wav"),1);}
 protected void onActivityResult(int q,int r,Intent i){if(r!=RESULT_OK||i==null||son==null)return;
  try{OutputStream o=getContentResolver().openOutputStream(i.getData());o.write(son);o.close();}
  catch(IOException e){android.widget.Toast.makeText(this,"Enregistrement impossible",1).show();return;}
  Intent s=new Intent(Intent.ACTION_SEND).setType("audio/wav").putExtra(Intent.EXTRA_STREAM,i.getData()).putExtra(Intent.EXTRA_TEXT,texte).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
  s.setClipData(ClipData.newRawUri("audio",i.getData()));
  try{startActivity(new Intent(s).setPackage("com.anthropic.claude"));}catch(Exception e){startActivity(Intent.createChooser(s,"Envoyer à Claude"));}}
}
