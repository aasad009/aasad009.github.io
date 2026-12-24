// On-demand local panoptic segmentation. The external downloads are libraries and weights.
let segmentation;
onmessage=async({data:{frames}})=>{
 try{
  const {pipeline,RawImage,env}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js");
  env.allowLocalModels=false;
  env.backends.onnx.wasm.numThreads=1;
  segmentation??=await pipeline("image-segmentation","Xenova/detr-resnet-50-panoptic",{dtype:"q8",device:"wasm"});
  for(const f of frames){
   const rgb=new Uint8ClampedArray(f.w*f.h*3);
   for(let i=0;i<rgb.length;i++)rgb[i]=f.bytes[4*Math.floor(i/3)+i%3];
   const rows=await segmentation(new RawImage(rgb,f.w,f.h,3),{threshold:.75,mask_threshold:.5,subtask:'panoptic'});
   const masks=rows.slice(0,20).map(r=>({label:r.label,score:r.score??null,bytes:Uint8Array.from(r.mask.data,v=>+(v>0)),w:r.mask.width,h:r.mask.height}));
   postMessage({index:f.index,masks});
  }
  postMessage({done:true});
 }catch(e){postMessage({error:String(e)})}
};