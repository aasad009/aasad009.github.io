function matrix(l){
 if(!Array.isArray(l)||l.length!==3||l.some(x=>!Number.isFinite(x)||x<=0)||Math.abs(l.reduce((a,b)=>a*b,1)-1)>1e-10)throw Error("Need three positive volume-preserving stretches");
 const [a,b,c]=l.map(x=>x*x);
 return [[2*(a-c),2*(a-c)*b],[2*(b-c),2*(b-c)*a]];
}

function predict(l,w){return matrix(l).map(row=>row[0]*w[0]+row[1]*w[1]);}

function recover(l,d,s=0.02){
 if(!Array.isArray(d)||d.length!==2||d.some(x=>!Number.isFinite(x))||!Number.isFinite(s)||s<0)throw Error("Invalid differences or noise");
 const [[a,b],[c,e]]=matrix(l),det=a*e-b*c;
 const scale=Math.max(Math.abs(a),Math.abs(b),Math.abs(c),Math.abs(e));
 if(scale===0||Math.abs(det)<=1e-12*scale*scale)return {identifiable:false,det};
 const inv=[[e/det,-b/det],[-c/det,a/det]];
 return {identifiable:true,det,w:inv.map(row=>row[0]*d[0]+row[1]*d[1]),sd:inv.map(row=>s*Math.hypot(...row))};
}

function verify(){
 let n=0; const ok=(v)=>{if(!v)throw Error("Test "+(n+1)+" failed");n++},near=(a,b)=>Math.abs(a-b)<1e-9;
 const l=[1.25,1,.8],w=[3,2],d=predict(l,w),v=recover(l,d);
 ok(v.identifiable);ok(near(v.w[0],3));ok(near(v.w[1],2));ok(near(d[0],9.225));ok(near(d[1],4.41));
 ok(near(v.det,.747225));ok(!recover([1,1,1],[0,0]).identifiable);
 const u=[1.25,1/Math.sqrt(1.25),1/Math.sqrt(1.25)];ok(!recover(u,predict(u,w)).identifiable);
 const m=[1.25,1.249,1/(1.25*1.249)],t=recover(m,predict(m,w));
 ok(t.identifiable);ok(near(t.w[0],3));ok(near(t.w[1],2));ok(t.sd[0]>v.sd[0]*10);ok(t.sd[1]>v.sd[1]*10);
 const p=[.8,1.25,1],z=recover(p,predict(p,w));ok(near(z.w[0],3));ok(near(z.w[1],2));
 let bad=false;try{matrix([1,1,2])}catch{bad=true}ok(bad);
 bad=false;try{recover(l,[NaN,0])}catch{bad=true}ok(bad);
 return {checks:n,distinct:v,nearRepeated:t,d};
}

module.exports={matrix,predict,recover,verify};
if(require.main===module)console.log(JSON.stringify(verify(),null,2));
