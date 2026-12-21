"use strict";
function stress(l,c10,c01){return 2*(c10*(l-l**(-2))+c01*(1-l**(-3)));}

function tangent(l,c10,c01){return 2*(c10*(1+2*l**(-3))+3*c01*l**(-4));}

function design(stretches,c10,c01,sP,sL,sRef,diagonal=false){
 if(!Array.isArray(stretches)||stretches.length<2||stretches.length>100||!stretches.every(l=>Number.isFinite(l)&&l>=1)||![c10,c01,sP,sL,sRef].every(Number.isFinite)||c10<0||c01<0||sP<=0||sL<0||sRef<0)throw Error("Require 2–100 finite stretches >=1, nonnegative coefficients and error SDs, positive stress SD.");
 const J=stretches.map(l=>[2*(l-l**(-2)),2*(1-l**(-3))]), t=stretches.map(l=>tangent(l,c10,c01)), g=t.map((v,i)=>v*stretches[i]), n=t.length;
 const S=t.map((v,i)=>t.map((w,j)=>(i===j?sP*sP+v*v*sL*sL:0)+((!diagonal||i===j)?sRef*sRef*g[i]*g[j]:0)));
 const L=Array.from({length:n},()=>Array(n).fill(0)), W=[];
 for(let i=0;i<n;i++){for(let j=0;j<=i;j++){let a=S[i][j];for(let k=0;k<j;k++)a-=L[i][k]*L[j][k];if(i===j){if(!(a>0)||!Number.isFinite(a))throw Error("Covariance not numerically positive definite.");L[i][j]=Math.sqrt(a);}else L[i][j]=a/L[j][j];}W.push(J[i].map((a,k)=>{for(let j=0;j<i;j++)a-=L[i][j]*W[j][k];return a/L[i][i];}));}
 let aa=0,bb=0,ab=0,det=0;for(let i=0;i<n;i++){aa+=W[i][0]**2;bb+=W[i][1]**2;ab+=W[i][0]*W[i][1];for(let j=0;j<i;j++)det+=(W[i][0]*W[j][1]-W[i][1]*W[j][0])**2;}
 if(![aa,bb,ab,det].every(Number.isFinite))throw Error("Nonfinite information; rescale inputs.");
 const estimable=det>1e-14*(aa+bb)**2;
 return {covariance:S,information:[[aa,ab],[ab,bb]],determinant:det,parameterCovariance:estimable?[[bb/det,-ab/det],[-ab/det,aa/det]]:null};
}

function example(){const args=[[1.05,1.25,1.5,2],.6,.4,.02,.005,.005];return {shared:design(...args),diagonal:design(...args,true),exactReference:design(...args.slice(0,5),0)};}

function tests(){
 let passed=[]; const near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));function check(n,v){if(!v)throw Error("FAIL "+n);passed.push(n);}
 const ex=example(), s=ex.shared,d=ex.diagonal,z=ex.exactReference;
 for(const l of [1.05,1.25,1.5,2])check("finite difference at "+l,near(tangent(l,.6,.4),(stress(l+1e-5,.6,.4)-stress(l-1e-5,.6,.4))/2e-5));
 check("same marginal covariance",s.covariance.every((r,i)=>near(r[i],d.covariance[i][i])));
 check("positive shared off-diagonal",s.covariance[0][1]>0&&d.covariance[0][1]===0);
 check("zero shared limit",near(z.determinant,design([1.05,1.25,1.5,2],.6,.4,.02,.005,0,true).determinant));
 const a=design([1.25,2],.6,.4,.02,.005,.005), l1=1.25,l2=2;
 const jd=2*(l1-l1**(-2))*2*(1-l2**(-3))-2*(l2-l2**(-2))*2*(1-l1**(-3));
 check("two-row exact determinant",near(a.determinant,jd**2/(a.covariance[0][0]*a.covariance[1][1]-a.covariance[0][1]**2)));
 check("information inverse",near(s.information[0][0]*s.parameterCovariance[0][0]+s.information[0][1]*s.parameterCovariance[1][0],1));
 check("same stretch rank deficiency",design([1.5,1.5],.6,.4,.02,.005,.005).parameterCovariance===null);
 check("unloaded design rank deficiency",design([1,1],.6,.4,.02,.005,.005).parameterCovariance===null);
 check("permutation invariance",near(s.determinant,design([2,1.5,1.25,1.05],.6,.4,.02,.005,.005).determinant));
 check("additional covariance cannot improve determinant versus exact reference",s.determinant<=z.determinant);
 check("stress-only diagonal information",near(design([1.25,2],.6,.4,.02,0,0).determinant,jd**2/.02**4));
 for(const [name,args] of [["negative error",[[1,2],.6,.4,.02,.005,-.005]],["zero stress SD",[[1,2],.6,.4,0,.005,.005]],["invalid stretch",[[.9,2],.6,.4,.02,.005,.005]]]){let caught=false;try{design(...args)}catch(e){caught=true}check(name,caught);}
 return passed;
}
module.exports={stress,tangent,design,example,tests};
if(require.main===module){try{if(process.argv[2]==='--test')console.log(JSON.stringify(tests(),null,2));else if(process.argv.length===2)console.log(JSON.stringify(example(),null,2));else throw Error('Use no arguments or --test; import design() for custom inputs.');}catch(e){console.error(e.message);process.exitCode=1;}}
