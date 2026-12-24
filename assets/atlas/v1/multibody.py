"""Render the silent two-body benchmark with Python 3, NumPy, SciPy and FFmpeg.

Run python multibody.py to write multibody.mp4. Each body is a reduced-order
vertical spring contact oscillator. Elastic energy is conserved and impacts
are out of phase. A weak horizontal centering spring guides each lane.
The illustrative surface is a volume-preserving truncated spheroid. Spin
is prescribed, with no friction model. No stress ground truth is implied.
The orthographic ray caster uses procedural rubber, slate and soft shadows.
"""
import math
import subprocess

import numpy as np
from scipy.ndimage import map_coordinates, zoom

W,H,FPS=960,540,24
G=1000.0  # screen units per second squared
S=0.198
C=math.sqrt(1-S*S)
Y0=436
rng=np.random.default_rng(3709)
yy,xx=np.indices((H,W),dtype=np.float32)+.5
tau=2*math.pi

def noise(scale):
    z=rng.normal(size=(round(H/scale),round(W/scale))).astype('f')
    return zoom(z,(H/z.shape[0],W/z.shape[1]),order=3)

def stage():
    # Slate back wall, grazing light from upper left.
    x=(xx-280)/W
    wall=np.exp(-2*x*x-1.45*(yy/H)**2)
    grain=1.4*noise(1)+.8*noise(2)+1.7*noise(14)+1.9*noise(55)+.9*noise(120)
    wall=np.array([13,21,27])+wall[...,None]*np.array([41,51,60])+grain[...,None]
    # Bevel the studio cove into a fine, mineral-filled floor.
    floor=1.05-1.45*x*x-.26*(yy-422)**2/130**2
    floor=np.array([36,43,50])+floor[...,None]*np.array([65,70,72])
    floor+=((noise(1)*3+noise(22)*1.9+noise(5)*1.6+noise(100)*2))[...,None]
    edge=317
    blend=(1+np.tanh((yy-edge)/17))*.5
    amb=1-.28*np.exp(-((yy-edge+10)/25)**2)
    return ((floor*blend[...,None]+wall*(1-blend[...,None]))*amb[...,None]).astype('f')

backdrop=stage()
# World-space material maps sampled in the undeformed unit ball.
field=rng.standard_normal((104,104,104),dtype=np.float32)

def flight(period,free,t):
    """Solve z'' = -g + omega² max(0, R-z) for the center above the floor."""
    v=G*free/2
    lo,hi=1.,100.
    for _ in range(50):
        w=(lo+hi)/2
        if 2*(math.pi-math.atan(v*w/G))/w>period-free:
            lo=w
        else:
            hi=w
    phase=t%period
    if phase<=free:
        return phase*(v-G*phase/2)
    a=w*(phase-free)
    return -(G/w**2*(1-math.cos(a))+v*math.sin(a)/w)

def pose(i,t):
    if i==0:
        radius=109
        center=259+102*math.sin(t*tau/6-.8)
        offset=flight(1.5,1.27,t+.61)
        spin=t*tau/6+.25
        color=(239,146,34)
        floor=Y0+9
        tilt=-.32
    else:
        radius=89
        center=692+116*math.cos(t*tau/3-.32)
        offset=flight(1.2,1.025,t+1.0875)
        spin=-t*tau/6-.28
        color=(20,183,174)
        floor=Y0-7
        tilt=.48
    z=radius+offset
    # The lower cap is flattened by contact. Preserve the sphere volume
    # 4*pi*R³/3 above the floor by integrating the remaining cross sections.
    h=radius+.6*min(offset,0)
    q=min(1,z/h)
    a=math.sqrt(4*radius**3/(h*(2+3*q-q**3)))
    return center,floor,radius,z,a,h,spin,tilt,color

def shadows(img,pose):
    center,base,r,z,a,h,spin,tilt,color=pose
    gap=max(0,z-r)
    # Ground plane in viewing coordinates and a broad penumbra.
    x=xx-center
    d=(yy-base)/S
    sep=gap/r
    cast=((x-.61*z)/(a+.4*gap))**2+((d+.45*z)/(a+.45*gap))**2
    under=(x/a)**2+(d/a)**2
    contact=(a*math.sqrt(max(0,1-(z/h)**2)))/a
    shadow=1-.53/(1+.83*sep)*np.exp(-cast*.72)
    shadow*=1-.61*np.exp(-sep*2.55)*np.exp(-under*1.8)
    shadow*=1-.91*np.exp(-gap*.1)*np.exp(-(under/(.065+contact**2))**2)
    img*=shadow[...,None]
    bounce=np.exp(-((x/a)**2*1.25+((d-1.9*r)/(2.6*r))**2))
    img+=bounce[...,None]*(np.array(color)-66)*.11/(1+sep*3)
    return img

def surface(img,pose):
    cx,base,r,z,a,h,spin,tilt,color=pose
    cy=base-C*z
    box=np.s_[max(0,int(cy-a-2)):int(cy+a+3),int(cx-a-2):int(cx+a+3)]
    # Analytic orthographic ray / spheroid intersections.
    x=xx[box]-cx
    y=cy-yy[box]
    qa=C*C/a**2+S*S/h**2
    qb=y*S*C*(1/h**2-1/a**2)
    qc=(x/a)**2+y*y*(S*S/a**2+C*C/h**2)-1
    det=qb*qb-qa*qc
    k=(np.sqrt(np.maximum(0,det))-qb)/qa
    depth=k*C-y*S
    up=k*S+y*C
    vis=(det>0)&(up>=-z)
    u,v,w=x[vis]/a,depth[vis]/a,up[vis]/h
    # Rotate material coordinates with a fixed oblique spin axis.
    ca,sa=math.cos(spin),math.sin(spin)
    ct,st=math.cos(tilt),math.sin(tilt)
    p,q=u*ca-w*sa,u*sa+w*ca
    uvw=np.array([p,v*ct+q*st,q*ct-v*st])
    def tex(f,shift=0):
        return map_coordinates(field,uvw*f+shift+51,order=1,mode='wrap')
    # Pigmented rubber with darker granules, scattered pale flakes and
    # fine surface roughness. Noise lives in body coordinates throughout.
    pigment=tex(8,4)
    grit=tex(16,-16)
    speck=tex(31,19)
    grain=tex(88,-8)
    dark=np.clip((-grit-.53)*2.3,0,1)
    pale=np.clip((speck-.79)*3.4,0,1)
    albedo=np.array(color)*(1+.137*pigment+.165*grit+.083*speck+.065*grain)[:,None]
    albedo*=1-.57*dark[:,None]
    albedo+=(np.array([249,234,199])-albedo)*.78*pale[:,None]
    # Inverse-transpose normals, broad key, cool edge lights and softbox.
    nx,ny,nz=u,v,w*a/h
    norm=np.sqrt(nx*nx+ny*ny+nz*nz)
    nx/=norm;ny/=norm;nz/=norm
    key=np.maximum(0,-.56*nx+.49*ny+.665*nz)
    edge=np.maximum(0,.81*nx-.36*ny+.46*nz)
    eye=np.clip(ny*C+nz*S,0,1)
    ao=1-.69*np.exp(-np.maximum(0,z+up[vis])/(r*.27))
    diffuse=.22+.84*key+.095*nz+.36*edge**3+.16*(1-eye)**2
    radiance=albedo**2*np.maximum(0,diffuse*ao)[:,None]
    gloss=np.maximum(0,-.31*nx+.831*ny+.46*nz)**21
    rim=np.maximum(0,.805*nx+.095*ny+.58*nz)**7
    fresnel=(1-eye)**4
    radiance+=(gloss*6600+rim*8200+fresnel*2700)[:,None]*np.array([.85,.94,1.0])*ao[:,None]
    surface_color=np.sqrt(radiance)
    alpha=np.minimum(1,np.minimum(det[vis]*a**3*.5,(z+up[vis])*3))[:,None]
    img[box][vis]+=alpha*(surface_color-img[box][vis])

def frame(j):
    poses=[pose(i,j/FPS) for i in range(2)]
    img=backdrop.copy()
    for p in poses: shadows(img,p)
    for p in poses: surface(img,p)
    return np.clip(img+.5,0,255).astype('uint8')

if __name__=='__main__':
    with subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24',
        '-s','960x540','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','medium',
        '-crf',"21",'-pix_fmt','yuv420p','-movflags','+faststart','multibody.mp4'],stdin=subprocess.PIPE) as proc:
        for j in range(FPS*6):
            proc.stdin.write(frame(j).tobytes())
        proc.stdin.close()
        if proc.wait(): raise RuntimeError('FFmpeg failed')
