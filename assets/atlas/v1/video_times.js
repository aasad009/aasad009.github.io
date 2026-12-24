/* Nominal MP4 video cadence from the media clock and decoding time table.
   Skip payloads, variable-rate tracks, fragments and ambiguous track sets.
   This does not map presentation-time edits or individual B-frame offsets. */
(function(scope){
'use strict';
function check(ok){if(!ok)throw new Error('Unsupported MP4')}
async function fps(file){
 try{
  const size=file.size;
  check(Number.isSafeInteger(size)&&size>=8&&typeof file.slice==='function');
  // Cache one 8 KiB window. Bound total bytes, box count and sample table work.
  let base=-1,cache,reads=0,boxes=0;
  async function read(offset,n,end){
   check(offset>=0&&offset+n<=end&&end<=size);
   if(!cache||offset<base||offset+n>base+cache.byteLength){
    check(++reads<=64);
    base=offset;
    cache=new DataView(await file.slice(base,Math.min(base+8192,size)).arrayBuffer());
    check(cache.byteLength>=n)
   }
   return new DataView(cache.buffer,offset-base,n)
  }
  const code=(v,k)=>String.fromCharCode(v.getUint8(k),v.getUint8(k+1),v.getUint8(k+2),v.getUint8(k+3));
  async function children(parent){
   const list=[];
   for(let at=parent.start;at<parent.end;){
    check(++boxes<=1024);
    const header=await read(at,8,parent.end),type=code(header,4);
    let length=header.getUint32(0),bytes=8;
    if(length===1){
     const ext=await read(at+8,8,parent.end);
     length=ext.getUint32(0)*4294967296+ext.getUint32(4);bytes=16
    }else if(length===0)length=parent.end-at;
    check(Number.isSafeInteger(length)&&length>=bytes&&length<=parent.end-at);
    list.push({type,start:at+bytes,end:at+length});
    at+=length
   }
   return list
  }
  function one(list,type){
   const candidates=list.filter(a=>a.type===type);
   check(candidates.length===1);return candidates[0]
  }
  const top=await children({start:0,end:size});
  check(!top.some(a=>a.type==='moof'));
  const movie=await children(one(top,'moov'));
  check(!movie.some(a=>a.type==='mvex'));
  let video=null;
  for(const track of movie)if(track.type==='trak'){
   const media=await children(one(await children(track),'mdia'));
   const h=one(media,'hdlr');
   if(code(await read(h.start,12,h.end),8)!=='vide')continue;
   check(!video);video=media
  }
  check(video);
  const mdhd=one(video,'mdhd'),version=(await read(mdhd.start,1,mdhd.end)).getUint8(0);
  check(version===0||version===1);
  const clock=(await read(mdhd.start+(version?20:12),4,mdhd.end)).getUint32(0);
  const tables=await children(one(await children(one(video,'minf')),'stbl'));
  const stts=one(tables,'stts'),head=await read(stts.start,8,stts.end),runs=head.getUint32(4);
  check(head.getUint8(0)===0&&runs>0&&runs<=4096&&stts.end-stts.start===8+8*runs);
  let count=0,delta=0;
  for(let i=0;i<runs;i++){
   const pair=await read(stts.start+8+8*i,8,stts.end);
   const n=pair.getUint32(0),d=pair.getUint32(4);
   check(n>0&&d>0&&(!i||d===delta));
   delta=d;count+=n
  }
  check(count>=2&&count<=4294967295);
  for(const table of tables)if(table.type==='stsz'||table.type==='stz2'){
   check((await read(table.start+8,4,table.end)).getUint32(0)===count)
  }
  const rate=clock/delta;
  return rate>0&&rate<=240?rate:null
 }catch{return null}
}
scope.AtlasVideoTimes={fps};
if(typeof module==='object'&&module.exports)module.exports=scope.AtlasVideoTimes;
})(globalThis);
