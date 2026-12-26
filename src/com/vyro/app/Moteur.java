package com.vyro.app;
import ai.onnxruntime.*;import java.io.*;import java.nio.*;import java.util.*;

/** Transforme une réplique (16 kHz) avec une voix RVC ; sort du 40 kHz. */
public class Moteur implements Closeable {
 public interface Suivi{void avance(double part);}
 static final int T=200,MARGE=25,UTILE=T-2*MARGE;
 final OrtEnvironment env=OrtEnvironment.getEnvironment();
 final OrtSession parole;OrtSession voix;String voixChargee;
 public Moteur(File contentvec)throws OrtException{parole=env.createSession(contentvec.getPath(),options());}
 /** 4 fils au plus : au-delà, les petits cœurs du téléphone freinent les grands. */
 static OrtSession.SessionOptions options()throws OrtException{OrtSession.SessionOptions o=new OrtSession.SessionOptions();o.setIntraOpNumThreads(Math.max(1,Math.min(4,Runtime.getRuntime().availableProcessors())));return o;}
 public void close(){try{if(voix!=null)voix.close();parole.close();}catch(OrtException e){}}

 /** Traits de parole, 768 valeurs par pas de 20 ms. */
 float[][] traits(float[] x)throws OrtException{
  long[] forme={1,x.length},un=new long[x.length];Arrays.fill(un,1);
  try(OnnxTensor t=OnnxTensor.createTensor(env,FloatBuffer.wrap(x),forme);OnnxTensor m1=OnnxTensor.createTensor(env,LongBuffer.wrap(un),forme)){
  Map<String,OnnxTensor> entrees=new HashMap<String,OnnxTensor>();entrees.put("input_values",t);entrees.put("attention_mask",m1);
  try(OrtSession.Result r=parole.run(entrees)){
   for(Map.Entry<String,OnnxValue> e:r){
    if(!(e.getValue() instanceof OnnxTensor))continue;
    OnnxTensor s=(OnnxTensor)e.getValue();long[] f=s.getInfo().getShape();
    if(f.length!=3||(f[2]!=768&&f[1]!=768))continue;
    FloatBuffer b=s.getFloatBuffer();boolean droit=f[2]==768;int n=(int)(droit?f[1]:f[2]);
    float[][] m=new float[n][768];
    for(int i=0;i<n;i++)for(int k=0;k<768;k++)m[i][k]=b.get(droit?i*768+k:k*n+i);
    return m;}
   throw new OrtException("Sortie de parole inattendue");}}}

 /** Intonation (méthode YIN), une valeur par pas de 10 ms ; 0 = pas de voix. */
 static float[] hauteur(float[] x,int n){
  float[] f0=new float[n];final int w=640,min=16,max=320;float[] d=new float[max+1],y=new float[w+max];
  for(int i=0;i<n;i++){
   int debut=i*160-w/2;boolean silence=true;
   for(int k=0;k<y.length;k++){int a=debut+k;y[k]=a>=0&&a<x.length?x[a]:0;if(y[k]!=0)silence=false;}
   if(silence)continue;
   double cumul=0;d[0]=1;int creux=-1;
   for(int t=1;t<=max;t++){float s=0;for(int k=0;k<w;k++){float v=y[k]-y[k+t];s+=v*v;}
    cumul+=s;d[t]=cumul>0?(float)(s*t/cumul):1;
    if(creux<0){if(t>=min&&t<max&&d[t]<0.15f)creux=t;}
    else if(d[t]<d[creux]&&t==creux+1&&t<max)creux=t;
    else break;}
   if(creux>0){float a=d[creux-1],b=d[creux],c=d[creux+1],den=a-2*b+c;f0[i]=16000f/(creux+(den!=0?(a-c)/(2*den):0));}
  }
  return f0;}
 static long grave(float f){if(f<=0)return 1;
  double mel=1127*Math.log(1+f/700.0),bas=1127*Math.log(1+50/700.0),haut=1127*Math.log(1+1100/700.0);
  return Math.max(1,Math.min(255,Math.round((mel-bas)*254/(haut-bas)+1)));}

 public float[] transformer(File modele,float[] x16,int demiTons,Suivi suivi)throws OrtException{
  String cle=modele.getPath()+"@"+modele.lastModified();
  if(!cle.equals(voixChargee)){if(voix!=null)voix.close();voix=null;voixChargee=null;voix=env.createSession(modele.getPath(),options());voixChargee=cle;}
  int frames=Math.max(1,x16.length/160);
  float[] garni=new float[Math.max(x16.length,160)+800];System.arraycopy(x16,0,garni,400,x16.length);
  float[][] c=traits(Arrays.copyOfRange(garni,400-40,garni.length-400+40));
  float[] f0=hauteur(x16,frames);
  double ratio=Math.pow(2,demiTons/12.0);
  float[] sortie=new float[frames*400];
  int blocs=(frames+UTILE-1)/UTILE;
  for(int b=0;b<blocs;b++){
   if(suivi!=null)suivi.avance((double)b/blocs);
   FloatBuffer phone=ByteBuffer.allocateDirect(T*768*4).order(ByteOrder.nativeOrder()).asFloatBuffer();
   long[] pitch=new long[T];float[] pitchf=new float[T];
   for(int k=0;k<T;k++){int i=Math.max(0,Math.min(frames-1,b*UTILE-MARGE+k));
    phone.put(c[Math.min(c.length-1,i/2)]);pitchf[k]=(float)(f0[i]*ratio);pitch[k]=grave(pitchf[k]);}
   phone.rewind();
   Map<String,OnnxTensor> e=new HashMap<String,OnnxTensor>();
   try{
    e.put("phone",OnnxTensor.createTensor(env,phone,new long[]{1,T,768}));
    e.put("phone_lengths",OnnxTensor.createTensor(env,LongBuffer.wrap(new long[]{T}),new long[]{1}));
    e.put("pitch",OnnxTensor.createTensor(env,LongBuffer.wrap(pitch),new long[]{1,T}));
    e.put("pitchf",OnnxTensor.createTensor(env,FloatBuffer.wrap(pitchf),new long[]{1,T}));
    e.put("sid",OnnxTensor.createTensor(env,LongBuffer.wrap(new long[]{0}),new long[]{1}));
    try(OrtSession.Result r=voix.run(e)){
     FloatBuffer a=((OnnxTensor)r.get(0)).getFloatBuffer();
     int debut=b*UTILE*400,n=Math.min(UTILE*400,sortie.length-debut);
     a.position(MARGE*400);a.get(sortie,debut,n);}
   }finally{for(OnnxTensor t:e.values())t.close();}
  }
  return sortie;}

 public static float[] reechantillonner(float[] x,int de,int vers){
  if(x.length==0||de==vers)return x;
  float[] r=new float[(int)((long)x.length*vers/de)];
  for(int i=0;i<r.length;i++){double p=(double)i*de/vers;int a=(int)p,b=Math.min(a+1,x.length-1);r[i]=(float)(x[a]+(x[b]-x[a])*(p-a));}
  return r;}
}
