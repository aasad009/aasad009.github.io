"use strict";
function faces(L,lambda,mu,p){
 if(L.length!==3||lambda.length!==3||[...L,...lambda,mu].some(x=>!Number.isFinite(x)||x<=0)||!Number.isFinite(p)||Math.abs(lambda.reduce((a,b)=>a*b,1)-1)>1e-9)throw Error("Require positive dimensions, stretches and modulus, finite pressure, J=1.");
 return lambda.flatMap((l,i)=>[-1,1].map(sign=>{
  const A=L[(i+1)%3]*L[(i+2)%3], unit=[0,0,0], slope=[0,0,0];unit[i]=sign*A*(mu*l-p/l)*.001;slope[i]=-sign*A/l*.001;
  return {axis:i,sign,force:unit,dp:slope};
 }));
}

function observe(fs,terms){
 return terms.reduce((a,t)=>{const f=fs[t.face];if(!f||!Number.isInteger(t.component)||t.component<0||t.component>2||!Number.isFinite(t.weight))throw Error("Invalid observation.");return {force:a.force+t.weight*f.force[t.component],dp:a.dp+t.weight*f.dp[t.component]};},{force:0,dp:0});
}

function estimate(rows){
 let I=0,b=0;
 for(const row of rows){if(![row.dp,row.force,row.measured,row.sd].every(Number.isFinite)||row.sd<=0)throw Error("Invalid observation or SD.");I+=(row.dp/row.sd)**2;b+=row.dp*(row.measured-row.force)/row.sd**2;}
 return I===0?{identifiable:false,information:0}:{identifiable:true,information:I,pressure:b/I,sd:1/Math.sqrt(I)};
}

function demo(){
 const L=[10,10,10],lambda=[1.25,1,.8],mu=10,p=8;
 const a=faces(L,lambda,mu,0),b=faces(L,lambda,mu,p);
 const net=[0,1,2].map(component=>[0,1,2,3,4,5].map(face=>({face,component,weight:1})));
 const one=[{face:1,component:0,weight:1}];
 const row=terms=>({...observe(a,terms),measured:observe(b,terms).force,sd:.02});
 return {pressure:p,netBefore:net.map(t=>observe(a,t).force),netAfter:net.map(t=>observe(b,t).force),faceBefore:observe(a,one).force,faceAfter:observe(b,one).force,netEstimate:estimate(net.map(row)),faceEstimate:estimate([row(one)])};
}

function test(){
 let n=0;const check=(ok,name)=>{if(!ok)throw Error(name);n++;};const near=(a,b)=>Math.abs(a-b)<1e-10;
 const d=demo();check(d.netBefore.every(x=>near(x,0)),"net before");check(d.netAfter.every(x=>near(x,0)),"net after");check(near(d.faceBefore,1.25),"face reference");check(near(d.faceAfter,.61),"face shifted");check(!d.netEstimate.identifiable,"net nullspace");check(d.faceEstimate.identifiable,"face observable");check(near(d.faceEstimate.pressure,8),"recovery");check(near(d.faceEstimate.sd,.25),"uncertainty");const fs=faces([2,3,4],[2,.5,1],5,0), shifted=faces([2,3,4],[2,.5,1],5,3);
 for(let i=0;i<6;i++)check(near(shifted[i].force[fs[i].axis]-fs[i].force[fs[i].axis],3*fs[i].dp[fs[i].axis]),"slope "+i);
 for(const f of [()=>faces([1,1,1],[1,1,2],1,0),()=>estimate([{dp:1,force:0,measured:1,sd:0}]),()=>observe(fs,[{face:8,component:0,weight:1}])]){let threw=false;try{f()}catch(e){threw=true}check(threw,"input rejection");}
 return n;
}
module.exports={faces,observe,estimate,demo,test};
if(require.main===module){console.log(JSON.stringify(process.argv.includes('--test')?{passed:test()}:demo(),null,2));}
