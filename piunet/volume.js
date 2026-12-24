// Orthographic software renderer. Coordinates come from the saved axes, including
// their nonuniform spacing. Depth, scalar interpolation and probing use one transform.
export const colors = ['#294e9d','#287ebc','#17b5b0','#84d9ae','#f6df85','#ff9d58','#ee575a'];
const channels = colors.map(c => [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
const palette = Array.from({length:1025}, (_,i)=>{
  const t=i/1024*(channels.length-1), a=Math.min(Math.floor(t),channels.length-2);
  return channels[a].map((x,j)=>Math.round(x+(channels[a+1][j]-x)*(t-a)));
});
const clamp = (x,a,b)=>Math.max(a,Math.min(x,b));
function color(t){return palette[clamp(Math.round(t*1024),0,1024)];}
const edges = [];
for(let i=0;i<8;i++) for(let d=0;d<3;d++) if(!(i & (1<<d))) edges.push([i,i+(1<<d)]);
const corners = Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,(i>>2)&1]);
function mesh(){return {points:[],triangles:[]};}
function quad(m,a,b,c,d){
  if(Math.min(a,b,c,d)>=0) m.triangles.push(a,b,c,a,c,d);
}
export class Grid {
  constructor(manifest,mask){
    const a=Object.values({x:manifest.axes.x,y:manifest.axes.y,z:manifest.axes.z});
    this.axes=a;
    const size=Math.max(...a.map(s=>s.at(-1)-s[0]));
    this.coords=a.map(s=>s.map(x=>(x-(s[0]+s.at(-1))/2)/size));
    this.n=manifest.shape;
    this.strides=[this.n[1]*this.n[2],this.n[2],1];
    this.mask=mask;
    this.box=corners.map(c=>c.map((x,d)=>this.coords[d][x?-1+this.n[d]:0]));
  }
  index(p){return p[0]*this.strides[0]+p[1]*this.strides[1]+p[2];}
  // Nearest saved voxel to a point on a section. Never report interpolated
  // colors or isosurface shading as the underlying numerical value.
  nearest(p){
    return p.map((x,d)=>{
      const axis=this.coords[d];
      let best=0;
      for(let i=1;i<axis.length;i++) if(Math.abs(axis[i]-x)<Math.abs(axis[best]-x))best=i;
      return best;
    });
  }
  sections(field,slices,view){
    const m=mesh();
    for(let d=0;d<3;d++){
      if(view!=='3d' && d!==Number(view))continue;
      const a=(d+1)%3,b=(d+2)%3, p=[...slices], width=this.n[b], ids=new Int32Array(this.n[a]*width);
      for(let i=0;i<this.n[a];i++) for(let j=0;j<width;j++){
        p[a]=i;p[b]=j;
        const k=this.index(p), id=i*width+j;
        if(this.mask[k]<.5 || !Number.isFinite(field[k])){ids[id]=-1;continue;}
        ids[id]=m.points.length;
        m.points.push([this.coords[0][p[0]],this.coords[1][p[1]],this.coords[2][p[2]],field[k],d]);
        if(i&&j)quad(m,ids[id-width-1],ids[id-width],ids[id],ids[id-1]);
      }
    }
    return m;
  }
  // Surface nets. Each mixed cell contributes the centroid of its edge
  // intersections. Join its neighbors around each threshold-crossing edge.
  surfaces(field,levels){
    const m=mesh(),st=this.strides, n=this.n, p=[0,0,0];
    const offsets=corners.map(c=>this.index(c));
    const ids=new Int32Array(field.length);
    for(const level of levels){
      ids.fill(-1);
      for(p[0]=0;p[0]<n[0]-1;p[0]++)for(p[1]=0;p[1]<n[1]-1;p[1]++)for(p[2]=0;p[2]<n[2]-1;p[2]++){
        const k=this.index(p);
        let flags=0;
        for(let h=0;h<8;h++){
          const j=k+offsets[h];
          if(this.mask[j]<.5||!Number.isFinite(field[j])){flags=0;break;}
          if(field[j]>=level)flags|=1<<h;
        }
        if(flags===0||flags===255) continue;
        let count=0;
        const v=[0,0,0,level,0,0,0];
        for(const [a,b] of edges){
          if(!(((flags>>a)^(flags>>b))&1))continue;
          const x=field[k+offsets[a]],y=field[k+offsets[b]],t=(level-x)/(y-x);
          for(let d=0;d<3;d++){
            const start=this.coords[d][p[d]+corners[a][d]],end=this.coords[d][p[d]+corners[b][d]];
            v[d]+=start+(end-start)*t;
          }
          count++;
        }
        for(let d=0;d<3;d++){
          v[d]/=count;
          for(let j=0;j<8;j++)v[4+d]+=field[k+offsets[j]]*(corners[j][d]?1:-1);
          v[4+d]/=this.coords[d][p[d]+1]-this.coords[d][p[d]];
        }
        const mag=Math.hypot(v[4],v[5],v[6])||1;
        for(let d=4;d<7;d++)v[d]/=mag;
        ids[k]=m.points.length;m.points.push(v);
        for(let d=0;d<3;d++){
          const a=(d+1)%3,b=(d+2)%3;
          if(p[a] && p[b] && ((flags^(flags>>(1<<d)))&1))
            if(flags&1)quad(m,ids[k],ids[k-st[a]],ids[k-st[a]-st[b]],ids[k-st[b]]);
            else quad(m,ids[k],ids[k-st[b]],ids[k-st[a]-st[b]],ids[k-st[a]]);
        }
      }
    }
    return m;
  }
}
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
export function render(canvas,grid,sections,shell,limits,camera){
  const {azimuth:a,elevation:b,zoom,view}=camera;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const r=Math.min(window.devicePixelRatio||1,1.8,900/Math.max(w,h));
  const W=Math.round(w*r),H=Math.round(h*r);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  const ctx=canvas.getContext('2d'),frame=ctx.createImageData(W,H),rgba=frame.data;
  const z=new Float32Array(W*H).fill(-Infinity);
  const u=[-Math.sin(a),Math.cos(a),0],v=[Math.cos(a)*Math.sin(b),Math.sin(a)*Math.sin(b),-Math.cos(b)];
  const dir=[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)];
  const radius=grid.box.reduce((m,p)=>Math.max(m,Math.abs(dot(p,v))),0);
  const enhanced=Array.isArray(sections);
  const scale=(enhanced?1.87:1)*zoom*Math.min(.9*W/(view==='3d'?1.46:1.08), (H-r*65)/(view==='3d'?Math.max(1.52,2*radius):1.08));
  const cx=W/2,cy=H/2+12*r;
  const project=p=>[cx+scale*dot(p,u),cy+scale*dot(p,v),dot(p,dir),p[3]];
  const [lo,hi]=limits;
  function draw(m,surface){
    const pts=m.points.map(p=>{
      const q=project(p);
      if(enhanced){
        const n=p.slice(4,7);
        const facing=dot(n,dir);
        const lambert=-.42*dot(n,u)-.7*dot(n,v)+.56*facing;
        q.push(facing,lambert,p[0],p[7],p[8]);
      }else if(surface)q.push(Math.abs(p[4]*dir[0]+p[5]*dir[1]+p[6]*dir[2]));
      return q;
    });
    const front=surface?new Float32Array(z):z;
    const layer=surface?new Uint8ClampedArray(rgba.length):rgba;
    for(let t=0;t<m.triangles.length;t+=3){
      const A=pts[m.triangles[t]],B=pts[m.triangles[t+1]],C=pts[m.triangles[t+2]];
      const ax=A[0],ay=A[1],bx=B[0]-ax,by=B[1]-ay,dx=C[0]-ax,dy=C[1]-ay;
      const det=bx*dy-by*dx;
      if(Math.abs(det)<1e-9)continue;
      const l=Math.max(0,Math.floor(Math.min(ax,B[0],C[0]))), rr=Math.min(W-1,Math.ceil(Math.max(ax,B[0],C[0])));
      const top=Math.max(0,Math.floor(Math.min(ay,B[1],C[1]))), bottom=Math.min(H-1,Math.ceil(Math.max(ay,B[1],C[1])));
      for(let y=top;y<=bottom;y++)for(let x=l;x<=rr;x++){
        const px=x+.5-ax,py=y+.5-ay;
        const f=(px*dy-py*dx)/det,g=(py*bx-px*by)/det,e=1-f-g;
        if(f<-.00001||g<-.00001||e<-.00001)continue;
        const d=e*A[2]+f*B[2]+g*C[2],k=y*W+x;
        if(d<=front[k])continue;
        if(enhanced && !A[7] && e*A[6]+f*B[6]+g*C[6]>camera.cut)continue;
        front[k]=d;
        const val=e*A[3]+f*B[3]+g*C[3], rgb=color((val-lo)/(hi-lo));
        const i=k*4;
        if(enhanced){
          const face=e*A[4]+f*B[4]+g*C[4], l=e*A[5]+f*B[5]+g*C[5];
          const rim=Math.pow(1-Math.min(1,Math.abs(face)),3);
          const light=(face<0?.32:.48+.56*Math.max(0,l)+.14*face)*(e*A[8]+f*B[8]+g*C[8]);
          const sheen=face<0?0:55*Math.pow(Math.max(0,l),15)+40*rim;
          for(let ch=0;ch<3;ch++)layer[i+ch]=rgb[ch]*light+sheen;
        }else{
          layer[i]=rgb[0];layer[i+1]=rgb[1];layer[i+2]=rgb[2];
        }
        layer[i+3]=surface?Math.round(95+124*(1-clamp(e*A[4]+f*B[4]+g*C[4],0,1))**2):255;
      }
    }
    if(surface)for(let i=0;i<rgba.length;i+=4){
      if(layer[i+3]===0)continue;
      if(!rgba[i+3]){rgba.set(layer.subarray(i,i+4),i);continue;}
      const t=layer[i+3]/255;
      for(let j=0;j<3;j++)rgba[i+j]=(1-t)*rgba[i+j]+t*layer[i+j];
    }
  }
  if(enhanced)sections.forEach(m=>draw(m,false));else draw(sections,false);
  if(shell && view==='3d')draw(shell,true);
  ctx.putImageData(frame,0,0);
  const line=(p,q,stroke,width)=>{
    ctx.strokeStyle=stroke;ctx.lineWidth=width*r;
    ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
  };
  if(!enhanced && view==='3d'){
    const box=grid.box.map(project);
    for(const [i,j] of edges)line(box[i],box[j],'rgba(164,207,231,.32)',.85);
  }
  // Axes always point in the direction of increasing physical coordinates.
  const p=[(w>420?78:38)*r,H-(w>420?38:66)*r];
  ctx.font='bold '+Math.round(10*r)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ['#ff9f7e','#6ee3ca','#91bbff'].forEach((c,d)=>{
    if(Math.abs(dir[d])>.985)return;
    line(p,[p[0]+20*r*u[d],p[1]+20*r*v[d]],c,1.6);
    ctx.fillStyle=c;
    ctx.fillText('XYZ'[d],p[0]+29*r*u[d],p[1]+29*r*v[d]);
  });
  return (x,y)=>{
    const i=Math.floor(x*r),j=Math.floor(y*r);
    if(i<0||i>=W||j<0||j>=H)return null;
    const depth=z[j*W+i];
    if(!Number.isFinite(depth))return null;
    return grid.nearest(u.map((x,d)=>((i+.5-cx)*x+(j+.5-cy)*v[d])/scale+depth*dir[d]));
  };
}

// The exported reference has background, outer and inner material classes.
// Use its interfaces on BOTH sides of the illustration. No predicted
// boundaries are inferred here. The voxel section view stays independent.
export function anatomy(grid,reference){
  const values=[...new Set(reference)].sort((a,b)=>a-b);
  if(values.length!==3)return null;
  const layers=values.slice(1).map((label,l)=>{
    const binary=reference.map(x=>x>=label?1:0);
    const m=grid.surfaces(binary,[.5]);
    let points=m.points.map(p=>p.slice(0,3)), tri=m.triangles;
    function smooth(rates){
      const adj=points.map(()=>new Set());
      for(let i=0;i<tri.length;i+=3)for(let j=0;j<3;j++){
        const a=tri[i+j],b=tri[i+(j+1)%3];
        adj[a].add(b);adj[b].add(a);
      }
      for(const rate of rates){
        points=points.map((p,i)=>{
          if(!adj[i].size)return p;
          const avg=[0,0,0];
          for(const k of adj[i])for(let d=0;d<3;d++)avg[d]+=points[k][d];
          return p.map((x,d)=>x+rate*(avg[d]/adj[i].size-x));
        });
      }
    }
    smooth([.58,-.45,.58,-.45,.58,-.45,.58,-.45]);
    // Split triangles and relax the new edges. Extra vertices only improve
    // rendering. They are never used for errors, scales or numeric probes.
    function subdivide(){
    const mid=new Map(),next=[];
    function vertex(a,b){
      const key=Math.min(a,b)*1000000+Math.max(a,b);
      if(!mid.has(key))mid.set(key,points.push(points[a].map((x,d)=>(x+points[b][d])*.5))-1);
      return mid.get(key);
    }
    for(let i=0;i<tri.length;i+=3){
      const a=tri[i],b=tri[i+1],c=tri[i+2],ab=vertex(a,b),bc=vertex(b,c),ca=vertex(c,a);
      next.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca);
    }
    tri=next;
    }
    subdivide();
    smooth([.65,.55,-.39,.58,.43]);
    if(l===0)subdivide();
    // Artistic relief only. Evaluate the same cosmetic grooves on both
    // meshes. The sampled scalar, error and grid never use displaced points.
    const relief=([x,y,z])=>{
      const s=Math.sin;
      const X=x*34, Y=y*37, Z=z*42;
      const a=X+.72*s(.94*Z+.49*Y)+.53*s(.6*Y+.67*X)+.26*s(1.52*Y-.7*Z);
      const b=Y+.84*s(.81*X+.42*Z)+.31*s(1.42*X+.78*Y);
      const c=Z+.68*s(.8*Y-.37*X)+.38*s(1.1*X+.6*Y);
      const d=.91*s(a)+.64*s(b)+.79*s(c+.46*s(a))+ .26*s(b+c-a);
      return 1-Math.exp(-2.3*d*d);
    };
    const normals=points.map(()=>[0,0,0]);
    for(let i=0;i<tri.length;i+=3){
      const a=points[tri[i]], b=points[tri[i+1]], c=points[tri[i+2]];
      for(let d=0;d<3;d++){
        const j=(d+1)%3,k=(d+2)%3;
        const s=(b[j]-a[j])*(c[k]-a[k])-(b[k]-a[k])*(c[j]-a[j]);
        for(let u=0;u<3;u++)normals[tri[i+u]][d]+=s;
      }
    }
    const weights=points.map(p=>{
      const [i,j,k]=grid.nearest(p),pairs=[];
      let sum=0;
      for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++)for(let c=k-2;c<=k+2;c++){
        if(a<0||b<0||c<0||a>=grid.n[0]||b>=grid.n[1]||c>=grid.n[2])continue;
        const idx=grid.index([a,b,c]);
        if(reference[idx]!==label)continue;
        const ds=(grid.coords[0][a]-p[0])**2+(grid.coords[1][b]-p[1])**2+(grid.coords[2][c]-p[2])**2;
        const w=Math.exp(-ds*880);
        sum+=w;pairs.push([idx,w]);
      }
      if(!sum)throw new Error('No matching material class around surface.');
      return pairs.map(([idx,w])=>[idx,w/sum]);
    });
    const vertices=points.map((p,i)=>{
      const n=normals[i],mag=Math.hypot(...n)||1;
      const nn=n.map(x=>x/mag);
      if(l===1)return [...p,0,...nn,l,1];
      const h=relief(p);
      const g=p.map((_,d)=>{const q=p.slice();q[d]+=.00025;return (relief(q)-h)/.00025;});
      const slope=dot(g,nn);
      const normal=nn.map((x,d)=>x-.012*(g[d]-slope*x));
      const norm=Math.hypot(...normal);
      return [...p.map((x,d)=>x+.012*(h-.5)*nn[d]),0,...normal.map(x=>x/norm),l,.55+.45*h];
    });
    return {vertices,tri,weights};
  });
  return field=>layers.map(({vertices,tri,weights})=>({
    triangles:tri,points:vertices.map((v,i)=>{
      const p=v.slice();
      let sum=0;
      for(const [idx,w] of weights[i])sum+=field[idx]*w;
      p[3]=sum;return p;
    })
  }));
}
