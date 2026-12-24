'use strict';
importScripts('knee.js');
self.onmessage=async ({data})=>{
 try{
  const res=await fetch('contact.json');
  if(!res.ok)throw Error('Grid fetch failed');
  const model=await res.json();
  const solved=self.solveKnee(model,data.activity,data.mass_kg);
  self.postMessage({solved});
 }catch(error){self.postMessage({error:String(error)})}
};
