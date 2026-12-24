/* Silent VP8 WebM with deterministic presentation times and keyframe cues.
 * EBML offsets in SeekHead and Cues are relative to the Segment payload.
 */
(function(scope){
'use strict';
const bytes=(...values)=>Uint8Array.of(...values);
const utf8=new TextEncoder();
function uint(value,n=1){
  if(!Number.isSafeInteger(value)||value<0)throw RangeError('Bad EBML integer');
  while(value>=256**n)n++;
  const b=new Uint8Array(n);
  while(n){b[--n]=value%256;value=Math.floor(value/256)}
  return b;
}
function size(value){
  let n=1;
  while(value>=2**(7*n)-1)n++;
  const b=uint(value,n);
  b[0]|=1<<(8-n);
  return b;
}
function f64(value){
  const b=new Uint8Array(8);new DataView(b.buffer).setFloat64(0,value);return b;
}
function element(id,...parts){
  let length=0;
  for(const b of parts)length+=b.size??b.byteLength;
  return new Blob([uint(id),size(length),...parts]);
}
const num=(id,v)=>element(id,uint(v));
const text=(id,v)=>element(id,utf8.encode(v));
const header=()=>element(0x1a45dfa3,num(0x4286,1),num(0x42f7,1),num(0x42f2,4),num(0x42f3,8),
  text(0x4282,'webm'),num(0x4287,4),num(0x4285,2));
function seekHead(info,tracks,cues){
  const entry=(id,pos)=>element(0x4dbb,element(0x53ab,uint(id)),element(0x53ac,uint(pos,8)));
  return element(0x114d9b74,entry(0x1549a966,info),entry(0x1654ae6b,tracks),entry(0x1c53bb6b,cues));
}
function mux(width,height,fps,duration,clusters){
  const info=element(0x1549a966,num(0x2ad7b1,1000000),element(0x4489,f64(duration)),
    text(0x4d80,'Atlas'),text(0x5741,'Atlas'));
  const tracks=element(0x1654ae6b,element(0xae,num(0xd7,1),num(0x73c5,1),num(0x83,1),
    num(0x9c,0),text(0x86,'V_VP8'),num(0x23e383,Math.round(1e9/fps)),
    element(0xe0,num(0xb0,width),num(0xba,height))));
  const start=seekHead(0,0,0).size;
  let offset=start+info.size+tracks.size;
  const cues=[],data=[];
  for(const c of clusters){
    const payload=element(0x1f43b675,num(0xe7,c.time),...c.blocks);
    if(c.key)cues.push(element(0xbb,num(0xb3,c.time),
      element(0xb7,num(0xf7,1),num(0xf1,offset))));
    data.push(payload);
    offset+=payload.size;
  }
  const seek=seekHead(start,start+info.size,offset);
  const segment=element(0x18538067,seek,info,tracks,...data,element(0x1c53bb6b,...cues));
  return new Blob([header(),segment],{type:'video/webm'});
}
async function create(width,height,fps){
  if(typeof scope.VideoEncoder!=='function'||typeof scope.VideoFrame!=='function'||
     ![width,height].every(v=>Number.isInteger(v)&&v>0&&v<=16384)||
     !Number.isFinite(fps)||fps<=0||fps>1000)return null;
  const config={codec:'vp8',width,height,framerate:fps,
    bitrate:Math.round(Math.min(24000000,Math.max(650000,width*height*fps*.23)))};
  let encoder,closed=false,error=null,startTime=null,last=-1,keyTime=-Infinity,written=-1;
  const clusters=[];
  function output(chunk){
    if(error)return;
    try{
      const time=Math.round(chunk.timestamp/1000),key=chunk.type==='key';
      if(time<=written||(!clusters.length&&!key))throw Error('Invalid VP8 timestamp or initial frame');
      let cluster=clusters[clusters.length-1];
      if(key||!cluster||time-cluster.time>30000){
        cluster={time,key,blocks:[]};clusters.push(cluster);
      }
      const b=new Uint8Array(chunk.byteLength);chunk.copyTo(b);
      cluster.blocks.push(element(0xa3,bytes(0x81),uint(time-cluster.time,2),bytes(key?0x80:0),b));
      written=time;
    }catch(e){error=e}
  }
  function release(){
    if(encoder&&encoder.state!=='closed')encoder.close();
    clusters.length=0;
  }
  try{
    if(!(await scope.VideoEncoder.isConfigSupported(config)).supported)return null;
    encoder=new scope.VideoEncoder({output,error:e=>{error=e}});
    encoder.configure(config);
  }catch{release();return null}
  function check(){
    if(error)throw error;
    if(closed||encoder.state==='closed')throw Error('WebM writer closed');
  }
  return {
    async add(canvas,t){
      check();
      if(!Number.isFinite(t))throw RangeError('Expected a finite time in seconds');
      if(startTime===null)startTime=t;
      const ms=Math.max(last+1,Math.round((t-startTime)*1000));
      const keyFrame=ms-keyTime>=2000;
      const frame=new scope.VideoFrame(canvas,{timestamp:ms*1000,duration:Math.round(1e6/fps)});
      try{encoder.encode(frame,{keyFrame})}finally{frame.close()}
      if(keyFrame)keyTime=ms;
      last=ms;
      while(encoder.encodeQueueSize>5){
        await new Promise(resolve=>setTimeout(resolve,4));
        check();
      }
      check();
    },
    async finish(duration){
      check();closed=true;
      try{
        await encoder.flush();
        if(error)throw error;
        if(!clusters.length||written!==last)throw Error('No complete VP8 recording');
        const length=Number.isFinite(duration)&&duration*1000>last?duration*1000:last+1000/fps;
        return mux(width,height,fps,length,clusters);
      }finally{release()}
    },
    abort(){closed=true;release()}
  };
}
scope.AtlasWebM={create};
})(globalThis);
