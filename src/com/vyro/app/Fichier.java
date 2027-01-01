package com.vyro.app;
import android.content.*;import android.database.Cursor;import android.database.MatrixCursor;
import android.net.Uri;import android.os.ParcelFileDescriptor;import java.io.*;
/** Prête les fichiers .md et les images du cache à l'application qui les reçoit, en lecture seule. */
public class Fichier extends ContentProvider {
 static Uri ecrire(Context c,String nom,String texte)throws IOException{
  try(OutputStream o=new FileOutputStream(new File(c.getCacheDir(),nom))){o.write(texte.getBytes("UTF-8"));}
  return Uri.parse("content://com.vyro.app.md/"+nom);}
 private File fichier(Uri u)throws FileNotFoundException{
  String n=u.getLastPathSegment();
  if(n==null||!n.matches("[\\p{L}\\p{N} _-]+\\.(md|jpg)"))throw new FileNotFoundException();
  return new File(getContext().getCacheDir(),n);}
 public ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{return ParcelFileDescriptor.open(fichier(u),ParcelFileDescriptor.MODE_READ_ONLY);}
 public Cursor query(Uri u,String[] p,String s,String[] a,String t){
  try{File f=fichier(u);MatrixCursor c=new MatrixCursor(new String[]{"_display_name","_size"});c.addRow(new Object[]{f.getName(),f.length()});return c;}
  catch(FileNotFoundException e){return null;}}
 public boolean onCreate(){return true;}
 public String getType(Uri u){return u.toString().endsWith(".jpg")?"image/jpeg":"text/markdown";}
 public Uri insert(Uri u,ContentValues v){return null;}
 public int delete(Uri u,String s,String[] a){return 0;}
 public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
}
