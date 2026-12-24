"""CC0-1.0. Synthetic grayscale coupon movies and a single attention block.
Run with Python, NumPy, PyTorch. Optional evaluation uses FFmpeg and Node.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import torch
from torch import nn
from torch.nn import functional as F

HERE=Path(__file__).resolve().parent
SEED=41373
W,H,T,D=160,56,20,12
torch.set_num_threads(2)
torch.manual_seed(SEED)

def movies(count,seed,shift=.035):
    """Each independently textured movie has one reference and four later frames."""
    g=torch.Generator().manual_seed(seed)
    def rand(a,b,*shape):return torch.rand(shape or (count,1,1),generator=g)*(b-a)+a
    w=rand(.62,.87);h=rand(.36,.60)
    cx=rand(.48,.52);cy=rand(.47,.53)
    x=(torch.arange(W)+.5)/W
    y=((torch.arange(H)+.5)/H).view(H,1)
    # Procedural material-coordinate speckle and varying exposure.
    tx=rand(0,1,count,H,W)
    texture=(tx<rand(.09,.32)).float()*rand(-.65,-.18)
    texture=F.avg_pool2d(texture[:,None],3,stride=1,padding=1)*.65+.35*texture[:,None]
    bg=rand(12,65);fg=rand(95,160);poisson=rand(.15,.45)
    labels=rand(-.03,.03,count,4)
    labels[:count//10]=0
    frames=[]
    for j in range(5):
        e=labels[:,j-1,None,None] if j else torch.zeros_like(w)
        dx=rand(-shift,shift) if j else 0
        dy=rand(-.04,.04) if j else 0
        xx=(x-cx-dx)/(1+e); yy=(y-cy-dy)/(1-poisson*e)
        xy=torch.stack(torch.broadcast_tensors(xx*2,yy*2),dim=-1)
        speckles=F.grid_sample(texture,xy,align_corners=False)[:,0]
        # Pixel coverage at a subpixel boundary, with transverse contraction.
        cover=lambda length,d,n: ((length/2-d.abs())*n+.5).clamp(0,1)
        mask=cover(w,xx,W)*cover(h,yy,H)
        signal=(1+speckles)*mask*fg+bg
        image=signal*rand(.96,1.04)+rand(-3,3)+rand(-3,3,count,H,W)
        frames.append(image.round().clamp(0,255).byte())
    return torch.stack(frames,1),labels

def profiles(ims):
    """Raw grayscale movies to normalized brightness projections, no masks."""
    h,w=ims.shape[-2:]
    v=ims[...,int(h*.41):int(h*.59),:].float().mean(-2)
    # Integrate pixel coverage into T equal-width vertical strips.
    boundaries=torch.arange(T+1)*w/T
    x=torch.arange(w)
    overlaps=(torch.minimum(boundaries[1:,None],x+1)-torch.maximum(boundaries[:-1,None],x)).clamp(min=0)
    p=(v@overlaps.T)*(T/w)
    n=max(1,int(w*.02))
    b=(v[...,:n].mean(-1)+v[...,-n:].mean(-1))*.5
    return (p-b[...,None])/(p[...,5:15].mean(-1)-b).clamp(min=12)[...,None]

class Coupon(nn.Module):
    def __init__(self):
        super().__init__()
        self.emb=nn.Linear(5,D)
        self.qkv=nn.Linear(D,D*3)
        self.mix=nn.Linear(D,D)
        self.ff=nn.Sequential(nn.Linear(D,D*2),nn.Tanh(),nn.Linear(D*2,D))
        self.head=nn.Linear(D,1)
    def forward(self,a,b):
        x=torch.linspace(-1,1,T).expand_as(a)
        z=self.emb(torch.stack((a,b,10*(b-a),x,x*x),dim=-1))
        q,k,v=self.qkv(z).chunk(3,-1)
        z=z+self.mix(((q@k.transpose(-2,-1))/D**.5).softmax(-1)@v)
        return self.head((z+self.ff(z)).mean(1))[:,0]
    def strain(self,a,b):
        # Antisymmetric log extension, converted to engineering strain.
        return torch.expm1(.015*(self(a,b)-self(b,a)))

def prepare(n,seed,shift=.035,save=False):
    batch=[]
    for i in range(0,n,100):
        ims,e=movies(min(100,n-i),seed+i,shift)
        if save and not i:
            np.savez_compressed(HERE/'coupon_validation.npz',gray=ims[:16].numpy(),strain=e[:16].numpy())
        v=profiles(ims)
        batch.append((v[:,0:1].expand(-1,4,-1).reshape(-1,T),v[:,1:].reshape(-1,T),e.flatten()))
    return [torch.cat(k) for k in zip(*batch)]

def train():
    model=Coupon()
    a,b,e=prepare(2000,SEED)
    opt=torch.optim.AdamW(model.parameters(),lr=.004)
    for epoch in range(14):
        if epoch in [9,12]:opt.param_groups[0]['lr']*=.3
        for ids in torch.randperm(len(e)).split(256):
            y=model.strain(a[ids],b[ids])
            loss=((y-e[ids])/.03).square().mean()
            opt.zero_grad();loss.backward();opt.step()
        if epoch%4==1: print(epoch,float(loss.detach()))
    return model.eval()

def score(a,b,e,y):
    mae=lambda x:float((x-e).abs().mean())
    base=(b>.5).float().sum(1)/(a>.5).float().sum(1).clamp(min=1)-1
    return dict(pairs=len(e),mae=mae(y),p95_abs=float(torch.quantile((y-e).abs(),.95)),
                max_abs=float((y-e).abs().max()),zero_mae=mae(0),strip_count_mae=mae(base),
                brightness_ratio_mae=mae(b.sum(1)/a.sum(1)-1),bias=float((y-e).mean()))

def export(model):
    weights={k:v.detach().tolist() for k,v in model.named_parameters()}
    f=HERE/'transformer.js'
    prefix=f.read_text().split('// WEIGHTS')[0]
    f.write_text(prefix+'// WEIGHTS\n})('+json.dumps(weights,separators=(',',':'))+');\n')

def read_model():
    src=(HERE/'transformer.js').read_text().split('// WEIGHTS')[1].strip()
    model=Coupon()
    model.load_state_dict({k:torch.tensor(v) for k,v in json.loads(src[3:-2]).items()})
    return model.eval()

def clip(model):
    # Held-out video is never used by the data generator or the optimizer.
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(HERE/'coupon.webm'),
         '-vf','scale=360:200:flags=bilinear','-pix_fmt','rgba','-f','rawvideo','-'])
    rgb=np.frombuffer(raw,dtype=np.uint8).reshape(-1,200,360,4)[:,:,:,:3]
    gray=torch.tensor((rgb @ np.array([.299,.587,.114])).astype('float32'))
    assert len(gray)==60
    b=profiles(gray)
    a=b[:1].expand_as(b)
    e=.02*((torch.arange(60)-5)/48).clamp(0,1)
    y=model.strain(a,b)
    js="""require('./transformer.js');const raw=require('fs').readFileSync(0);
const n=360*200*4,ref=raw.subarray(0,n);
const pred=Array.from({length:60},(_,i)=>AtlasTransformer.predict(ref,raw.subarray(n*i,n*(i+1)),360,200));
console.log(JSON.stringify(pred))"""
    predictions=json.loads(subprocess.check_output(['node','-e',js],cwd=HERE,input=raw))
    yjs=torch.tensor(predictions)
    diff=float((y-yjs).abs().max())
    assert diff<1e-6
    return dict(**score(a,b,e,yjs),js_max_difference=diff,frame55=predictions[55],
                predictions=predictions,labels=e.tolist())

if __name__=='__main__':
    if '--evaluate' not in sys.argv:
        export(train())
    m=read_model()
    scores=dict(seed=SEED,training_movies=2000,training_pairs=8000,
                parameters=sum(p.numel() for p in m.parameters()))
    with torch.no_grad():
        for name,shift in [('validation',.035),('cropping',.15)]:
            a,b,e=prepare(400,SEED+100000+(shift>.1)*10000,shift,name=='validation')
            scores[name]=score(a,b,e,m.strain(a,b))
        scores['coupon_webm']=clip(m)
    (HERE/'training_summary.json').write_text(json.dumps(scores,indent=2)+'\n')
    print(json.dumps(scores)[:1150])
