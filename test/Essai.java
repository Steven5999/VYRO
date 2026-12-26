import com.vyro.app.*;import java.io.*;
/** Test sur ordinateur : le moule et le vrai modèle de parole fonctionnent ensemble. */
public class Essai {
 public static void main(String[] a)throws Exception{
  File modele=File.createTempFile("moule",".onnx");
  try(InputStream in=new java.util.zip.GZIPInputStream(new FileInputStream("moteur/moule.bin"));OutputStream o=new FileOutputStream(modele)){byte[] b=new byte[65536];int n;while((n=in.read(b))>0)o.write(b,0,n);}
  float[] x=new float[16000*4];for(int i=0;i<x.length;i++)x[i]=(float)(0.3*Math.sin(2*Math.PI*220*i/16000));
  try(Moteur m=new Moteur(new File(a[0]))){
   float[] y=m.transformer(modele,x,0,null);
   if(y.length!=400*400)throw new AssertionError("longueur "+y.length);
   for(float v:y)if(Float.isNaN(v))throw new AssertionError("NaN");
   System.out.println("Moteur OK : "+y.length+" échantillons");}
 }
}
