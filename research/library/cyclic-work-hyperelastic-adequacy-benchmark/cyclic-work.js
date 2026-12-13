// MIT-licensed educational synthetic benchmark; no experimental data.
"use strict";
function analyze(stretch,loading,unloading,epsLoading,epsUnloading=epsLoading){
  const n=stretch.length;
  if(n<2 || loading.length!==n || unloading.length!==n || ![stretch,loading,unloading].every(a=>a.every(Number.isFinite))) throw new Error("Provide finite matched arrays of equal length (at least two).");
  if(!Number.isFinite(epsLoading)||!Number.isFinite(epsUnloading)||epsLoading<0||epsUnloading<0) throw new Error("Error bounds must be finite and nonnegative.");
  if(stretch.some((x,i)=>x<=0||(i>0&&x<=stretch[i-1]))) throw new Error("Stretch must be positive and strictly increasing.");
  const gap=loading.map((v,i)=>v-unloading[i]),delta=epsLoading+epsUnloading;
  let work=0;
  for(let i=1;i<n;i++) work+=(stretch[i]-stretch[i-1])*(gap[i]+gap[i-1])/2;
  const bound=delta*(stretch[n-1]-stretch[0]),maxGap=Math.max(...gap.map(Math.abs));
  const tol=1e-12*Math.max(1,Math.abs(work),bound),gapTol=1e-12*Math.max(1,maxGap,delta);
  return {signedLoopWork_kPa:work,workErrorBound_kPa:bound,lowerWork_kPa:work-bound,upperWork_kPa:work+bound,maxMatchedStressGap_kPa:maxGap,matchedStressErrorBound_kPa:delta,workRejectsNull:Math.abs(work)>bound+tol,pointwiseRejectsNull:maxGap>delta+gapTol};
}

function synthetic(n=20,lambdaMax=1.6,mu=20,d=4){
  if(!Number.isInteger(n)||n<1||n>100000||!Number.isFinite(lambdaMax)||lambdaMax<=1||!Number.isFinite(mu)||mu<=0||!Number.isFinite(d)||d<0)throw new Error("Invalid synthetic parameters.");
  const stretch=Array.from({length:n+1},(_,i)=>1+(lambdaMax-1)*i/n);
  const loading=stretch.map(l=>mu*(l-l**(-2)));
  const unloading=loading.map((p,i)=>p-4*d*(i/n)*(1-i/n));
  return {stretch,loading,unloading,analyticLoopWork_kPa:2*d*(lambdaMax-1)/3};
}

function verify(){
 const close=(a,b)=>Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b));const tests=[];
 const check=(label,ok)=>{if(!ok)throw new Error("FAIL "+label);tests.push(label)};
 const s=synthetic(),a=analyze(s.stretch,s.loading,s.unloading,.25);
 check("default trapezoid work",close(a.signedLoopWork_kPa,1.596));
 check("analytic work",close(s.analyticLoopWork_kPa,1.6));
 check("error bound",close(a.workErrorBound_kPa,.3));
 check("lower bound",close(a.lowerWork_kPa,1.296));
 check("default work rejection",a.workRejectsNull);
 check("default pointwise rejection",a.pointwiseRejectsNull);
 const z=analyze(s.stretch,s.loading,s.loading,0);
 check("single-valued hyperelastic null",close(z.signedLoopWork_kPa,0)&&!z.workRejectsNull&&!z.pointwiseRejectsNull);
 const b=analyze(s.stretch,s.loading.map(x=>x+7),s.unloading.map(x=>x+7),.25);
 check("shared offset cancellation",close(b.signedLoopWork_kPa,a.signedLoopWork_kPa));
 const c=analyze([1,1.2,1.6],[1,1,1],[0,0,0],.4,.6);
 check("sharp bound attained and no rejection at equality",close(c.signedLoopWork_kPa,c.workErrorBound_kPa)&&!c.workRejectsNull&&!c.pointwiseRejectsNull);
 const d=analyze([1,1.2,1.4],[0,2,0],[2,0,2],.1);
 check("signed cancellation hides matched gap",close(d.signedLoopWork_kPa,0)&&!d.workRejectsNull&&d.pointwiseRejectsNull);
 const e=analyze(s.stretch,s.unloading,s.loading,.25);
 check("loop orientation sign",close(e.signedLoopWork_kPa,-a.signedLoopWork_kPa)&&e.workRejectsNull);
 const f=synthetic(40);const ff=analyze(f.stretch,f.loading,f.unloading,.25);
 check("quadrature second-order for synthetic gap",close((s.analyticLoopWork_kPa-a.signedLoopWork_kPa)/(f.analyticLoopWork_kPa-ff.signedLoopWork_kPa),4));
 check("large errors prevent rejection",!analyze(s.stretch,s.loading,s.unloading,3).workRejectsNull);
 for(const [label,fn] of [["reject descending",()=>analyze([1.2,1],[1,2],[1,2],.1)],["reject mismatched",()=>analyze([1,2],[1],[1,2],0)],["reject negative error",()=>analyze([1,2],[1,2],[1,2],-.1)],["reject nonfinite",()=>analyze([1,2],[1,NaN],[1,2],0)],["reject invalid synthetic",()=>synthetic(0)]]){
 let threw=false;try{fn()}catch{threw=true}check(label,threw)}
 return {tests,default:a,analytic:s.analyticLoopWork_kPa,refined:ff.signedLoopWork_kPa};
}

if(typeof module!=="undefined") module.exports={analyze,synthetic,verify};
if(typeof require!=="undefined"&&require.main===module){
  const checks=verify();
  const args=process.argv.slice(2).map(Number);
  const [n=20,lambdaMax=1.6,mu=20,d=4,eps=.25]=args;
  const s=synthetic(n,lambdaMax,mu,d);
  console.log(JSON.stringify({checksPassed:checks.tests.length,parameters:{n,lambdaMax,mu,d,eps},analyticLoopWork_kPa:s.analyticLoopWork_kPa,...analyze(s.stretch,s.loading,s.unloading,eps)},null,2));
}
