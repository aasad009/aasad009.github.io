/* SI units except explicit mm, mm² and kPa. One-way normal and shear screen. */
(function(scope){
 "use strict";
 function analyze(p){
   const keys=['mass_kg','stiffness_N_m','damping_Ns_m','area_mm2','offset_mm','tilt_deg','amplitude_m_s2','frequency_hz','preload_N','shear_N','mu','skin_stiffness_N_m'];
   if(keys.some(k=>!Number.isFinite(p[k])||p[k]<0||p[k]>1e9))throw RangeError('Input outside bounds');
   const [m,k,c,area,offset,tilt,A,f,preload,shear,mu,skin]=keys.map(key=>p[key]);
   if(Math.min(m,k,area,f,skin)<=0||tilt>180)throw RangeError('Check positive inputs and angle');
   const w=2*Math.PI*f, delta=k-m*w*w, loss=c*w, den=delta**2+loss**2;
   if(A>0&&den<=1e-20*k*k)throw RangeError('No bounded forced response at resonance');
   const bias=m*9.80665*Math.cos(tilt*Math.PI/180);
   const out=[];
   for(let i=0;i<=360;i++){
     const a=i*Math.PI/90, s=Math.sin(a), h=Math.cos(a);
     const u=bias/k-(A?m*A*(delta*s-loss*h)/den:0);
     const velocity=A?-m*A*w*(delta*h+loss*s)/den:0;
     const F=k*u+c*velocity,N=Math.max(0,F+preload),cap=mu*N;
     const row={time_s:i/(180*f),acceleration_m_s2:A*s,extension_mm:1000*u,force_N:F,moment_Nm:F*offset/1000,compression_N:N,indentation_mm:1000*N/skin,pressure_kPa:1000*N/area,friction_capacity_N:cap,shear_N:shear};
     if(!Object.values(row).every(Number.isFinite))throw RangeError('Non-finite response');
     out.push({...row,state:N<=0?'open':shear>cap?'slip':'stick possible'});
   }
   return out;
 }
 if(typeof module==='object'&&module.exports)module.exports={analyze};else scope.AtlasDevice={analyze};
})(typeof window==='object'?window:this);
