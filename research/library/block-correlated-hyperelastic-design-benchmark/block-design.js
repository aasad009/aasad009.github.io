"use strict";
function sensitivity(mode,l){
 if(!Number.isFinite(l)||l<=0||!["UT","EB"].includes(mode))throw Error("Invalid loading mode or stretch");
 const a=mode==="UT"?2*(l-l**(-2)):2*(l-l**(-5));
 return [a,a*(mode==="UT"?1/l:l*l)];
}

function information(blocks,s,t){
 if(!Number.isFinite(s)||s<=0||!Number.isFinite(t)||t<0||!Array.isArray(blocks)||!blocks.length)throw Error("Require positive independent SD and nonnegative block SD");
 let a=0,b=0,c=0;
 for(const rows of blocks){
  if(!Array.isArray(rows)||!rows.length||rows.some(r=>!Array.isArray(r)||r.length!==2||r.some(v=>!Number.isFinite(v))))throw Error("Invalid sensitivity rows");
  const n=rows.length, m=rows.reduce((u,r)=>[u[0]+r[0]/n,u[1]+r[1]/n],[0,0]);
  const w=n/(s*s+n*t*t);
  a+=w*m[0]**2;b+=w*m[0]*m[1];c+=w*m[1]**2;
  for(const r of rows){const x=r[0]-m[0],y=r[1]-m[1];a+=x*x/(s*s);b+=x*y/(s*s);c+=y*y/(s*s);}
 }
 const det=a*c-b*b, ok=det>1e-12*(a+c)**2;
 return {F:[[a,b],[b,c]],det:ok?det:0,covariance:ok?[[c/det,-b/det],[-b/det,a/det]]:null};
}

function compare(s=1,t=2,ut=1.5,eb=1.3){
 const u=sensitivity("UT",ut),v=sensitivity("EB",eb);
 const mixed=information([[u,v],[u,v]],s,t),separated=information([[u,u],[v,v]],s,t);
 return {s,t,ut,eb,mixed,separated,detRatio:separated.det>0?mixed.det/separated.det:null};
}

function verify(){
 const checks=[]; const check=(name,x)=>{if(!x)throw Error(name);checks.push(name);};const near=(a,b)=>Math.abs(a-b)<1e-8*Math.max(1,Math.abs(a),Math.abs(b));
 const d=compare(),z=compare(1,0),u=sensitivity("UT",1.5),v=sensitivity("EB",1.3);
 check("UT derivative",near(u[0],2*(1.5-1/2.25)));
 check("EB derivative",near(v[1],2*(1.3**3-1.3**(-3))));
 check("default exact determinant ratio",near(d.detRatio,9));
 check("no block noise equivalence",near(z.detRatio,1));
 check("general ratio",near(compare(2,3).detRatio,5.5));
 check("single-direction singularity",information([[u,u],[u,u]],1,2).covariance===null);
 check("undeformed state singularity",compare(1,2,1,1).detRatio===null);
 check("block order invariance",near(information([[v,u],[u,v]],1,2).det,d.mixed.det));
 check("noise scaling",near(compare(2,4).mixed.det,d.mixed.det/16));
 check("inverse verification",near(d.mixed.F[0][0]*d.mixed.covariance[0][0]+d.mixed.F[0][1]*d.mixed.covariance[1][0],1));
 const I=information([[[1,0],[0,1]]],1,2);
 check("explicit covariance inverse diagonal",near(I.F[0][0],5/9));
 check("explicit covariance inverse offdiagonal",near(I.F[0][1],-4/9));
 for(const [name,fn] of [["invalid SD",()=>compare(0,2)],["invalid block SD",()=>compare(1,-1)],["invalid stretch",()=>compare(1,2,0)],["invalid rows",()=>information([[[1,NaN]]],1,2)]]){let threw=false;try{fn()}catch(e){threw=true}check(name,threw)}
 return {checks,default:d};
}
module.exports={sensitivity,information,compare,verify};
if(require.main===module){const args=process.argv.slice(2);if(args[0]==="--test")console.log(JSON.stringify(verify(),null,2));else console.log(JSON.stringify(compare(...args.map(Number)),null,2));}
