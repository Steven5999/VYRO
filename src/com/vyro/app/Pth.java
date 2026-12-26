package com.vyro.app;
import java.io.*;import java.util.*;import java.util.zip.*;

/** Lit un .pth RVC sans rien exécuter, puis écrit ses poids dans le moule ONNX. */
public class Pth {
 public static class Refus extends IOException{public Refus(String m){super(m);}}
 static class Tenseur{String cle,type;long debut;int[] forme;}
 static final Object MARQUE=new Object();

 public static void convertir(File pth,InputStream mouleGz,InputStream index,File sortie)throws IOException{
  ZipFile z=new ZipFile(pth);
  File tmp=new File(sortie.getPath()+".tmp");
  try{
   ZipEntry pkl=null;for(Enumeration<? extends ZipEntry> e=z.entries();e.hasMoreElements();){ZipEntry x=e.nextElement();if(x.getName().endsWith("data.pkl"))pkl=x;}
   if(pkl==null)throw new Refus("Ce fichier n’est pas un modèle .pth reconnu.");
   String racine=pkl.getName().substring(0,pkl.getName().length()-"data.pkl".length());
   Object o=lire(tout(z.getInputStream(pkl)));
   if(!(o instanceof Map)||!(((Map<?,?>)o).get("weight") instanceof Map))throw new Refus("Il faut le petit .pth de la voix, pas un fichier d’entraînement.");
   Map<?,?> racineMap=(Map<?,?>)o,poids=(Map<?,?>)racineMap.get("weight");
   if(!"v2".equals(racineMap.get("version"))||!"40k".equals(racineMap.get("sr"))||!Integer.valueOf(1).equals(racineMap.get("f0")))throw new Refus("Seuls les modèles RVC v2 40 kHz sont pris en charge.");
   try(OutputStream s=new FileOutputStream(tmp)){copier(new GZIPInputStream(mouleGz),s);}
   try(RandomAccessFile f=new RandomAccessFile(tmp,"rw");BufferedReader r=new BufferedReader(new InputStreamReader(index,"UTF-8"))){
    String l;while((l=r.readLine())!=null){
     String[] p=l.split(" ");String[] d=p[2].split(",");int n=1;int[] forme=new int[d.length];
     for(int i=0;i<d.length;i++){forme[i]=Integer.parseInt(d[i]);n*=forme[i];}
     float[] w;
     if(poids.containsKey(p[0]))w=valeurs(z,racine,poids.get(p[0]),forme);
     else{ // poids en « weight norm » : w = g * v / |v|
      if(!p[0].endsWith(".weight"))throw new Refus("Modèle incomplet ("+p[0]+").");
      String base=p[0].substring(0,p[0].length()-7);
      w=valeurs(z,racine,poids.get(base+".weight_v"),forme);
      int[] fg=forme.clone();for(int i=1;i<fg.length;i++)fg[i]=1;
      float[] g=valeurs(z,racine,poids.get(base+".weight_g"),fg);
      int bloc=n/forme[0];
      for(int i=0;i<forme[0];i++){double s=0;for(int k=i*bloc;k<(i+1)*bloc;k++)s+=(double)w[k]*w[k];float c=(float)(g[i]/Math.sqrt(s));for(int k=i*bloc;k<(i+1)*bloc;k++)w[k]*=c;}
     }
     java.nio.ByteBuffer b=java.nio.ByteBuffer.allocate(n*4).order(java.nio.ByteOrder.LITTLE_ENDIAN);b.asFloatBuffer().put(w);
     f.seek(Long.parseLong(p[1]));f.write(b.array());
    }
   }
   if(!tmp.renameTo(sortie))throw new IOException("écriture");
  }finally{z.close();tmp.delete();}
 }

 static float[] valeurs(ZipFile z,String racine,Object o,int[] forme)throws IOException{
  if(!(o instanceof Tenseur))throw new Refus("Modèle incomplet.");
  Tenseur t=(Tenseur)o;
  if(!Arrays.equals(t.forme,forme))throw new Refus("Ce modèle a une taille non prise en charge.");
  int n=1;for(int x:forme)n*=x;
  int taille=t.type.equals("HalfStorage")?2:t.type.equals("FloatStorage")?4:0;
  if(taille==0)throw new Refus("Type de nombres non pris en charge.");
  byte[] brut=tout(z.getInputStream(z.getEntry(racine+"data/"+t.cle)));
  java.nio.ByteBuffer b=java.nio.ByteBuffer.wrap(brut).order(java.nio.ByteOrder.LITTLE_ENDIAN);
  float[] r=new float[n];
  for(int i=0;i<n;i++){int p=(int)(t.debut+i)*taille;r[i]=taille==4?b.getFloat(p):demi(b.getShort(p));}
  return r;}
 static float demi(short h){int s=(h&0x8000)<<16,e=(h>>>10)&31,m=h&1023;
  if(e==0){float v=m*5.9604645e-8f;return s==0?v:-v;}
  if(e==31)return Float.intBitsToFloat(s|0x7f800000|(m<<13));
  return Float.intBitsToFloat(s|((e+112)<<23)|(m<<13));}

 static void copier(InputStream in,OutputStream o)throws IOException{byte[] b=new byte[65536];int n;while((n=in.read(b))>0)o.write(b,0,n);in.close();}
 static byte[] tout(InputStream in)throws IOException{ByteArrayOutputStream o=new ByteArrayOutputStream();copier(in,o);return o.toByteArray();}

 /* Lecteur pickle minimal : seuls les dictionnaires, listes, nombres, textes et tenseurs sont reconstruits. */
 static int i4(DataInputStream d)throws IOException{return Integer.reverseBytes(d.readInt());}
 static String texte(DataInputStream d,int n)throws IOException{if(n<0||n>1000000)throw new Refus("Fichier abîmé.");byte[] b=new byte[n];d.readFully(b);return new String(b,"UTF-8");}
 static String ligne(DataInputStream d)throws IOException{StringBuilder s=new StringBuilder();int c;while((c=d.readUnsignedByte())!='\n')s.append((char)c);return s.toString();}
 @SuppressWarnings("unchecked")
 static Object lire(byte[] pkl)throws IOException{
  DataInputStream d=new DataInputStream(new ByteArrayInputStream(pkl));
  ArrayList<Object> p=new ArrayList<Object>();HashMap<Integer,Object> memo=new HashMap<Integer,Object>();
  while(true){int op=d.readUnsignedByte();
   switch(op){
    case 0x80:d.readUnsignedByte();break;
    case '.':return pop(p);
    case '}':p.add(new HashMap<Object,Object>());break;
    case ']':p.add(new ArrayList<Object>());break;
    case ')':p.add(new ArrayList<Object>());break;
    case '(':p.add(MARQUE);break;
    case 'q':memo.put(d.readUnsignedByte(),p.get(p.size()-1));break;
    case 'r':memo.put(i4(d),p.get(p.size()-1));break;
    case 'h':p.add(memo.get(d.readUnsignedByte()));break;
    case 'j':p.add(memo.get(i4(d)));break;
    case 'X':p.add(texte(d,i4(d)));break;
    case 'U':p.add(texte(d,d.readUnsignedByte()));break;
    case 'K':p.add(d.readUnsignedByte());break;
    case 'M':p.add(d.readUnsignedByte()|(d.readUnsignedByte()<<8));break;
    case 'J':p.add(i4(d));break;
    case 0x8a:{int n=d.readUnsignedByte();long v=0;for(int k=0;k<n;k++)v|=(long)d.readUnsignedByte()<<(8*k);p.add((int)v);break;}
    case 'G':p.add(d.readDouble());break;
    case 'N':p.add(null);break;
    case 0x88:p.add(Boolean.TRUE);break;
    case 0x89:p.add(Boolean.FALSE);break;
    case 'c':p.add(ligne(d)+"."+ligne(d));break;
    case 't':p.add(depuisMarque(p));break;
    case 0x85:case 0x86:case 0x87:{ArrayList<Object> t=new ArrayList<Object>();for(int k=0;k<op-0x84;k++)t.add(0,pop(p));p.add(t);break;}
    case 'Q':{List<Object> t=(List<Object>)pop(p);Tenseur x=new Tenseur();String type=(String)t.get(1);x.type=type.substring(type.lastIndexOf('.')+1);x.cle=(String)t.get(2);p.add(x);break;}
    case 'R':{List<Object> a=(List<Object>)pop(p);Object f=pop(p);
     if("collections.OrderedDict".equals(f))p.add(new HashMap<Object,Object>());
     else if("torch._utils._rebuild_tensor_v2".equals(f)){Tenseur s=(Tenseur)a.get(0),x=new Tenseur();x.type=s.type;x.cle=s.cle;x.debut=(Integer)a.get(1);
      List<Object> forme=(List<Object>)a.get(2);x.forme=new int[forme.size()];for(int k=0;k<x.forme.length;k++)x.forme[k]=(Integer)forme.get(k);p.add(x);}
     else throw new Refus("Fichier .pth refusé (contenu inattendu).");
     break;}
    case 'b':pop(p);break;
    case 's':{Object v=pop(p),k=pop(p);((Map<Object,Object>)p.get(p.size()-1)).put(k,v);break;}
    case 'u':{List<Object> l=depuisMarque(p);Map<Object,Object> m=(Map<Object,Object>)p.get(p.size()-1);for(int k=0;k<l.size();k+=2)m.put(l.get(k),l.get(k+1));break;}
    case 'a':{Object v=pop(p);((List<Object>)p.get(p.size()-1)).add(v);break;}
    case 'e':{List<Object> l=depuisMarque(p);((List<Object>)p.get(p.size()-1)).addAll(l);break;}
    default:throw new Refus("Fichier .pth non reconnu.");
   }}}
 static Object pop(List<Object> p){return p.remove(p.size()-1);}
 static List<Object> depuisMarque(List<Object> p){int i=p.size()-1;while(p.get(i)!=MARQUE)i--;List<Object> r=new ArrayList<Object>(p.subList(i+1,p.size()));while(p.size()>i)p.remove(p.size()-1);return r;}
}
