"use strict";
// MIT-licensed educational benchmark; see LICENSE.txt.
function projectionRange(rows,weights,box,errors){
  if(!Array.isArray(rows)||!rows.length||!Array.isArray(weights)||!Array.isArray(errors)||!Array.isArray(box)||!box.length||weights.length!==rows.length||errors.length!==rows.length) throw Error("Dimension mismatch");
  if(!box.every(b=>Array.isArray(b)&&b.length===2&&b.every(Number.isFinite)&&b[0]<=b[1])||!rows.every(r=>Array.isArray(r)&&r.length===box.length&&r.every(Number.isFinite))||!weights.every(Number.isFinite)||!errors.every(e=>Number.isFinite(e)&&e>=0)) throw Error("Invalid bounds or inputs");
  const coefficients=box.map((_,j)=>rows.reduce((s,r,i)=>s+weights[i]*r[j],0));
  let lo=0,hi=0;
  coefficients.forEach((c,j)=>{const a=c*box[j][0],b=c*box[j][1];lo+=Math.min(a,b);hi+=Math.max(a,b);});
  const allowance=errors.reduce((s,e,i)=>s+Math.abs(weights[i])*e,0);
  return [lo-allowance,hi+allowance];
}

function gap(a,b){return Math.max(a[0]-b[1],b[0]-a[1]);}

function example(e=0.1){
  const rows=[[1,1/1.25],[1,1/2]],nh=[[1,8],[0,0]],mr=[[1,6],[2,4]],errors=[e,e];
  const ranges=weights=>({NH:projectionRange(rows,weights,nh,errors),MR:projectionRange(rows,weights,mr,errors)});
  const first=ranges([1,0]),second=ranges([0,1]),difference=ranges([1,-1]);
  return {first,second,difference,gaps:[gap(first.NH,first.MR),gap(second.NH,second.MR),gap(difference.NH,difference.MR)]};
}

function selfTest(){
  const r=example(),checks=[];
  const check=(name,ok)=>{if(!ok)throw Error(name);checks.push(name);};
  const near=(a,b)=>Math.abs(a-b)<1e-10;
  const pair=(a,b)=>a.every((v,i)=>near(v,b[i]));
  check("first NH",pair(r.first.NH,[.9,8.1]));
  check("first MR",pair(r.first.MR,[2.5,9.3]));
  check("second NH",pair(r.second.NH,[.9,8.1]));
  check("second MR",pair(r.second.MR,[1.9,8.1]));
  check("NH contrast",pair(r.difference.NH,[-.2,.2]));
  check("MR contrast",pair(r.difference.MR,[.4,1.4]));
  check("both marginals overlap",r.gaps[0]<0&&r.gaps[1]<0);
  check("positive joint gap",near(r.gaps[2],.2));
  check("zero error gap",near(example(0).gaps[2],.6));
  check("touching threshold",near(example(.15).gaps[2],0));
  check("larger bound no certificate",example(.2).gaps[2]<0);
  check("restricted MR reversed contrast",pair(projectionRange([[1,.8],[1,.5]],[-1,1],[[1,6],[2,4]],[.1,.1]),[-1.4,-.4]));
  check("nested support includes NH",gap(r.difference.NH,projectionRange([[1,.8],[1,.5]],[1,-1],[[1,6],[0,4]],[.1,.1]))<0);
  const testRows=[[2,-3],[-1,4]],w=[-2,3],box=[[-1,2],[-3,4]],err=[.3,.4],vals=[];
  for(const x of box[0])for(const y of box[1])for(const e1 of [-err[0],err[0]])for(const e2 of [-err[1],err[1]])vals.push(w[0]*(testRows[0][0]*x+testRows[0][1]*y+e1)+w[1]*(testRows[1][0]*x+testRows[1][1]*y+e2));
  check("all corner projections",pair(projectionRange(testRows,w,box,err),[Math.min(...vals),Math.max(...vals)]));
  let invalid=false;try{projectionRange([[1]],[1],[[2,1]],[.1]);}catch{invalid=true;}check("reversed bounds rejected",invalid);
  invalid=false;try{example(-.1);}catch{invalid=true;}check("negative error rejected",invalid);
  return checks;
}

if (typeof module !== "undefined") module.exports = {projectionRange,gap,example,selfTest};
if (typeof require !== "undefined" && require.main === module) {
  const arg=process.argv[2];
  console.log(JSON.stringify(arg==="--test"?{passed:selfTest()}:example(arg===undefined?0.1:Number(arg)),null,2));
}
