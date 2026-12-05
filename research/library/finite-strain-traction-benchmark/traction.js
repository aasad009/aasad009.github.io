'use strict';
// Finite strain face-force verification, educational synthetic examples.
function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0)}

function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}

function mv(A,v){return A.map(r=>dot(r,v))}

function scale(v,s){return v.map(x=>x*s)}

function norm(v){return Math.hypot(...v)}

function unit(v){const n=norm(v);if(!(n>0)||!Number.isFinite(n))throw Error("Invalid normal");return scale(v,1/n)}

function cols(A){return A[0].map((_,i)=>A.map(r=>r[i]))}

function force(F,sigma,normal,area){
 for(const A of [F,sigma])if(A.length!==3||A.some(r=>r.length!==3||r.some(x=>!Number.isFinite(x))))throw Error("Expected finite 3x3 matrices");
 if(normal.length!==3||!Number.isFinite(area)||area<=0)throw Error("Invalid face area or normal");
 const N=unit(normal),[a,b,c]=cols(F),co=cols([cross(b,c),cross(c,a),cross(a,b)]),J=dot(a,cross(b,c));
 if(!Number.isFinite(J)||J<=1e-12)throw Error("Nonpositive or near-zero determinant");
 const areaVector=mv(co,N),areaRatio=norm(areaVector);
 const currentNormal=unit(areaVector),refTraction=mv(sigma,areaVector),currentTraction=mv(sigma,currentNormal);
 return {J,areaRatio,currentNormal,refTraction,currentTraction,forceN:scale(refTraction,area*0.001)};
}

function tangentForce(F,sigma,normal,area){
 const N=unit(normal),seed=Math.abs(N[0])<0.8?[1,0,0]:[0,1,0],u=unit(cross(seed,N)),v=cross(N,u);
 return scale(mv(sigma,cross(mv(F,u),mv(F,v))),area*0.001);
}

function run(){
 const F=[[1.5,.3,0],[0,.8,0],[0,0,1]],S=[[12,2,0],[2,4,0],[0,0,2]],A=100,tests=[];
 function near(name,a,b){const av=Array.isArray(a)?a:[a],bv=Array.isArray(b)?b:[b];if(av.length!==bv.length||av.some((x,i)=>!Number.isFinite(x)||Math.abs(x-bv[i])>1e-10*Math.max(1,Math.abs(bv[i]))))throw Error(name+" failed: "+JSON.stringify(a));tests.push(name)}
 const ex=force(F,S,[1,0,0],A);
 near("determinant",ex.J,1.2);near("sheared-face force",ex.forceN,[.9,.04,0]);
 for(const n of [[1,0,0],[0,1,0],[0,0,1],[1,2,-1]])near("independent tangent construction "+n,force(F,S,n,A).forceN,tangentForce(F,S,n,A));
 near("normal reversal",force(F,S,[-1,0,0],A).forceN,scale(ex.forceN,-1));
 const lam=1.5,lat=1/Math.sqrt(lam),uni=force([[lam,0,0],[0,lat,0],[0,0,lat]],[[12,0,0],[0,0,0],[0,0,0]],[1,0,0],A);
 near("uniaxial reference traction",uni.refTraction,[8,0,0]);near("uniaxial resultant",uni.forceN,[.8,0,0]);
 near("uniaxial current area",uni.areaRatio,2/3);
 const R=[[0,-1,0],[1,0,0],[0,0,1]],I=[[1,0,0],[0,1,0],[0,0,1]];
 near("rigid rotation area",force(R,I,[1,0,0],A).areaRatio,1);near("rigid rotation force",force(R,I,[1,0,0],A).forceN,[0,.1,0]);
 let rejected=false;try{force([[-1,0,0],[0,1,0],[0,0,1]],I,[1,0,0],A)}catch(e){rejected=true}near("inverted element rejection",Number(rejected),1);
 return {passed:tests.length,tests,shear:ex,uniaxial:uni};
}
if(typeof module!=='undefined'){module.exports={force,tangentForce,run};if(require.main===module)console.log(JSON.stringify(run(),null,2));}
