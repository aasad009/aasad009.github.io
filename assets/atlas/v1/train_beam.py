"""CC0-1.0. Paired raw frames to a continuous, signed axial bending field.
Python 3.10+, torch, numpy. Optional demo check uses ffmpeg. See beam.txt.
"""
from pathlib import Path
import numpy as np
import torch
from torch import nn
import json, subprocess, sys
ROOT=Path(__file__).resolve().parent
SEED=712311
torch.set_num_threads(3)
torch.manual_seed(SEED)
W,H=64,24
pos=(torch.arange(16)+.5)/16

def dataset(n,seed):
    """Procedurally rasterize 5-frame movies in pixels. Entire movies stay together."""
    g=torch.Generator().manual_seed(seed)
    def rand(*dims):return torch.rand(*dims,generator=g)
    # Independent phases and smooth loads for the end shear and end moment
    phase=rand(n,2,1)*2*np.pi
    z=torch.arange(5)[None,None,:]/4
    load=torch.sin(phase+z*(.4+1.7*rand(n,2,1))*np.pi)*torch.sin(z*np.pi*.65)
    load=load/(load.abs().amax(-1,keepdim=True)+1e-6)
    D,M=(load*rand(n,2,1)*torch.tensor([[[6.3],[3.2]]])).unbind(1)
    D[::7]=0;M[::6]=0
    limit=(7.4/(D+M).abs().amax(1,keepdim=True).clamp(min=7.4))
    D*=limit;M*=limit
    # Labels are fiber strain at root and tip, and linearly interpolated in x.
    edges=2./51.2**2*torch.stack([3*D+2*M,2*M],-1)
    x=torch.arange(W)+.5
    y=(torch.arange(H)+.5)[:,None]
    t=((x-6.4)/51.2).clamp(0,1)
    cx=(.5+torch.minimum(x-6.4,57.6-x)).clamp(0,1)
    offset=(rand(n,1,1,1)-.5)*.4
    v=(D[...,None]/2*t**2*(3-t)+M[...,None]*t**2)[:,:,None,:]
    fg=rand(n,1,1,1)*55+175
    bg=rand(n,1,1,1)*25+5
    # Partial pixel coverage against dark background and randomly textured material
    intensity=fg+rand(n,1,1,W)*16-8
    gray=bg+(intensity-bg)*cx*(2.5-(y-(12+offset+v)).abs()).clamp(0,1)
    gray+=rand(n,5,1,1)*4-2
    gray+=torch.randn(n,5,H,W,generator=g)*(rand(n,1,1,1)*2.5+.4)
    return gray.round().clamp(0,255).byte(),edges

def pairs(gray):
    return torch.stack((gray[:,:1].expand(-1,4,-1,-1),gray[:,1:]),2).flatten(0,1)
def top(edges):
    return edges[...,0:1]*(1-pos)+edges[...,1:2]*pos

class Beam(nn.Module):
    """Paired image transformer. Attention operates on 16 spatial strips."""
    def __init__(self):
        super().__init__()
        self.stem=nn.Linear(192,24)
        self.pe=nn.Parameter(torch.randn(16,24)*.35)
        self.qkv=nn.Linear(24,72)
        self.proj=nn.Linear(24,24)
        self.mlp=nn.Sequential(nn.Linear(24,36),nn.Tanh(),nn.Linear(36,24))
        self.out=nn.Linear(16*24,2,bias=False)
    def block(self,x):
        v=x.reshape(-1,2,24,16,4).permute(0,3,1,2,4).reshape(-1,16,192)
        a=self.stem(v)+self.pe
        q,k,b=self.qkv(a).reshape(-1,16,3,3,8).permute(2,0,3,1,4)
        attn=(q@k.transpose(-1,-2)/8**.5).softmax(-1)
        x=a+self.proj((attn@b).transpose(1,2).reshape(-1,16,24))
        return self.out((x+self.mlp(x)).flatten(1))
    def forward(self,pixels):
        pixels=pixels.float()/200
        ref,cur=pixels.unbind(1)
        delta=cur-ref
        v=torch.stack([ref-.1,delta],1)
        z=torch.stack([ref-.1,torch.zeros_like(delta)],1)
        a,b=self.block(torch.cat((v,z),0)).chunk(2)
        return (a-b)*torch.tensor([.012,.005])

def train():
    net=Beam()
    opt=torch.optim.AdamW(net.parameters(),lr=.0025,weight_decay=.0001)
    gray,edges=dataset(1600,SEED)
    x=pairs(gray);y=edges[:,1:].flatten(0,1)
    vx,ve=dataset(320,SEED+1)
    np.savez_compressed(ROOT/'beam_movies.npz',train_gray=gray.numpy(),train_edges=edges.numpy(),
                        test_gray=vx.numpy(),test_edges=ve.numpy())
    val=pairs(vx);vy=ve[:,1:].flatten(0,1)
    schedule=torch.optim.lr_scheduler.CosineAnnealingLR(opt,38,eta_min=.00006)
    for epoch in range(38):
        for idx in torch.randperm(len(x)).split(128):
            p=net(x[idx])
            loss=((p-y[idx])/torch.tensor([.012,.005])).square().mean()
            opt.zero_grad();loss.backward()
            torch.nn.utils.clip_grad_norm_(net.parameters(),1)
            opt.step()
        schedule.step()
        with torch.no_grad():
            mae=100*torch.mean(abs(top(net(val))-top(vy)))
        if epoch%3==0 or epoch==37:
            print(epoch+1,'held-out top edge MAE in percentage points',mae.item(),flush=True)
            export(net)
    return net

def export(net):
    weights={k:v.detach().numpy().tolist() for k,v in net.state_dict().items()}
    (ROOT/'beam_weights.js').write_text('globalThis.AtlasBeamWeights='+json.dumps(weights,separators=(',',':'))+';\n')
def load():
    net=Beam()
    weights=json.loads((ROOT/'beam_weights.js').read_text().split('=',1)[1].strip().rstrip(';'))
    net.load_state_dict({k:torch.tensor(v) for k,v in weights.items()})
    return net.eval()

def demo():
    b=subprocess.check_output(['ffmpeg','-v','error','-i',str(ROOT/'beam.webm'),'-vf','scale=64:24:flags=area','-f','rawvideo','-pix_fmt','gray','-'])
    im=torch.from_numpy(np.frombuffer(b,dtype=np.uint8).copy().reshape(-1,24,64))
    s=((torch.arange(60)-5)/54).clamp(0,1)
    D=6*torch.sin(s*2*np.pi);M=-1.3*torch.sin(s*4*np.pi)
    ref=2/51.2**2*torch.stack([3*D+2*M,2*M],-1)
    return torch.stack((im[:1].expand_as(im),im),1),top(ref)

if __name__=='__main__':
    net=load() if '--evaluate' in sys.argv else train()
    with torch.no_grad():
        v,t=demo()
        pred=top(net(v))
        print('demo top edge MAE, pp',float((pred-t).abs().mean()*100))
        if '--output' in sys.argv:
            Path(sys.argv[sys.argv.index('--output')+1]).write_text(json.dumps(pred.tolist()))
