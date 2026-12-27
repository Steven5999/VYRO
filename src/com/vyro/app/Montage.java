package com.vyro.app;
import android.content.Context;import android.net.Uri;
import android.media.*;
import java.io.*;import java.nio.ByteBuffer;import java.util.ArrayList;

/** Garde l'image telle quelle et remplace le son par le mélange (PCM 16 bits, stéréo, 44,1 kHz). */
class Montage {
 static void creer(Context c,Uri video,File pcm,File sortie)throws Exception{
  // 1. son en AAC
  MediaFormat f=MediaFormat.createAudioFormat("audio/mp4a-latm",44100,2);
  f.setInteger(MediaFormat.KEY_AAC_PROFILE,MediaCodecInfo.CodecProfileLevel.AACObjectLC);
  f.setInteger(MediaFormat.KEY_BIT_RATE,192000);f.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE,16384);
  ArrayList<byte[]> sons=new ArrayList<byte[]>();ArrayList<Long> temps=new ArrayList<Long>();MediaFormat aac=null;
  MediaCodec enc=MediaCodec.createEncoderByType("audio/mp4a-latm");
  try(InputStream in=new FileInputStream(pcm)){
   enc.configure(f,null,null,MediaCodec.CONFIGURE_FLAG_ENCODE);enc.start();
   MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();byte[] b=new byte[8192];long lus=0;boolean fini=false;
   while(true){
    if(!fini){int i=enc.dequeueInputBuffer(10000);if(i>=0){
     ByteBuffer e=enc.getInputBuffer(i);e.clear();int n=0,k;
     while(n<b.length&&(k=in.read(b,n,b.length-n))>0)n+=k;
     e.put(b,0,n);long t=lus*1000000L/(44100*4);lus+=n;fini=n==0;
     enc.queueInputBuffer(i,0,n,t,fini?MediaCodec.BUFFER_FLAG_END_OF_STREAM:0);}}
    int o=enc.dequeueOutputBuffer(info,10000);
    if(o==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED)aac=enc.getOutputFormat();
    else if(o>=0){
     if(info.size>0&&(info.flags&MediaCodec.BUFFER_FLAG_CODEC_CONFIG)==0){
      ByteBuffer s=enc.getOutputBuffer(o);s.position(info.offset);byte[] d=new byte[info.size];s.get(d);sons.add(d);temps.add(info.presentationTimeUs);}
     enc.releaseOutputBuffer(o,false);
     if((info.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0)break;}
   }
  }finally{enc.release();}
  // 2. image copiée sans réencodage
  MediaExtractor x=new MediaExtractor();MediaMuxer m=null;
  try{
   x.setDataSource(c,video,null);MediaFormat image=null;
   for(int i=0;i<x.getTrackCount();i++){MediaFormat p=x.getTrackFormat(i);
    if(p.getString(MediaFormat.KEY_MIME).startsWith("video/")){image=p;x.selectTrack(i);break;}}
   if(image==null||aac==null)throw new IOException("piste manquante");
   m=new MediaMuxer(sortie.getPath(),MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
   MediaMetadataRetriever r=new MediaMetadataRetriever();
   try{r.setDataSource(c,video);String a=r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION);if(a!=null)m.setOrientationHint(Integer.parseInt(a));}finally{r.release();}
   int pv=m.addTrack(image),pa=m.addTrack(aac);m.start();
   int max=image.containsKey(MediaFormat.KEY_MAX_INPUT_SIZE)?image.getInteger(MediaFormat.KEY_MAX_INPUT_SIZE):0;
   ByteBuffer tampon=ByteBuffer.allocate(Math.max(max,8<<20));MediaCodec.BufferInfo v=new MediaCodec.BufferInfo(),s=new MediaCodec.BufferInfo();int j=0,n;
   while((n=x.readSampleData(tampon,0))>=0){
    long t=x.getSampleTime();
    while(j<sons.size()&&temps.get(j)<=t){s.set(0,sons.get(j).length,temps.get(j),MediaCodec.BUFFER_FLAG_KEY_FRAME);m.writeSampleData(pa,ByteBuffer.wrap(sons.get(j)),s);j++;}
    v.set(0,n,t,(x.getSampleFlags()&MediaExtractor.SAMPLE_FLAG_SYNC)!=0?MediaCodec.BUFFER_FLAG_KEY_FRAME:0);
    m.writeSampleData(pv,tampon,v);x.advance();}
   for(;j<sons.size();j++){s.set(0,sons.get(j).length,temps.get(j),MediaCodec.BUFFER_FLAG_KEY_FRAME);m.writeSampleData(pa,ByteBuffer.wrap(sons.get(j)),s);}
   m.stop();
  }finally{x.release();if(m!=null)m.release();}
 }
}
