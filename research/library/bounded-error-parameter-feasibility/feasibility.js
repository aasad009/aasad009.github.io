function row(mode,x) {
  if(!Number.isFinite(x)) throw Error("Nonfinite deformation");
  if(mode==="shear") return [2*x,2*x];
  if(mode==="uniaxial" && x>0) {const a=2*(x-x**-2);return [a,a/x];}
  throw Error("Unsupported mode or nonpositive stretch");
}

function feasible(observations,upper=10,nh=false) {
  if(!Number.isFinite(upper)||upper<=0) throw Error("Positive finite coefficient bound required");
  const half=[[-1,0,0],[0,-1,0],[1,0,upper],[0,1,nh?0:upper]];
  for(const {mode,x,y,e} of observations) {
    if(!Number.isFinite(y)||!Number.isFinite(e)||e<0) throw Error("Invalid measurement or bound");
    const [a,b]=row(mode,x);
    if(![a,b,y+e,-y+e].every(Number.isFinite)) throw Error("Overflow");
    half.push([a,b,y+e],[-a,-b,-y+e]);
  }
  const h=half.map(([a,b,c])=>{const n=Math.hypot(a,b);return n===0?[0,0,c]:[a/n,b/n,c/n];});
  if(h.some(([a,b,c])=>a===0&&b===0&&c<0))return [];
  const vertices=[];
  for(let i=0;i<h.length;i++)for(let j=i+1;j<h.length;j++){
    const [a,b,c]=h[i],[d,e,f]=h[j],det=a*e-b*d;
    if(Math.abs(det)<1e-12)continue;
    const p=[(c*e-b*f)/det,(a*f-c*d)/det];
    if(h.every(([u,v,w])=>u*p[0]+v*p[1]<=w+1e-9*Math.max(1,upper,Math.abs(w)))&&!vertices.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1e-8*Math.max(1,upper)))vertices.push(p);
  }
  return vertices;
}

function bounds(v){return v.length?[0,1].map(i=>[Math.min(...v.map(p=>p[i])),Math.max(...v.map(p=>p[i]))]):null;}

function run(){
  const shear={mode:"shear",x:.5,y:6,e:.2}, tension={mode:"uniaxial",x:2,y:14,e:.2};
  const a=feasible([shear]),b=feasible([shear,tension]),n1=feasible([shear],10,true),n2=feasible([shear,tension],10,true);
  const tests=[];
  const check=(name,ok)=>{if(!ok)throw Error("Failed: "+name);tests.push(name);};
  const near=(x,y)=>Math.abs(x-y)<1e-8;
  check("shear row",row("shear",.5).every(x=>x===1));
  check("uniaxial row",row("uniaxial",2).every((x,i)=>near(x,[3.5,1.75][i])));
  check("reference stress zero",row("uniaxial",1).every(x=>x===0));
  check("shear MR feasible",a.length===4);
  check("shear NH feasible",n1.length===2);
  check("combined MR feasible",b.length===4);
  check("combined NH excluded",n2.length===0);
  const z=bounds(b);
  check("analytic C10 minimum",near(z[0][0],13.8/1.75-6.2));
  check("analytic C10 maximum",near(z[0][1],14.2/1.75-5.8));
  check("analytic C01 minimum",near(z[1][0],2*5.8-14.2/1.75));
  check("analytic C01 maximum",near(z[1][1],2*6.2-13.8/1.75));
  check("all vertices satisfy observed bounds",b.every(p=>[shear,tension].every(o=>{const [u,v]=row(o.mode,o.x);return Math.abs(u*p[0]+v*p[1]-o.y)<=o.e+1e-8;})));
  check("zero tolerance singleton",feasible([{...shear,e:0},{...tension,e:0}]).length===1);
  check("impossible shear measurement",feasible([shear,{...shear,y:8}]).length===0);
  check("zero-row contradiction",feasible([{mode:"uniaxial",x:1,y:1,e:0}]).length===0);
  check("parameter bounds affect feasibility",feasible([shear,tension],1).length===0);
  let rejected=false;try{feasible([{...shear,e:-1}]);}catch{rejected=true;}check("negative uncertainty rejected",rejected);
  const high={...tension,y:24}, threshold=2/3;
  check("high tension alone MR feasible",feasible([high]).length>0);
  check("high tension alone NH feasible",feasible([high],10,true).length>0);
  check("separate tests have no common MR witness",feasible([shear,high]).length===0);
  check("separate tests have no common NH witness",feasible([shear,high],10,true).length===0);
  const withBound=e=>[{...shear,e},{...high,e}];
  check("below critical tolerance excluded",feasible(withBound(threshold-1e-5)).length===0);
  const at=feasible(withBound(threshold));
  check("critical tolerance singleton",at.length===1&&near(at[0][0],20/3)&&near(at[0][1],0));
  check("critical tolerance NH witness",feasible(withBound(threshold),10,true).length===1);
  check("above threshold feasible",feasible(withBound(threshold+1e-5)).length>0);
  return {passed:tests.length,tests,shearOnly:{MR:bounds(a),NH:bounds(n1)},combined:{MR:z,NH:bounds(n2),vertices:b}};
}

console.log(JSON.stringify(run(), null, 2));
